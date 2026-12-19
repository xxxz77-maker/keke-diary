export const SMS_GATEWAY = 'SMS_GATEWAY';

export interface SmsSendRequest {
  phone: string;
  templateCode: string;
  params: Record<string, string>;
}

export interface SmsGateway {
  readonly provider: string;
  /** @returns true 表示短信服务已受理；false 表示发送失败。 */
  send(request: SmsSendRequest): Promise<boolean>;
}
