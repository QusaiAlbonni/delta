import { FullUrl, GetUser } from '@/common/decorator';
import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { NotificationQueryDto } from './dto';
import { ThrottlerGuard } from '@nestjs/throttler';
import { ActiveGuard, OpaqueAuthGuard } from '@/auth/guard';
import { NotificationsService } from './notifications.service';
import { Roles } from '@/auth/decorator';
import { Role } from '@/database/entities';

@UseGuards(ThrottlerGuard, OpaqueAuthGuard, ActiveGuard)
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notifService: NotificationsService){}
  @Get()
  @Roles(Role.ADMIN, Role.TEACHER, Role.USER)
  async getAll(
    @GetUser('id') userId: number,
    @Query() query: NotificationQueryDto,
    @FullUrl() url: string
  ) {
    return this.notifService.getUsersNotifications(userId, query, url);
  }
}
