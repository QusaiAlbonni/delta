import { Module } from '@nestjs/common';
import { YtMetaDataService } from './yt-metadata';

@Module({
  providers: [YtMetaDataService],
  exports: [YtMetaDataService]
})
export class YoutubeModule {}
