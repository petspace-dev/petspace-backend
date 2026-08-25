export class PresignedUploadResponseDto {
  uploadUrl: string;
  publicUrl: string;
  key: string;
  expiresInSeconds: number;
}
