// src/course/course.controller.ts
import {
  Controller,
  Post,
  Patch,
  Get,
  Param,
  Query,
  Body,
  UseGuards,
  ParseIntPipe,
  Delete,
  HttpStatus,
  HttpCode,
} from '@nestjs/common';
import { CourseService } from './course.service';
import { CreateCourseDto } from './dto/create.dto';
import { UpdateCourseDto } from './dto/update.dto';
import { CourseQueryDto } from './dto/query.dto';
import {
  CourseResponseDto,
  DetailedCourseResponseDto,
  PaginatedCourseResponseDto,
} from './dto/response.dto';
import { Role, User } from '@/database/entities';
import { OpaqueAuthGuard, RolesGuard, VerifiedGuard } from '@/auth/guard';
import { GetUser } from '@/common/decorator';
import { OptionalOpaqueAuthGuard } from '@/auth/guard/optional-opaque.guard';
import { ThrottlerGuard } from '@nestjs/throttler';
import { Roles } from '@/auth/decorator';

@UseGuards(ThrottlerGuard)
@Controller('courses')
export class CourseController {
  constructor(private readonly courseService: CourseService) {}

  @Roles(Role.TEACHER)
  @Post()
  @UseGuards(OpaqueAuthGuard, RolesGuard, VerifiedGuard)
  async create(
    @GetUser() teacher: User,
    @Body() dto: CreateCourseDto,
  ): Promise<CourseResponseDto> {
    return this.courseService.create(teacher, dto);
  }

  @Patch(':id')
  @Roles(Role.TEACHER)
  @UseGuards(OpaqueAuthGuard, RolesGuard, VerifiedGuard)  
  async update(
    @Param('id', ParseIntPipe) id: number,
    @GetUser() teacher: User,
    @Body() dto: UpdateCourseDto,
  ): Promise<CourseResponseDto> {
    return this.courseService.update(id, teacher, dto);
  }

  @Get()
  async findAll(
    @Query() query: CourseQueryDto,
  ) {
    return this.courseService.findAll(query);
  }

  @Get(':id')
  @UseGuards(OptionalOpaqueAuthGuard)
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @GetUser() user: User | null,
  ): Promise<DetailedCourseResponseDto> {
    return this.courseService.findOne(id, user);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Roles(Role.ADMIN)
  @UseGuards(OpaqueAuthGuard, RolesGuard, VerifiedGuard)
  async delete(@Param('id', ParseIntPipe) id: number){
    await this.courseService.remove(id);
  }
}
