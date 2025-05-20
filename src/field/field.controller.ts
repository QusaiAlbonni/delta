import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseInterceptors,
  UploadedFile,
  UseGuards,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { FieldService } from './field.service';
import { CreateFieldDto } from './dto/create-field.dto';
import { UpdateFieldDto } from './dto/update-field.dto';
import { ApiMultipart } from '@/swagger';
import { DynamicFileInterceptor } from '@/storage/interceptor/file.interceptor';
import { imageFileFilter } from '@/storage/utils';
import { StoredFile } from '@/storage/types/file';
import { OpaqueAuthGuard, RolesGuard } from '@/auth/guard';
import { Role } from '@/database/entities';
import { Roles } from '@/auth/decorator';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { getDiskStorage } from '@/storage/file-backends';

@Controller('fields')
@UseGuards()
export class FieldController {
  constructor(private readonly fieldService: FieldService) {}

  @ApiMultipart(CreateFieldDto, 'image')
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
    @Body() createFieldDto: CreateFieldDto,
    @UploadedFile() image: StoredFile | null,
  ) {
    return this.fieldService.create(createFieldDto, image);
  }

  @Get()
  findAll() {
    return this.fieldService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.fieldService.findOne(+id);
  }

  @ApiMultipart(UpdateFieldDto, 'image')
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
    @Body() updateFieldDto: UpdateFieldDto,
    @UploadedFile() image: StoredFile | null,
  ) {
    return this.fieldService.update(+id, updateFieldDto, image);
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(OpaqueAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.fieldService.remove(+id);
  }
}
