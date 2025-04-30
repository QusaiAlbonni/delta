import { ApiProperty } from '@nestjs/swagger';
import {
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';

export class UserUpdateDto {
  @ApiProperty({ example: 'John', required: false, maxLength: 50, type: 'string' })
  @IsString({ message: i18nValidationMessage('validation.isString') })
  @IsOptional()
  @MaxLength(50, { message: i18nValidationMessage('validation.maxLength') })
  firstName?: string | null;

  @ApiProperty({ example: 'Doe', required: false, maxLength: 50, type: 'string' })
  @IsString({ message: i18nValidationMessage('validation.isString') })
  @IsOptional()
  @MaxLength(50, { message: i18nValidationMessage('validation.maxLength') })
  lastName?: string | null;
}
