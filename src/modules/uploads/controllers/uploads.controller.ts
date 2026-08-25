import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { UploadsService } from '../services/uploads.service';
import { PresignUploadDto } from '../dto/presign-upload.dto';
import { PresignedUploadResponseDto } from '../dto/presigned-upload-response.dto';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('uploads')
export class UploadsController {
  constructor(private readonly uploadsService: UploadsService) {}

  @Post('presign')
  presign(@Body() dto: PresignUploadDto): Promise<PresignedUploadResponseDto> {
    return this.uploadsService.createPresignedUpload(dto);
  }
}
