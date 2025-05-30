import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  Query,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { SubjectService } from './subject.service';
import { UpdateSubjectDto } from './dto/update-subject.dto';
import { OpaqueAuthGuard, RolesGuard } from '@/auth/guard';
import { ApiMultipart } from '@/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { imageFileFilter } from '@/storage/utils';
import { Roles } from '@/auth/decorator';
import { Role } from '@/database/entities';
import { StoredFile } from '@/storage/types/file';
import { CreateSubjectDto } from './dto/create-subject.dto';
import { SubjectQueryDto } from './dto/query.dto';

@Controller('subjects')
@UseGuards()
export class SubjectController {
  constructor(private readonly subjectService: SubjectService) {}

  @ApiMultipart(CreateSubjectDto, 'image')
  @UseInterceptors(
    FileInterceptor('image', {
      fileFilter: imageFileFilter(),
      limits: { fileSize: 1024 * 1024 * 2 },
    }),
  )
  @UseGuards(OpaqueAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Post()
  create(
    @Body() createSubjectDto: CreateSubjectDto,
    @UploadedFile() image: StoredFile | null,
  ) {
    return this.subjectService.create(createSubjectDto, image);
  }

  @Get()
  findAll(@Query() query: SubjectQueryDto) {
    return this.subjectService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.subjectService.findOne(+id);
  }

  @ApiMultipart(UpdateSubjectDto, 'image')
  @UseInterceptors(
    FileInterceptor('image', {
      fileFilter: imageFileFilter(),
      limits: { fileSize: 1024 * 1024 * 2 },
    }),
  )
  @UseGuards(OpaqueAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateSubjectDto: UpdateSubjectDto,
    @UploadedFile() image: StoredFile | null,
  ) {
    return this.subjectService.update(+id, updateSubjectDto, image);
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(OpaqueAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.subjectService.remove(+id);
  }
}
