import { PartialType } from '@nestjs/swagger';
import { CreateSubjectDto } from './create-subject.dto';
import { IsInt, IsOptional, IsPositive, IsString, MaxLength } from 'class-validator';

export class UpdateSubjectDto extends PartialType(CreateSubjectDto) {
  @IsString()
  @IsOptional()
  @MaxLength(50)
  title?: string;

  @IsOptional()
  @IsInt()
  @IsPositive()
  fieldId?: number;
}
