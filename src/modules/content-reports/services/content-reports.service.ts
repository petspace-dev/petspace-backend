import { Injectable, NotFoundException } from '@nestjs/common';
import { ContentReportStatus, ReportedEntityType } from '@prisma/client';
import { ContentReportsRepository } from '../repositories/content-reports.repository';
import { LostReportsService } from '../../lost-reports/services/lost-reports.service';
import { FoundReportsService } from '../../found-reports/services/found-reports.service';
import { SightingsService } from '../../sightings/services/sightings.service';
import { CreateContentReportDto } from '../dto/create-content-report.dto';
import { ContentReportResponseDto } from '../dto/content-report-response.dto';

@Injectable()
export class ContentReportsService {
  constructor(
    private readonly contentReportsRepository: ContentReportsRepository,
    private readonly lostReportsService: LostReportsService,
    private readonly foundReportsService: FoundReportsService,
    private readonly sightingsService: SightingsService,
  ) {}

  async create(
    reporterId: string,
    dto: CreateContentReportDto,
  ): Promise<ContentReportResponseDto> {
    await this.assertEntityExists(dto.entityType, dto.entityId);

    const report = await this.contentReportsRepository.create({
      reporter: { connect: { id: reporterId } },
      entityType: dto.entityType,
      entityId: dto.entityId,
      reason: dto.reason,
    });
    return ContentReportResponseDto.fromEntity(report);
  }

  async findMany(
    status?: ContentReportStatus,
  ): Promise<ContentReportResponseDto[]> {
    const reports = await this.contentReportsRepository.findMany(status);
    return reports.map((report) => ContentReportResponseDto.fromEntity(report));
  }

  async review(
    id: string,
    status: ContentReportStatus,
  ): Promise<ContentReportResponseDto> {
    const existing = await this.contentReportsRepository.findById(id);
    if (!existing) {
      throw new NotFoundException('content report not found');
    }
    const report = await this.contentReportsRepository.updateStatus(
      id,
      status,
    );
    return ContentReportResponseDto.fromEntity(report);
  }

  countPending(): Promise<number> {
    return this.contentReportsRepository.count(ContentReportStatus.PENDING);
  }

  private async assertEntityExists(
    entityType: ReportedEntityType,
    entityId: string,
  ): Promise<void> {
    switch (entityType) {
      case ReportedEntityType.LOST_REPORT:
        await this.lostReportsService.findEntityById(entityId);
        return;
      case ReportedEntityType.FOUND_REPORT:
        await this.foundReportsService.findEntityById(entityId);
        return;
      case ReportedEntityType.SIGHTING:
        await this.sightingsService.findById(entityId);
        return;
    }
  }
}
