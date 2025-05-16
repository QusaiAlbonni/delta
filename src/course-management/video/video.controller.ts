import { Roles } from '@/auth/decorator';
import { OpaqueAuthGuard, RolesGuard, VerifiedGuard } from '@/auth/guard';
import { GetUser } from '@/common/decorator';
import { AdminUser, Role, TeacherUser, User } from '@/database/entities';
import {
  Body,
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import { VideoService } from './video.service';
import { CreateCourseVideoDto } from './dto/create.dto';

@UseGuards(ThrottlerGuard, OpaqueAuthGuard, RolesGuard, VerifiedGuard)
@Controller('courses/:course_id/videos')
export class VideoController {
  constructor(private readonly service: VideoService) {}

  @Roles(Role.TEACHER)
  @Post()
  create(
    @Param('course_id', ParseIntPipe) courseId: number,
    @GetUser() user: TeacherUser,
    @Body() dto: CreateCourseVideoDto,
  ) {
    return this.service.create(courseId, dto, user);
  }

  @Roles(Role.TEACHER, Role.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':id')
  delete(
    @Param('course_id', ParseIntPipe) courseId: number,
    @Param('id', ParseIntPipe) id: number,
    @GetUser() user: AdminUser | TeacherUser,
  ) {
    return this.service.remove(courseId, id, user);
  }
}
