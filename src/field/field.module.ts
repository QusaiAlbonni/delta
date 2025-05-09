import { Module } from '@nestjs/common';
import { FieldService } from './field.service';
import { FieldController } from './field.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Field } from '@/database/entities/field.entity';
import { StorageModule } from '@/storage/storage.module';
import { MulterModule } from '@nestjs/platform-express';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { CloudStorageService } from '@/storage/dms/cloud-storage.service';
import { getStorage } from '@/storage/file-backends';

@Module({
  controllers: [FieldController],
  providers: [FieldService],
  imports: [TypeOrmModule.forFeature([Field])],
  exports: [FieldService]
})
export class FieldModule {}
