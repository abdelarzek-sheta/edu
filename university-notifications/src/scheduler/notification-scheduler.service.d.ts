import { Repository } from 'typeorm';
import { NotificationsService } from '../notifications/notifications.service';
import { AssignmentEntity } from '../assignments/assignment.entity';
import { EnrollmentEntity } from '../enrollments/enrollment.entity';
import { InvoiceEntity } from '../payments/invoice.entity';
import { MeetingEntity } from '../meetings/meeting.entity';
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
export declare class NotificationSchedulerService {
    private readonly notificationsService;
    private readonly assignmentRepo;
    private readonly enrollmentRepo;
    private readonly invoiceRepo;
    private readonly meetingRepo;
    private readonly logger;
    constructor(notificationsService: NotificationsService, assignmentRepo: Repository<AssignmentEntity>, enrollmentRepo: Repository<EnrollmentEntity>, invoiceRepo: Repository<InvoiceEntity>, meetingRepo: Repository<MeetingEntity>);
    remindUpcomingAssignments(): Promise<void>;
    flagOverdueInvoices(): Promise<void>;
    remindUpcomingInvoices(): Promise<void>;
    remindUpcomingMeetings(): Promise<void>;
}
//# sourceMappingURL=notification-scheduler.service.d.ts.map