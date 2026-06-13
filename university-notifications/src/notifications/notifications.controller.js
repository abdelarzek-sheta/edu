"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const jwt_auth_guard_1 = require("../common/guards/jwt-auth.guard");
const current_user_decorator_1 = require("../common/decorators/current-user.decorator");
const notifications_service_1 = require("./notifications.service");
const notification_dto_1 = require("./notification.dto");
@(0, swagger_1.ApiTags)('Notifications')
@(0, swagger_1.ApiBearerAuth)('JWT-auth')
@(0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard)
@(0, common_1.Controller)('notifications')
class NotificationsController {
    notificationsService;
    constructor(notificationsService) {
        this.notificationsService = notificationsService;
    }
    @(0, common_1.Get)()
    @(0, swagger_1.ApiOperation)({ summary: 'Get my notifications (paginated)' })
    getMyNotifications(
    @(0, current_user_decorator_1.CurrentUser)('id')
    userId, 
    @(0, common_1.Query)()
    query) {
        return this.notificationsService.getMyNotifications(userId, query);
    }
    @(0, common_1.Get)('unread-count')
    @(0, swagger_1.ApiOperation)({ summary: 'Get unread notifications count' })
    getUnreadCount(
    @(0, current_user_decorator_1.CurrentUser)('id')
    userId) {
        return this.notificationsService.getUnreadCount(userId).then((count) => ({ count }));
    }
    @(0, common_1.Patch)(':id/read')
    @(0, swagger_1.ApiOperation)({ summary: 'Mark a notification as read' })
    markAsRead(
    @(0, common_1.Param)('id', common_1.ParseUUIDPipe)
    id, 
    @(0, current_user_decorator_1.CurrentUser)('id')
    userId) {
        return this.notificationsService.markAsRead(id, userId);
    }
    @(0, common_1.Patch)('read-all')
    @(0, swagger_1.ApiOperation)({ summary: 'Mark all notifications as read' })
    markAllAsRead(
    @(0, current_user_decorator_1.CurrentUser)('id')
    userId) {
        return this.notificationsService.markAllAsRead(userId);
    }
    @(0, common_1.Delete)(':id')
    @(0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT)
    @(0, swagger_1.ApiOperation)({ summary: 'Delete a notification' })
    delete(
    @(0, common_1.Param)('id', common_1.ParseUUIDPipe)
    id, 
    @(0, current_user_decorator_1.CurrentUser)('id')
    userId) {
        return this.notificationsService.deleteNotification(id, userId);
    }
    @(0, common_1.Post)('device-token')
    @(0, swagger_1.ApiOperation)({ summary: 'Register FCM device token for push notifications' })
    registerFcmToken(
    @(0, current_user_decorator_1.CurrentUser)('id')
    userId, 
    @(0, common_1.Body)()
    dto) {
        return this.notificationsService.registerFcmToken(userId, dto).then(() => ({
            message: 'Device token registered successfully',
        }));
    }
}
exports.NotificationsController = NotificationsController;
//# sourceMappingURL=notifications.controller.js.map