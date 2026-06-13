import { ConfigService } from '@nestjs/config';
import { Repository } from 'typeorm';
import { UserEntity } from '../users/user.entity';
import { NotificationType } from '../notifications/notification.entity';
import { EmailTemplateService } from './email-template.service';
export interface SendEmailOptions {
    to: string;
    subject: string;
    html: string;
    text?: string;
}
export declare class EmailService {
    private readonly config;
    private readonly templates;
    private readonly userRepo;
    private readonly logger;
    private transporter;
    constructor(config: ConfigService, templates: EmailTemplateService, userRepo: Repository<UserEntity>);
    send(opts: SendEmailOptions): Promise<void>;
    /** Look up user email + name, then render the right template */
    sendByType(userId: string, type: NotificationType, ctx: {
        title: string;
        body?: string;
        actionUrl?: string;
        data?: Record<string, any>;
    }): Promise<void>;
}
//# sourceMappingURL=email.service.d.ts.map