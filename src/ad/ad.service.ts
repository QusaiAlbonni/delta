import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Ad } from '../database/entities';
import { Repository } from 'typeorm';
import { AdResponseDto, CreateAdDto } from './dto';
import { StoredFile } from '../storage/types/file';
import { plainToInstance } from 'class-transformer';

@Injectable()
export class AdService {
  constructor(@InjectRepository(Ad) private adRepo: Repository<Ad>) {}

  async createAd(dto: CreateAdDto, image: StoredFile) {
    const {adStartDate, adEndDate } = dto;
    const start = new Date(adStartDate);
    const end = new Date(adEndDate);
    if (end <= start) {
      throw new BadRequestException('End date must after Start Date');
    }
    const ad = this.adRepo.create({
      title: dto.title,
      image: image.storageKey,
      startDate: start,
      endDate: end,
    });
    await this.adRepo.save(ad);
    return {
      response: 'Created Successfully',
    };
  }

  async findAdById(id: number): Promise<Ad> {
    const ad = await this.adRepo.findOne({ where: { id } });
    if (!ad) {
      throw new NotFoundException('Ad not found');
    }
    return ad;
  }
  async listAds() {
    const ads = await this.adRepo
      .createQueryBuilder('ad')
      .where('ad.startDate <= CURRENT_TIMESTAMP')
      .andWhere('ad.endDate   >= CURRENT_TIMESTAMP')
      .orderBy('ad.id', 'DESC')
      .getMany();

    return plainToInstance(AdResponseDto, ads);
  }

  async deleteAd(id: number): Promise<void> {
    const ad = await this.adRepo.findOne({ where: { id } });
    if (!ad) {
      throw new NotFoundException('Ad not found');
    }
    await this.adRepo.delete(id);
  }
}
