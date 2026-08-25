import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { FoundReportsService } from '../services/found-reports.service';
import { CreateFoundReportDto } from '../dto/create-found-report.dto';
import { UpdateFoundReportDto } from '../dto/update-found-report.dto';
import { ListFoundReportsQueryDto } from '../dto/list-found-reports.query.dto';
import { FoundReportResponseDto } from '../dto/found-report-response.dto';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../auth/decorators/current-user.decorator';
import type { JwtPayload } from '../../auth/interfaces/jwt-payload.interface';

@UseGuards(JwtAuthGuard)
@Controller('found-reports')
export class FoundReportsController {
  constructor(private readonly foundReportsService: FoundReportsService) {}

  @Post()
  create(
    @CurrentUser() user: JwtPayload,
    @Body() dto: CreateFoundReportDto,
  ): Promise<FoundReportResponseDto> {
    return this.foundReportsService.create(user.sub, dto);
  }

  @Get()
  findMany(
    @Query() query: ListFoundReportsQueryDto,
  ): Promise<FoundReportResponseDto[]> {
    return this.foundReportsService.findMany(query);
  }

  @Get(':id')
  findById(@Param('id') id: string): Promise<FoundReportResponseDto> {
    return this.foundReportsService.findById(id);
  }

  @Patch(':id')
  update(
    @CurrentUser() user: JwtPayload,
    @Param('id') id: string,
    @Body() dto: UpdateFoundReportDto,
  ): Promise<FoundReportResponseDto> {
    return this.foundReportsService.update(user.sub, id, dto);
  }

  @Post(':id/resolve')
  @HttpCode(HttpStatus.OK)
  resolve(
    @CurrentUser() user: JwtPayload,
    @Param('id') id: string,
  ): Promise<FoundReportResponseDto> {
    return this.foundReportsService.resolve(user.sub, id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(
    @CurrentUser() user: JwtPayload,
    @Param('id') id: string,
  ): Promise<void> {
    return this.foundReportsService.remove(user.sub, id);
  }
}
