import { Module } from '@nestjs/common';
import { PetsController } from './controllers/pets.controller';
import { PetsService } from './services/pets.service';
import { PetsRepository } from './repositories/pets.repository';
import { UploadsModule } from '../uploads/uploads.module';

@Module({
  imports: [UploadsModule],
  controllers: [PetsController],
  providers: [PetsService, PetsRepository],
  exports: [PetsService],
})
export class PetsModule {}
