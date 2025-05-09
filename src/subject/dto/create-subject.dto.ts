import { Transform } from "class-transformer";
import { IsInt, IsNotEmpty, IsNumber, IsPositive, IsString, MaxLength } from "class-validator";

export class CreateSubjectDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  title: string;

  @IsNotEmpty()
  @IsInt()
  @IsPositive()
  @Transform(({ value }) => {
    if (typeof value === 'number') return value;
    else return parseInt(value);
  })
  fieldId: number;
}
