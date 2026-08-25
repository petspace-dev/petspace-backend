import { FoundReport, FoundReportStatus } from '@prisma/client';

export class FoundReportResponseDto {
  id: string;
  reporterId: string;
  species: string;
  color: string | null;
  animalCondition: string;
  description: string | null;
  latitude: number;
  longitude: number;
  address: string | null;
  contactPhone: string;
  imageUrls: string[];
  status: FoundReportStatus;
  foundAt: Date;
  createdAt: Date;
  updatedAt: Date;

  static fromEntity(report: FoundReport): FoundReportResponseDto {
    const dto = new FoundReportResponseDto();
    dto.id = report.id;
    dto.reporterId = report.reporterId;
    dto.species = report.species;
    dto.color = report.color;
    dto.animalCondition = report.animalCondition;
    dto.description = report.description;
    dto.latitude = Number(report.latitude);
    dto.longitude = Number(report.longitude);
    dto.address = report.address;
    dto.contactPhone = report.contactPhone;
    dto.imageUrls = report.imageUrls;
    dto.status = report.status;
    dto.foundAt = report.foundAt;
    dto.createdAt = report.createdAt;
    dto.updatedAt = report.updatedAt;
    return dto;
  }
}
