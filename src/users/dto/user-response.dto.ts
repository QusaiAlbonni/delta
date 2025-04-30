import { Exclude, Expose, Type } from 'class-transformer';
import { Token } from '../../database/entities';
import { FileUrlField } from '../../storage/decorator';
import { ApiHideProperty, ApiProperty } from '@nestjs/swagger';
import { LegalDocResponseDto } from './legal-doc.dto';

export class UserResponseDto {
  @ApiProperty({
    type: 'number',
    description: 'the unque identifier of the user',
    example: 1,
  })
  @Expose()
  id: number;

  @ApiProperty({
    type: 'string',
    description: 'the first name of the user',
    example: 'John',
  })
  @Expose()
  firstName?: string;

  @ApiProperty({
    type: 'string',
    description: 'the last name of the user',
    example: 'Doe',
  })
  @Expose()
  lastName?: string;

  @ApiProperty({ example: '+9611234567', maxLength: 25, type: 'string' })
  @Expose()
  phone: string;

  @ApiHideProperty()
  @Exclude()
  password?: string;

  @ApiHideProperty()
  @Exclude()
  currentToken?: Token;

  @ApiHideProperty()
  @Exclude()
  isAuthenticated?: boolean;

  @ApiProperty({
    type: 'boolean',
    description: 'if the user account is activated',
    example: false,
  })
  @Expose()
  isActive: boolean;

  @ApiProperty({
    type: 'string',
    description: 'the role of the user',
    examples: ['user', 'admin'],
  })
  @Expose()
  role: string;

  @ApiProperty({
    type: 'string',
    description: 'the Country of the user',
    examples: ['LB', 'SY'],
  })
  @Expose()
  country: string;

  @ApiProperty({
    type: 'string',
    description: 'the pfp of the user',
    example: 'http://localhost:3000/file/image.jpg',
  })
  @Expose()
  @FileUrlField()
  profilePicture: string;

  @ApiProperty({
    type: LegalDocResponseDto,
    isArray: true,
  })
  @Expose()
  @Type(() => LegalDocResponseDto)
  docs?: LegalDocResponseDto[];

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
