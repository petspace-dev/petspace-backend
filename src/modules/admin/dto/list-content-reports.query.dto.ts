import { IsEnum, IsOptional } from 'class-validator';
import { ContentReportStatus } from '@prisma/client';

export class ListContentReportsQueryDto {
  @IsOptional()
  @IsEnum(ContentReportStatus)
  status?: ContentReportStatus;
}
