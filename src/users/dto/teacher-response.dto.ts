import { ApiProperty } from '@nestjs/swagger';
import { Exclude, Expose } from 'class-transformer';
import { FileUrlField } from '../../storage/decorator';

@Exclude()
export class TeacherResponseDto {
  @ApiProperty({ description: 'The unique identifier of the teacher', type: 'number', example: 1 })
  @Expose()
  id: number;

  @ApiProperty({ description: 'Name of the teacher', example: 'karam almadani', type: 'string' })
  @Expose()
  name: string;

  @Expose()
  bio: string;

  @ApiProperty({ description: 'URL of the picture', example: 'http://localhost:3000/file/image.jpg' })
  @Expose()
  @FileUrlField()
  profilePicture: string;
}