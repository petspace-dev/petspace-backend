import { Module } from '@nestjs/common';
import { LostReportsController } from './controllers/lost-reports.controller';
import { LostReportsService } from './services/lost-reports.service';
import { LostReportsRepository } from './repositories/lost-reports.repository';
import { PetsModule } from '../pets/pets.module';
import { UsersModule } from '../users/users.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { UploadsModule } from '../uploads/uploads.module';

@Module({
  imports: [PetsModule, UsersModule, NotificationsModule, UploadsModule],
  controllers: [LostReportsController],
  providers: [LostReportsService, LostReportsRepository],
  exports: [LostReportsService],
})
export class LostReportsModule {}
