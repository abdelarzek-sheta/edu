import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as nodemailer from 'nodemailer';
import { UserEntity } from '../users/user.entity';
import { NotificationType } from '../notifications/notification.entity';
import { EmailTemplateService } from './email-template.service';

export interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private transporter: nodemailer.Transporter;

  constructor(
    private readonly config: ConfigService,
    private readonly templates: EmailTemplateService,

    @InjectRepository(UserEntity)
    private readonly userRepo: Repository<UserEntity>,
  ) {
    this.transporter = nodemailer.createTransport({
      host:   this.config.get<string>('SMTP_HOST', 'smtp.sendgrid.net'),
      port:   this.config.get<number>('SMTP_PORT', 587),
      secure: this.config.get<boolean>('SMTP_SECURE', false),
      auth: {
        user: this.config.get<string>('SMTP_USER'),
        pass: this.config.get<string>('SMTP_PASS'),
      },
    });
  }

  async send(opts: SendEmailOptions): Promise<void> {
    try {
      await this.transporter.sendMail({
        from:    `"${this.config.get('MAIL_FROM_NAME', 'University System')}" <${this.config.get('MAIL_FROM_ADDRESS', 'noreply@university.edu')}>`,
        to:      opts.to,
        subject: opts.subject,
        html:    opts.html,
        text:    opts.text,
      });
      this.logger.log(`Email sent to ${opts.to}: "${opts.subject}"`);
    } catch (err) {
      this.logger.error(`Email send failed to ${opts.to}: ${err.message}`);
      throw err;
    }
  }

  /** Look up user email + name, then render the right template */
  async sendByType(
    userId: string,
    type: NotificationType,
    ctx: {
      title: string;
      body?: string;
      actionUrl?: string;
      data?: Record<string, any>;
    },
  ): Promise<void> {
    const user = await this.userRepo.findOne({
      where: { id: userId },
      select: ['id', 'email', 'firstName', 'lastName', 'isActive'],
    });

    if (!user || !user.isActive) return;

    const appUrl = this.config.get<string>('FRONTEND_URL', 'https://university.edu');
    const fullName = `${user.firstName} ${user.lastName}`;
    const actionUrl = ctx.actionUrl ? `${appUrl}${ctx.actionUrl}` : appUrl;

    let html: string;
    let subject = ctx.title;

    switch (type) {
      case NotificationType.GRADE_POSTED:
        html = this.templates.gradePosted({ fullName, ...ctx.data, actionUrl });
        break;

      case NotificationType.ASSIGNMENT_DUE:
        html = this.templates.assignmentDue({ fullName, ...ctx.data, actionUrl });
        break;

      case NotificationType.ASSIGNMENT_GRADED:
        html = this.templates.assignmentGraded({ fullName, ...ctx.data, actionUrl });
        break;

      case NotificationType.PAYMENT_DUE:
        html = this.templates.paymentDue({ fullName, ...ctx.data, actionUrl });
        break;

      case NotificationType.PAYMENT_CONFIRMED:
        html = this.templates.paymentConfirmed({ fullName, ...ctx.data, actionUrl });
        break;

      case NotificationType.MEETING_SCHEDULED:
        html = this.templates.meetingScheduled({ fullName, ...ctx.data, actionUrl });
        break;

      case NotificationType.REQUEST_UPDATE:
        html = this.templates.requestUpdate({ fullName, ...ctx.data, actionUrl });
        break;

      default:
        html = this.templates.generic({ fullName, title: ctx.title, body: ctx.body, actionUrl });
    }

    await this.send({ to: user.email, subject, html });
  }
}
