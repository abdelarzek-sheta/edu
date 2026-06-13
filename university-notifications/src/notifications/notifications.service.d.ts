import { Repository } from 'typeorm';
import { Queue } from 'bull';
import { NotificationEntity } from './notification.entity';
import { FcmTokenEntity } from './fcm-token.entity';
import { SendNotificationDto, BroadcastNotificationDto, RegisterFcmTokenDto, GetNotificationsQueryDto } from './notification.dto';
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
export declare class NotificationsService {
    private readonly notifRepo;
    private readonly fcmTokenRepo;
    private readonly notifQueue;
    private readonly logger;
    constructor(notifRepo: Repository<NotificationEntity>, fcmTokenRepo: Repository<FcmTokenEntity>, notifQueue: Queue);
    getMyNotifications(userId: string, query: GetNotificationsQueryDto): Promise<{
        items: NotificationEntity[];
        total: number;
        page: number;
        limit: number;
        pages: number;
    }>;
    getUnreadCount(userId: string): Promise<number>;
    markAsRead(id: string, userId: string): Promise<NotificationEntity>;
    markAllAsRead(userId: string): Promise<{
        updated: number;
    }>;
    deleteNotification(id: string, userId: string): Promise<void>;
    registerFcmToken(userId: string, dto: RegisterFcmTokenDto): Promise<void>;
    getUserFcmTokens(userId: string): Promise<string[]>;
    deactivateFcmToken(token: string): Promise<void>;
    send(dto: SendNotificationDto): Promise<NotificationEntity>;
    broadcast(dto: BroadcastNotificationDto): Promise<void>;
    notifyGradePosted(payload: GradePostedPayload): Promise<void>;
    notifyAssignmentDue(payload: AssignmentDuePayload): Promise<void>;
    notifyAssignmentGraded(payload: AssignmentGradedPayload): Promise<void>;
    notifyPaymentDue(payload: PaymentPayload): Promise<void>;
    notifyPaymentConfirmed(payload: PaymentPayload): Promise<void>;
    notifyMeetingScheduled(payload: MeetingScheduledPayload): Promise<void>;
    notifyRequestUpdate(payload: RequestUpdatePayload): Promise<void>;
    notifyAnnouncement(payload: AnnouncementPayload): Promise<void>;
}
//# sourceMappingURL=notifications.service.d.ts.map