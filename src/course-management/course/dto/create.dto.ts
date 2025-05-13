import { IsInt, IsNotEmpty, IsOptional, IsString, MaxLength, Min } from "class-validator";

export class CreateCourseDto {
  @IsNotEmpty()
  @IsString()
  @MaxLength(50)
  title: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  description: string | null = null;

  @IsInt()
  @IsNotEmpty()
  @Min(1)
  subjectId: number;
}