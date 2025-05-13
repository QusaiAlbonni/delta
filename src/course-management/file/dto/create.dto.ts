import { Visibility } from '@/course-management/types/visibility.enum';
import { IsEnum, IsOptional } from 'class-validator';

export class CreateFileDto {
  @IsOptional()
  @IsEnum(Visibility)
  visibility: Visibility;
}
