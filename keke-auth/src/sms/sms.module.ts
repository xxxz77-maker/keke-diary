import { Module } from '@nestjs/common';
import { AppConfigService } from '../config/app-config.service';
import { MockSmsGateway } from './mock-sms.gateway';
import { SMS_GATEWAY, SmsGateway } from './sms.types';
import { WebhookSmsGateway } from './webhook-sms.gateway';

@Module({
  providers: [
    MockSmsGateway,
    WebhookSmsGateway,
    {
      provide: SMS_GATEWAY,
      inject: [AppConfigService, MockSmsGateway, WebhookSmsGateway],
      useFactory: (
        config: AppConfigService,
        mock: MockSmsGateway,
        webhook: WebhookSmsGateway,
      ): SmsGateway => {
        switch (config.sms.provider) {
          case 'mock':
            return mock;
          case 'webhook':
            return webhook;
          default:
            throw new Error(
              `不支持的 SMS_PROVIDER=${config.sms.provider}；当前内置 mock 与 webhook，阿里云/腾讯云请按 SmsGateway 接口扩展`,
            );
        }
      },
    },
  ],
  exports: [SMS_GATEWAY],
})
export class SmsModule {}
