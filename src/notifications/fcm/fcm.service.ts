import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateFcmDto } from './dto/create-fcm.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { FCMDevice } from '@/database/entities';
import { FindOptionsWhere, Repository } from 'typeorm';
import { FcmDeviceResponseDto } from './dto/response.dto';
import { plainToInstance } from 'class-transformer';
import { FirebaseService } from './firebase/firebase.service';
import { UpdateFcmDto } from './dto/update.dto';

@Injectable()
export class FcmService {
  constructor(
    @InjectRepository(FCMDevice)
    private readonly fcmRepository: Repository<FCMDevice>,
    private readonly firebaseSerivce: FirebaseService,
  ) {}

  async findByToken(token: string) {
    return await this.fcmRepository.findOneBy({ registrationId: token });
  }

  async findUserDeviceByToken(userId: number, token: string){
    return await this.fcmRepository.findOneBy({ userId, registrationId: token });
  }

  async findMany(
    options?: FindOptionsWhere<FCMDevice> | FindOptionsWhere<FCMDevice>[],
  ) {
    if (!options) return [];
    return await this.fcmRepository.findBy(options);
  }

  async create(createFcmDto: CreateFcmDto, userId: number) {
    await this.testToken(createFcmDto.registrationId);

    const existingDevice = await this.findByToken(createFcmDto.registrationId);

    if (existingDevice) {
      existingDevice.userId = userId;
      const saved = await this.fcmRepository.save(existingDevice);
      return plainToInstance(FcmDeviceResponseDto, saved);
    }

    const device = this.fcmRepository.create({
      ...createFcmDto,
      userId,
    });


    return plainToInstance(
      FcmDeviceResponseDto,
      await this.fcmRepository.save(device),
    );
  }

  async update(dto: UpdateFcmDto, userId: number, token: string){
    const device = await this.findUserDeviceByToken(userId, token);

    if (!device)
      throw new NotFoundException();

    if (dto.registrationId) {
      await this.testToken(dto.registrationId);
      device.registrationId = dto.registrationId;
    }

    if (dto.type) {
      device.type = dto.type;
    }
    return plainToInstance(FcmDeviceResponseDto, await this.fcmRepository.save(device));
  }

  async delete(userId: number, token: string) {
    const device = await this.findUserDeviceByToken(userId, token);

    if (!device)
      throw new NotFoundException();

    await this.fcmRepository.remove(device);
  }

  async findAll(userId: number) {
    const devices = await this.findMany({ userId });
    return plainToInstance(FcmDeviceResponseDto, devices);
  }

  async testToken(registrationId: string) {
    try {
      await this.firebaseSerivce.sendTestMessage({
        token: registrationId,
        notification: {
          title: 'Test',
          body: 'Testing token',
        },
      });
    } catch (error) {
      if (
        error.code === 'messaging/invalid-argument' ||
        error.code === 'messaging/registration-token-not-registered'
      ) {
        throw new BadRequestException('The Fcm token is invalid');
      } else {
        throw error;
      }
    }
  }
}
