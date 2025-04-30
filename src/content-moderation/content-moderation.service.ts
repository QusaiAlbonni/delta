import {
  RekognitionService,
} from '@/storage/rekognition/rekognition.service';
import { StoredFile } from '@/storage/types/file';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class ContentModerationService {
  private isDebug: boolean;
  private bucket: string;
  constructor(
    private readonly configService: ConfigService,
    private readonly rekoService: RekognitionService,
  ) {
    this.isDebug = configService.get<string>('DEBUG') === 'true';
    this.bucket = configService.get<string>('S3_BUCKET_NAME') || '';
  }

  /**
   * 
   * @param source the file to be tested
   * @param minConfidence the confidence needed for the image to be inappropriate to flag it
   * @returns Boolean true if the content is inappropriate (Bad) false if the content is fine
   */
  async detectInappropriateContent(
    source: StoredFile,
    minConfidence = 70,
  ): Promise<boolean> {
    if (this.isDebug) {
      return false;
    } else {
      if (!source.storageKey) return false;
      return (
        await this.rekoService.detectInappropriateContent({
          bucket: this.bucket,
          key: source.storageKey,
        })
      ).isInappropriate;
    }
  }
}
