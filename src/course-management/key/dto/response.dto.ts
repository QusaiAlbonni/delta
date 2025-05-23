import { PaginatedDto } from "@/common/dto";
import { Exclude, Expose } from "class-transformer";
import { UUID } from "crypto";

@Exclude()
export class CourseAccessKeyResponseDto {
  @Expose()
  id: number;

  @Expose()
  key: UUID;

  @Expose()
  courseId: number;

  @Expose()
  ownerId: number | null;

  @Expose()
  used: boolean;

  @Expose()
  createdAt: Date;
}

export class PaginatedCourseAccessKeyResponseDto extends PaginatedDto(CourseAccessKeyResponseDto){}