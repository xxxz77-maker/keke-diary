import { Injectable, Logger } from '@nestjs/common';
import { AppConfigService } from '../config/app-config.service';
import { maskPhone } from '../common/utils/phone.util';
import { SmsGateway, SmsSendRequest } from './sms.types';

/**
 * 通用短信中继网关：把发送请求 POST 给团队自己的短信服务/中继。
 * 真实阿里云/腾讯云适配器可以按同一 SmsGateway 接口继续扩展。
 */
@Injectable()
export class WebhookSmsGateway implements SmsGateway {
  readonly provider = 'webhook';
  private readonly logger = new Logger(WebhookSmsGateway.name);

  constructor(private readonly config: AppConfigService) {}

  async send(request: SmsSendRequest): Promise<boolean> {
    const { webhookUrl, webhookToken, webhookTimeoutMs, signName } = this.config.sms;
    if (!webhookUrl) {
      this.logger.error('SMS_WEBHOOK_URL 未配置');
      return false;
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), Math.max(500, webhookTimeoutMs));
    try {
      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(webhookToken ? { Authorization: `Bearer ${webhookToken}` } : {}),
        },
        body: JSON.stringify({
          phone: request.phone,
          templateCode: request.templateCode,
          signName,
          params: request.params,
        }),
        signal: controller.signal,
      });
      if (!response.ok) {
        this.logger.warn(
          `短信中继返回 ${response.status}，to=${maskPhone(request.phone)} template=${request.templateCode}`,
        );
        return false;
      }
      return true;
    } catch (error) {
      this.logger.warn(
        `短信中继请求失败：${(error as Error).name}，to=${maskPhone(request.phone)}`,
      );
      return false;
    } finally {
      clearTimeout(timer);
    }
  }
}
