import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { SightingsService } from '../services/sightings.service';
import { CreateSightingDto } from '../dto/create-sighting.dto';
import { SightingResponseDto } from '../dto/sighting-response.dto';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../auth/decorators/current-user.decorator';
import type { JwtPayload } from '../../auth/interfaces/jwt-payload.interface';

@UseGuards(JwtAuthGuard)
@Controller('lost-reports/:reportId/sightings')
export class LostReportSightingsController {
  constructor(private readonly sightingsService: SightingsService) {}

  @Post()
  create(
    @CurrentUser() user: JwtPayload,
    @Param('reportId') reportId: string,
    @Body() dto: CreateSightingDto,
  ): Promise<SightingResponseDto> {
    return this.sightingsService.create(user.sub, reportId, dto);
  }

  @Get()
  findMany(
    @Param('reportId') reportId: string,
  ): Promise<SightingResponseDto[]> {
    return this.sightingsService.findManyByReport(reportId);
  }
}
