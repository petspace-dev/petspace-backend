import { Module } from '@nestjs/common';
import { NotificationsController } from './controllers/notifications.controller';
import { NotificationsService } from './services/notifications.service';
import { PushService } from './services/push.service';
import { NotificationsRepository } from './repositories/notifications.repository';
import { DeviceTokensRepository } from './repositories/device-tokens.repository';

@Module({
  controllers: [NotificationsController],
  providers: [
    NotificationsService,
    PushService,
    NotificationsRepository,
    DeviceTokensRepository,
  ],
  exports: [NotificationsService],
})
export class NotificationsModule {}
