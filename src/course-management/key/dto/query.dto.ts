import { PaginationQueryDto } from "@/common/dto";
import { Type } from "class-transformer";
import { IsBoolean, IsOptional } from "class-validator";

export class AccessKeyQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsBoolean()
  @Type(() => Boolean)
  used: boolean | null = null;
}