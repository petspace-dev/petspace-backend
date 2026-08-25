import { IsIn, IsNotEmpty, IsString, MaxLength } from 'class-validator';

export const DEVICE_PLATFORMS = ['ANDROID', 'IOS', 'WEB'] as const;
export type DevicePlatform = (typeof DEVICE_PLATFORMS)[number];

export class RegisterDeviceTokenDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  token: string;

  @IsIn(DEVICE_PLATFORMS)
  platform: DevicePlatform;
}
