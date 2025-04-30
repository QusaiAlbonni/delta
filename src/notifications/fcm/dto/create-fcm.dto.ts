import { DeviceType } from "@/database/entities";
import { IsEnum, IsNotEmpty, IsString } from "class-validator";

export class CreateFcmDto {
  @IsString()
  @IsNotEmpty()
  registrationId: string;

  @IsEnum(DeviceType)
  type: DeviceType;
}
