import {
  BadRequestException,
  ConflictException,
  forwardRef,
  Inject,
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import { TokenService } from './token.service';
import { Role, Token, User } from '../../database/entities';
import { UsersService } from '../../users/users.service';
import * as argon from 'argon2';
import { LoginDto } from '../dto/login.dto';
import { plainToInstance } from 'class-transformer';
import { UserResponseDto } from '../../users/dto';
import { OtpService } from '../otp/otp.service';
import { ConfigService } from '@nestjs/config';
import {
  ActivateAccountDto,
  ResetPasswordVerifyDto,
  ResetPasswordDto,
  SetPasswordDto,
  ResetPasswordConfirmDto,
} from '../dto';
import { AuthenticatedUserResponseDto } from '../dto/authenticated-user.dto';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import { Logger } from 'winston';
import { StorageService } from '../../storage/storage.service';

@Injectable()
export class AuthService {
  private otpTtl: number;
  static otpLength: number = 6;

  constructor(
    private tokenService: TokenService,
    @Inject(forwardRef(() => UsersService))
    private userService: UsersService,
    private otpService: OtpService,
    configService: ConfigService,
    private storageService: StorageService,
    @Inject(WINSTON_MODULE_PROVIDER) private readonly logger: Logger,
  ) {
    this.otpTtl = parseInt(configService.get<string>('OTP_TTL') || '50000');
  }

  async authenticateToken(token: string): Promise<User | null> {
    const tokenRecord = await this.tokenService.findToken(token);
    if (!tokenRecord || tokenRecord.revoked) {
      return null;
    }

    if (tokenRecord.expiresAt && new Date(tokenRecord.expiresAt) < new Date()) {
      return null;
    }

    const user = tokenRecord.user;
    if (!user) {
      return null;
    }

    user.isAuthenticated = true;
    user.currentToken = tokenRecord;

    return user;
  }

  async logout(user: User) {
    this.logger.info({
      message: 'user logged out',
      userId: user.id,
    });
    await this.tokenService.deleteToken(user.currentToken);
  }

  async login(dto: LoginDto): Promise<AuthenticatedUserResponseDto> {
    const user = await this.userService.findByPhone(dto.phone);

    const e = new BadRequestException(['كلمة المرور او المستخدم غير صحيحين']);

    if (!user || !user.password) {
      if (user) {
        this.logger.warn({
          message: 'failed user attempt to login',
          error: 'incorrect phone',
          phone: dto.phone,
        });
      }
      throw e;
    }

    const passowrdMatches = await this.verifyPassword(
      dto.password,
      user.password,
    );

    if (!passowrdMatches) {
      this.logger.warn({
        message: 'failed user attempt to login',
        error: 'incorrect password',
        userId: user.id,
      });
      throw e;
    }

    await this.tokenService.deleteAllTokens(user);

    const { token } = await this.storeOpaqueToken(user.id);

    return {
      access_token: token,
      user: plainToInstance(UserResponseDto, user),
    };
  }
  /**
   *
   * @param phone phone number
   * @param password password
   * @returns
   */
  async authenticateAdminJS(phone: string, password: string) {
    const dto = new LoginDto();
    dto.phone = phone;
    dto.password = password;
    const user = await this.userService.findByPhone(dto.phone);

    if (!user || !user.password || user.role !== Role.ADMIN) {
      return null;
    }

    const passowrdMatches = await this.verifyPassword(
      dto.password,
      user.password,
    );

    if (!passowrdMatches) {
      return null;
    }

    const adminJSUser = {
      id: user.id.toString(),
      email: user.phone,
      title: user.fullName ?? undefined,
      avatarUrl:
        (await this.storageService.getFileUrl(user.profilePicture)) ??
        undefined,
    };
    console.log(adminJSUser);

    return adminJSUser;
  }

  async storeOpaqueToken(userId: number): Promise<Token> {
    const tokenString = this.tokenService.generateOpaqueToken();
    const token = await this.tokenService.createToken(
      userId,
      tokenString,
      'opaque',
      null,
    );
    return token;
  }

  async setPassword(user: User, dto: SetPasswordDto) {
    if (
      !user.password ||
      !(await this.verifyPassword(dto.oldPassword, user.password))
    ) {
      this.logger.warn({
        message: 'user attempted to set password',
        error: 'incorrect password',
        userId: user.id,
      });
      throw new UnauthorizedException(['كلمة المرور غير صحيحة']);
    }
    const hash = await this.hashPassword(dto.newPassword);

    await this.userService.changePassword(hash, user);
  }
  async activateAccount(dto: ActivateAccountDto, user: User) {
    if (user.isActive) {
      throw new ConflictException(['الحساب نفعل مسبقا']);
    }
    const key = `otp:activation:${user.id}`;

    const result = await this.otpService.verifyOtp(dto.activationToken, key);
    if (!result) {
      this.logger.warn({
        message: 'user attempted to activate',
        error: 'incorrect passcode',
        userId: user.id,
      });
      throw new BadRequestException(['الرمز السري غير صحيح']);
    }
    await this.userService.activateUser(user);
    await this.postResetCleanup(key);
  }
  async sendActivation(user: User) {
    if (user.isActive) {
      throw new ConflictException(['الحساب نفعل مسبقا']);
    }
    const key = `otp:activation:${user.id}`;
    const existingOtp = await this.otpService.getOtp(key);
    if (existingOtp) {
      throw new ConflictException([
        'تم بالفعل ارسال الرمز انتظر حتى تنتهي المدة لاعادة الارسال',
      ]);
    }
    const otp = await this.otpService.generateOtp(
      this.otpTtl,
      AuthService.otpLength,
      key,
    );
    if (!otp) {
      throw new InternalServerErrorException();
    }
    await this.otpService.sendOtp(otp, user);
  }
  async resetPassword(dto: ResetPasswordDto) {
    const user = await this.userService.findByPhone(dto.phone);
    if (!user) {
      throw new BadRequestException(['حصل خطأ']);
    }
    const key = `otp:reset_password:${user.id}`;
    const existingOtp = await this.otpService.getOtp(key);
    if (existingOtp) {
      throw new ConflictException([
        'تم بالفعل ارسال الرمز انتظر حتى تنتهي المدة لاعادة الارسال',
      ]);
    }
    const otp = await this.otpService.generateOtp(
      this.otpTtl,
      AuthService.otpLength,
      key,
    );
    this.logger.info({
      message: 'user requested a password reset',
      userId: user.id,
    });
    if (!otp) {
      throw new InternalServerErrorException();
    }
    await this.otpService.sendOtp(otp, user);
  }

  async verifyResetPasswordToken(dto: ResetPasswordVerifyDto) {
    const e = new BadRequestException(['حصل خطأ']);

    const user = await this.userService.findByPhone(dto.phone);
    if (!user) {
      throw e;
    }

    const key = `otp:reset_password:${user.id}`;
    const result = await this.otpService.verifyOtp(dto.token, key);

    if (!result) {
      this.logger.warn({
        message: 'user attempted to verify reset password passcode',
        error: 'incorrect passcode',
        userId: user.id,
      });
      throw e;
    }

    try {
      await this.otpService.markAsVerified(key, this.otpTtl);

      this.logger.info({
        message: 'user verifies reset password passcode successfuly',
        userId: user.id,
      });
    } catch {
      throw e;
    }
  }

  async confirmPasswordReset(dto: ResetPasswordConfirmDto) {
    const e = new BadRequestException(['حصل خطأ']);

    const user = await this.userService.findByPhone(dto.phone);
    if (!user) {
      throw e;
    }

    const key = `otp:reset_password:${user.id}`;

    const otp = await this.otpService.getOtp(key);

    if (!otp || !otp.verified) throw e;

    const hash = await this.hashPassword(dto.newPassword);

    await this.userService.changePassword(hash, user);

    this.logger.info({
      message: 'user reset password successful',
      userId: user.id,
    });

    if (dto.logoutAllSessions) {
      await this.tokenService.deleteAllTokens(user);
    }

    await this.postResetCleanup(key);
  }

  async postResetCleanup(key: string) {
    await this.otpService.deleteOtp(key);
    return;
  }

  async hashPassword(password: string): Promise<string> {
    return argon.hash(password);
  }
  async verifyPassword(candidate: string, hash: string): Promise<boolean> {
    return argon.verify(hash, candidate);
  }
}
