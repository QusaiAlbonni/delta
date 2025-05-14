import { Visibility } from '@/course-management/types/visibility.enum';
import { IsEnum, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateFileDto {
  @IsOptional()
  @IsEnum(Visibility)
  visibility: Visibility;

  @IsString()
  @MaxLength(50)
  @IsNotEmpty()
  title: string;
}
