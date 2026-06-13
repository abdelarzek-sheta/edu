"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationEntity = exports.NotificationType = void 0;
const typeorm_1 = require("typeorm");
const user_entity_1 = require("../users/user.entity");
var NotificationType;
(function (NotificationType) {
    NotificationType["GRADE_POSTED"] = "grade_posted";
    NotificationType["ASSIGNMENT_DUE"] = "assignment_due";
    NotificationType["ASSIGNMENT_GRADED"] = "assignment_graded";
    NotificationType["ENROLLMENT_CONFIRMED"] = "enrollment_confirmed";
    NotificationType["PAYMENT_DUE"] = "payment_due";
    NotificationType["PAYMENT_CONFIRMED"] = "payment_confirmed";
    NotificationType["MEETING_SCHEDULED"] = "meeting_scheduled";
    NotificationType["MESSAGE_RECEIVED"] = "message_received";
    NotificationType["REQUEST_UPDATE"] = "request_update";
    NotificationType["ANNOUNCEMENT"] = "announcement";
    NotificationType["SYSTEM"] = "system";
})(NotificationType || (exports.NotificationType = NotificationType = {}));
@(0, typeorm_1.Entity)('notifications')
@(0, typeorm_1.Index)(['userId', 'isRead'])
class NotificationEntity {
    @(0, typeorm_1.PrimaryGeneratedColumn)('uuid')
    id;
    @(0, typeorm_1.Column)({ name: 'user_id' })
    @(0, typeorm_1.Index)()
    userId;
    @(0, typeorm_1.ManyToOne)(() => user_entity_1.UserEntity, { onDelete: 'CASCADE' })
    @(0, typeorm_1.JoinColumn)({ name: 'user_id' })
    user;
    @(0, typeorm_1.Column)({ type: 'enum', enum: NotificationType, default: NotificationType.SYSTEM })
    type;
    @(0, typeorm_1.Column)({ length: 300 })
    title;
    @(0, typeorm_1.Column)({ type: 'text', nullable: true })
    body;
    @(0, typeorm_1.Column)({ name: 'image_url', length: 500, nullable: true })
    imageUrl;
    @(0, typeorm_1.Column)({ name: 'action_url', length: 500, nullable: true })
    actionUrl;
    @(0, typeorm_1.Column)({ type: 'jsonb', nullable: true })
    data;
    @(0, typeorm_1.Column)({ name: 'is_read', default: false })
    isRead;
    @(0, typeorm_1.Column)({ name: 'read_at', type: 'timestamptz', nullable: true })
    readAt;
    @(0, typeorm_1.CreateDateColumn)({ name: 'created_at', type: 'timestamptz' })
    createdAt;
}
exports.NotificationEntity = NotificationEntity;
//# sourceMappingURL=notification.entity.js.map