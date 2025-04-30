import { Module } from '@nestjs/common';
import { StorageService } from './storage.service';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { FileUrlInterceptor } from './interceptor/file-url.interceptor';
import { CloudStorageService } from './dms/cloud-storage.service';
import { LocalStorageService } from './dms/local-storage/local-storage.service';
import { RekognitionService } from './rekognition/rekognition.service';

@Module({
  providers: [
    StorageService,
    {
      provide: APP_INTERCEPTOR,
      useClass: FileUrlInterceptor,
    },
    CloudStorageService,
    LocalStorageService,
    RekognitionService,
  ],
  exports: [StorageService, CloudStorageService, LocalStorageService, RekognitionService],
})
export class StorageModule {}
