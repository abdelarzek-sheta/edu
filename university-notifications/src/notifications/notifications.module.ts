import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullModule } from '@nestjs/bull';
import { NotificationsService } from './notifications.service';
import { NotificationsController } from './notifications.controller';
import { NotificationEntity } from './notification.entity';
import { FcmTokenEntity } from './fcm-token.entity';
import { FirebaseModule } from '../firebase/firebase.module';
import { EmailModule } from '../email/email.module';
import { NotificationProcessor } from './notification.processor';
import { NotificationSchedulerService } from '../scheduler/notification-scheduler.service';
import { AssignmentEntity } from '../assignments/assignment.entity';
import { EnrollmentEntity } from '../enrollments/enrollment.entity';
import { InvoiceEntity } from '../payments/invoice.entity';
import { MeetingEntity } from '../meetings/meeting.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      NotificationEntity,
      FcmTokenEntity,
      // Entities needed by NotificationSchedulerService's cron jobs.
      // In the full monorepo these come from their owning modules —
      // remove the stub copies under src/{assignments,enrollments,payments,meetings}
      // once those modules are wired in.
      AssignmentEntity,
      EnrollmentEntity,
      InvoiceEntity,
      MeetingEntity,
    ]),
    BullModule.registerQueue({ name: 'notifications' }),
    FirebaseModule,
    EmailModule,
  ],
  controllers: [NotificationsController],
  providers: [NotificationsService, NotificationProcessor, NotificationSchedulerService],
  exports: [NotificationsService],
})
export class NotificationsModule {}
