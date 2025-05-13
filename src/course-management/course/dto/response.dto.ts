import { Exclude, Expose, Type } from 'class-transformer';
import { VideoResponseDto } from '../../video/dto/response.dto';
import { FileResponseDto } from '../../file/dto/response.dto';
import { PaginatedDto } from '@/common/dto';

@Exclude()
export class CourseResponseDto {
  @Expose()
  id: number;

  @Expose()
  title: string;

  @Expose()
  description: string | null;

  @Expose()
  subjectsId: number;

  @Expose()
  teacherId: number;

  @Expose()
  createdAt: Date;
  
  @Expose()
  updatedAt: Date;
}

@Exclude()
export class DetailedCourseResponseDto extends CourseResponseDto{
  @Expose()
  @Type(() => VideoResponseDto)
  videos: VideoResponseDto[];

  @Expose()
  @Type(() => FileResponseDto)
  files: FileResponseDto[];

  @Expose()
  canAccess: boolean = true;
}

export class PaginatedCourseResponseDto extends PaginatedDto<CourseResponseDto>(CourseResponseDto){}