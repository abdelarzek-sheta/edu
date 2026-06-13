"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FcmTokenEntity = void 0;
const typeorm_1 = require("typeorm");
const user_entity_1 = require("../users/user.entity");
@(0, typeorm_1.Entity)('fcm_tokens')
@(0, typeorm_1.Unique)(['userId', 'token'])
class FcmTokenEntity {
    @(0, typeorm_1.PrimaryGeneratedColumn)('uuid')
    id;
    @(0, typeorm_1.Column)({ name: 'user_id' })
    userId;
    @(0, typeorm_1.ManyToOne)(() => user_entity_1.UserEntity, { onDelete: 'CASCADE' })
    @(0, typeorm_1.JoinColumn)({ name: 'user_id' })
    user;
    @(0, typeorm_1.Column)({ type: 'text' })
    token;
    @(0, typeorm_1.Column)({ length: 20, nullable: true })
    platform;
    @(0, typeorm_1.Column)({ name: 'is_active', default: true })
    isActive;
    @(0, typeorm_1.CreateDateColumn)({ name: 'created_at', type: 'timestamptz' })
    createdAt;
}
exports.FcmTokenEntity = FcmTokenEntity;
//# sourceMappingURL=fcm-token.entity.js.map