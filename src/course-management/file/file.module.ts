import { Module } from '@nestjs/common';
import { FileService } from './file.service';
import { FileController } from './file.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CourseFile } from '@/database/entities';
import { CourseModule } from '../course/course.module';

@Module({
  imports: [TypeOrmModule.forFeature([CourseFile]), CourseModule],
  providers: [FileService],
  controllers: [FileController],
})
export class FileModule {}
