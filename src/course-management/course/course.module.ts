import { Module } from '@nestjs/common';
import { CourseController } from './course.controller';
import { CourseService } from './course.service';
import { SubjectModule } from '@/subject/subject.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Course, CourseAccessKey, CourseView } from '@/database/entities';

@Module({
  imports: [SubjectModule, TypeOrmModule.forFeature([Course, CourseAccessKey, CourseView])],
  controllers: [CourseController],
  providers: [CourseService],
  exports: [CourseService]
})
export class CourseModule {}
