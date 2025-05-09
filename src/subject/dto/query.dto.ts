import { Transform } from 'class-transformer';
import { IsInt, IsNotEmpty, IsOptional, IsPositive } from 'class-validator';

export class SubjectQueryDto {
  @IsOptional()
  @IsInt()
  @IsPositive()
  @Transform(({ value }) => {
    if (typeof value === 'number') return value;
    else return parseInt(value);
  })
  fieldId?: number | null;
}
