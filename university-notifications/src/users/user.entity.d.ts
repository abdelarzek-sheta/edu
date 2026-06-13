export declare enum UserRole {
    SUPER_ADMIN = "super_admin",
    FACULTY_DEAN = "faculty_dean",
    DEPT_HEAD = "dept_head",
    PROFESSOR = "professor",
    ASSISTANT_PROF = "assistant_prof",
    LECTURER = "lecturer",
    TEACHING_ASST = "teaching_asst",
    STUDENT_AFFAIRS = "student_affairs",
    ACCOUNTANT = "accountant",
    IT_SUPPORT = "it_support",
    STUDENT = "student"
}
/**
 * NOTE: This is a trimmed-down stub of the `users` table for the
 * Notifications Service. The full entity (with relations to
 * department, enrollments, etc.) lives in the Users module.
 */
export declare class UserEntity {
    id: string;
    email: string;
    passwordHash: string;
    role: UserRole;
    firstName: string;
    lastName: string;
    studentCode: string;
    isActive: boolean;
    isEmailVerified: boolean;
    createdAt: Date;
    updatedAt: Date;
}
//# sourceMappingURL=user.entity.d.ts.map