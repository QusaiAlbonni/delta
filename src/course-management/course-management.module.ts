import { Module } from '@nestjs/common';
import { CourseModule } from './course/course.module';
import { FileModule } from './file/file.module';
import { VideoModule } from './video/video.module';
import { KeyModule } from './key/key.module';

@Module({
  imports: [VideoModule, FileModule, CourseModule, KeyModule]
})
export class CourseManagementModule {}
