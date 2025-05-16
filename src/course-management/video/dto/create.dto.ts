import { Visibility } from "@/course-management/types/visibility.enum";
import { IsYouTubeUrl } from "@/youtube/decorator/is-youtube-link.decorator";
import { IsEnum, IsNotEmpty, IsOptional, IsString, MaxLength } from "class-validator";

export class CreateCourseVideoDto {
  @IsOptional()
  @IsEnum(Visibility)
  visibility?: Visibility;

  @IsString()
  @IsNotEmpty()
  @MaxLength(1024)
  @IsYouTubeUrl()
  link: string;
}
