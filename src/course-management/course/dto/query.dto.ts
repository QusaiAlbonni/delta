import { PaginationQueryDto } from "@/common/dto";
import { IsOptional, IsString, MaxLength } from "class-validator";

export class CourseQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  @MaxLength(4096)
  search?: string;
}