"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationProcessor = void 0;
const bull_1 = require("@nestjs/bull");
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const bull_2 = require("bull");
const notification_entity_1 = require("./notification.entity");
const fcm_token_entity_1 = require("./fcm-token.entity");
const firebase_service_1 = require("../firebase/firebase.service");
const email_service_1 = require("../email/email.service");
@(0, bull_1.Processor)('notifications')
class NotificationProcessor {
    notifRepo;
    fcmTokenRepo;
    firebaseService;
    emailService;
    logger = new common_1.Logger(NotificationProcessor.name);
    constructor(
    @(0, typeorm_1.InjectRepository)(notification_entity_1.NotificationEntity)
    notifRepo, 
    @(0, typeorm_1.InjectRepository)(fcm_token_entity_1.FcmTokenEntity)
    fcmTokenRepo, firebaseService, emailService) {
        this.notifRepo = notifRepo;
        this.fcmTokenRepo = fcmTokenRepo;
        this.firebaseService = firebaseService;
        this.emailService = emailService;
    }
    // ── Push to single user ────────────────────────────────────────────────
    @(0, bull_1.Process)('push')
    async handlePush(job) {
        const { userId, title, body, actionUrl, data } = job.data;
        const tokens = await this.fcmTokenRepo.find({
            where: { userId, isActive: true },
        });
        if (!tokens.length)
            return;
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
    @(0, bull_1.Process)('email')
    async handleEmail(job) {
        const { userId, type, title, body, actionUrl, data } = job.data;
        await this.emailService.sendByType(userId, type, { title, body, actionUrl, data });
    }
    // ── Broadcast chunk ────────────────────────────────────────────────────
    @(0, bull_1.Process)('broadcast')
    async handleBroadcast(job) {
        const { userIds, type, title, body, actionUrl, data, push, email } = job.data;
        // Persist in-app notifications in bulk
        const notifs = userIds.map((userId) => this.notifRepo.create({ userId, type, title, body, actionUrl, data }));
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
    @(0, bull_1.OnQueueFailed)()
    onFailed(job, err) {
        this.logger.error(`Job ${job.name} #${job.id} failed: ${err.message}`, err.stack);
    }
}
exports.NotificationProcessor = NotificationProcessor;
//# sourceMappingURL=notification.processor.js.map