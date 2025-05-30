import { IsEnum, IsNotEmpty, IsOptional, IsString, MaxLength } from "class-validator";
import { SendNotificationTargetOption } from "../enums/send-notif.enum";

export class NotifyAllDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(2048)
  message: string;

  @IsEnum(SendNotificationTargetOption)
  @IsOptional()
  target: SendNotificationTargetOption = SendNotificationTargetOption.ALL;
}