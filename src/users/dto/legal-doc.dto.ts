import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';
import { FileUrlField } from '../../storage/decorator';

export class LegalDocResponseDto {
  @ApiProperty({
    type: 'string',
    description: 'the image path',
    example: 'http://localhost:3000/file/image.jpg',
  })
  @Expose()
  @FileUrlField()
  image: string;

  @ApiProperty({
    type: 'string',
    description: 'the date in which the user was created',
    example: '2025-02-14T07:12:36.176Z',
  })
  @Expose()
  createdAt: Date;

  @ApiProperty({
    type: 'string',
    description: 'the date in which the user was updated',
    example: '2025-02-14T07:12:36.176Z',
  })
  @Expose()
  updatedAt: Date;
}
