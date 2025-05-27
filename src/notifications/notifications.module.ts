import { Module } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Notification } from '@/database/entities';
import { FcmModule } from './fcm/fcm.module';
import { MessagingModule } from './messaging/messaging.module';
import { NotificationsController } from './notifications.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Notification]), FcmModule, MessagingModule],
  exports: [NotificationsService],
  providers: [NotificationsService],
  controllers: [NotificationsController]
})
export class NotificationsModule {}
