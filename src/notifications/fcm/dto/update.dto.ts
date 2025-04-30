import { DeviceType } from "@/database/entities";
import { IsEnum, IsOptional, IsString } from "class-validator";

export class UpdateFcmDto {
  @IsString()
  @IsOptional()
  registrationId?: string;

  @IsEnum(DeviceType)
  @IsOptional()
  type?: DeviceType;
}
