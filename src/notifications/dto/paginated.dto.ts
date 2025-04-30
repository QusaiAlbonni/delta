import { Expose } from 'class-transformer';
import { NotificationResponseDto } from './response.dto';
import { PaginatedDto } from "@/common/dto";

@Expose()
export class PaginatedNotificaionResponseDto extends PaginatedDto(NotificationResponseDto){}