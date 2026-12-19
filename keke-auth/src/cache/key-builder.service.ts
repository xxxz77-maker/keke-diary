import { Injectable } from '@nestjs/common';
import { AppConfigService } from '../config/app-config.service';

@Injectable()
export class KeyBuilder {
  private readonly prefix: string;

  constructor(config: AppConfigService) {
    this.prefix = config.cache.keyPrefix || 'kk';
  }

  smsCode(phone: string): string {
    return `${this.prefix}:sms:code:${phone}`;
  }

  smsInterval(phone: string): string {
    return `${this.prefix}:sms:interval:${phone}`;
  }

  smsDay(phone: string, day: string): string {
    return `${this.prefix}:sms:day:${phone}:${day}`;
  }

  smsFail(phone: string): string {
    return `${this.prefix}:sms:verify:fail:${phone}`;
  }

  smsLock(phone: string): string {
    return `${this.prefix}:sms:lock:${phone}`;
  }

  captchaRequired(phone: string): string {
    return `${this.prefix}:captcha:required:${phone}`;
  }

  riskIp(ip: string, hour: string): string {
    return `${this.prefix}:risk:ip:${ip}:${hour}`;
  }

  riskDevice(deviceId: string, hour: string): string {
    return `${this.prefix}:risk:device:${deviceId}:${hour}`;
  }

  refresh(uid: string, sid: string): string {
    return `${this.prefix}:auth:refresh:${uid}:${sid}`;
  }

  refreshPrefix(uid: string): string {
    return `${this.prefix}:auth:refresh:${uid}:`;
  }

  refreshInterval(uid: string, sid: string): string {
    return `${this.prefix}:auth:refresh:interval:${uid}:${sid}`;
  }

  blacklist(jti: string): string {
    return `${this.prefix}:auth:blacklist:${jti}`;
  }

  revokedBefore(uid: string): string {
    return `${this.prefix}:auth:revoked-before:${uid}`;
  }

  userDisabled(uid: string): string {
    return `${this.prefix}:user:disabled:${uid}`;
  }
}
