import { IsDate, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
export class CreateAdDto {

  @ApiProperty({ example: 'ads title' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ example: '2025-04-10T00:00:00Z' })
  @IsDate()
  @IsNotEmpty()
  @Type(() => Date)
  adStartDate: Date;

  @ApiProperty({ example: '2025-04-20T23:59:59Z' })
  @IsDate()
  @IsNotEmpty()
  @Type(() => Date)
  adEndDate: Date;
}


export class UpdateAdDto {

  @ApiProperty({ example: 'ads title' })
  @IsString()
  @IsOptional()
  title?: string;
  @ApiProperty({ example: '2025-04-10T00:00:00Z' })
  @IsDate()
  @IsOptional()
  @Type(() => Date)
  adStartDate?: Date;

  @ApiProperty({ example: '2025-04-20T23:59:59Z' })
  @IsDate()
  @IsOptional()
  @Type(() => Date)
  adEndDate?: Date;
}