import { Inject, Injectable } from '@nestjs/common';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import { Logger } from 'winston';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import { NotificationsService } from '@/notifications/notifications.service';
import { OnEvent } from '@nestjs/event-emitter';
import { UserEvent } from './user-events';
import { User } from '@/database/entities';
import { messaging } from 'firebase-admin';
@Injectable()
export class UserEventListener {
  constructor(
    @Inject(WINSTON_MODULE_PROVIDER) private readonly logger: Logger,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
    private readonly notificationService: NotificationsService,
  ) {}

  @OnEvent(UserEvent.SELLER_APPROVED)
  async onSellerApproved(user: User) {
    try {
      await this.notificationService.notifyUser(user.id, {
        title: {
          key: 'notifications.sellerApprovedTitle',
          args: {
            name: user.firstName,
          },
        },
        body: {
          key: 'notifications.sellerApprovedBody',
          args: {
            name: user.firstName,
          },
        },
        type: UserEvent.SELLER_APPROVED,
      });
    } catch (e) {
      this.logger.error({
        message:
          'something went wrong when sending notification for approving seller',
        e: e.toString(),
      });
    }
  }
}
