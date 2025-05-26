import { OpaqueAuthGuard, RolesGuard } from '@/auth/guard';
import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import { CourseKeyService } from './key.service';
import { GetUser } from '@/common/decorator';
import { Role, User } from '@/database/entities';
import { Roles } from '@/auth/decorator';
import { UUID } from 'crypto';
import { RedeemKeyDto } from './dto/redeem.dto';
import { ApiResponse } from '@nestjs/swagger';

@UseGuards(ThrottlerGuard, OpaqueAuthGuard, RolesGuard)
@Controller('keys')
export class CourseKeyRedemptionController {
  constructor(private readonly keyService: CourseKeyService) {}

  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'The Key is Already redeemed',
  })
  @HttpCode(HttpStatus.OK)
  @Roles(Role.USER)
  @Post('redeem')
  redeem(@GetUser() user: User, @Body() body: RedeemKeyDto) {
    const { key, courseId } = body;
    return this.keyService.redeem(user, key, courseId);
  }
}
