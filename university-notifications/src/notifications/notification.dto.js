"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GetNotificationsQueryDto = exports.RegisterFcmTokenDto = exports.BroadcastNotificationDto = exports.SendNotificationDto = void 0;
const class_validator_1 = require("class-validator");
const swagger_1 = require("@nestjs/swagger");
const notification_entity_1 = require("./notification.entity");
// ── Send to one user ──────────────────────────────────────────────────────
class SendNotificationDto {
    @(0, swagger_1.ApiProperty)()
    @(0, class_validator_1.IsUUID)()
    userId;
    @(0, swagger_1.ApiProperty)({ enum: notification_entity_1.NotificationType })
    @(0, class_validator_1.IsEnum)(notification_entity_1.NotificationType)
    type;
    @(0, swagger_1.ApiProperty)()
    @(0, class_validator_1.IsString)()
    title;
    @(0, swagger_1.ApiPropertyOptional)()
    @(0, class_validator_1.IsString)()
    @(0, class_validator_1.IsOptional)()
    body;
    @(0, swagger_1.ApiPropertyOptional)()
    @(0, class_validator_1.IsString)()
    @(0, class_validator_1.IsOptional)()
    actionUrl;
    @(0, swagger_1.ApiPropertyOptional)()
    @(0, class_validator_1.IsObject)()
    @(0, class_validator_1.IsOptional)()
    data;
    /** If true, also send FCM push + email */
    @(0, swagger_1.ApiPropertyOptional)({ default: true })
    @(0, class_validator_1.IsOptional)()
    push;
    @(0, swagger_1.ApiPropertyOptional)({ default: false })
    @(0, class_validator_1.IsOptional)()
    email;
}
exports.SendNotificationDto = SendNotificationDto;
// ── Broadcast to multiple users ───────────────────────────────────────────
class BroadcastNotificationDto {
    @(0, swagger_1.ApiProperty)({ type: [String] })
    @(0, class_validator_1.IsArray)()
    @(0, class_validator_1.IsUUID)('4', { each: true })
    userIds;
    @(0, swagger_1.ApiProperty)({ enum: notification_entity_1.NotificationType })
    @(0, class_validator_1.IsEnum)(notification_entity_1.NotificationType)
    type;
    @(0, swagger_1.ApiProperty)()
    @(0, class_validator_1.IsString)()
    title;
    @(0, swagger_1.ApiPropertyOptional)()
    @(0, class_validator_1.IsString)()
    @(0, class_validator_1.IsOptional)()
    body;
    @(0, swagger_1.ApiPropertyOptional)()
    @(0, class_validator_1.IsString)()
    @(0, class_validator_1.IsOptional)()
    actionUrl;
    @(0, swagger_1.ApiPropertyOptional)()
    @(0, class_validator_1.IsObject)()
    @(0, class_validator_1.IsOptional)()
    data;
    @(0, swagger_1.ApiPropertyOptional)({ default: true })
    @(0, class_validator_1.IsOptional)()
    push;
    @(0, swagger_1.ApiPropertyOptional)({ default: false })
    @(0, class_validator_1.IsOptional)()
    email;
}
exports.BroadcastNotificationDto = BroadcastNotificationDto;
// ── Register FCM token ────────────────────────────────────────────────────
class RegisterFcmTokenDto {
    @(0, swagger_1.ApiProperty)()
    @(0, class_validator_1.IsString)()
    token;
    @(0, swagger_1.ApiPropertyOptional)({ enum: ['android', 'ios', 'web'] })
    @(0, class_validator_1.IsOptional)()
    platform;
}
exports.RegisterFcmTokenDto = RegisterFcmTokenDto;
// ── Query params ──────────────────────────────────────────────────────────
class GetNotificationsQueryDto {
    @(0, swagger_1.ApiPropertyOptional)({ default: 1 })
    @(0, class_validator_1.IsOptional)()
    page = 1;
    @(0, swagger_1.ApiPropertyOptional)({ default: 20 })
    @(0, class_validator_1.IsOptional)()
    limit = 20;
    @(0, swagger_1.ApiPropertyOptional)({ enum: ['all', 'unread', 'read'], default: 'all' })
    @(0, class_validator_1.IsOptional)()
    filter = 'all';
}
exports.GetNotificationsQueryDto = GetNotificationsQueryDto;
//# sourceMappingURL=notification.dto.js.map