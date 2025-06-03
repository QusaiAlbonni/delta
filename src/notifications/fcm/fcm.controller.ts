import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  UseGuards,
  Param,
  Delete,
  HttpStatus,
  HttpCode,
} from '@nestjs/common';
import { FcmService } from './fcm.service';
import { CreateFcmDto } from './dto/create-fcm.dto';
import { GetUser } from '@/common/decorator';
import { ThrottlerGuard } from '@nestjs/throttler';
import { OpaqueAuthGuard } from '@/auth/guard';
import { UpdateFcmDto } from './dto/update.dto';

@Controller('fcm/devices')
@UseGuards(ThrottlerGuard, OpaqueAuthGuard)
export class FcmController {
  constructor(private readonly fcmService: FcmService) {}

  @Post()
  create(@Body() createFcmDto: CreateFcmDto, @GetUser('id') userId: number) {
    return this.fcmService.create(createFcmDto, userId);
  }

  @Patch('/:token')
  update(
    @Body() dto: UpdateFcmDto,
    @GetUser('id') userId: number,
    @Param('token') token: string,
  ) {
    return this.fcmService.update(dto, userId, token);
  }

  @Delete('/:token')
  @HttpCode(HttpStatus.NO_CONTENT)
  delete(@GetUser('id') userId: number, @Param('token') token: string) {
    return this.fcmService.delete(userId, token);
  }

  @Get()
  findAll(@GetUser('id') userId: number) {
    return this.fcmService.findAll(userId);
  }
}
