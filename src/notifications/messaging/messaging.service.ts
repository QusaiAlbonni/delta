import { User } from "@/database/entities";
import { MessagingPayload } from "./message";
import { FindOptionsWhere } from "typeorm";
export abstract class MessagingService {
  abstract sendToUsers(
    payload: MessagingPayload,
    where: FindOptionsWhere<User>[] | FindOptionsWhere<User>
  ): Promise<void>;
  abstract sendToUser(
    payload: MessagingPayload,
    userId: number
  ): Promise<void>;
}