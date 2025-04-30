import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Inject, Injectable } from '@nestjs/common';
import { PhoneService } from '../../phone/phone.service';
import * as crypto from 'crypto';
import { Cache } from 'cache-manager';
import { User } from '../../database/entities';

interface Otp {
  code: string;
  verified: boolean;
}

@Injectable()
export class OtpService {
  constructor(
    private phoneService: PhoneService,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
  ) {}

  /**
   * Generates a random OTP, stores it in the cache, and returns the OTP object.
   * @param ttl Time-to-live in seconds
   * @param length Length of the OTP
   * @param key Cache key
   */
  async generateOtp(
    ttl: number,
    length: number,
    key: string,
  ): Promise<Otp | null> {
    let otp: Otp | null = {
      code: this.generateCode(length),
      verified: false,
    };
    otp = await this.storeOtp(key, otp, ttl);
    return otp;
  }

  generateCode(length: number): string {
    return crypto.randomInt(10 ** (length - 1), 10 ** length).toString();
  }

  /**
   * Stores the OTP in the cache.
   * @param key Cache key
   * @param otp The OTP object to store
   * @param ttl Time-to-live in seconds
   */
  async storeOtp(key: string, otp: Otp, ttl: number): Promise<Otp | null> {
    return await this.cacheManager.set(key, otp, ttl);
  }

  /**
   * Verifies an OTP by checking it against the stored OTP.
   * @param candidate The OTP provided for verification
   * @param key Cache key where the OTP is stored
   */
  async verifyOtp(candidate: string, key: string): Promise<boolean> {
    const otp = await this.getOtp(key);
    if (!otp) {
      return false;
    }
    return candidate === otp.code;
  }

  async markAsVerified(key: string, ttl: number) {
    const otp = await this.getOtp(key);
    if (!otp) {
      return null;
    }
    if (otp.verified) throw new Error('Otp is already verified');
    otp.verified = true;
    return await this.storeOtp(key, otp, ttl);
  }

  /**
   * Sends the OTP via SMS to the specified user.
   * @param otp The OTP object
   * @param user The user to whom the SMS is sent
   */
  async sendOtp(otp: Otp, user: User): Promise<any> {
    const message = `رمز التحقق لحسابك على Arabesk هو: \n${otp.code}`;
    return this.phoneService.sendSmsToUser(user, message);
  }

  /**
   * Retrieves the OTP from the cache.
   * @param key Cache key where the OTP is stored
   */
  async getOtp(key: string): Promise<Otp | null> {
    return await this.cacheManager.get(key);
  }

  /**
   * Deletes the OTP from the cache.
   * @param key Cache key where the OTP is stored
   */
  async deleteOtp(key: string): Promise<boolean> {
    return await this.cacheManager.del(key);
  }
}
