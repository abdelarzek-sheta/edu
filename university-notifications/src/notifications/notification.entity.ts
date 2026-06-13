import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn,
  ManyToOne, JoinColumn, Index,
} from 'typeorm';
import { UserEntity } from '../users/user.entity';

export enum NotificationType {
  GRADE_POSTED        = 'grade_posted',
  ASSIGNMENT_DUE      = 'assignment_due',
  ASSIGNMENT_GRADED   = 'assignment_graded',
  ENROLLMENT_CONFIRMED= 'enrollment_confirmed',
  PAYMENT_DUE         = 'payment_due',
  PAYMENT_CONFIRMED   = 'payment_confirmed',
  MEETING_SCHEDULED   = 'meeting_scheduled',
  MESSAGE_RECEIVED    = 'message_received',
  REQUEST_UPDATE      = 'request_update',
  ANNOUNCEMENT        = 'announcement',
  SYSTEM              = 'system',
}

@Entity('notifications')
@Index(['userId', 'isRead'])
export class NotificationEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id' })
  @Index()
  userId: string;

  @ManyToOne(() => UserEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: UserEntity;

  @Column({ type: 'enum', enum: NotificationType, default: NotificationType.SYSTEM })
  type: NotificationType;

  @Column({ length: 300 })
  title: string;

  @Column({ type: 'text', nullable: true })
  body: string;

  @Column({ name: 'image_url', length: 500, nullable: true })
  imageUrl: string;

  @Column({ name: 'action_url', length: 500, nullable: true })
  actionUrl: string;

  @Column({ type: 'jsonb', nullable: true })
  data: Record<string, any>;

  @Column({ name: 'is_read', default: false })
  isRead: boolean;

  @Column({ name: 'read_at', type: 'timestamptz', nullable: true })
  readAt: Date;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}
