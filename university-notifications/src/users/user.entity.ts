import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

export enum UserRole {
  SUPER_ADMIN     = 'super_admin',
  FACULTY_DEAN    = 'faculty_dean',
  DEPT_HEAD       = 'dept_head',
  PROFESSOR       = 'professor',
  ASSISTANT_PROF  = 'assistant_prof',
  LECTURER        = 'lecturer',
  TEACHING_ASST   = 'teaching_asst',
  STUDENT_AFFAIRS = 'student_affairs',
  ACCOUNTANT      = 'accountant',
  IT_SUPPORT      = 'it_support',
  STUDENT         = 'student',
}

/**
 * NOTE: This is a trimmed-down stub of the `users` table for the
 * Notifications Service. The full entity (with relations to
 * department, enrollments, etc.) lives in the Users module.
 */
@Entity('users')
export class UserEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  email: string;

  @Column({ name: 'password_hash', select: false })
  passwordHash: string;

  @Column({ type: 'enum', enum: UserRole, default: UserRole.STUDENT })
  role: UserRole;

  @Column({ name: 'first_name' })
  firstName: string;

  @Column({ name: 'last_name' })
  lastName: string;

  @Column({ name: 'student_code', nullable: true })
  studentCode: string;

  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  @Column({ name: 'is_email_verified', default: false })
  isEmailVerified: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
