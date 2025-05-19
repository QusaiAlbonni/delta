import { Module } from '@nestjs/common';
import { CommonModule } from './common/common.module';
import { DatabaseModule } from './database/database.module';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ServeStaticModule } from '@nestjs/serve-static';
import { StorageModule } from './storage/storage.module';
import { PhoneModule } from './phone/phone.module';
import { CacheModule } from '@nestjs/cache-manager';
import { seconds, ThrottlerModule } from '@nestjs/throttler';
import { staticConfig } from './storage/static.config';
import { IsUniqueConstraint } from './shared/validation/is-unique-constraint';
import { SentryGlobalFilter, SentryModule } from '@sentry/nestjs/setup';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { WinstonModule } from 'nest-winston';
import { createWinstonLogger } from './logging/winston';
import { AcceptLanguageResolver, I18nModule } from 'nestjs-i18n';
import * as path from 'path';
import { getRedisThrottlerStorage } from './storage/utils';
import { AdModule } from './ad/ad.module';
import { setupAdminJS } from './adminjs';
import { ScheduleModule } from '@nestjs/schedule';
import { NotificationsModule } from './notifications/notifications.module';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { createKeyv } from '@keyv/redis';
import { ContentModerationModule } from './content-moderation/content-moderation.module';
import { TimeoutInterceptor } from './common/interceptor/timeout.interceptor';
import { FieldModule } from './field/field.module';
import { SubjectModule } from './subject/subject.module';
import { CourseManagementModule } from './course-management/course-management.module';
import { YoutubeModule } from './youtube/youtube.module';
import { ReportModule } from './report/report.module';



@Module({
  imports: [
    EventEmitterModule.forRoot({ wildcard: true }),
    CommonModule,
    DatabaseModule,
    UsersModule,
    AuthModule,
    SentryModule.forRoot(),
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    ServeStaticModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: staticConfig,
    }),
    StorageModule,
    PhoneModule,
    CacheModule.registerAsync({
      isGlobal: true,
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        return {
          stores: [
            createKeyv(config.get<string>('REDIS_URL')),
          ],
        };
      },
    }),
    ThrottlerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        throttlers: [
          {
            ttl: seconds(1),
            limit: 5,
          },
        ],
        storage: getRedisThrottlerStorage(config),
      }),
    }),
    WinstonModule.forRootAsync({
      useFactory: (configService: ConfigService) => {
        return createWinstonLogger(configService);
      },
      imports: [ConfigModule],
      inject: [ConfigService],
    }),
    I18nModule.forRoot({
      fallbackLanguage: 'en',
      resolvers: [AcceptLanguageResolver],
      loaderOptions: {
        path: path.join(__dirname, '/i18n/'),
      },
    }),
    AdModule,
    ScheduleModule.forRoot(),
    setupAdminJS(),
    NotificationsModule,
    ContentModerationModule,
    FieldModule,
    SubjectModule,
    CourseManagementModule,
    YoutubeModule,
    ReportModule,
  ],
  providers: [
    {
      provide: APP_FILTER,
      useClass: SentryGlobalFilter,
    },
    IsUniqueConstraint,
    {
      provide: APP_INTERCEPTOR,
      useClass: TimeoutInterceptor,
    },
  ],
})
export class AppModule {}
