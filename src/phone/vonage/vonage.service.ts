import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Vonage } from '@vonage/server-sdk';
import { Auth } from '@vonage/auth';
import { SmsService } from '../sms.service';

@Injectable()
export class VonageService implements SmsService {
  private vonage: Vonage;
  private sender: string;

  constructor(configService: ConfigService) {
    const apiKey = configService.get<string>('VONAGE_API_KEY');
    const apiSecret = configService.get<string>('VONAGE_API_SECRET');
    const sender = configService.get<string>('VONAGE_SENDER');

    if (!apiKey || !apiSecret || !sender) {
      return;
    }

    const creds = new Auth({ apiKey, apiSecret });
    const vonage = new Vonage(creds);

    this.vonage = vonage;
    this.sender = sender;
  }

  async sendSms(phone: string, content: string) {
    phone = this.rawPhoneNumber(phone);
    const resp = await this.vonage.sms.send({
      to: phone,
      from: this.sender,
      text: content,
    });
    return resp;
  }

  rawPhoneNumber(phone: string): string {
    return phone.startsWith('+') ? phone.slice(1) : phone;
  }
}
