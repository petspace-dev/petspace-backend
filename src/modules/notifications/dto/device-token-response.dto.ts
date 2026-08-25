import { DeviceToken } from '@prisma/client';

export class DeviceTokenResponseDto {
  id: string;
  userId: string;
  token: string;
  platform: string;
  createdAt: Date;

  static fromEntity(deviceToken: DeviceToken): DeviceTokenResponseDto {
    const dto = new DeviceTokenResponseDto();
    dto.id = deviceToken.id;
    dto.userId = deviceToken.userId;
    dto.token = deviceToken.token;
    dto.platform = deviceToken.platform;
    dto.createdAt = deviceToken.createdAt;
    return dto;
  }
}
