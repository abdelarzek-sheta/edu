"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserEntity = exports.UserRole = void 0;
const typeorm_1 = require("typeorm");
var UserRole;
(function (UserRole) {
    UserRole["SUPER_ADMIN"] = "super_admin";
    UserRole["FACULTY_DEAN"] = "faculty_dean";
    UserRole["DEPT_HEAD"] = "dept_head";
    UserRole["PROFESSOR"] = "professor";
    UserRole["ASSISTANT_PROF"] = "assistant_prof";
    UserRole["LECTURER"] = "lecturer";
    UserRole["TEACHING_ASST"] = "teaching_asst";
    UserRole["STUDENT_AFFAIRS"] = "student_affairs";
    UserRole["ACCOUNTANT"] = "accountant";
    UserRole["IT_SUPPORT"] = "it_support";
    UserRole["STUDENT"] = "student";
})(UserRole || (exports.UserRole = UserRole = {}));
/**
 * NOTE: This is a trimmed-down stub of the `users` table for the
 * Notifications Service. The full entity (with relations to
 * department, enrollments, etc.) lives in the Users module.
 */
@(0, typeorm_1.Entity)('users')
class UserEntity {
    @(0, typeorm_1.PrimaryGeneratedColumn)('uuid')
    id;
    @(0, typeorm_1.Column)({ unique: true })
    email;
    @(0, typeorm_1.Column)({ name: 'password_hash', select: false })
    passwordHash;
    @(0, typeorm_1.Column)({ type: 'enum', enum: UserRole, default: UserRole.STUDENT })
    role;
    @(0, typeorm_1.Column)({ name: 'first_name' })
    firstName;
    @(0, typeorm_1.Column)({ name: 'last_name' })
    lastName;
    @(0, typeorm_1.Column)({ name: 'student_code', nullable: true })
    studentCode;
    @(0, typeorm_1.Column)({ name: 'is_active', default: true })
    isActive;
    @(0, typeorm_1.Column)({ name: 'is_email_verified', default: false })
    isEmailVerified;
    @(0, typeorm_1.CreateDateColumn)({ name: 'created_at', type: 'timestamptz' })
    createdAt;
    @(0, typeorm_1.UpdateDateColumn)({ name: 'updated_at', type: 'timestamptz' })
    updatedAt;
}
exports.UserEntity = UserEntity;
//# sourceMappingURL=user.entity.js.map