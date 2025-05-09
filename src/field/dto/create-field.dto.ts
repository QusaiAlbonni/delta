import { IsNotEmpty, IsString, MaxLength } from "class-validator";

export class CreateFieldDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  title: string;
}
