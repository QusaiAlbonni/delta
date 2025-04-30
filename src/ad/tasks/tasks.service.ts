import { Inject, Injectable } from '@nestjs/common';
import { AdService } from '../ad.service';
import { Cron } from '@nestjs/schedule';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import { Logger } from 'winston';
import { InjectRepository } from '@nestjs/typeorm';
import { Ad } from '@/database/entities';
import { Repository } from 'typeorm';

@Injectable()
export class TasksService {
  constructor(
    private adService: AdService,
    @Inject(WINSTON_MODULE_PROVIDER) private readonly logger: Logger,
    @InjectRepository(Ad) private adRepo: Repository<Ad>,
  ) {}

  @Cron('0 0 * * * *')
  async deleteOldAds() {
    const adsToDelete = await this.adRepo
      .createQueryBuilder('ad')
      .where('ad.endDate < CURRENT_TIMESTAMP')
      .getMany();

    let logMessage = 'The following ads are deleted:\n';

    if (adsToDelete.length > 0) {
      adsToDelete.forEach((ad) => {
        logMessage += `Ad ID: ${ad.id}, Title: ${ad.title}, Start Date: ${ad.startDate}, End Date: ${ad.endDate}\n`;
      });

      await this.adRepo
        .createQueryBuilder()
        .delete()
        .from('ads')
        .where('ads.end_date < CURRENT_TIMESTAMP')
        .execute();

      this.logger.info({ message: logMessage });
    }
  }
}
