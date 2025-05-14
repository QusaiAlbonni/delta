import { Visibility } from '@/course-management/types/visibility.enum';
import { Exclude, Expose } from 'class-transformer';

@Exclude()
export class VideoResponseDto {
  @Expose()
  id: number;

  @Expose()
  title: string;

  /**
   * this link will only be visible if the user viewing it has permissions to or if its public otherwise null
   */
  @Expose()
  link?: string | null;

  @Expose()
  visibility: Visibility;

  /**
   * how long the video is in seconds e.g: 3000 = 3000 seconds
   */
  @Expose()
  length: number;

  @Expose()
  courseId: number;

  @Expose()
  createdAt: Date;

  @Expose()
  updatedAt: Date;
}
