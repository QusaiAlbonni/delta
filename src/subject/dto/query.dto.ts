import { IsInt, IsNotEmpty, IsOptional, IsPositive } from "class-validator";

export class SubjectQueryDto {
  @IsOptional()
  @IsInt()
  @IsPositive()
  fieldId?: number | null;
}
