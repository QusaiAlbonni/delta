import { ApiProperty } from "@nestjs/swagger";
import { Exclude, Expose } from "class-transformer";
import { FileUrlField } from "../../storage/decorator";
@Exclude()
export class UserReviewResponseDto {
  @ApiProperty({
    type: 'number',
    description: 'the unique identifier of the user',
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
    description: 'the pfp of the user',
    example: 'http://localhost:3000/file/image.jpg',
  })
  @Expose()
  @FileUrlField()
  profilePicture: string;
}