import { UserEntity } from '../users/user.entity';
export declare class FcmTokenEntity {
    id: string;
    userId: string;
    user: UserEntity;
    token: string;
    platform: 'android' | 'ios' | 'web';
    isActive: boolean;
    createdAt: Date;
}
//# sourceMappingURL=fcm-token.entity.d.ts.map