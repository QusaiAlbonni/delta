import { Type } from "class-transformer";
import { IsInt, IsNotEmpty, Max, Min } from "class-validator";

export class CreateKeyDto {
  @IsInt()
  @Min(1)
  @Max(100)
  @IsNotEmpty()
  amount: number;
}
