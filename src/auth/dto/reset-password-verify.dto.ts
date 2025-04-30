import {
  IsNotEmpty,
  IsString,
  Length,
} from 'class-validator';
import { AuthService } from '../services/auth.service';
import { ApiProperty } from '@nestjs/swagger';

export class ResetPasswordVerifyDto {
  @ApiProperty({
    example: '531321',
    type: 'string',
  })
  @IsString()
  @Length(AuthService.otpLength, AuthService.otpLength)
  @IsNotEmpty()
  token: string;

  @ApiProperty({
    example: '+9611234567',
    maxLength: 25,
    type: 'string',
    minLength: 8,
  })
  @IsString()
  @IsNotEmpty()
  phone: string;
}
