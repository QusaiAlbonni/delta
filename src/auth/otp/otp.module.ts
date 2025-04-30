import { Module } from '@nestjs/common';
import { OtpService } from './otp.service';
import { PhoneModule } from '../../phone/phone.module';

@Module({
  providers: [OtpService],
  exports: [OtpService],
  imports: [PhoneModule]
})
export class OtpModule {}
