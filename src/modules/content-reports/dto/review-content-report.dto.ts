import { IsEnum } from 'class-validator';
import { ContentReportStatus } from '@prisma/client';

export class ReviewContentReportDto {
  @IsEnum(ContentReportStatus)
  status: ContentReportStatus;
}
