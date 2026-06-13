import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullModule } from '@nestjs/bull';
import { ScheduleModule } from '@nestjs/schedule';
import { NotificationsModule } from './notifications/notifications.module';

/**
 * Example root module showing how to wire the Notifications Service
 * into the main NestJS application. Merge these imports into your
 * existing AppModule — do not duplicate ConfigModule/TypeOrmModule
 * if already registered elsewhere.
 */
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),

    TypeOrmModule.forRootAsync({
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
    BullModule.forRootAsync({
      useFactory: () => ({
        redis: {
          host: process.env.REDIS_HOST || 'localhost',
          port: parseInt(process.env.REDIS_PORT || '6379'),
        },
      }),
    }),

    // Enables @Cron() decorators used by NotificationSchedulerService
    ScheduleModule.forRoot(),

    NotificationsModule,
  ],
})
export class AppModule {}
