import { Module } from '@nestjs/common';
import { MessagingService } from './messaging.service';
import { FcmMessagingService } from '../fcm/fcm-messaging/fcm-messaging.service';
import { FcmModule } from '../fcm/fcm.module';

@Module({
  providers: [
    {
      provide: MessagingService,
      useExisting: FcmMessagingService,
    },
  ],
  exports: [MessagingService],
  imports: [FcmModule],
})
export class MessagingModule {}
