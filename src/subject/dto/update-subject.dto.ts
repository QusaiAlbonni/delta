import { PartialType } from '@nestjs/swagger';
import { CreateSubjectDto } from './create-subject.dto';
import {
  IsInt,
  IsOptional,
  IsPositive,
  IsString,
  MaxLength,
} from 'class-validator';
import { Transform } from 'class-transformer';

export class UpdateSubjectDto extends PartialType(CreateSubjectDto) {
  @IsString()
  @IsOptional()
  @MaxLength(50)
  title?: string;

  @IsOptional()
  @IsInt()
  @IsPositive()
  @Transform(({ value }) => {
    if (typeof value === 'number') return value;
    else return parseInt(value);
  })
  fieldId?: number;
}
