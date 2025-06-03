import { Module } from '@nestjs/common';
import { FcmService } from './fcm.service';
import { FcmController } from './fcm.controller';
import { FcmMessagingService } from './fcm-messaging/fcm-messaging.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FirebaseService } from './firebase/firebase.service';
import { FCMDevice } from '@/database/entities';

@Module({
  imports: [TypeOrmModule.forFeature([FCMDevice])],
  exports: [FcmMessagingService, FirebaseService, FcmService],
  providers: [FcmMessagingService, FirebaseService, FcmService],
  controllers: [FcmController],
})
export class FcmModule {}
