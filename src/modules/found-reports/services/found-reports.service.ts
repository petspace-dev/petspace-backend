import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { FoundReport } from '@prisma/client';
import {
  FoundReportFilter,
  FoundReportsRepository,
} from '../repositories/found-reports.repository';
import { UsersService } from '../../users/services/users.service';
import { NotificationsService } from '../../notifications/services/notifications.service';
import { UploadsService } from '../../uploads/services/uploads.service';
import { CreateFoundReportDto } from '../dto/create-found-report.dto';
import { UpdateFoundReportDto } from '../dto/update-found-report.dto';
import { ListFoundReportsQueryDto } from '../dto/list-found-reports.query.dto';
import { FoundReportResponseDto } from '../dto/found-report-response.dto';

const NEARBY_RADIUS_KM = 5;

@Injectable()
export class FoundReportsService {
  private readonly logger = new Logger(FoundReportsService.name);

  constructor(
    private readonly foundReportsRepository: FoundReportsRepository,
    private readonly usersService: UsersService,
    private readonly notificationsService: NotificationsService,
    private readonly uploadsService: UploadsService,
  ) {}

  async create(
    reporterId: string,
    dto: CreateFoundReportDto,
  ): Promise<FoundReportResponseDto> {
    const foundAt = new Date(dto.foundAt);
    if (foundAt.getTime() > Date.now()) {
      throw new BadRequestException('foundAt cannot be in the future');
    }

    const report = await this.foundReportsRepository.create({
      reporter: { connect: { id: reporterId } },
      species: dto.species,
      color: dto.color,
      animalCondition: dto.animalCondition,
      description: dto.description,
      latitude: dto.latitude,
      longitude: dto.longitude,
      address: dto.address,
      contactPhone: dto.contactPhone,
      imageUrls: dto.imageUrls ?? [],
      foundAt,
    });

    void this.notifyNearbyUsers(report, reporterId);

    return FoundReportResponseDto.fromEntity(report);
  }

  async findById(id: string): Promise<FoundReportResponseDto> {
    const report = await this.findEntityById(id);
    return FoundReportResponseDto.fromEntity(report);
  }

  async findMany(
    query: ListFoundReportsQueryDto,
  ): Promise<FoundReportResponseDto[]> {
    const filter: FoundReportFilter = {
      species: query.species,
      q: query.q,
      status: query.status,
      minLat: query.minLat,
      maxLat: query.maxLat,
      minLng: query.minLng,
      maxLng: query.maxLng,
    };
    const reports = await this.foundReportsRepository.findMany(filter);
    return reports.map((report) => FoundReportResponseDto.fromEntity(report));
  }

  async update(
    reporterId: string,
    id: string,
    dto: UpdateFoundReportDto,
  ): Promise<FoundReportResponseDto> {
    const existing = await this.assertOwnership(id, reporterId);

    if (dto.foundAt && new Date(dto.foundAt).getTime() > Date.now()) {
      throw new BadRequestException('foundAt cannot be in the future');
    }

    const report = await this.foundReportsRepository.update(id, {
      species: dto.species,
      color: dto.color,
      animalCondition: dto.animalCondition,
      description: dto.description,
      foundAt: dto.foundAt ? new Date(dto.foundAt) : undefined,
      address: dto.address,
      contactPhone: dto.contactPhone,
      imageUrls: dto.imageUrls,
    });

    if (dto.imageUrls !== undefined) {
      const removed = existing.imageUrls.filter(
        (url) => !dto.imageUrls!.includes(url),
      );
      void this.uploadsService.deleteByUrls(removed);
    }

    return FoundReportResponseDto.fromEntity(report);
  }

  async resolve(
    reporterId: string,
    id: string,
  ): Promise<FoundReportResponseDto> {
    await this.assertOwnership(id, reporterId);
    const report = await this.foundReportsRepository.resolve(id);
    return FoundReportResponseDto.fromEntity(report);
  }

  async remove(reporterId: string, id: string): Promise<void> {
    const report = await this.assertOwnership(id, reporterId);
    await this.foundReportsRepository.delete(id);
    void this.uploadsService.deleteByUrls(report.imageUrls);
  }

  /** Bypasses ownership — used by admin moderation. */
  async adminRemove(id: string): Promise<void> {
    const report = await this.findEntityById(id);
    await this.foundReportsRepository.delete(id);
    void this.uploadsService.deleteByUrls(report.imageUrls);
  }

  async findEntityById(id: string): Promise<FoundReport> {
    const report = await this.foundReportsRepository.findById(id);
    if (!report) {
      throw new NotFoundException('found report not found');
    }
    return report;
  }

  private async assertOwnership(
    id: string,
    reporterId: string,
  ): Promise<FoundReport> {
    const report = await this.findEntityById(id);
    if (report.reporterId !== reporterId) {
      throw new ForbiddenException('you do not own this report');
    }
    return report;
  }

  private async notifyNearbyUsers(
    report: FoundReport,
    reporterId: string,
  ): Promise<void> {
    try {
      const nearbyUserIds = await this.usersService.findNearbyUserIds(
        Number(report.latitude),
        Number(report.longitude),
        NEARBY_RADIUS_KM,
        reporterId,
      );

      await Promise.all(
        nearbyUserIds.map((userId) =>
          this.notificationsService.notifyUser(userId, {
            title: 'Encontraron una mascota cerca de ti',
            body: `Alguien reportó un/a ${report.species.toLowerCase()} ${report.animalCondition.toLowerCase()} cerca de tu zona.`,
            data: { foundReportId: report.id },
          }),
        ),
      );
    } catch (error) {
      this.logger.error('failed to notify nearby users', error as Error);
    }
  }
}
