import { IsIn } from 'class-validator';

export const UPLOAD_FOLDERS = [
  'pets',
  'sightings',
  'avatars',
  'lost-reports',
  'found-reports',
] as const;
export type UploadFolder = (typeof UPLOAD_FOLDERS)[number];

export const UPLOAD_CONTENT_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const;
export type UploadContentType = (typeof UPLOAD_CONTENT_TYPES)[number];

export class PresignUploadDto {
  @IsIn(UPLOAD_FOLDERS)
  folder: UploadFolder;

  @IsIn(UPLOAD_CONTENT_TYPES)
  contentType: UploadContentType;
}
