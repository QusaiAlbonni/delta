import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { LoginDto } from './dto/login.dto';
import { AuthService } from './services/auth.service';
import { GetUser } from '../common/decorator';
import { User } from '../database/entities';
import { ActiveGuard, OpaqueAuthGuard } from './guard';
import { ActivateAccountDto, SetPasswordDto } from './dto';
import {
  ResetPasswordDto,
  ResetPasswordVerifyDto,
  ResetPasswordConfirmDto,
} from './dto';
import { ThrottlerGuard } from '@nestjs/throttler';
import { ApiBody, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AuthenticatedUserResponseDto } from './dto/authenticated-user.dto';

@UseGuards(ThrottlerGuard)
@Controller('auth')
export class AuthController {
  constructor(
    private authService: AuthService,
  ) {}

  @ApiOperation({ summary: 'Create a new user' })
  @ApiResponse({
    status: 200,
    description: 'Token generated successfully',
    type: AuthenticatedUserResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Phone or password is bad',
  })
  @ApiBody({ type: LoginDto })
  @HttpCode(HttpStatus.OK)
  @Post('/login')
  async login(@Body() dto: LoginDto) {
    return await this.authService.login(dto);
  }

  @ApiOperation({ summary: 'Logs out the user of the current session' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'the user is logged out',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description:
      'Unauthorized in case a user is not authenticated (missing token)',
  })
  @UseGuards(OpaqueAuthGuard)
  @HttpCode(HttpStatus.OK)
  @Post('/logout')
  async logout(@GetUser() user: User) {
    return await this.authService.logout(user);
  }

  @ApiOperation({ summary: 'Sends account activation code' })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'the code have been sent',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description:
      'Unauthorized in case a user is not authenticated (missing token)',
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'The account is already active',
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'A past code is not yet expired',
  })
  @UseGuards(OpaqueAuthGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  @Post('/send-activation')
  async sendActivation(@GetUser() user: User) {
    return await this.authService.sendActivation(user);
  }

  @ApiOperation({ summary: 'Sends account activation code' })
  @ApiBody({ type: ActivateAccountDto })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'the code have been sent',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description:
      'Unauthorized in case a user is not authenticated (missing token)',
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'The account is already active',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'incorrect activation token',
  })
  @UseGuards(OpaqueAuthGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  @Post('/activate-account')
  async activateAccount(
    @GetUser() user: User,
    @Body() dto: ActivateAccountDto,
  ) {
    return this.authService.activateAccount(dto, user);
  }

  @ApiOperation({ summary: 'Sets a new password e.g: Forgot password' })
  @ApiBody({ type: ResetPasswordVerifyDto })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'the code has been verified',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'incorrect code or phone number',
  })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Post('/reset-password/verify-token')
  async verifyResetPasswordToken(@Body() dto: ResetPasswordVerifyDto) {
    await this.authService.verifyResetPasswordToken(dto);
  }

  @ApiOperation({ summary: 'Sets a new password' })
  @ApiBody({ type: ResetPasswordConfirmDto })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Something went wrong',
  })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'Password successfully reset',
  })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Post('/reset-password/confirm')
  async confirmResetPassword(@Body() dto: ResetPasswordConfirmDto) {
    await this.authService.confirmPasswordReset(dto);
  }

  @ApiOperation({ summary: 'Sets a new password' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'the password has been set',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description:
      'Unauthorized in case a user is not authenticated (missing token), old password incorrect, ',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'User account is not activated',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'password not good enough',
  })
  @UseGuards(OpaqueAuthGuard, ActiveGuard)
  @Patch('/set-password')
  async setPassword(@GetUser() user: User, @Body() dto: SetPasswordDto) {
    return this.authService.setPassword(user, dto);
  }

  @ApiOperation({
    summary: 'Request a password reset, sends a code to user phone or email',
  })
  @ApiBody({ type: ResetPasswordDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'The Code have been sent',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Something went wrong',
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'Past Code is not yet expired',
  })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Post('/reset-password')
  async resetPassword(@Body() dto: ResetPasswordDto) {
    return this.authService.resetPassword(dto);
  }
}
