import { IsInt, IsNotEmpty, IsPositive, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { UUID } from 'crypto';

export class RedeemKeyDto {
  @ApiProperty({
    description: 'UUID of the key to redeem',
    type: 'string',
    format: 'uuid',
  })
  @IsUUID()
  key: UUID;

  @IsInt()
  @IsPositive()
  @IsNotEmpty()
  courseId: number;
}
