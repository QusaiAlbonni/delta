import { PartialType } from '@nestjs/swagger';
import { CreateCourseDto } from './create.dto';
import { Type } from "class-transformer";
import { IsInt, IsNotEmpty, IsOptional, IsString, MaxLength, Min } from "class-validator";

export class UpdateCourseDto{
  @IsOptional()
  @IsString()
  @MaxLength(128)
  title: string;

  @IsOptional()
  @IsString()
  @MaxLength(2048)
  description: string | null = null;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  subjectId: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  price: number;
}
