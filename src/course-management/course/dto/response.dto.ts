import { Exclude, Expose, Type } from 'class-transformer';
import { VideoResponseDto } from '../../video/dto/response.dto';
import { FileResponseDto } from '../../file/dto/response.dto';
import { PaginatedDto } from '@/common/dto';
import { getTotalCourseTime } from '../utils';
import { FileUrlField } from '@/storage/decorator';
import { TeacherResponseDto } from '@/users/dto';

@Exclude()
export class CourseResponseDto {
  @Expose()
  id: number;

  @Expose()
  title: string;

  @Expose()
  price: number;

  @Expose()
  @FileUrlField()
  image: string;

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

  @Expose()
  totalPlayTime?: number | null;

  @Expose()
  numOfVideos?: number | null;

  @Expose()
  numOfFiles?: number | null;

  @Expose()
  numOfPurchases?: number | null;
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

  @Expose()
  @Type(() => TeacherResponseDto)
  teacher: TeacherResponseDto;
}

export class PaginatedCourseResponseDto extends PaginatedDto<CourseResponseDto>(CourseResponseDto){}