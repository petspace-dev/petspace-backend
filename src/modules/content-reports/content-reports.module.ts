import { Module } from '@nestjs/common';
import { ContentReportsController } from './controllers/content-reports.controller';
import { ContentReportsService } from './services/content-reports.service';
import { ContentReportsRepository } from './repositories/content-reports.repository';
import { LostReportsModule } from '../lost-reports/lost-reports.module';
import { FoundReportsModule } from '../found-reports/found-reports.module';
import { SightingsModule } from '../sightings/sightings.module';

@Module({
  imports: [LostReportsModule, FoundReportsModule, SightingsModule],
  controllers: [ContentReportsController],
  providers: [ContentReportsService, ContentReportsRepository],
  exports: [ContentReportsService],
})
export class ContentReportsModule {}
