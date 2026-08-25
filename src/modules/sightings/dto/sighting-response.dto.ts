import { SightingWithReporter } from '../repositories/sightings.repository';

export class SightingResponseDto {
  id: string;
  reportId: string;
  userId: string | null;
  reporterName: string | null;
  latitude: number;
  longitude: number;
  address: string | null;
  description: string | null;
  contactPhone: string | null;
  imageUrl: string | null;
  seenAt: Date;
  createdAt: Date;

  static fromEntity(sighting: SightingWithReporter): SightingResponseDto {
    const dto = new SightingResponseDto();
    dto.id = sighting.id;
    dto.reportId = sighting.reportId;
    dto.userId = sighting.userId;
    dto.reporterName = sighting.user?.fullName ?? null;
    dto.latitude = Number(sighting.latitude);
    dto.longitude = Number(sighting.longitude);
    dto.address = sighting.address;
    dto.description = sighting.description;
    dto.contactPhone = sighting.contactPhone;
    dto.imageUrl = sighting.imageUrl;
    dto.seenAt = sighting.seenAt;
    dto.createdAt = sighting.createdAt;
    return dto;
  }
}
