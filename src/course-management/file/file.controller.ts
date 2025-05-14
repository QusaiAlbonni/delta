import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { CreateFileDto } from './dto/create.dto';
import { GetUser } from '@/common/decorator';
import { Role, User } from '@/database/entities';
import { ThrottlerGuard } from '@nestjs/throttler';
import { OpaqueAuthGuard, RolesGuard, VerifiedGuard } from '@/auth/guard';
import { Roles } from '@/auth/decorator';
import { FileInterceptor } from '@nestjs/platform-express';
import { StoredFile } from '@/storage/types/file';
import { pdfFileFilter } from '@/storage/utils';
import { FileService } from './file.service';
import { ApiMultipart } from '@/swagger';

@UseGuards(ThrottlerGuard, OpaqueAuthGuard)
@Controller('courses/:course_id/files')
export class FileController {
  constructor(private readonly fileService: FileService) {}

  @ApiMultipart(CreateFileDto, 'file')
  @UseGuards(RolesGuard, VerifiedGuard)
  @UseInterceptors(
    FileInterceptor('file', {
      fileFilter: pdfFileFilter(),
      limits: { fileSize: 2 * 1024 * 1024 },
    }),
  )
  @Roles(Role.TEACHER)
  @Post()
  create(
    @Param('course_id', ParseIntPipe) courseId: number,
    @Body() dto: CreateFileDto,
    @GetUser() user: User,
    @UploadedFile() file: StoredFile,
  ) {
    return this.fileService.create(user, courseId, file, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  delete(
    @Param('id', ParseIntPipe) id: number,
    @Param('course_id', ParseIntPipe) courseId: number,
    @GetUser() user: User,
  ) {
    return this.fileService.remove(id, user, courseId);
  }
}
