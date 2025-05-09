import { FileUrlField } from "@/storage/decorator";
import { Exclude, Expose } from "class-transformer";

@Exclude()
export class FieldResponseDto {
  @Expose()
  id: number;

  @Expose()
  title: string;

  @Expose()
  @FileUrlField()
  image: string;

  @Expose()
  createdAt: Date;

  @Expose()
  updatedAt: Date;
}