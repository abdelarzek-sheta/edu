"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmailModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const email_service_1 = require("./email.service");
const email_template_service_1 = require("./email-template.service");
const user_entity_1 = require("../users/user.entity");
@(0, common_1.Module)({
    imports: [typeorm_1.TypeOrmModule.forFeature([user_entity_1.UserEntity])],
    providers: [email_service_1.EmailService, email_template_service_1.EmailTemplateService],
    exports: [email_service_1.EmailService, email_template_service_1.EmailTemplateService],
})
class EmailModule {
}
exports.EmailModule = EmailModule;
//# sourceMappingURL=email.module.js.map