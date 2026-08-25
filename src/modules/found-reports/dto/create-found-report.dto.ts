import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsDateString,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUrl,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateFoundReportDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(60)
  species: string;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  color?: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(60)
  animalCondition: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  description?: string;

  @IsDateString()
  foundAt: string;

  @Type(() => Number)
  @IsNumber()
  @Min(-90)
  @Max(90)
  latitude: number;

  @Type(() => Number)
  @IsNumber()
  @Min(-180)
  @Max(180)
  longitude: number;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  address?: string;

  @IsString()
  @Matches(/^\+?[0-9]{7,15}$/, {
    message: 'contactPhone must be a valid phone number',
  })
  contactPhone: string;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(6)
  @IsUrl({}, { each: true })
  imageUrls?: string[];
}
