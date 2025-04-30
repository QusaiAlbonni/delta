import { Notification } from '@/database/entities';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotificationQueryDto, PaginatedNotificaionResponseDto } from './dto';
import { IPaginationOptions, paginate } from 'nestjs-typeorm-paginate';
import { plainToInstance } from 'class-transformer';
import { I18nMessagingPayload, MessagingPayload } from './messaging/message';
import { MessagingService } from './messaging/messaging.service';
import { I18nService } from 'nestjs-i18n';
import { DEFAULT_LANG } from '@/common/constant';
import { resolveLocalizedString } from '@/translations/helpers';

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(Notification)
    private readonly notifRepository: Repository<Notification>,
    private readonly messagingService: MessagingService,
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
