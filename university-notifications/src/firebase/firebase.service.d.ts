import { OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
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
export declare class FirebaseService implements OnModuleInit {
    private readonly config;
    private readonly logger;
    private app;
    constructor(config: ConfigService);
    onModuleInit(): void;
    /**
     * Send push to up to 500 FCM tokens at once.
     * Returns the list of invalid tokens that should be deactivated.
     */
    sendMulticast(opts: SendMulticastOptions): Promise<string[]>;
    /** Send to a topic (e.g. 'all_students', 'dept_cs') */
    sendToTopic(opts: SendTopicOptions): Promise<string | null>;
    /** Subscribe tokens to a topic */
    subscribeToTopic(tokens: string[], topic: string): Promise<void>;
    /** Unsubscribe tokens from a topic */
    unsubscribeFromTopic(tokens: string[], topic: string): Promise<void>;
}
//# sourceMappingURL=firebase.service.d.ts.map