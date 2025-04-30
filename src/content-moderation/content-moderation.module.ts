import { Module } from '@nestjs/common';
import { ContentModerationService } from './content-moderation.service';
import { StorageModule } from '@/storage/storage.module';

@Module({
  providers: [ContentModerationService],
  imports: [StorageModule],
  exports: [ContentModerationService],
})
export class ContentModerationModule {}
