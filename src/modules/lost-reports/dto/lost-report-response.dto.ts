import { LostReport, ReportStatus } from '@prisma/client';

export class LostReportResponseDto {
  id: string;
  ownerId: string;
  petId: string;
  latitude: number;
  longitude: number;
  address: string | null;
  description: string | null;
  reward: number | null;
  contactPhone: string;
  imageUrls: string[];
  lostAt: Date;
  status: ReportStatus;
  createdAt: Date;
  updatedAt: Date;

  static fromEntity(report: LostReport): LostReportResponseDto {
    const dto = new LostReportResponseDto();
    dto.id = report.id;
    dto.ownerId = report.ownerId;
    dto.petId = report.petId;
    dto.latitude = Number(report.latitude);
    dto.longitude = Number(report.longitude);
    dto.address = report.address;
    dto.description = report.description;
    dto.reward = report.reward;
    dto.contactPhone = report.contactPhone;
    dto.imageUrls = report.imageUrls;
    dto.lostAt = report.lostAt;
    dto.status = report.status;
    dto.createdAt = report.createdAt;
    dto.updatedAt = report.updatedAt;
    return dto;
  }
}
