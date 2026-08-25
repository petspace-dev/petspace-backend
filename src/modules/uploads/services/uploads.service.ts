import { Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { randomUUID } from 'crypto';
import { PresignUploadDto } from '../dto/presign-upload.dto';
import { PresignedUploadResponseDto } from '../dto/presigned-upload-response.dto';

const SIGNED_UPLOAD_EXPIRES_IN_SECONDS = 7200;

const EXTENSION_BY_CONTENT_TYPE: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

@Injectable()
export class UploadsService {
  private readonly logger = new Logger(UploadsService.name);
  private client: SupabaseClient | null = null;
  private bucket = '';

  constructor(private readonly config: ConfigService) {}

  async createPresignedUpload(
    dto: PresignUploadDto,
  ): Promise<PresignedUploadResponseDto> {
    const client = this.getClient();
    const extension = EXTENSION_BY_CONTENT_TYPE[dto.contentType];
    const key = `${dto.folder}/${randomUUID()}.${extension}`;

    const { data, error } = await client.storage
      .from(this.bucket)
      .createSignedUploadUrl(key);

    if (error || !data) {
      throw new ServiceUnavailableException('failed to create upload url');
    }

    const { data: publicUrlData } = client.storage
      .from(this.bucket)
      .getPublicUrl(key);

    return {
      uploadUrl: data.signedUrl,
      publicUrl: publicUrlData.publicUrl,
      key,
      expiresInSeconds: SIGNED_UPLOAD_EXPIRES_IN_SECONDS,
    };
  }

  /** Best-effort cleanup of storage objects by their public URLs — never
   * throws, so callers can fire-and-forget it after a delete/update
   * succeeds without risking the main operation on a storage hiccup. */
  async deleteByUrls(urls: string[]): Promise<void> {
    const uniqueUrls = [...new Set(urls)].filter((url) => !!url);
    if (uniqueUrls.length === 0) {
      return;
    }

    try {
      const client = this.getClient();
      const keys = uniqueUrls
        .map((url) => this.extractKey(url))
        .filter((key): key is string => key !== null);
      if (keys.length === 0) {
        return;
      }

      const { error } = await client.storage.from(this.bucket).remove(keys);
      if (error) {
        this.logger.warn(
          `failed to delete ${keys.length} storage object(s): ${error.message}`,
        );
      }
    } catch (error) {
      this.logger.warn('failed to clean up storage objects', error as Error);
    }
  }

  private extractKey(publicUrl: string): string | null {
    const marker = `/public/${this.bucket}/`;
    const index = publicUrl.indexOf(marker);
    if (index === -1) {
      return null;
    }
    return decodeURIComponent(publicUrl.slice(index + marker.length));
  }

  private getClient(): SupabaseClient {
    if (this.client) {
      return this.client;
    }

    const url = this.config.get<string>('SUPABASE_URL');
    const serviceRoleKey = this.config.get<string>('SUPABASE_SERVICE_ROLE_KEY');
    const bucket = this.config.get<string>('SUPABASE_STORAGE_BUCKET');

    if (!url || !serviceRoleKey || !bucket) {
      throw new ServiceUnavailableException('file storage is not configured');
    }

    this.bucket = bucket;
    this.client = createClient(url, serviceRoleKey, {
      auth: { persistSession: false },
    });
    return this.client;
  }
}
