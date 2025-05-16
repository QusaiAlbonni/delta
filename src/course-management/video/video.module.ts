import { Module } from '@nestjs/common';
import { VideoController } from './video.controller';
import { VideoService } from './video.service';
import { YoutubeModule } from '@/youtube/youtube.module';
import { CourseModule } from '../course/course.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CourseVideo } from '@/database/entities';

@Module({
  controllers: [VideoController],
  providers: [VideoService],
  imports: [
    YoutubeModule,
    CourseModule,
    TypeOrmModule.forFeature([CourseVideo]),
  ],
})
export class VideoModule {}
