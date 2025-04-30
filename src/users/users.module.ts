import { forwardRef, Module } from '@nestjs/common';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LegalDoc, User } from '../database/entities';
import { AuthModule } from '../auth/auth.module';
import { StorageModule } from '../storage/storage.module';
import { LegalDocsModule } from './legal-docs/legal-docs.module';
import { PhoneModule } from '../phone/phone.module';
import { ContentModerationModule } from '@/content-moderation/content-moderation.module';
import { NotificationsModule } from '@/notifications/notifications.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, LegalDoc]),
    forwardRef(() => AuthModule),
    StorageModule,
    LegalDocsModule,
    PhoneModule,
    ContentModerationModule,
    NotificationsModule
  ],
  exports: [UsersService],
  controllers: [UsersController],
  providers: [UsersService],
})
export class UsersModule {}
