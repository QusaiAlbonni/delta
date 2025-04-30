import { Module } from '@nestjs/common';
import { AdController } from './ad.controller';
import { AdService } from './ad.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Ad } from '../database/entities';
import { StorageModule } from '../storage/storage.module';
import { TasksService } from './tasks/tasks.service';

@Module({
  imports: [StorageModule,TypeOrmModule.forFeature([Ad])],
  controllers: [AdController],
  providers: [AdService, TasksService],
  exports: [AdService]
})
export class AdModule { }
