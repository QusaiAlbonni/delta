import { Visibility } from '@/course-management/types/visibility.enum';
import { FileUrlField } from '@/storage/decorator';
import { Exclude, Expose } from 'class-transformer';

@Exclude()
export class FileResponseDto {
  @Expose()
  id: number;

  @Expose()
  title: string;

  /**
   * this link will only be visible if the user viewing it has permissions to or if its public otherwise null
   */
  @FileUrlField()
  @Expose()
  link?: string | null;

  @Expose()
  visibility: Visibility;

  @Expose()
  numOfPages: number;

  @Expose()
  courseId: number;

  @Expose()
  createdAt: Date;

  @Expose()
  updatedAt: Date;
}
