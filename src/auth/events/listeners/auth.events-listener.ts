import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import {
  AuthEventType,
  UserSessionsClearedPayload,
} from '../models/auth.events';
import { NotificationsService } from '@/notifications/notifications.service';
import { MessagingService } from '@/notifications/messaging/messaging.service';

@Injectable()
export class AuthEventListener {
  constructor(private readonly messagingService: MessagingService) {}
  @OnEvent(AuthEventType.USER_SESSIONS_CLEARED)
  async onUserSessionsCleared(payload: UserSessionsClearedPayload) {
    await this.messagingService.sendToUser(
      {
        title: 'user sessions cleared',
        body: 'user sessions cleared',
        type: AuthEventType.USER_SESSIONS_CLEARED,
      },
      payload.userId,
    );
  }
}
