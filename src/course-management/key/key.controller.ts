import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
  UseGuards,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { CourseKeyService } from './key.service';
import { CreateKeyDto } from './dto/create-key.dto';
import { OpaqueAuthGuard, RolesGuard, VerifiedGuard } from '@/auth/guard';
import { ThrottlerGuard } from '@nestjs/throttler';
import { FullUrl, GetUser } from '@/common/decorator';
import { Role, User } from '@/database/entities';
import { Roles } from '@/auth/decorator';
import { AccessKeyQueryDto } from './dto/query.dto';

@UseGuards(ThrottlerGuard, OpaqueAuthGuard, RolesGuard)
@Controller('courses/:course_id/keys')
export class CourseKeyController {
  constructor(private readonly keyService: CourseKeyService) {}

  @Roles(Role.TEACHER, Role.ADMIN)
  @UseGuards(VerifiedGuard)
  @Post('bulk')
  create(
    @Body() createKeyDto: CreateKeyDto,
    @Param('course_id', ParseIntPipe) courseId: number,
    @GetUser() user: User,
  ) {
    return this.keyService.create(createKeyDto, courseId, user);
  }

  @Roles(Role.TEACHER, Role.ADMIN)
  @UseGuards(VerifiedGuard)
  @Get()
  findAll(
    @Query() query: AccessKeyQueryDto,
    @GetUser() user: User,
    @FullUrl() route: string,
    @Param('course_id', ParseIntPipe) courseId: number,
  ) {
    return this.keyService.findAll(query, user, route, courseId);
  }

  @Roles(Role.ADMIN, Role.TEACHER)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(
    @Param('id', ParseIntPipe) id: number,
    @Param('course_id', ParseIntPipe) courseId: number,
    @GetUser() user: User,
  ) {
    return this.keyService.remove(+id, courseId, user);
  }
}
