import { Repository } from 'typeorm';
import { Job } from 'bull';
import { NotificationEntity, NotificationType } from './notification.entity';
import { FcmTokenEntity } from './fcm-token.entity';
import { FirebaseService } from '../firebase/firebase.service';
import { EmailService } from '../email/email.service';
export declare class NotificationProcessor {
    private readonly notifRepo;
    private readonly fcmTokenRepo;
    private readonly firebaseService;
    private readonly emailService;
    private readonly logger;
    constructor(notifRepo: Repository<NotificationEntity>, fcmTokenRepo: Repository<FcmTokenEntity>, firebaseService: FirebaseService, emailService: EmailService);
    handlePush(job: Job<{
        userId: string;
        title: string;
        body?: string;
        actionUrl?: string;
        data?: Record<string, any>;
        notifId: string;
    }>): Promise<void>;
    handleEmail(job: Job<{
        userId: string;
        type: NotificationType;
        title: string;
        body?: string;
        actionUrl?: string;
        data?: Record<string, any>;
    }>): Promise<void>;
    handleBroadcast(job: Job<{
        userIds: string[];
        type: NotificationType;
        title: string;
        body?: string;
        actionUrl?: string;
        data?: Record<string, any>;
        push: boolean;
        email: boolean;
    }>): Promise<void>;
    onFailed(job: Job, err: Error): void;
}
//# sourceMappingURL=notification.processor.d.ts.map