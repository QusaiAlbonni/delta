import { Type } from "class-transformer";
import { IsInt, IsNotEmpty, IsOptional, IsString, MaxLength, Min } from "class-validator";

export class CreateCourseDto {
  @IsNotEmpty()
  @IsString()
  @MaxLength(128)
  title: string;

  @IsOptional()
  @IsString()
  @MaxLength(2048)
  description: string | null = null;

  @IsInt()
  @IsNotEmpty()
  @Min(1)
  @Type(() => Number)
  subjectId: number;

  @IsInt()
  @IsNotEmpty()
  @Min(1)
  @Type(() => Number)
  price: number;
}