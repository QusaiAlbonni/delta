import { VideoMetadata, YtMetaDataService } from '@/youtube/yt-metadata';
import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateCourseVideoDto } from './dto/create.dto';
import { CourseService } from '../course/course.service';
import { CourseVideo, User } from '@/database/entities';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityNotFoundError, Repository } from 'typeorm';
import { VideoNotFoundException } from '@/youtube/exceptions';
import { plainToInstance } from 'class-transformer';
import { VideoResponseDto } from './dto/response.dto';

@Injectable()
export class VideoService {
  constructor(
    private readonly ytService: YtMetaDataService,
    private readonly courseService: CourseService,
    @InjectRepository(CourseVideo)
    private readonly vidRepo: Repository<CourseVideo>,
  ) {}

  serialize(instance: CourseVideo | CourseVideo[]) {
    return plainToInstance(VideoResponseDto, instance);
  }

  async create(
    courseId: number,
    createVideoDto: CreateCourseVideoDto,
    user: User,
  ) {
    const course = await this.courseService.findByIdOrThrow(courseId);
    if (!this.courseService.canUpdate(user, course))
      throw new ForbiddenException('You cannot modify this course');

    try {
      const info = await this.getVideoInfo(createVideoDto.link);
      const data = this.vidRepo.create({
        link: createVideoDto.link,
        length: info.duration,
        title: info.title,
        courseId: courseId,
        visibility: createVideoDto.visibility,
      });
      const saved = await this.vidRepo.save(data);

      return this.serialize(saved);
    } catch (error) {
      if (error instanceof VideoNotFoundException)
        throw new BadRequestException(
          'Video Url provided does not map to a real YouTube Video',
        );
      throw error;
    }
  }

  async getVideoInfo(key: string): Promise<VideoMetadata> {
    return await this.ytService.fromLink(key);
  }

  async remove(courseId: number, id: number, user: User) {
    try {
      const instance = await this.vidRepo.findOneOrFail({
        where: { id, courseId },
        relations: ['course'],
      });
      if (!this.courseService.canDelete(user, instance.course))
        throw new ForbiddenException();

      await this.vidRepo.remove(instance);
    } catch (error) {
      if (error instanceof EntityNotFoundError)
        throw new NotFoundException('Video Not Found.');
    }
  }
}
