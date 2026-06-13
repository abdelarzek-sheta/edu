"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationSchedulerService = void 0;
const common_1 = require("@nestjs/common");
const schedule_1 = require("@nestjs/schedule");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const notifications_service_1 = require("../notifications/notifications.service");
// NOTE: import paths below assume these entities live in their respective
// modules (Assignments, Enrollments, Payments). Adjust paths to match your
// actual project structure.
const assignment_entity_1 = require("../assignments/assignment.entity");
const enrollment_entity_1 = require("../enrollments/enrollment.entity");
const invoice_entity_1 = require("../payments/invoice.entity");
const meeting_entity_1 = require("../meetings/meeting.entity");
/**
 * NotificationSchedulerService
 * ------------------------------------------------------------------
 * Runs periodic jobs that scan the database for events which should
 * trigger notifications, e.g.:
 *
 *  - Assignments due in the next 24h / 1h  -> "assignment_due"
 *  - Invoices that just became overdue     -> "payment_due"
 *  - Meetings starting in the next 15 min  -> "meeting_scheduled" reminder
 *
 * Register this in NotificationsModule and ensure `ScheduleModule.forRoot()`
 * is imported once in AppModule.
 */
@(0, common_1.Injectable)()
class NotificationSchedulerService {
    notificationsService;
    assignmentRepo;
    enrollmentRepo;
    invoiceRepo;
    meetingRepo;
    logger = new common_1.Logger(NotificationSchedulerService.name);
    constructor(notificationsService, 
    @(0, typeorm_1.InjectRepository)(assignment_entity_1.AssignmentEntity)
    assignmentRepo, 
    @(0, typeorm_1.InjectRepository)(enrollment_entity_1.EnrollmentEntity)
    enrollmentRepo, 
    @(0, typeorm_1.InjectRepository)(invoice_entity_1.InvoiceEntity)
    invoiceRepo, 
    @(0, typeorm_1.InjectRepository)(meeting_entity_1.MeetingEntity)
    meetingRepo) {
        this.notificationsService = notificationsService;
        this.assignmentRepo = assignmentRepo;
        this.enrollmentRepo = enrollmentRepo;
        this.invoiceRepo = invoiceRepo;
        this.meetingRepo = meetingRepo;
    }
    // ── Assignment due reminders — runs every hour ──────────────────────────
    @(0, schedule_1.Cron)(schedule_1.CronExpression.EVERY_HOUR)
    async remindUpcomingAssignments() {
        const now = new Date();
        // Reminder windows: 24h and 1h before due date
        const windows = [
            { label: '24h', hours: 24, toleranceMins: 30 },
            { label: '1h', hours: 1, toleranceMins: 30 },
        ];
        for (const window of windows) {
            const target = new Date(now.getTime() + window.hours * 60 * 60 * 1000);
            const rangeStart = new Date(target.getTime() - window.toleranceMins * 60 * 1000);
            const rangeEnd = new Date(target.getTime() + window.toleranceMins * 60 * 1000);
            const assignments = await this.assignmentRepo.find({
                where: { dueDate: (0, typeorm_2.Between)(rangeStart, rangeEnd) },
                relations: ['offering', 'offering.course'],
            });
            for (const assignment of assignments) {
                // Get all actively enrolled students for this offering
                const enrollments = await this.enrollmentRepo.find({
                    where: { offeringId: assignment.offeringId, status: 'active' },
                    select: ['studentId'],
                });
                if (!enrollments.length)
                    continue;
                await this.notificationsService.notifyAssignmentDue({
                    studentIds: enrollments.map((e) => e.studentId),
                    assignmentTitle: assignment.title,
                    courseTitle: assignment.offering?.course?.title ?? 'Course',
                    dueDate: assignment.dueDate,
                    assignmentId: assignment.id,
                    offeringId: assignment.offeringId,
                    hoursUntilDue: window.hours,
                });
                this.logger.log(`Sent ${window.label} reminder for "${assignment.title}" to ${enrollments.length} students`);
            }
        }
    }
    // ── Overdue invoice check — runs daily at 06:00 ─────────────────────────
    @(0, schedule_1.Cron)(schedule_1.CronExpression.EVERY_DAY_AT_6AM)
    async flagOverdueInvoices() {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const overdue = await this.invoiceRepo
            .createQueryBuilder('inv')
            .leftJoinAndSelect('inv.account', 'account')
            .where('inv.dueDate < :today', { today })
            .andWhere('inv.status IN (:...statuses)', { statuses: ['pending', 'partially_paid'] })
            .getMany();
        for (const invoice of overdue) {
            // Mark as overdue
            await this.invoiceRepo.update(invoice.id, { status: 'overdue' });
            await this.notificationsService.notifyPaymentDue({
                studentId: invoice.account.studentId,
                amount: Number(invoice.amountDue) - Number(invoice.amountPaid),
                currency: 'EGP',
                invoiceTitle: `${invoice.title} (Overdue)`,
                invoiceId: invoice.id,
                dueDate: invoice.dueDate,
            });
        }
        if (overdue.length) {
            this.logger.log(`Flagged ${overdue.length} invoices as overdue and notified students`);
        }
    }
    // ── Payment due reminder — 3 days before due date, daily at 08:00 ───────
    @(0, schedule_1.Cron)(schedule_1.CronExpression.EVERY_DAY_AT_8AM)
    async remindUpcomingInvoices() {
        const target = new Date();
        target.setDate(target.getDate() + 3);
        target.setHours(0, 0, 0, 0);
        const nextDay = new Date(target);
        nextDay.setDate(nextDay.getDate() + 1);
        const upcoming = await this.invoiceRepo
            .createQueryBuilder('inv')
            .leftJoinAndSelect('inv.account', 'account')
            .where('inv.dueDate >= :target AND inv.dueDate < :nextDay', { target, nextDay })
            .andWhere('inv.status = :status', { status: 'pending' })
            .getMany();
        for (const invoice of upcoming) {
            await this.notificationsService.notifyPaymentDue({
                studentId: invoice.account.studentId,
                amount: Number(invoice.amountDue) - Number(invoice.amountPaid),
                currency: 'EGP',
                invoiceTitle: invoice.title,
                invoiceId: invoice.id,
                dueDate: invoice.dueDate,
            });
        }
        if (upcoming.length) {
            this.logger.log(`Sent ${upcoming.length} upcoming-invoice reminders`);
        }
    }
    // ── Meeting starting soon reminder — runs every 5 minutes ───────────────
    @(0, schedule_1.Cron)(schedule_1.CronExpression.EVERY_5_MINUTES)
    async remindUpcomingMeetings() {
        const now = new Date();
        const in15 = new Date(now.getTime() + 15 * 60 * 1000);
        const in20 = new Date(now.getTime() + 20 * 60 * 1000);
        const meetings = await this.meetingRepo.find({
            where: {
                startTime: (0, typeorm_2.Between)(in15, in20),
                status: 'scheduled',
            },
            relations: ['offering', 'offering.course'],
        });
        for (const meeting of meetings) {
            const enrollments = await this.enrollmentRepo.find({
                where: { offeringId: meeting.offeringId, status: 'active' },
                select: ['studentId'],
            });
            const participantIds = [
                meeting.createdBy,
                ...enrollments.map((e) => e.studentId),
            ];
            await this.notificationsService.notifyMeetingScheduled({
                participantIds,
                meetingTitle: `Starting Soon: ${meeting.title}`,
                courseTitle: meeting.offering?.course?.title,
                startTime: meeting.startTime,
                platform: meeting.platform,
                meetingId: meeting.id,
            });
        }
        if (meetings.length) {
            this.logger.log(`Sent "starting soon" reminders for ${meetings.length} meetings`);
        }
    }
}
exports.NotificationSchedulerService = NotificationSchedulerService;
//# sourceMappingURL=notification-scheduler.service.js.map