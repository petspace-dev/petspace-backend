import { IsEnum, IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { ReportedEntityType } from '@prisma/client';

export class CreateContentReportDto {
  @IsEnum(ReportedEntityType)
  entityType: ReportedEntityType;

  @IsString()
  @IsNotEmpty()
  entityId: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  reason: string;
}
