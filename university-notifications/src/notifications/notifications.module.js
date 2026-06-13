"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationsModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const bull_1 = require("@nestjs/bull");
const notifications_service_1 = require("./notifications.service");
const notifications_controller_1 = require("./notifications.controller");
const notification_entity_1 = require("./notification.entity");
const fcm_token_entity_1 = require("./fcm-token.entity");
const firebase_module_1 = require("../firebase/firebase.module");
const email_module_1 = require("../email/email.module");
const notification_processor_1 = require("./notification.processor");
const notification_scheduler_service_1 = require("../scheduler/notification-scheduler.service");
const assignment_entity_1 = require("../assignments/assignment.entity");
const enrollment_entity_1 = require("../enrollments/enrollment.entity");
const invoice_entity_1 = require("../payments/invoice.entity");
const meeting_entity_1 = require("../meetings/meeting.entity");
@(0, common_1.Module)({
    imports: [
        typeorm_1.TypeOrmModule.forFeature([
            notification_entity_1.NotificationEntity,
            fcm_token_entity_1.FcmTokenEntity,
            // Entities needed by NotificationSchedulerService's cron jobs.
            // In the full monorepo these come from their owning modules —
            // remove the stub copies under src/{assignments,enrollments,payments,meetings}
            // once those modules are wired in.
            assignment_entity_1.AssignmentEntity,
            enrollment_entity_1.EnrollmentEntity,
            invoice_entity_1.InvoiceEntity,
            meeting_entity_1.MeetingEntity,
        ]),
        bull_1.BullModule.registerQueue({ name: 'notifications' }),
        firebase_module_1.FirebaseModule,
        email_module_1.EmailModule,
    ],
    controllers: [notifications_controller_1.NotificationsController],
    providers: [notifications_service_1.NotificationsService, notification_processor_1.NotificationProcessor, notification_scheduler_service_1.NotificationSchedulerService],
    exports: [notifications_service_1.NotificationsService],
})
class NotificationsModule {
}
exports.NotificationsModule = NotificationsModule;
//# sourceMappingURL=notifications.module.js.map