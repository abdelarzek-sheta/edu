"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.FirebaseService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const admin = __importStar(require("firebase-admin"));
@(0, common_1.Injectable)()
class FirebaseService {
    config;
    logger = new common_1.Logger(FirebaseService.name);
    app;
    constructor(config) {
        this.config = config;
    }
    onModuleInit() {
        if (admin.apps.length) {
            this.app = admin.apps[0];
            return;
        }
        const projectId = this.config.get('FIREBASE_PROJECT_ID');
        const clientEmail = this.config.get('FIREBASE_CLIENT_EMAIL');
        const privateKey = this.config.get('FIREBASE_PRIVATE_KEY')?.replace(/\\n/g, '\n');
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
    async sendMulticast(opts) {
        if (!this.app || !opts.tokens.length)
            return [];
        const message = {
            tokens: opts.tokens,
            notification: {
                title: opts.title,
                body: opts.body,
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
            const invalidTokens = [];
            response.responses.forEach((res, idx) => {
                if (!res.success) {
                    const code = res.error?.code;
                    if (code === 'messaging/invalid-registration-token' ||
                        code === 'messaging/registration-token-not-registered') {
                        invalidTokens.push(opts.tokens[idx]);
                    }
                    else {
                        this.logger.warn(`FCM error for token[${idx}]: ${res.error?.message}`);
                    }
                }
            });
            this.logger.log(`FCM multicast: ${response.successCount} sent, ${response.failureCount} failed`);
            return invalidTokens;
        }
        catch (err) {
            this.logger.error('FCM sendMulticast failed', err);
            return [];
        }
    }
    /** Send to a topic (e.g. 'all_students', 'dept_cs') */
    async sendToTopic(opts) {
        if (!this.app)
            return null;
        const message = {
            topic: opts.topic,
            notification: {
                title: opts.title,
                body: opts.body,
                imageUrl: opts.imageUrl,
            },
            data: opts.data ?? {},
            android: { priority: 'high' },
            apns: { payload: { aps: { sound: 'default' } } },
        };
        try {
            const msgId = await admin.messaging(this.app).send(message);
            this.logger.log(`FCM topic "${opts.topic}" sent: ${msgId}`);
            return msgId;
        }
        catch (err) {
            this.logger.error(`FCM topic send failed: ${err.message}`);
            return null;
        }
    }
    /** Subscribe tokens to a topic */
    async subscribeToTopic(tokens, topic) {
        if (!this.app || !tokens.length)
            return;
        try {
            await admin.messaging(this.app).subscribeToTopic(tokens, topic);
        }
        catch (err) {
            this.logger.error(`FCM subscribeToTopic failed: ${err.message}`);
        }
    }
    /** Unsubscribe tokens from a topic */
    async unsubscribeFromTopic(tokens, topic) {
        if (!this.app || !tokens.length)
            return;
        try {
            await admin.messaging(this.app).unsubscribeFromTopic(tokens, topic);
        }
        catch (err) {
            this.logger.error(`FCM unsubscribeFromTopic failed: ${err.message}`);
        }
    }
}
exports.FirebaseService = FirebaseService;
//# sourceMappingURL=firebase.service.js.map