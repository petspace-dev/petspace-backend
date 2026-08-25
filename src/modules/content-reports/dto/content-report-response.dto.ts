import {
  ContentReport,
  ContentReportStatus,
  ReportedEntityType,
} from '@prisma/client';

export class ContentReportResponseDto {
  id: string;
  reporterId: string;
  entityType: ReportedEntityType;
  entityId: string;
  reason: string;
  status: ContentReportStatus;
  reviewedAt: Date | null;
  createdAt: Date;

  static fromEntity(report: ContentReport): ContentReportResponseDto {
    const dto = new ContentReportResponseDto();
    dto.id = report.id;
    dto.reporterId = report.reporterId;
    dto.entityType = report.entityType;
    dto.entityId = report.entityId;
    dto.reason = report.reason;
    dto.status = report.status;
    dto.reviewedAt = report.reviewedAt;
    dto.createdAt = report.createdAt;
    return dto;
  }
}
