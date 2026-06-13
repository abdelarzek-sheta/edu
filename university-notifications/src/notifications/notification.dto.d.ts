import { NotificationType } from './notification.entity';
export declare class SendNotificationDto {
    userId: string;
    type: NotificationType;
    title: string;
    body?: string;
    actionUrl?: string;
    data?: Record<string, any>;
    /** If true, also send FCM push + email */
    push?: boolean;
    email?: boolean;
}
export declare class BroadcastNotificationDto {
    userIds: string[];
    type: NotificationType;
    title: string;
    body?: string;
    actionUrl?: string;
    data?: Record<string, any>;
    push?: boolean;
    email?: boolean;
}
export declare class RegisterFcmTokenDto {
    token: string;
    platform?: 'android' | 'ios' | 'web';
}
export declare class GetNotificationsQueryDto {
    page?: number;
    limit?: number;
    filter?: 'all' | 'unread' | 'read';
}
//# sourceMappingURL=notification.dto.d.ts.map