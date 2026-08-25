import { Module } from '@nestjs/common';
import { AdminController } from './controllers/admin.controller';
import { AdminService } from './services/admin.service';
import { AuthModule } from '../auth/auth.module';
import { UsersModule } from '../users/users.module';
import { LostReportsModule } from '../lost-reports/lost-reports.module';
import { FoundReportsModule } from '../found-reports/found-reports.module';
import { SightingsModule } from '../sightings/sightings.module';
import { ContentReportsModule } from '../content-reports/content-reports.module';

@Module({
  imports: [
    AuthModule,
    UsersModule,
    LostReportsModule,
    FoundReportsModule,
    SightingsModule,
    ContentReportsModule,
  ],
  controllers: [AdminController],
  providers: [AdminService],
})
export class AdminModule {}
