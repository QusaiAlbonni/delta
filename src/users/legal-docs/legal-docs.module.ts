import { Module } from '@nestjs/common';
import { LegalDocsController } from './legal-docs.controller';
import { LegalDocsService } from './legal-docs.service';
import { StorageModule } from '../../storage/storage.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LegalDoc, User } from '../../database/entities';

@Module({
  controllers: [LegalDocsController],
  imports: [StorageModule, TypeOrmModule.forFeature([User, LegalDoc])],
  providers: [LegalDocsService],
})
export class LegalDocsModule {}
