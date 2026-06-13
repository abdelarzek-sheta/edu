"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const typeorm_1 = require("@nestjs/typeorm");
const bull_1 = require("@nestjs/bull");
const schedule_1 = require("@nestjs/schedule");
const notifications_module_1 = require("./notifications/notifications.module");
/**
 * Example root module showing how to wire the Notifications Service
 * into the main NestJS application. Merge these imports into your
 * existing AppModule — do not duplicate ConfigModule/TypeOrmModule
 * if already registered elsewhere.
 */
@(0, common_1.Module)({
    imports: [
        config_1.ConfigModule.forRoot({ isGlobal: true }),
        typeorm_1.TypeOrmModule.forRootAsync({
            useFactory: () => ({
                type: 'postgres',
                host: process.env.DB_HOST || 'localhost',
                port: parseInt(process.env.DB_PORT || '5432'),
                username: process.env.DB_USER || 'postgres',
                password: process.env.DB_PASSWORD || 'password123',
                database: process.env.DB_NAME || 'university_db',
                autoLoadEntities: true,
                synchronize: false,
            }),
        }),
        // Redis-backed queue for push/email jobs
        bull_1.BullModule.forRootAsync({
            useFactory: () => ({
                redis: {
                    host: process.env.REDIS_HOST || 'localhost',
                    port: parseInt(process.env.REDIS_PORT || '6379'),
                },
            }),
        }),
        // Enables @Cron() decorators used by NotificationSchedulerService
        schedule_1.ScheduleModule.forRoot(),
        notifications_module_1.NotificationsModule,
    ],
})
class AppModule {
}
exports.AppModule = AppModule;
//# sourceMappingURL=app.module.example.js.map