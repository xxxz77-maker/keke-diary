import { Injectable, Logger } from '@nestjs/common';
import { maskPhone } from '../common/utils/phone.util';
import { SmsGateway, SmsSendRequest } from './sms.types';

/**
 * 本地开发/测试用短信网关。
 * 不真实发送，也不在日志中打印验证码；开发时如需登录，请仅在
 * NODE_ENV!=production 且 DEV_EXPOSE_SMS_CODE=true 时读取接口返回的 devCode。
 */
@Injectable()
export class MockSmsGateway implements SmsGateway {
  readonly provider = 'mock';
  private readonly logger = new Logger(MockSmsGateway.name);

  async send(request: SmsSendRequest): Promise<boolean> {
    const hasCode = Object.prototype.hasOwnProperty.call(request.params, 'code');
    this.logger.log(
      `[MOCK SMS] to=${maskPhone(request.phone)} template=${request.templateCode} code=${hasCode ? '******' : 'n/a'}`,
    );
    return true;
  }
}
