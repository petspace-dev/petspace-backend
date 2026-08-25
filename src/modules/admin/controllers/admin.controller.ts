import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ReportedEntityType, UserRole } from '@prisma/client';
import { AdminService } from '../services/admin.service';
import { ListUsersQueryDto } from '../dto/list-users.query.dto';
import { ListContentReportsQueryDto } from '../dto/list-content-reports.query.dto';
import { AdminStatsResponseDto } from '../dto/admin-stats-response.dto';
import { UserResponseDto } from '../../users/dto/user-response.dto';
import { UpdateRoleDto } from '../../users/dto/update-role.dto';
import { ReviewContentReportDto } from '../../content-reports/dto/review-content-report.dto';
import { ContentReportResponseDto } from '../../content-reports/dto/content-report-response.dto';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('stats')
  stats(): Promise<AdminStatsResponseDto> {
    return this.adminService.stats();
  }

  @Get('users')
  findUsers(@Query() query: ListUsersQueryDto): Promise<UserResponseDto[]> {
    return this.adminService.findUsers(query.q);
  }

  @Patch('users/:id/role')
  updateUserRole(
    @Param('id') id: string,
    @Body() dto: UpdateRoleDto,
  ): Promise<UserResponseDto> {
    return this.adminService.updateUserRole(id, dto);
  }

  @Get('content-reports')
  findContentReports(
    @Query() query: ListContentReportsQueryDto,
  ): Promise<ContentReportResponseDto[]> {
    return this.adminService.findContentReports(query.status);
  }

  @Patch('content-reports/:id')
  reviewContentReport(
    @Param('id') id: string,
    @Body() dto: ReviewContentReportDto,
  ): Promise<ContentReportResponseDto> {
    return this.adminService.reviewContentReport(id, dto.status);
  }

  @Delete('content/:entityType/:entityId')
  @HttpCode(HttpStatus.NO_CONTENT)
  removeContent(
    @Param('entityType') entityType: string,
    @Param('entityId') entityId: string,
  ): Promise<void> {
    if (
      !Object.values(ReportedEntityType).includes(
        entityType as ReportedEntityType,
      )
    ) {
      throw new BadRequestException('unsupported entity type');
    }
    return this.adminService.removeContent(
      entityType as ReportedEntityType,
      entityId,
    );
  }
}
