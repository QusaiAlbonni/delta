import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsPhoneNumber,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { IsPhoneFromCountries } from '../../phone/allowed-countries.decorator';
import { i18nValidationMessage } from 'nestjs-i18n';

export class UserCreateDto {
  @ApiProperty({
    example: 'John',
    required: false,
    maxLength: 50,
    type: 'string',
  })
  @IsString({ message: i18nValidationMessage('validation.isString', {firstName: i18nValidationMessage('validation.firstName')}) })
  @IsOptional()
  @MaxLength(50, {
    message: i18nValidationMessage('validation.maxLength'),
  })
  firstName?: string | null;

  @ApiProperty({
    example: 'Doe',
    required: false,
    maxLength: 50,
    type: 'string',
  })
  @IsString({ message: i18nValidationMessage('validation.isString') })
  @IsOptional()
  @MaxLength(50, { message: i18nValidationMessage('validation.maxLength') })
  lastName?: string | null;

  @IsBoolean({ message: i18nValidationMessage('validation.isBoolean') })
  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value === 'boolean') return value;
    else return value === 'true';
  })
  isSeller?: boolean | null;

  @ApiProperty({ example: '+9611234567', maxLength: 25, type: 'string' })
  @IsString({ message: i18nValidationMessage('validation.isString') })
  @IsNotEmpty({ message: i18nValidationMessage('validation.isNotEmpty') })
  @IsPhoneNumber(undefined, {
    message: i18nValidationMessage('validation.isPhoneNumber'),
  })
  @IsPhoneFromCountries(['LB', 'SY'], {
    message: i18nValidationMessage('validation.isPhoneFromCountries'),
  })
  @MaxLength(25)
  phone: string;

  @ApiProperty({ example: 'Str0ngP@ssword!', maxLength: 255, type: 'string' })
  @IsString({ message: i18nValidationMessage('validation.isString') })
  @IsNotEmpty({ message: i18nValidationMessage('validation.isNotEmpty') })
  @MinLength(8, {
    message: i18nValidationMessage('validation.minLength'),
  })
  @MaxLength(255)
  password: string;
}
