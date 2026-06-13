"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const bull_1 = require("@nestjs/bull");
const typeorm_2 = require("typeorm");
const bull_2 = require("bull");
const notification_entity_1 = require("./notification.entity");
const fcm_token_entity_1 = require("./fcm-token.entity");
const notification_dto_1 = require("./notification.dto");
// ─────────────────────────────────────────────────────────────────────────────
@(0, common_1.Injectable)()
class NotificationsService {
    notifRepo;
    fcmTokenRepo;
    notifQueue;
    logger = new common_1.Logger(NotificationsService.name);
    constructor(
    @(0, typeorm_1.InjectRepository)(notification_entity_1.NotificationEntity)
    notifRepo, 
    @(0, typeorm_1.InjectRepository)(fcm_token_entity_1.FcmTokenEntity)
    fcmTokenRepo, 
    @(0, bull_1.InjectQueue)('notifications')
    notifQueue) {
        this.notifRepo = notifRepo;
        this.fcmTokenRepo = fcmTokenRepo;
        this.notifQueue = notifQueue;
    }
    // ── CRUD ────────────────────────────────────────────────────────────────
    async getMyNotifications(userId, query) {
        const { page = 1, limit = 20, filter = 'all' } = query;
        const skip = (page - 1) * limit;
        const qb = this.notifRepo
            .createQueryBuilder('n')
            .where('n.userId = :userId', { userId })
            .orderBy('n.createdAt', 'DESC')
            .skip(skip)
            .take(limit);
        if (filter === 'unread')
            qb.andWhere('n.isRead = false');
        if (filter === 'read')
            qb.andWhere('n.isRead = true');
        const [items, total] = await qb.getManyAndCount();
        return { items, total, page, limit, pages: Math.ceil(total / limit) };
    }
    async getUnreadCount(userId) {
        return this.notifRepo.count({ where: { userId, isRead: false } });
    }
    async markAsRead(id, userId) {
        const notif = await this.notifRepo.findOne({ where: { id, userId } });
        if (!notif)
            throw new common_1.NotFoundException('Notification not found');
        if (!notif.isRead) {
            notif.isRead = true;
            notif.readAt = new Date();
            await this.notifRepo.save(notif);
        }
        return notif;
    }
    async markAllAsRead(userId) {
        const result = await this.notifRepo
            .createQueryBuilder()
            .update()
            .set({ isRead: true, readAt: new Date() })
            .where('userId = :userId AND isRead = false', { userId })
            .execute();
        return { updated: result.affected ?? 0 };
    }
    async deleteNotification(id, userId) {
        const notif = await this.notifRepo.findOne({ where: { id, userId } });
        if (!notif)
            throw new common_1.NotFoundException('Notification not found');
        await this.notifRepo.remove(notif);
    }
    // ── FCM Tokens ──────────────────────────────────────────────────────────
    async registerFcmToken(userId, dto) {
        const existing = await this.fcmTokenRepo.findOne({
            where: { userId, token: dto.token },
        });
        if (existing) {
            existing.isActive = true;
            existing.platform = dto.platform ?? existing.platform;
            await this.fcmTokenRepo.save(existing);
            return;
        }
        await this.fcmTokenRepo.save(this.fcmTokenRepo.create({ userId, token: dto.token, platform: dto.platform }));
    }
    async getUserFcmTokens(userId) {
        const tokens = await this.fcmTokenRepo.find({
            where: { userId, isActive: true },
            select: ['token'],
        });
        return tokens.map((t) => t.token);
    }
    async deactivateFcmToken(token) {
        await this.fcmTokenRepo.update({ token }, { isActive: false });
    }
    // ── Core send method (queues jobs) ───────────────────────────────────────
    async send(dto) {
        // 1. Persist in-app notification
        const notif = await this.notifRepo.save(this.notifRepo.create({
            userId: dto.userId,
            type: dto.type,
            title: dto.title,
            body: dto.body,
            actionUrl: dto.actionUrl,
            data: dto.data,
        }));
        // 2. Queue push notification
        if (dto.push !== false) {
            await this.notifQueue.add('push', {
                userId: dto.userId,
                title: dto.title,
                body: dto.body,
                actionUrl: dto.actionUrl,
                data: dto.data,
                notifId: notif.id,
            }, { attempts: 3, backoff: { type: 'exponential', delay: 5000 } });
        }
        // 3. Queue email notification
        if (dto.email) {
            await this.notifQueue.add('email', {
                userId: dto.userId,
                type: dto.type,
                title: dto.title,
                body: dto.body,
                actionUrl: dto.actionUrl,
                data: dto.data,
            }, { attempts: 3, backoff: { type: 'exponential', delay: 10000 } });
        }
        return notif;
    }
    async broadcast(dto) {
        // Chunk large broadcasts into queue jobs of 100
        const CHUNK = 100;
        for (let i = 0; i < dto.userIds.length; i += CHUNK) {
            const chunk = dto.userIds.slice(i, i + CHUNK);
            await this.notifQueue.add('broadcast', {
                userIds: chunk,
                type: dto.type,
                title: dto.title,
                body: dto.body,
                actionUrl: dto.actionUrl,
                data: dto.data,
                push: dto.push !== false,
                email: dto.email ?? false,
            }, { attempts: 3, backoff: { type: 'exponential', delay: 5000 } });
        }
    }
    // ── Domain event helpers ─────────────────────────────────────────────────
    async notifyGradePosted(payload) {
        await this.send({
            userId: payload.studentId,
            type: notification_entity_1.NotificationType.GRADE_POSTED,
            title: `Grade Posted — ${payload.courseCode}`,
            body: `You received ${payload.gradeLetter} (${payload.gradeNumeric}%) in ${payload.courseTitle}`,
            actionUrl: `/enrollments/my`,
            data: { offeringId: payload.offeringId },
            push: true,
            email: true,
        });
    }
    async notifyAssignmentDue(payload) {
        await this.broadcast({
            userIds: payload.studentIds,
            type: notification_entity_1.NotificationType.ASSIGNMENT_DUE,
            title: `Assignment Due in ${payload.hoursUntilDue}h — ${payload.courseTitle}`,
            body: `"${payload.assignmentTitle}" is due ${payload.dueDate.toLocaleDateString()}`,
            actionUrl: `/assignments/${payload.assignmentId}`,
            data: { assignmentId: payload.assignmentId, offeringId: payload.offeringId },
            push: true,
            email: false,
        });
    }
    async notifyAssignmentGraded(payload) {
        const pct = Math.round((payload.pointsAwarded / payload.maxPoints) * 100);
        await this.send({
            userId: payload.studentId,
            type: notification_entity_1.NotificationType.ASSIGNMENT_GRADED,
            title: `Assignment Graded — ${payload.courseTitle}`,
            body: `"${payload.assignmentTitle}": ${payload.pointsAwarded}/${payload.maxPoints} (${pct}%)`,
            actionUrl: `/assignments/submissions/${payload.submissionId}`,
            data: { submissionId: payload.submissionId, feedback: payload.feedback },
            push: true,
            email: true,
        });
    }
    async notifyPaymentDue(payload) {
        await this.send({
            userId: payload.studentId,
            type: notification_entity_1.NotificationType.PAYMENT_DUE,
            title: `Invoice Due — ${payload.invoiceTitle}`,
            body: `${payload.currency} ${payload.amount.toLocaleString()} due ${payload.dueDate?.toLocaleDateString() ?? ''}`,
            actionUrl: `/payments/my/invoices/${payload.invoiceId}`,
            data: { invoiceId: payload.invoiceId },
            push: true,
            email: true,
        });
    }
    async notifyPaymentConfirmed(payload) {
        await this.send({
            userId: payload.studentId,
            type: notification_entity_1.NotificationType.PAYMENT_CONFIRMED,
            title: `Payment Confirmed`,
            body: `Your payment of ${payload.currency} ${payload.amount.toLocaleString()} for "${payload.invoiceTitle}" has been received.`,
            actionUrl: `/payments/my/invoices/${payload.invoiceId}`,
            data: { invoiceId: payload.invoiceId },
            push: true,
            email: true,
        });
    }
    async notifyMeetingScheduled(payload) {
        const timeStr = payload.startTime.toLocaleString();
        await this.broadcast({
            userIds: payload.participantIds,
            type: notification_entity_1.NotificationType.MEETING_SCHEDULED,
            title: `Meeting Scheduled${payload.courseTitle ? ` — ${payload.courseTitle}` : ''}`,
            body: `"${payload.meetingTitle}" on ${timeStr} via ${payload.platform}`,
            actionUrl: `/meetings/${payload.meetingId}/join`,
            data: { meetingId: payload.meetingId },
            push: true,
            email: true,
        });
    }
    async notifyRequestUpdate(payload) {
        const statusLabel = {
            approved: 'Approved ✓',
            rejected: 'Rejected',
            in_review: 'Under Review',
            completed: 'Completed',
        };
        await this.send({
            userId: payload.studentId,
            type: notification_entity_1.NotificationType.REQUEST_UPDATE,
            title: `Request Update — ${statusLabel[payload.status] ?? payload.status}`,
            body: payload.note ?? `Your ${payload.requestType.replace('_', ' ')} request has been updated.`,
            actionUrl: `/student-affairs/requests/${payload.requestId}`,
            data: { requestId: payload.requestId, status: payload.status },
            push: true,
            email: true,
        });
    }
    async notifyAnnouncement(payload) {
        await this.broadcast({
            userIds: payload.userIds,
            type: notification_entity_1.NotificationType.ANNOUNCEMENT,
            title: payload.title,
            body: payload.body,
            actionUrl: `/announcements/${payload.announcementId}`,
            data: { announcementId: payload.announcementId },
            push: true,
            email: false,
        });
    }
}
exports.NotificationsService = NotificationsService;
//# sourceMappingURL=notifications.service.js.map