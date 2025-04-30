import { DeviceType } from "@/database/entities";
import { Exclude, Expose } from "class-transformer";

@Exclude()
export class FcmDeviceResponseDto {
  @Expose()
  id: number;

  @Expose()
  type: DeviceType;

  @Expose()
  registrationId: string;

  @Expose()
  active: boolean;

  @Expose()
  userId: number;

  @Expose()
  createdAt: Date;
}
