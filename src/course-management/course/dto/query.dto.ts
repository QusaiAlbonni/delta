import { PaginationQueryDto } from "@/common/dto";
import { Type } from "class-transformer";
import { IsInt, IsOptional, IsPositive, IsString, MaxLength } from "class-validator";

export class CourseQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  @MaxLength(4096)
  search?: string;

  @IsOptional()
  @IsInt()
  @IsPositive()
  @Type(() => Number)
  subjectId?: number;

  @IsInt()
  @IsPositive()
  @IsOptional()
  @Type(() => Number)
  teacherId: number;
}