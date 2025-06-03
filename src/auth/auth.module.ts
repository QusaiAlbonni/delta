import { forwardRef, Module } from '@nestjs/common';
import { AuthService } from './services/auth.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Token, User } from '../database/entities';
import { TokenService } from './services/token.service';
import { OpaqueStrategy } from './strategy';
import { PassportModule } from '@nestjs/passport';
import { AuthController } from './auth.controller';
import { UsersModule } from '../users/users.module';
import { OtpModule } from './otp/otp.module';
import { PhoneModule } from '../phone/phone.module';
import { StorageModule } from '../storage/storage.module';
import { OptionalOpaqueStrategy } from './strategy/opaque-optional.strategy';
import { TokensCleanupService } from './tasks/clear-expired-tokens.task';
import { NotificationsModule } from '@/notifications/notifications.module';
import { AuthEventListener } from './events/listeners/auth.events-listener';
import { MessagingModule } from '@/notifications/messaging/messaging.module';
import { AuthEventEmitter } from './events/emitters/auth.event-emitter';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, Token]),
    PassportModule.register({ defaultStrategy: 'opaque' }),
    forwardRef(() => UsersModule),
    OtpModule,
    PhoneModule,
    StorageModule,
    MessagingModule,
  ],
  exports: [TokenService, AuthService],
  providers: [
    AuthService,
    TokenService,
    OpaqueStrategy,
    OptionalOpaqueStrategy,
    TokensCleanupService,
    AuthEventListener,
    AuthEventEmitter
  ],
  controllers: [AuthController],
})
export class AuthModule {}
