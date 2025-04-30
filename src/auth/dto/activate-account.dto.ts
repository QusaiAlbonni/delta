import { IsNotEmpty, IsString, Length } from 'class-validator';
import { AuthService } from '../services/auth.service';
import { ApiProperty } from '@nestjs/swagger';

export class ActivateAccountDto {
  @ApiProperty({
    type: 'string',
    description: 'the Activation token sent to the users phone or email',
    required: true,
    example: '531313'
  })
  @IsString()
  @Length(AuthService.otpLength, AuthService.otpLength)
  @IsNotEmpty()
  activationToken: string;
}
