import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ReportStatus } from '@prisma/client';
import { SightingsRepository } from '../repositories/sightings.repository';
import { LostReportsService } from '../../lost-reports/services/lost-reports.service';
import { NotificationsService } from '../../notifications/services/notifications.service';
import { UploadsService } from '../../uploads/services/uploads.service';
import { CreateSightingDto } from '../dto/create-sighting.dto';
import { SightingResponseDto } from '../dto/sighting-response.dto';

@Injectable()
export class SightingsService {
  constructor(
    private readonly sightingsRepository: SightingsRepository,
    private readonly lostReportsService: LostReportsService,
    private readonly notificationsService: NotificationsService,
    private readonly uploadsService: UploadsService,
  ) {}

  async create(
    userId: string,
    reportId: string,
    dto: CreateSightingDto,
  ): Promise<SightingResponseDto> {
    const report = await this.lostReportsService.findEntityById(reportId);
    if (report.status !== ReportStatus.ACTIVE) {
      throw new BadRequestException('this lost report is no longer active');
    }

    const seenAt = new Date(dto.seenAt);
    if (seenAt.getTime() > Date.now()) {
      throw new BadRequestException('seenAt cannot be in the future');
    }

    const sighting = await this.sightingsRepository.create({
      report: { connect: { id: reportId } },
      user: { connect: { id: userId } },
      latitude: dto.latitude,
      longitude: dto.longitude,
      address: dto.address,
      description: dto.description,
      contactPhone: dto.contactPhone,
      imageUrl: dto.imageUrl,
      seenAt,
    });

    if (report.ownerId !== userId) {
      void this.notificationsService.notifyUser(report.ownerId, {
        title: 'Posible avistamiento de tu mascota',
        body: dto.description ?? 'Alguien reportó haber visto a tu mascota.',
        data: { reportId, sightingId: sighting.id },
      });
    }

    return SightingResponseDto.fromEntity(sighting);
  }

  async findMine(userId: string): Promise<SightingResponseDto[]> {
    const sightings = await this.sightingsRepository.findManyByUser(userId);
    return sightings.map((sighting) => SightingResponseDto.fromEntity(sighting));
  }

  async findManyByReport(reportId: string): Promise<SightingResponseDto[]> {
    await this.lostReportsService.findEntityById(reportId);
    const sightings = await this.sightingsRepository.findManyByReport(reportId);
    return sightings.map((sighting) =>
      SightingResponseDto.fromEntity(sighting),
    );
  }

  async findById(id: string): Promise<SightingResponseDto> {
    const sighting = await this.sightingsRepository.findById(id);
    if (!sighting) {
      throw new NotFoundException('sighting not found');
    }
    return SightingResponseDto.fromEntity(sighting);
  }

  async remove(userId: string, id: string): Promise<void> {
    const sighting = await this.sightingsRepository.findById(id);
    if (!sighting) {
      throw new NotFoundException('sighting not found');
    }
    if (sighting.userId !== userId) {
      throw new ForbiddenException('you do not own this sighting');
    }
    await this.sightingsRepository.delete(id);
    if (sighting.imageUrl) {
      void this.uploadsService.deleteByUrls([sighting.imageUrl]);
    }
  }

  /** Bypasses ownership — used by admin moderation. */
  async adminRemove(id: string): Promise<void> {
    const sighting = await this.sightingsRepository.findById(id);
    if (!sighting) {
      throw new NotFoundException('sighting not found');
    }
    await this.sightingsRepository.delete(id);
    if (sighting.imageUrl) {
      void this.uploadsService.deleteByUrls([sighting.imageUrl]);
    }
  }
}
