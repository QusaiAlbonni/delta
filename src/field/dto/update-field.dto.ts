import { PartialType } from '@nestjs/swagger';
import { CreateFieldDto } from './create-field.dto';
import { IsOptional, IsString, MaxLength } from 'class-validator';

export class UpdateFieldDto extends PartialType(CreateFieldDto) {
  @IsOptional()
  @IsString()
  @MaxLength(50)
  title?: string;
}
