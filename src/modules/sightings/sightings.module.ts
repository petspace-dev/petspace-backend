import { Module } from '@nestjs/common';
import { LostReportSightingsController } from './controllers/lost-report-sightings.controller';
import { SightingsController } from './controllers/sightings.controller';
import { SightingsService } from './services/sightings.service';
import { SightingsRepository } from './repositories/sightings.repository';
import { LostReportsModule } from '../lost-reports/lost-reports.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { UploadsModule } from '../uploads/uploads.module';

@Module({
  imports: [LostReportsModule, NotificationsModule, UploadsModule],
  controllers: [LostReportSightingsController, SightingsController],
  providers: [SightingsService, SightingsRepository],
  exports: [SightingsService],
})
export class SightingsModule {}
