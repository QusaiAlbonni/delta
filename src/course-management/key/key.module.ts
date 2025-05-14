import { Module } from '@nestjs/common';
import { CourseKeyService } from './key.service';
import { CourseKeyController } from './key.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CourseAccessKey } from '@/database/entities';
import { CourseModule } from '../course/course.module';

@Module({
  imports: [TypeOrmModule.forFeature([CourseAccessKey]), CourseModule],
  controllers: [CourseKeyController],
  providers: [CourseKeyService],
})
export class KeyModule {}
