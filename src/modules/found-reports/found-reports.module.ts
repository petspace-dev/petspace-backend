import { Module } from '@nestjs/common';
import { FoundReportsController } from './controllers/found-reports.controller';
import { FoundReportsService } from './services/found-reports.service';
import { FoundReportsRepository } from './repositories/found-reports.repository';
import { UsersModule } from '../users/users.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { UploadsModule } from '../uploads/uploads.module';

@Module({
  imports: [UsersModule, NotificationsModule, UploadsModule],
  controllers: [FoundReportsController],
  providers: [FoundReportsService, FoundReportsRepository],
  exports: [FoundReportsService],
})
export class FoundReportsModule {}
