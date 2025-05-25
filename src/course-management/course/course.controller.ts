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
  UseInterceptors,
  UploadedFile,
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
import { FullUrl, GetUser } from '@/common/decorator';
import { OptionalOpaqueAuthGuard } from '@/auth/guard/optional-opaque.guard';
import { ThrottlerGuard } from '@nestjs/throttler';
import { Roles } from '@/auth/decorator';
import { FileInterceptor } from '@nestjs/platform-express';
import { imageFileFilter } from '@/storage/utils';
import { StoredFile } from '@/storage/types/file';
import { ApiMultipart } from '@/swagger';

@UseGuards(ThrottlerGuard)
@Controller('courses')
export class CourseController {
  constructor(private readonly courseService: CourseService) {}

  @ApiMultipart(CreateCourseDto, 'image')
  @Roles(Role.TEACHER)
  @UseGuards(VerifiedGuard)
  @Post()
  @UseInterceptors(
    FileInterceptor('image', {
      fileFilter: imageFileFilter(),
      limits: { fileSize: 2 * 1024 * 1024 },
    }),
  )
  @UseGuards(OpaqueAuthGuard, RolesGuard, VerifiedGuard)
  async create(
    @GetUser() teacher: User,
    @Body() dto: CreateCourseDto,
    @UploadedFile() image: StoredFile | null,
  ): Promise<CourseResponseDto> {
    return this.courseService.create(teacher, dto, image);
  }

  @Get('me')
  @UseGuards(OpaqueAuthGuard)
  async findAllMe(
    @GetUser() user: User,
    @FullUrl() route: string,
    @Query() query: CourseQueryDto,
  ): Promise<PaginatedCourseResponseDto> {
    return this.courseService.findAllMine(query, route, user);
  }

  @ApiMultipart(CreateCourseDto, 'image')
  @UseInterceptors(
    FileInterceptor('image', {
      fileFilter: imageFileFilter(),
      limits: { fileSize: 2 * 1024 * 1024 },
    }),
  )
  @Patch(':id')
  @Roles(Role.TEACHER)
  @UseGuards(OpaqueAuthGuard, RolesGuard, VerifiedGuard)
  async update(
    @Param('id', ParseIntPipe) id: number,
    @GetUser() teacher: User,
    @Body() dto: UpdateCourseDto,
    @UploadedFile() image: StoredFile | null,
  ): Promise<CourseResponseDto> {
    return this.courseService.update(id, teacher, dto, image);
  }

  @UseGuards(OptionalOpaqueAuthGuard)
  @Get()
  async findAll(
    @Query() query: CourseQueryDto,
    @FullUrl() route: string,
    @GetUser() user: User | null,
  ) {
    return this.courseService.findAll(query, route, user);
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
  async delete(@Param('id', ParseIntPipe) id: number) {
    await this.courseService.remove(id);
  }
}
