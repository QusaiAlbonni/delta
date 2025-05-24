import { StatsView } from '@/database/entities/stats-view.entity';
import { InternalServerError } from '@aws-sdk/client-rekognition';
import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

@Injectable()
export class ReportService {
  constructor(
    @InjectRepository(StatsView)
    private readonly statsRepo: Repository<StatsView>,
  ) {}

  async getSummary() {
    const result = await this.statsRepo.find();
    if (!result[0]) throw new InternalServerErrorException();
    return result[0];
  }
}
