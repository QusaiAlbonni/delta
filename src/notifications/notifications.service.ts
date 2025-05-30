import { Notification, Role, User } from '@/database/entities';
import { Inject, Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, In, Repository } from 'typeorm';
import { NotificationQueryDto, PaginatedNotificaionResponseDto } from './dto';
import { IPaginationOptions, paginate } from 'nestjs-typeorm-paginate';
import { plainToInstance } from 'class-transformer';
import { I18nMessagingPayload, MessagingPayload } from './messaging/message';
import { MessagingService } from './messaging/messaging.service';
import { I18nService } from 'nestjs-i18n';
import { DEFAULT_LANG } from '@/common/constant';
import { resolveLocalizedString } from '@/translations/helpers';
import { RequireOnly } from '@/common/utils';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import { NotifyAllDto } from './dto/notify-all.dto';
import { SendNotificationTargetOption } from './enums/send-notif.enum';

const NOTIFICATION_CREATION_BATCH_SIZE = 100;

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(Notification)
    private readonly notifRepository: Repository<Notification>,
    private readonly messagingService: MessagingService,
    @InjectRepository(User) private readonly userRepo: Repository<User>,
    @Inject(WINSTON_MODULE_PROVIDER) private readonly logger: Logger,
    private readonly i18n: I18nService,
  ) {}

  async getUsersNotifications(
    userId: number,
    query: NotificationQueryDto,
    url: string,
  ) {
    const paginatedResult = await paginate(
      this.notifRepository,
      { ...query, route: url } as IPaginationOptions,
      { where: { userId }, order: { id: 'DESC' } },
    );

    return plainToInstance(PaginatedNotificaionResponseDto, paginatedResult);
  }

  async notifyUser(
    userId: number,
    message: I18nMessagingPayload,
    lang: string = DEFAULT_LANG,
  ) {
    const translatedMessage = this.resolveI18nMessagingPayload(message, lang);
    const notif = await this.create(userId, translatedMessage);
    await this.messagingService.sendToUser(translatedMessage, userId);
    return notif;
  }
  /**
   *
   * @param condition The Condition that specifies which users to notify
   * @param message The message to send
   * @param lang the Lang
   * NOTE: this method is simplified it assumes the same language for all users
   */
  async notifyUsers(
    condition: FindOptionsWhere<User> | FindOptionsWhere<User>[],
    message: I18nMessagingPayload,
    lang: string = DEFAULT_LANG,
  ) {
    const translatedMessage = this.resolveI18nMessagingPayload(message, lang);
    await this.batchNotify(condition, translatedMessage);
  }

  async batchNotify(
    userCondition: FindOptionsWhere<User> | FindOptionsWhere<User>[],
    message: MessagingPayload,
    batchSize: number = NOTIFICATION_CREATION_BATCH_SIZE,
  ) {
    const users = await this.userRepo.find({
      where: userCondition,
      select: { id: true },
    });

    const promises: Promise<unknown>[] = [];

    for (let i = 0; i < users.length; i += batchSize) {
      const batch = users.slice(i, i + batchSize);
      const p = this.bulkCreate(batch, message)
        .then(
          async () =>
            await this.messagingService.sendToUsers(message, {
              id: In(batch.map((u) => u.id)),
            }),
        )
        .catch((e) => {
          this.logger.warn({
            message: 'an issue occured while batching notification creation',
            error: e,
          });
        });
      promises.push(p);
    }

    await Promise.all(promises);
  }

  async bulkCreate(
    users: RequireOnly<User, 'id'>[],
    message: MessagingPayload,
  ) {
    const notifs: Notification[] = [];
    for (let user of users) {
      notifs.push(this.notifRepository.create({ userId: user.id, ...message }));
    }
    return await this.notifRepository.insert(notifs);
  }

  async notifyAll(options: NotifyAllDto) {
    const where: FindOptionsWhere<User> = {};
    const role = this.mapTargetToRole(options.target);
    if (role) {
      where.role = role;
    }
    await this.batchNotify(where, {
      title: options.title,
      body: options.message,
      type: 'system',
    });
  }

  private mapTargetToRole(target: SendNotificationTargetOption) {
    const map = {
      [SendNotificationTargetOption.TEACHERS]: Role.TEACHER,
      [SendNotificationTargetOption.STUDENTS]: Role.USER,
      [SendNotificationTargetOption.ALL]: null,
    };
    return map[target];
  }

  async create(
    userId: number,
    message: MessagingPayload,
  ): Promise<Notification> {
    const notif = this.notifRepository.create({ userId, ...message });
    return await this.notifRepository.save(notif);
  }

  resolveI18nMessagingPayload(
    payload: I18nMessagingPayload,
    lang: string,
  ): MessagingPayload {
    const resolvedTitle = resolveLocalizedString(
      this.i18n,
      payload.title,
      lang,
    );

    const resolvedBody = payload.body
      ? resolveLocalizedString(this.i18n, payload.body, lang)
      : null;

    return {
      title: resolvedTitle,
      body: resolvedBody,
      type: payload.type ?? null,
      data: payload.data ?? null,
    };
  }
}
