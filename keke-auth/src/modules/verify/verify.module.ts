import { Module } from '@nestjs/common';
import { SmsModule } from '../../sms/sms.module';
import { VerifyService } from './verify.service';

@Module({
  imports: [SmsModule],
  providers: [VerifyService],
  exports: [VerifyService],
})
export class VerifyModule {}
