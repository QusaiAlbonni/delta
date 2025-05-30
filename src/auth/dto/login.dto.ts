import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class LoginDto {
  @ApiProperty({
    type: 'string',
    description: 'The user phone number',
    required: true,
    example: '+9611234567'
  })
  @IsString()
  @IsNotEmpty()
  phone: string;

  @ApiProperty({
    type: 'string',
    description: 'The user password',
    required: true,
    example: '12345678'
  })
  @IsString()
  @IsNotEmpty()
  password: string;


  @IsString()
  @IsOptional()
  deviceId?: string;
}
