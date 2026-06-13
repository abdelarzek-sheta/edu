import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as admin from 'firebase-admin';

export interface SendMulticastOptions {
  tokens: string[];
  title: string;
  body?: string;
  imageUrl?: string;
  data?: Record<string, string>;
}

export interface SendTopicOptions {
  topic: string;
  title: string;
  body?: string;
  imageUrl?: string;
  data?: Record<string, string>;
}

@Injectable()
export class FirebaseService implements OnModuleInit {
  private readonly logger = new Logger(FirebaseService.name);
  private app: admin.app.App;

  constructor(private readonly config: ConfigService) {}

  onModuleInit() {
    if (admin.apps.length) {
      this.app = admin.apps[0]!;
      return;
    }

    const projectId     = this.config.get<string>('FIREBASE_PROJECT_ID');
    const clientEmail   = this.config.get<string>('FIREBASE_CLIENT_EMAIL');
    const privateKey    = this.config.get<string>('FIREBASE_PRIVATE_KEY')?.replace(/\\n/g, '\n');

    if (!projectId || !clientEmail || !privateKey) {
      this.logger.warn('Firebase credentials not configured — push notifications disabled');
      return;
    }

    this.app = admin.initializeApp({
      credential: admin.credential.cert({ projectId, clientEmail, privateKey }),
    });

    this.logger.log(`Firebase initialized for project: ${projectId}`);
  }

  /**
   * Send push to up to 500 FCM tokens at once.
   * Returns the list of invalid tokens that should be deactivated.
   */
  async sendMulticast(opts: SendMulticastOptions): Promise<string[]> {
    if (!this.app || !opts.tokens.length) return [];

    const message: admin.messaging.MulticastMessage = {
      tokens: opts.tokens,
      notification: {
        title: opts.title,
        body:  opts.body,
        imageUrl: opts.imageUrl,
      },
      data: opts.data ?? {},
      android: {
        priority: 'high',
        notification: {
          sound: 'default',
          clickAction: 'FLUTTER_NOTIFICATION_CLICK',
        },
      },
      apns: {
        payload: {
          aps: {
            sound: 'default',
            badge: 1,
          },
        },
      },
      webpush: {
        notification: {
          icon: '/icons/icon-192x192.png',
          badge: '/icons/badge-72x72.png',
          requireInteraction: false,
        },
        fcmOptions: {
          link: opts.data?.actionUrl,
        },
      },
    };

    try {
      const response = await admin.messaging(this.app).sendEachForMulticast(message);

      const invalidTokens: string[] = [];
      response.responses.forEach((res, idx) => {
        if (!res.success) {
          const code = res.error?.code;
          if (
            code === 'messaging/invalid-registration-token' ||
            code === 'messaging/registration-token-not-registered'
          ) {
            invalidTokens.push(opts.tokens[idx]);
          } else {
            this.logger.warn(`FCM error for token[${idx}]: ${res.error?.message}`);
          }
        }
      });

      this.logger.log(
        `FCM multicast: ${response.successCount} sent, ${response.failureCount} failed`,
      );
      return invalidTokens;
    } catch (err) {
      this.logger.error('FCM sendMulticast failed', err);
      return [];
    }
  }

  /** Send to a topic (e.g. 'all_students', 'dept_cs') */
  async sendToTopic(opts: SendTopicOptions): Promise<string | null> {
    if (!this.app) return null;

    const message: admin.messaging.Message = {
      topic: opts.topic,
      notification: {
        title: opts.title,
        body:  opts.body,
        imageUrl: opts.imageUrl,
      },
      data: opts.data ?? {},
      android: { priority: 'high' },
      apns:    { payload: { aps: { sound: 'default' } } },
    };

    try {
      const msgId = await admin.messaging(this.app).send(message);
      this.logger.log(`FCM topic "${opts.topic}" sent: ${msgId}`);
      return msgId;
    } catch (err) {
      this.logger.error(`FCM topic send failed: ${err.message}`);
      return null;
    }
  }

  /** Subscribe tokens to a topic */
  async subscribeToTopic(tokens: string[], topic: string): Promise<void> {
    if (!this.app || !tokens.length) return;
    try {
      await admin.messaging(this.app).subscribeToTopic(tokens, topic);
    } catch (err) {
      this.logger.error(`FCM subscribeToTopic failed: ${err.message}`);
    }
  }

  /** Unsubscribe tokens from a topic */
  async unsubscribeFromTopic(tokens: string[], topic: string): Promise<void> {
    if (!this.app || !tokens.length) return;
    try {
      await admin.messaging(this.app).unsubscribeFromTopic(tokens, topic);
    } catch (err) {
      this.logger.error(`FCM unsubscribeFromTopic failed: ${err.message}`);
    }
  }
}
