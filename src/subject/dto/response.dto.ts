import { FileUrlField } from "@/storage/decorator";
import { Exclude, Expose } from "class-transformer";

@Exclude()
export class SubjectResponseDto {
  @Expose()
  id: number;

  @Expose()
  title: string;

  @Expose()
  fieldId: number;

  @Expose()
  @FileUrlField()
  image: string;

  @Expose()
  createdAt: Date;

  @Expose()
  updatedAt: Date;
}