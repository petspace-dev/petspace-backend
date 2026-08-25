import {
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { NotificationsRepository } from '../repositories/notifications.repository';
import { DeviceTokensRepository } from '../repositories/device-tokens.repository';
import { PushService } from './push.service';
import { RegisterDeviceTokenDto } from '../dto/register-device-token.dto';
import { DeviceTokenResponseDto } from '../dto/device-token-response.dto';
import { NotificationResponseDto } from '../dto/notification-response.dto';

export interface CreateNotificationInput {
  title: string;
  body: string;
  data?: Record<string, string>;
}

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    private readonly notificationsRepository: NotificationsRepository,
    private readonly deviceTokensRepository: DeviceTokensRepository,
    private readonly pushService: PushService,
  ) {}

  async notifyUser(
    userId: string,
    notification: CreateNotificationInput,
  ): Promise<void> {
    try {
      await this.notificationsRepository.create({
        user: { connect: { id: userId } },
        title: notification.title,
        body: notification.body,
        data: notification.data,
      });
    } catch (error) {
      this.logger.error('failed to create notification', error as Error);
    }

    await this.sendPush(userId, notification);
  }

  async findMine(userId: string): Promise<NotificationResponseDto[]> {
    const notifications =
      await this.notificationsRepository.findManyByUserId(userId);
    return notifications.map((notification) =>
      NotificationResponseDto.fromEntity(notification),
    );
  }

  async markAsRead(
    userId: string,
    id: string,
  ): Promise<NotificationResponseDto> {
    await this.getOwned(userId, id);
    const updated = await this.notificationsRepository.markRead(id);
    return NotificationResponseDto.fromEntity(updated);
  }

  async markAllAsRead(userId: string): Promise<void> {
    await this.notificationsRepository.markAllRead(userId);
  }

  async remove(userId: string, id: string): Promise<void> {
    await this.getOwned(userId, id);
    await this.notificationsRepository.delete(id);
  }

  async registerDeviceToken(
    userId: string,
    dto: RegisterDeviceTokenDto,
  ): Promise<DeviceTokenResponseDto> {
    const deviceToken = await this.deviceTokensRepository.upsert(
      userId,
      dto.token,
      dto.platform,
    );
    return DeviceTokenResponseDto.fromEntity(deviceToken);
  }

  async unregisterDeviceToken(userId: string, token: string): Promise<void> {
    const existing = await this.deviceTokensRepository.findByToken(token);
    if (!existing) {
      throw new NotFoundException('device token not found');
    }
    if (existing.userId !== userId) {
      throw new ForbiddenException('you do not own this device token');
    }
    await this.deviceTokensRepository.delete(token);
  }

  private async getOwned(userId: string, id: string) {
    const notification = await this.notificationsRepository.findById(id);
    if (!notification) {
      throw new NotFoundException('notification not found');
    }
    if (notification.userId !== userId) {
      throw new ForbiddenException('you do not own this notification');
    }
    return notification;
  }

  private async sendPush(
    userId: string,
    notification: CreateNotificationInput,
  ): Promise<void> {
    const deviceTokens =
      await this.deviceTokensRepository.findManyByUserId(userId);
    if (deviceTokens.length === 0) {
      return;
    }

    try {
      const invalidTokens = await this.pushService.sendToTokens(
        deviceTokens.map((deviceToken) => deviceToken.token),
        notification,
      );
      if (invalidTokens.length > 0) {
        await this.deviceTokensRepository.deleteMany(invalidTokens);
      }
    } catch (error) {
      this.logger.error('failed to send push notification', error as Error);
    }
  }
}
