import {
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  UseGuards,
} from '@nestjs/common';
import { SightingsService } from '../services/sightings.service';
import { SightingResponseDto } from '../dto/sighting-response.dto';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../auth/decorators/current-user.decorator';
import type { JwtPayload } from '../../auth/interfaces/jwt-payload.interface';

@UseGuards(JwtAuthGuard)
@Controller('sightings')
export class SightingsController {
  constructor(private readonly sightingsService: SightingsService) {}

  @Get('mine')
  findMine(@CurrentUser() user: JwtPayload): Promise<SightingResponseDto[]> {
    return this.sightingsService.findMine(user.sub);
  }

  @Get(':id')
  findById(@Param('id') id: string): Promise<SightingResponseDto> {
    return this.sightingsService.findById(id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(
    @CurrentUser() user: JwtPayload,
    @Param('id') id: string,
  ): Promise<void> {
    return this.sightingsService.remove(user.sub, id);
  }
}
