import { Expose } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { FileUrlField } from '../../storage/decorator';

export class AdResponseDto {
  @ApiProperty({ description: 'Ad identifier', example: 1 })
  @Expose()
  id: number;

  @ApiProperty({ description: 'Ad title', example: 'whey protein 50% discount' })
  @Expose()
  title: string;
  
  @ApiProperty({ description: 'Ad image URL or storage key', example: 'http://example.com/image.png' })
  @FileUrlField()
  @Expose()
  image: string;

  @ApiProperty({ description: 'Ad start date', example: '2025-05-01T00:00:00Z' })
  @Expose()
  startDate: Date;

  @ApiProperty({ description: 'Ad end date', example: '2025-05-31T23:59:59Z' })
  @Expose()
  endDate: Date;

  @ApiProperty({ description: 'Creation date', example: '2025-04-25T12:00:00Z' })
  @Expose()
  createdAt: Date;

  @ApiProperty({ description: 'Last update date', example: '2025-04-30T12:00:00Z' })
  @Expose()
  updatedAt: Date;
}
