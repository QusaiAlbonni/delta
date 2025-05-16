import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { google, youtube_v3 } from 'googleapis';
import isoDuration from 'iso8601-duration';
import { extractVideoId } from './utils';
import { InvalidUrlException, VideoNotFoundException } from './exceptions';

export interface VideoMetadata {
  duration: number;
  title: string;
  description: string;
}

@Injectable()
export class YtMetaDataService {
  client: youtube_v3.Youtube;
  constructor(configService: ConfigService) {
    const apiKey = configService.get<string>('YT_CREDS');

    this.client = google.youtube({
      version: 'v3',
      auth: apiKey,
    });
  }

  async fromLink(link: string): Promise<VideoMetadata> {
    const vidId = extractVideoId(link);
    if (!vidId) throw new InvalidUrlException();

    const response = await this.client.videos.list({
      id: [vidId],
      part: ['snippet,statistics,contentDetails'],
    });

    const videos = response.data.items;
    if (!videos) throw new VideoNotFoundException();

    const video = videos[0];

    if (!video) throw new VideoNotFoundException();

    const duration = isoDuration.toSeconds(
      isoDuration.parse(video.contentDetails!.duration!),
    );
    const title = video.snippet?.title!;
    const description = video.snippet?.description!;

    return {
      duration,
      title,
      description,
    };
  }
}
