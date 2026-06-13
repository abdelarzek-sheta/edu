import { UserEntity } from '../users/user.entity';
export declare enum NotificationType {
    GRADE_POSTED = "grade_posted",
    ASSIGNMENT_DUE = "assignment_due",
    ASSIGNMENT_GRADED = "assignment_graded",
    ENROLLMENT_CONFIRMED = "enrollment_confirmed",
    PAYMENT_DUE = "payment_due",
    PAYMENT_CONFIRMED = "payment_confirmed",
    MEETING_SCHEDULED = "meeting_scheduled",
    MESSAGE_RECEIVED = "message_received",
    REQUEST_UPDATE = "request_update",
    ANNOUNCEMENT = "announcement",
    SYSTEM = "system"
}
export declare class NotificationEntity {
    id: string;
    userId: string;
    user: UserEntity;
    type: NotificationType;
    title: string;
    body: string;
    imageUrl: string;
    actionUrl: string;
    data: Record<string, any>;
    isRead: boolean;
    readAt: Date;
    createdAt: Date;
}
//# sourceMappingURL=notification.entity.d.ts.map