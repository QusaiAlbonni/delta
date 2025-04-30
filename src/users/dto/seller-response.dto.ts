import { ApiProperty } from '@nestjs/swagger';
import { Exclude, Expose } from 'class-transformer';
import { FileUrlField } from '../../storage/decorator';

@Exclude()
export class SellerResponseDto {
  @ApiProperty({ description: 'The unique identifier of the seller', type: 'number', example: 1 })
  @Expose()
  id: number;

  @ApiProperty({ description: 'Name of ther seller', example: 'karam almadani', type: 'string' })
  @Expose()
  firstName: string;

  @ApiProperty({ description: 'URL of the picture', example: 'http://localhost:3000/file/image.jpg' })
  @Expose()
  @FileUrlField()
  profilePicture: string;
  @Expose()
  country: string;
}