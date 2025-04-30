import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";

export class ResetPasswordDto {
  @ApiProperty({
    type: 'string',
    example: '+9611234567',
    maxLength: 25,
  })
  @IsString()
  @IsNotEmpty()
  phone: string;
}
