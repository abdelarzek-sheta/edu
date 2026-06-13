import { NotificationsService } from './notifications.service';
import { GetNotificationsQueryDto, RegisterFcmTokenDto } from './notification.dto';
export declare class NotificationsController {
    private readonly notificationsService;
    constructor(notificationsService: NotificationsService);
    getMyNotifications(userId: string, query: GetNotificationsQueryDto): Promise<{
        items: import("./notification.entity").NotificationEntity[];
        total: number;
        page: number;
        limit: number;
        pages: number;
    }>;
    getUnreadCount(userId: string): Promise<{
        count: number;
    }>;
    markAsRead(id: string, userId: string): Promise<import("./notification.entity").NotificationEntity>;
    markAllAsRead(userId: string): Promise<{
        updated: number;
    }>;
    delete(id: string, userId: string): Promise<void>;
    registerFcmToken(userId: string, dto: RegisterFcmTokenDto): Promise<{
        message: string;
    }>;
}
//# sourceMappingURL=notifications.controller.d.ts.map