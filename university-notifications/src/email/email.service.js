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
exports.EmailService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const nodemailer = __importStar(require("nodemailer"));
const user_entity_1 = require("../users/user.entity");
const notification_entity_1 = require("../notifications/notification.entity");
const email_template_service_1 = require("./email-template.service");
@(0, common_1.Injectable)()
class EmailService {
    config;
    templates;
    userRepo;
    logger = new common_1.Logger(EmailService.name);
    transporter;
    constructor(config, templates, 
    @(0, typeorm_1.InjectRepository)(user_entity_1.UserEntity)
    userRepo) {
        this.config = config;
        this.templates = templates;
        this.userRepo = userRepo;
        this.transporter = nodemailer.createTransport({
            host: this.config.get('SMTP_HOST', 'smtp.sendgrid.net'),
            port: this.config.get('SMTP_PORT', 587),
            secure: this.config.get('SMTP_SECURE', false),
            auth: {
                user: this.config.get('SMTP_USER'),
                pass: this.config.get('SMTP_PASS'),
            },
        });
    }
    async send(opts) {
        try {
            await this.transporter.sendMail({
                from: `"${this.config.get('MAIL_FROM_NAME', 'University System')}" <${this.config.get('MAIL_FROM_ADDRESS', 'noreply@university.edu')}>`,
                to: opts.to,
                subject: opts.subject,
                html: opts.html,
                text: opts.text,
            });
            this.logger.log(`Email sent to ${opts.to}: "${opts.subject}"`);
        }
        catch (err) {
            this.logger.error(`Email send failed to ${opts.to}: ${err.message}`);
            throw err;
        }
    }
    /** Look up user email + name, then render the right template */
    async sendByType(userId, type, ctx) {
        const user = await this.userRepo.findOne({
            where: { id: userId },
            select: ['id', 'email', 'firstName', 'lastName', 'isActive'],
        });
        if (!user || !user.isActive)
            return;
        const appUrl = this.config.get('FRONTEND_URL', 'https://university.edu');
        const fullName = `${user.firstName} ${user.lastName}`;
        const actionUrl = ctx.actionUrl ? `${appUrl}${ctx.actionUrl}` : appUrl;
        let html;
        let subject = ctx.title;
        switch (type) {
            case notification_entity_1.NotificationType.GRADE_POSTED:
                html = this.templates.gradePosted({ fullName, ...ctx.data, actionUrl });
                break;
            case notification_entity_1.NotificationType.ASSIGNMENT_DUE:
                html = this.templates.assignmentDue({ fullName, ...ctx.data, actionUrl });
                break;
            case notification_entity_1.NotificationType.ASSIGNMENT_GRADED:
                html = this.templates.assignmentGraded({ fullName, ...ctx.data, actionUrl });
                break;
            case notification_entity_1.NotificationType.PAYMENT_DUE:
                html = this.templates.paymentDue({ fullName, ...ctx.data, actionUrl });
                break;
            case notification_entity_1.NotificationType.PAYMENT_CONFIRMED:
                html = this.templates.paymentConfirmed({ fullName, ...ctx.data, actionUrl });
                break;
            case notification_entity_1.NotificationType.MEETING_SCHEDULED:
                html = this.templates.meetingScheduled({ fullName, ...ctx.data, actionUrl });
                break;
            case notification_entity_1.NotificationType.REQUEST_UPDATE:
                html = this.templates.requestUpdate({ fullName, ...ctx.data, actionUrl });
                break;
            default:
                html = this.templates.generic({ fullName, title: ctx.title, body: ctx.body, actionUrl });
        }
        await this.send({ to: user.email, subject, html });
    }
}
exports.EmailService = EmailService;
//# sourceMappingURL=email.service.js.map