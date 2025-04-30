import { Inject, Injectable } from '@nestjs/common';
import { User } from '../database/entities';
import { SmsService } from './sms.service';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import { Logger } from 'winston';
import { WhatsappService } from './whatsapp.service';
@Injectable()
export class PhoneService {
  constructor(
    private smsService: SmsService,
    private whatsappService: WhatsappService,
    @Inject(WINSTON_MODULE_PROVIDER) private readonly logger: Logger,
  ) {}
  async sendSmsToUser(user: User, content: string) {
    const phone = user.phone;
    return await this.sendSms(phone, content);
  }

  async sendSms(phone: string, content: string) {
    const resp = await this.sendWhatsappMessage(phone, content)
    return resp;
  }

  async sendWhatsappMessage(phone: string, content: string) {
    let resp;
    try {
      resp = await this.whatsappService.sendMessage(phone, content);
    } catch (e) {
      this.logger.warn({
        message: 'Whatsapp Service failed',
        originalMessage: content,
      });
    }
    return resp;
  }
}
