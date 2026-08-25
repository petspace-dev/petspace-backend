import { Notification } from '@prisma/client';

export class NotificationResponseDto {
  id: string;
  userId: string;
  title: string;
  body: string;
  data: Record<string, unknown> | null;
  read: boolean;
  createdAt: Date;

  static fromEntity(notification: Notification): NotificationResponseDto {
    const dto = new NotificationResponseDto();
    dto.id = notification.id;
    dto.userId = notification.userId;
    dto.title = notification.title;
    dto.body = notification.body;
    dto.data = notification.data as Record<string, unknown> | null;
    dto.read = notification.read;
    dto.createdAt = notification.createdAt;
    return dto;
  }
}
