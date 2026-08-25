import { BadRequestException, Injectable } from '@nestjs/common';
import { ContentReportStatus, ReportedEntityType } from '@prisma/client';
import { PrismaService } from '../../../prisma/prisma.service';
import { UsersService } from '../../users/services/users.service';
import { LostReportsService } from '../../lost-reports/services/lost-reports.service';
import { FoundReportsService } from '../../found-reports/services/found-reports.service';
import { SightingsService } from '../../sightings/services/sightings.service';
import { ContentReportsService } from '../../content-reports/services/content-reports.service';
import { UserResponseDto } from '../../users/dto/user-response.dto';
import { UpdateRoleDto } from '../../users/dto/update-role.dto';
import { ContentReportResponseDto } from '../../content-reports/dto/content-report-response.dto';
import { AdminStatsResponseDto } from '../dto/admin-stats-response.dto';

@Injectable()
export class AdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly usersService: UsersService,
    private readonly lostReportsService: LostReportsService,
    private readonly foundReportsService: FoundReportsService,
    private readonly sightingsService: SightingsService,
    private readonly contentReportsService: ContentReportsService,
  ) {}

  async stats(): Promise<AdminStatsResponseDto> {
    const [totalUsers, totalPets, activeLostReports, openFoundReports, pendingContentReports] =
      await Promise.all([
        this.prisma.user.count(),
        this.prisma.pet.count({ where: { deletedAt: null } }),
        this.prisma.lostReport.count({ where: { status: 'ACTIVE' } }),
        this.prisma.foundReport.count({ where: { status: 'OPEN' } }),
        this.contentReportsService.countPending(),
      ]);

    return {
      totalUsers,
      totalPets,
      activeLostReports,
      openFoundReports,
      pendingContentReports,
    };
  }

  findUsers(search?: string): Promise<UserResponseDto[]> {
    return this.usersService.findAllForAdmin(search);
  }

  updateUserRole(id: string, dto: UpdateRoleDto): Promise<UserResponseDto> {
    return this.usersService.updateRole(id, dto.role);
  }

  findContentReports(
    status?: ContentReportStatus,
  ): Promise<ContentReportResponseDto[]> {
    return this.contentReportsService.findMany(status);
  }

  reviewContentReport(
    id: string,
    status: ContentReportStatus,
  ): Promise<ContentReportResponseDto> {
    return this.contentReportsService.review(id, status);
  }

  removeContent(entityType: ReportedEntityType, entityId: string): Promise<void> {
    switch (entityType) {
      case ReportedEntityType.LOST_REPORT:
        return this.lostReportsService.adminRemove(entityId);
      case ReportedEntityType.FOUND_REPORT:
        return this.foundReportsService.adminRemove(entityId);
      case ReportedEntityType.SIGHTING:
        return this.sightingsService.adminRemove(entityId);
      default:
        throw new BadRequestException('unsupported entity type');
    }
  }
}
