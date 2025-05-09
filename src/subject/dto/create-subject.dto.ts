import { IsInt, IsNotEmpty, IsNumber, IsPositive, IsString, MaxLength } from "class-validator";

export class CreateSubjectDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  title: string;

  @IsNotEmpty()
  @IsInt()
  @IsPositive()
  fieldId: number;
}
