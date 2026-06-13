import { Process, Processor, OnQueueFailed } from '@nestjs/bull';
import { Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Job } from 'bull';
import { NotificationEntity, NotificationType } from './notification.entity';
import { FcmTokenEntity } from './fcm-token.entity';
import { FirebaseService } from '../firebase/firebase.service';
import { EmailService } from '../email/email.service';

@Processor('notifications')
export class NotificationProcessor {
  private readonly logger = new Logger(NotificationProcessor.name);

  constructor(
    @InjectRepository(NotificationEntity)
    private readonly notifRepo: Repository<NotificationEntity>,

    @InjectRepository(FcmTokenEntity)
    private readonly fcmTokenRepo: Repository<FcmTokenEntity>,

    private readonly firebaseService: FirebaseService,
    private readonly emailService: EmailService,
  ) {}

  // ── Push to single user ────────────────────────────────────────────────
  @Process('push')
  async handlePush(job: Job<{
    userId: string;
    title: string;
    body?: string;
    actionUrl?: string;
    data?: Record<string, any>;
    notifId: string;
  }>) {
    const { userId, title, body, actionUrl, data } = job.data;

    const tokens = await this.fcmTokenRepo.find({
      where: { userId, isActive: true },
    });
    if (!tokens.length) return;

    const tokenStrings = tokens.map((t) => t.token);
    const invalidTokens = await this.firebaseService.sendMulticast({
      tokens: tokenStrings,
      title,
      body,
      data: { ...(data ?? {}), actionUrl: actionUrl ?? '' },
    });

    // Deactivate invalid tokens
    if (invalidTokens.length) {
      await this.fcmTokenRepo
        .createQueryBuilder()
        .update()
        .set({ isActive: false })
        .where('token IN (:...tokens)', { tokens: invalidTokens })
        .execute();
      this.logger.warn(`Deactivated ${invalidTokens.length} invalid FCM tokens for user ${userId}`);
    }
  }

  // ── Email to single user ───────────────────────────────────────────────
  @Process('email')
  async handleEmail(job: Job<{
    userId: string;
    type: NotificationType;
    title: string;
    body?: string;
    actionUrl?: string;
    data?: Record<string, any>;
  }>) {
    const { userId, type, title, body, actionUrl, data } = job.data;
    await this.emailService.sendByType(userId, type, { title, body, actionUrl, data });
  }

  // ── Broadcast chunk ────────────────────────────────────────────────────
  @Process('broadcast')
  async handleBroadcast(job: Job<{
    userIds: string[];
    type: NotificationType;
    title: string;
    body?: string;
    actionUrl?: string;
    data?: Record<string, any>;
    push: boolean;
    email: boolean;
  }>) {
    const { userIds, type, title, body, actionUrl, data, push, email } = job.data;

    // Persist in-app notifications in bulk
    const notifs = userIds.map((userId) =>
      this.notifRepo.create({ userId, type, title, body, actionUrl, data }),
    );
    await this.notifRepo.save(notifs, { chunk: 50 });

    // Collect all FCM tokens
    if (push) {
      const tokens = await this.fcmTokenRepo
        .createQueryBuilder('t')
        .select('t.token')
        .where('t.userId IN (:...userIds) AND t.isActive = true', { userIds })
        .getMany();

      if (tokens.length) {
        const tokenStrings = tokens.map((t) => t.token);
        // FCM multicast supports up to 500 tokens per request
        for (let i = 0; i < tokenStrings.length; i += 500) {
          const chunk = tokenStrings.slice(i, i + 500);
          await this.firebaseService.sendMulticast({ tokens: chunk, title, body });
        }
      }
    }

    if (email) {
      // Queue individual email jobs to avoid blocking
      for (const userId of userIds) {
        await job.queue.add('email', { userId, type, title, body, actionUrl, data }, {
          attempts: 2,
          backoff: 10000,
          removeOnComplete: true,
        });
      }
    }
  }

  @OnQueueFailed()
  onFailed(job: Job, err: Error) {
    this.logger.error(`Job ${job.name} #${job.id} failed: ${err.message}`, err.stack);
  }
}
