import { CourseFile, User } from '@/database/entities';
import { StoredFile } from '@/storage/types/file';
import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { CreateFileDto } from './dto/create.dto';
import { StorageService } from '@/storage/storage.service';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CourseService } from '../course/course.service';
import { getPdfPageCount } from '@/storage/utils';
import { plainToInstance } from 'class-transformer';
import { FileResponseDto } from './dto/response.dto';
import { findByPkOrThrow } from '@/database/utils/find-or-throw';
import { Visibility } from '../types/visibility.enum';

@Injectable()
export class FileService {
  constructor(
    private readonly storageService: StorageService,
    @InjectRepository(CourseFile)
    private readonly fileRepo: Repository<CourseFile>,
    private readonly courseService: CourseService,
  ) {}

  serialize(instance: CourseFile | CourseFile[]) {
    return plainToInstance(FileResponseDto, instance);
  }

  async findByIdOrThrow(id: number) {
    return await findByPkOrThrow(this.fileRepo, { id });
  }

  async create(
    teacher: User,
    courseId: number,
    file: StoredFile | null,
    createFileDto: CreateFileDto,
  ) {
    if (!file || !file.storageKey)
      throw new BadRequestException('File field is required.');

    const course = await this.courseService.findByIdOrThrow(courseId);

    if (!this.courseService.canUpdate(teacher, course))
      throw new ForbiddenException();

    const visibility = createFileDto.visibility
      ? createFileDto.visibility
      : Visibility.PRIVATE;

    const pdfBuffer = await this.storageService.getFile(file.storageKey);

    if (!pdfBuffer) throw new InternalServerErrorException();

    const numOfPages = await getPdfPageCount(pdfBuffer as Buffer);

    const data = this.fileRepo.create({
      visibility,
      courseId: course.id,
      title: createFileDto.title,
      link: file.storageKey,
      numOfPages,
    });
    const saved = await this.fileRepo.save(data);
    return this.serialize(saved);
  }

  async remove(id: number, user: User, courseId: number) {
    const instance = await this.fileRepo.findOne({
      where: { id, courseId },
      relations: ['course'],
    });
    if (!instance) throw new NotFoundException('File Not Found.');
    if (!this.courseService.canDelete(user, instance.course))
      throw new ForbiddenException();
    await this.fileRepo.remove(instance);
  }
}
