import { IsString, IsEnum, IsOptional, IsUUID, IsUrl, IsObject, IsArray } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { NotificationType } from './notification.entity';

// ── Send to one user ──────────────────────────────────────────────────────
export class SendNotificationDto {
  @ApiProperty()
  @IsUUID()
  userId: string;

  @ApiProperty({ enum: NotificationType })
  @IsEnum(NotificationType)
  type: NotificationType;

  @ApiProperty()
  @IsString()
  title: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  body?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  actionUrl?: string;

  @ApiPropertyOptional()
  @IsObject()
  @IsOptional()
  data?: Record<string, any>;

  /** If true, also send FCM push + email */
  @ApiPropertyOptional({ default: true })
  @IsOptional()
  push?: boolean;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  email?: boolean;
}

// ── Broadcast to multiple users ───────────────────────────────────────────
export class BroadcastNotificationDto {
  @ApiProperty({ type: [String] })
  @IsArray()
  @IsUUID('4', { each: true })
  userIds: string[];

  @ApiProperty({ enum: NotificationType })
  @IsEnum(NotificationType)
  type: NotificationType;

  @ApiProperty()
  @IsString()
  title: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  body?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  actionUrl?: string;

  @ApiPropertyOptional()
  @IsObject()
  @IsOptional()
  data?: Record<string, any>;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  push?: boolean;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  email?: boolean;
}

// ── Register FCM token ────────────────────────────────────────────────────
export class RegisterFcmTokenDto {
  @ApiProperty()
  @IsString()
  token: string;

  @ApiPropertyOptional({ enum: ['android', 'ios', 'web'] })
  @IsOptional()
  platform?: 'android' | 'ios' | 'web';
}

// ── Query params ──────────────────────────────────────────────────────────
export class GetNotificationsQueryDto {
  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  page?: number = 1;

  @ApiPropertyOptional({ default: 20 })
  @IsOptional()
  limit?: number = 20;

  @ApiPropertyOptional({ enum: ['all', 'unread', 'read'], default: 'all' })
  @IsOptional()
  filter?: 'all' | 'unread' | 'read' = 'all';
}
