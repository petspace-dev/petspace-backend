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
import { LostReportsService } from '../services/lost-reports.service';
import { CreateLostReportDto } from '../dto/create-lost-report.dto';
import { UpdateLostReportDto } from '../dto/update-lost-report.dto';
import { ListLostReportsQueryDto } from '../dto/list-lost-reports.query.dto';
import { LostReportResponseDto } from '../dto/lost-report-response.dto';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../auth/decorators/current-user.decorator';
import type { JwtPayload } from '../../auth/interfaces/jwt-payload.interface';

@UseGuards(JwtAuthGuard)
@Controller('lost-reports')
export class LostReportsController {
  constructor(private readonly lostReportsService: LostReportsService) {}

  @Post()
  create(
    @CurrentUser() user: JwtPayload,
    @Body() dto: CreateLostReportDto,
  ): Promise<LostReportResponseDto> {
    return this.lostReportsService.create(user.sub, dto);
  }

  @Get()
  findMany(
    @Query() query: ListLostReportsQueryDto,
  ): Promise<LostReportResponseDto[]> {
    return this.lostReportsService.findMany(query);
  }

  @Get('mine')
  findMine(
    @CurrentUser() user: JwtPayload,
  ): Promise<LostReportResponseDto[]> {
    return this.lostReportsService.findMine(user.sub);
  }

  @Get(':id')
  findById(@Param('id') id: string): Promise<LostReportResponseDto> {
    return this.lostReportsService.findById(id);
  }

  @Patch(':id')
  update(
    @CurrentUser() user: JwtPayload,
    @Param('id') id: string,
    @Body() dto: UpdateLostReportDto,
  ): Promise<LostReportResponseDto> {
    return this.lostReportsService.update(user.sub, id, dto);
  }

  @Post(':id/close')
  @HttpCode(HttpStatus.OK)
  close(
    @CurrentUser() user: JwtPayload,
    @Param('id') id: string,
  ): Promise<LostReportResponseDto> {
    return this.lostReportsService.close(user.sub, id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(
    @CurrentUser() user: JwtPayload,
    @Param('id') id: string,
  ): Promise<void> {
    return this.lostReportsService.remove(user.sub, id);
  }
}
