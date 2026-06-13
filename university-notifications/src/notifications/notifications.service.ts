import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { InjectQueue } from '@nestjs/bull';
import { Repository, IsNull } from 'typeorm';
import { Queue } from 'bull';
import { NotificationEntity, NotificationType } from './notification.entity';
import { FcmTokenEntity } from './fcm-token.entity';
import {
  SendNotificationDto,
  BroadcastNotificationDto,
  RegisterFcmTokenDto,
  GetNotificationsQueryDto,
} from './notification.dto';

// ─────────────────────────────────────────────────────────────────────────────
//  Typed payloads for each notification event
// ─────────────────────────────────────────────────────────────────────────────
export interface GradePostedPayload {
  studentId: string;
  courseCode: string;
  courseTitle: string;
  gradeLetter: string;
  gradeNumeric: number;
  offeringId: string;
}

export interface AssignmentDuePayload {
  studentIds: string[];
  assignmentTitle: string;
  courseTitle: string;
  dueDate: Date;
  assignmentId: string;
  offeringId: string;
  hoursUntilDue: number;
}

export interface AssignmentGradedPayload {
  studentId: string;
  assignmentTitle: string;
  courseTitle: string;
  pointsAwarded: number;
  maxPoints: number;
  feedback?: string;
  submissionId: string;
}

export interface PaymentPayload {
  studentId: string;
  amount: number;
  currency: string;
  invoiceTitle: string;
  invoiceId: string;
  dueDate?: Date;
}

export interface MeetingScheduledPayload {
  participantIds: string[];
  meetingTitle: string;
  courseTitle?: string;
  startTime: Date;
  platform: string;
  meetingId: string;
}

export interface RequestUpdatePayload {
  studentId: string;
  requestType: string;
  status: string;
  note?: string;
  requestId: string;
}

export interface AnnouncementPayload {
  userIds: string[];
  title: string;
  body: string;
  announcementId: string;
}

// ─────────────────────────────────────────────────────────────────────────────
@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    @InjectRepository(NotificationEntity)
    private readonly notifRepo: Repository<NotificationEntity>,

    @InjectRepository(FcmTokenEntity)
    private readonly fcmTokenRepo: Repository<FcmTokenEntity>,

    @InjectQueue('notifications')
    private readonly notifQueue: Queue,
  ) {}

  // ── CRUD ────────────────────────────────────────────────────────────────

  async getMyNotifications(userId: string, query: GetNotificationsQueryDto) {
    const { page = 1, limit = 20, filter = 'all' } = query;
    const skip = (page - 1) * limit;

    const qb = this.notifRepo
      .createQueryBuilder('n')
      .where('n.userId = :userId', { userId })
      .orderBy('n.createdAt', 'DESC')
      .skip(skip)
      .take(limit);

    if (filter === 'unread') qb.andWhere('n.isRead = false');
    if (filter === 'read')   qb.andWhere('n.isRead = true');

    const [items, total] = await qb.getManyAndCount();
    return { items, total, page, limit, pages: Math.ceil(total / limit) };
  }

  async getUnreadCount(userId: string): Promise<number> {
    return this.notifRepo.count({ where: { userId, isRead: false } });
  }

  async markAsRead(id: string, userId: string): Promise<NotificationEntity> {
    const notif = await this.notifRepo.findOne({ where: { id, userId } });
    if (!notif) throw new NotFoundException('Notification not found');
    if (!notif.isRead) {
      notif.isRead = true;
      notif.readAt = new Date();
      await this.notifRepo.save(notif);
    }
    return notif;
  }

  async markAllAsRead(userId: string): Promise<{ updated: number }> {
    const result = await this.notifRepo
      .createQueryBuilder()
      .update()
      .set({ isRead: true, readAt: new Date() })
      .where('userId = :userId AND isRead = false', { userId })
      .execute();
    return { updated: result.affected ?? 0 };
  }

  async deleteNotification(id: string, userId: string): Promise<void> {
    const notif = await this.notifRepo.findOne({ where: { id, userId } });
    if (!notif) throw new NotFoundException('Notification not found');
    await this.notifRepo.remove(notif);
  }

  // ── FCM Tokens ──────────────────────────────────────────────────────────

  async registerFcmToken(userId: string, dto: RegisterFcmTokenDto): Promise<void> {
    const existing = await this.fcmTokenRepo.findOne({
      where: { userId, token: dto.token },
    });
    if (existing) {
      existing.isActive = true;
      existing.platform = dto.platform ?? existing.platform;
      await this.fcmTokenRepo.save(existing);
      return;
    }
    await this.fcmTokenRepo.save(
      this.fcmTokenRepo.create({ userId, token: dto.token, platform: dto.platform }),
    );
  }

  async getUserFcmTokens(userId: string): Promise<string[]> {
    const tokens = await this.fcmTokenRepo.find({
      where: { userId, isActive: true },
      select: ['token'],
    });
    return tokens.map((t) => t.token);
  }

  async deactivateFcmToken(token: string): Promise<void> {
    await this.fcmTokenRepo.update({ token }, { isActive: false });
  }

  // ── Core send method (queues jobs) ───────────────────────────────────────

  async send(dto: SendNotificationDto): Promise<NotificationEntity> {
    // 1. Persist in-app notification
    const notif = await this.notifRepo.save(
      this.notifRepo.create({
        userId:    dto.userId,
        type:      dto.type,
        title:     dto.title,
        body:      dto.body,
        actionUrl: dto.actionUrl,
        data:      dto.data,
      }),
    );

    // 2. Queue push notification
    if (dto.push !== false) {
      await this.notifQueue.add('push', {
        userId:    dto.userId,
        title:     dto.title,
        body:      dto.body,
        actionUrl: dto.actionUrl,
        data:      dto.data,
        notifId:   notif.id,
      }, { attempts: 3, backoff: { type: 'exponential', delay: 5000 } });
    }

    // 3. Queue email notification
    if (dto.email) {
      await this.notifQueue.add('email', {
        userId:    dto.userId,
        type:      dto.type,
        title:     dto.title,
        body:      dto.body,
        actionUrl: dto.actionUrl,
        data:      dto.data,
      }, { attempts: 3, backoff: { type: 'exponential', delay: 10000 } });
    }

    return notif;
  }

  async broadcast(dto: BroadcastNotificationDto): Promise<void> {
    // Chunk large broadcasts into queue jobs of 100
    const CHUNK = 100;
    for (let i = 0; i < dto.userIds.length; i += CHUNK) {
      const chunk = dto.userIds.slice(i, i + CHUNK);
      await this.notifQueue.add('broadcast', {
        userIds:   chunk,
        type:      dto.type,
        title:     dto.title,
        body:      dto.body,
        actionUrl: dto.actionUrl,
        data:      dto.data,
        push:      dto.push !== false,
        email:     dto.email ?? false,
      }, { attempts: 3, backoff: { type: 'exponential', delay: 5000 } });
    }
  }

  // ── Domain event helpers ─────────────────────────────────────────────────

  async notifyGradePosted(payload: GradePostedPayload): Promise<void> {
    await this.send({
      userId:    payload.studentId,
      type:      NotificationType.GRADE_POSTED,
      title:     `Grade Posted — ${payload.courseCode}`,
      body:      `You received ${payload.gradeLetter} (${payload.gradeNumeric}%) in ${payload.courseTitle}`,
      actionUrl: `/enrollments/my`,
      data:      { offeringId: payload.offeringId },
      push:      true,
      email:     true,
    });
  }

  async notifyAssignmentDue(payload: AssignmentDuePayload): Promise<void> {
    await this.broadcast({
      userIds:   payload.studentIds,
      type:      NotificationType.ASSIGNMENT_DUE,
      title:     `Assignment Due in ${payload.hoursUntilDue}h — ${payload.courseTitle}`,
      body:      `"${payload.assignmentTitle}" is due ${payload.dueDate.toLocaleDateString()}`,
      actionUrl: `/assignments/${payload.assignmentId}`,
      data:      { assignmentId: payload.assignmentId, offeringId: payload.offeringId },
      push:      true,
      email:     false,
    });
  }

  async notifyAssignmentGraded(payload: AssignmentGradedPayload): Promise<void> {
    const pct = Math.round((payload.pointsAwarded / payload.maxPoints) * 100);
    await this.send({
      userId:    payload.studentId,
      type:      NotificationType.ASSIGNMENT_GRADED,
      title:     `Assignment Graded — ${payload.courseTitle}`,
      body:      `"${payload.assignmentTitle}": ${payload.pointsAwarded}/${payload.maxPoints} (${pct}%)`,
      actionUrl: `/assignments/submissions/${payload.submissionId}`,
      data:      { submissionId: payload.submissionId, feedback: payload.feedback },
      push:      true,
      email:     true,
    });
  }

  async notifyPaymentDue(payload: PaymentPayload): Promise<void> {
    await this.send({
      userId:    payload.studentId,
      type:      NotificationType.PAYMENT_DUE,
      title:     `Invoice Due — ${payload.invoiceTitle}`,
      body:      `${payload.currency} ${payload.amount.toLocaleString()} due ${payload.dueDate?.toLocaleDateString() ?? ''}`,
      actionUrl: `/payments/my/invoices/${payload.invoiceId}`,
      data:      { invoiceId: payload.invoiceId },
      push:      true,
      email:     true,
    });
  }

  async notifyPaymentConfirmed(payload: PaymentPayload): Promise<void> {
    await this.send({
      userId:    payload.studentId,
      type:      NotificationType.PAYMENT_CONFIRMED,
      title:     `Payment Confirmed`,
      body:      `Your payment of ${payload.currency} ${payload.amount.toLocaleString()} for "${payload.invoiceTitle}" has been received.`,
      actionUrl: `/payments/my/invoices/${payload.invoiceId}`,
      data:      { invoiceId: payload.invoiceId },
      push:      true,
      email:     true,
    });
  }

  async notifyMeetingScheduled(payload: MeetingScheduledPayload): Promise<void> {
    const timeStr = payload.startTime.toLocaleString();
    await this.broadcast({
      userIds:   payload.participantIds,
      type:      NotificationType.MEETING_SCHEDULED,
      title:     `Meeting Scheduled${payload.courseTitle ? ` — ${payload.courseTitle}` : ''}`,
      body:      `"${payload.meetingTitle}" on ${timeStr} via ${payload.platform}`,
      actionUrl: `/meetings/${payload.meetingId}/join`,
      data:      { meetingId: payload.meetingId },
      push:      true,
      email:     true,
    });
  }

  async notifyRequestUpdate(payload: RequestUpdatePayload): Promise<void> {
    const statusLabel: Record<string, string> = {
      approved: 'Approved ✓',
      rejected: 'Rejected',
      in_review: 'Under Review',
      completed: 'Completed',
    };
    await this.send({
      userId:    payload.studentId,
      type:      NotificationType.REQUEST_UPDATE,
      title:     `Request Update — ${statusLabel[payload.status] ?? payload.status}`,
      body:      payload.note ?? `Your ${payload.requestType.replace('_', ' ')} request has been updated.`,
      actionUrl: `/student-affairs/requests/${payload.requestId}`,
      data:      { requestId: payload.requestId, status: payload.status },
      push:      true,
      email:     true,
    });
  }

  async notifyAnnouncement(payload: AnnouncementPayload): Promise<void> {
    await this.broadcast({
      userIds:   payload.userIds,
      type:      NotificationType.ANNOUNCEMENT,
      title:     payload.title,
      body:      payload.body,
      actionUrl: `/announcements/${payload.announcementId}`,
      data:      { announcementId: payload.announcementId },
      push:      true,
      email:     false,
    });
  }
}
