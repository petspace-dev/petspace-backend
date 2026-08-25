import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { LostReport, ReportStatus } from '@prisma/client';
import {
  LostReportFilter,
  LostReportsRepository,
} from '../repositories/lost-reports.repository';
import { PetsService } from '../../pets/services/pets.service';
import { UsersService } from '../../users/services/users.service';
import { NotificationsService } from '../../notifications/services/notifications.service';
import { UploadsService } from '../../uploads/services/uploads.service';
import { CreateLostReportDto } from '../dto/create-lost-report.dto';
import { UpdateLostReportDto } from '../dto/update-lost-report.dto';
import { ListLostReportsQueryDto } from '../dto/list-lost-reports.query.dto';
import { LostReportResponseDto } from '../dto/lost-report-response.dto';

const NEARBY_RADIUS_KM = 5;

@Injectable()
export class LostReportsService {
  private readonly logger = new Logger(LostReportsService.name);

  constructor(
    private readonly lostReportsRepository: LostReportsRepository,
    private readonly petsService: PetsService,
    private readonly usersService: UsersService,
    private readonly notificationsService: NotificationsService,
    private readonly uploadsService: UploadsService,
  ) {}

  async create(
    ownerId: string,
    dto: CreateLostReportDto,
  ): Promise<LostReportResponseDto> {
    const lostAt = new Date(dto.lostAt);
    if (lostAt.getTime() > Date.now()) {
      throw new BadRequestException('lostAt cannot be in the future');
    }

    const pet = await this.petsService.assertEditable(dto.petId, ownerId);

    const report = await this.lostReportsRepository.createWithPetLost(
      {
        owner: { connect: { id: ownerId } },
        pet: { connect: { id: dto.petId } },
        latitude: dto.latitude,
        longitude: dto.longitude,
        address: dto.address,
        description: dto.description,
        reward: dto.reward,
        contactPhone: dto.contactPhone,
        imageUrls: dto.imageUrls ?? [],
        lostAt,
      },
      dto.petId,
    );

    void this.notifyNearbyUsers(report, pet.name, ownerId);

    return LostReportResponseDto.fromEntity(report);
  }

  async findById(id: string): Promise<LostReportResponseDto> {
    const report = await this.findEntityById(id);
    return LostReportResponseDto.fromEntity(report);
  }

  async findMany(
    query: ListLostReportsQueryDto,
  ): Promise<LostReportResponseDto[]> {
    const filter: LostReportFilter = {
      petId: query.petId,
      species: query.species,
      q: query.q,
      minLat: query.minLat,
      maxLat: query.maxLat,
      minLng: query.minLng,
      maxLng: query.maxLng,
      // A pet-history query wants every status; the general explore feed
      // defaults to ACTIVE only unless the caller asks otherwise.
      status: query.status ?? (query.petId ? undefined : ReportStatus.ACTIVE),
    };
    const reports = await this.lostReportsRepository.findMany(filter);
    return reports.map((report) => LostReportResponseDto.fromEntity(report));
  }

  async findMine(ownerId: string): Promise<LostReportResponseDto[]> {
    const reports = await this.lostReportsRepository.findMany({ ownerId });
    return reports.map((report) => LostReportResponseDto.fromEntity(report));
  }

  async update(
    ownerId: string,
    id: string,
    dto: UpdateLostReportDto,
  ): Promise<LostReportResponseDto> {
    const existing = await this.assertOwnership(id, ownerId);

    if (dto.lostAt && new Date(dto.lostAt).getTime() > Date.now()) {
      throw new BadRequestException('lostAt cannot be in the future');
    }

    const report = await this.lostReportsRepository.update(id, {
      contactPhone: dto.contactPhone,
      lostAt: dto.lostAt ? new Date(dto.lostAt) : undefined,
      latitude: dto.latitude,
      longitude: dto.longitude,
      address: dto.address,
      description: dto.description,
      reward: dto.reward,
      imageUrls: dto.imageUrls,
    });

    if (dto.imageUrls !== undefined) {
      const removed = existing.imageUrls.filter(
        (url) => !dto.imageUrls!.includes(url),
      );
      void this.uploadsService.deleteByUrls(removed);
    }

    return LostReportResponseDto.fromEntity(report);
  }

  async close(ownerId: string, id: string): Promise<LostReportResponseDto> {
    await this.assertOwnership(id, ownerId);
    const report = await this.lostReportsRepository.closeWithPetSafe(id);
    return LostReportResponseDto.fromEntity(report);
  }

  async remove(ownerId: string, id: string): Promise<void> {
    const report = await this.assertOwnership(id, ownerId);
    await this.lostReportsRepository.delete(id);
    void this.uploadsService.deleteByUrls(report.imageUrls);
  }

  /** Bypasses ownership — used by admin moderation. */
  async adminRemove(id: string): Promise<void> {
    const report = await this.findEntityById(id);
    await this.lostReportsRepository.delete(id);
    void this.uploadsService.deleteByUrls(report.imageUrls);
  }

  async findEntityById(id: string): Promise<LostReport> {
    const report = await this.lostReportsRepository.findById(id);
    if (!report) {
      throw new NotFoundException('lost report not found');
    }
    return report;
  }

  private async assertOwnership(
    id: string,
    ownerId: string,
  ): Promise<LostReport> {
    const report = await this.findEntityById(id);
    if (report.ownerId !== ownerId) {
      throw new ForbiddenException('you do not own this report');
    }
    return report;
  }

  private async notifyNearbyUsers(
    report: LostReport,
    petName: string,
    ownerId: string,
  ): Promise<void> {
    try {
      const nearbyUserIds = await this.usersService.findNearbyUserIds(
        Number(report.latitude),
        Number(report.longitude),
        NEARBY_RADIUS_KM,
        ownerId,
      );

      await Promise.all(
        nearbyUserIds.map((userId) =>
          this.notificationsService.notifyUser(userId, {
            title: 'Mascota perdida cerca de ti',
            body: `${petName} se perdió cerca de tu zona. Mantente atento.`,
            data: { reportId: report.id },
          }),
        ),
      );
    } catch (error) {
      this.logger.error('failed to notify nearby users', error as Error);
    }
  }
}
