import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { ContentReportsService } from '../services/content-reports.service';
import { CreateContentReportDto } from '../dto/create-content-report.dto';
import { ContentReportResponseDto } from '../dto/content-report-response.dto';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../auth/decorators/current-user.decorator';
import type { JwtPayload } from '../../auth/interfaces/jwt-payload.interface';

@UseGuards(JwtAuthGuard)
@Controller('content-reports')
export class ContentReportsController {
  constructor(private readonly contentReportsService: ContentReportsService) {}

  @Post()
  create(
    @CurrentUser() user: JwtPayload,
    @Body() dto: CreateContentReportDto,
  ): Promise<ContentReportResponseDto> {
    return this.contentReportsService.create(user.sub, dto);
  }
}
