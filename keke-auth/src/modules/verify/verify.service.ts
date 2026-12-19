import { Inject, Injectable, Logger } from '@nestjs/common';
import { AppConfigService } from '../../config/app-config.service';
import { CACHE_DRIVER, CacheDriver } from '../../cache/cache-driver.interface';
import { KeyBuilder } from '../../cache/key-builder.service';
import { BizException } from '../../common/exceptions/biz.exception';
import { ErrorCode } from '../../common/constants/result-code';
import {
  hashSmsCode,
  maskPhone,
  randomNumericCode,
  truncate,
} from '../../common/utils/phone.util';
import { dateKey, hourKey, secondsUntilEndOfDay } from '../../common/utils/time.util';
import { SMS_GATEWAY, SmsGateway } from '../../sms/sms.types';

export interface SendCodeResult {
  expiresIn: number;
  maskedPhone: string;
  /** 仅在非生产环境的 mock 短信模式下返回，方便本地联调。 */
  devCode?: string;
}

@Injectable()
export class VerifyService {
  private readonly logger = new Logger(VerifyService.name);

  constructor(
    @Inject(CACHE_DRIVER) private readonly cache: CacheDriver,
    private readonly keys: KeyBuilder,
    private readonly config: AppConfigService,
    @Inject(SMS_GATEWAY) private readonly smsGateway: SmsGateway,
  ) {}

  async send(phone: string, ip: string, deviceId: string): Promise<SendCodeResult> {
    const settings = this.config.verify;
    if (await this.cache.exists(this.keys.smsLock(phone))) {
      this.logger.warn(`验证码发送被锁定 mask=${maskPhone(phone)} ip=${ip}`);
      throw new BizException(ErrorCode.RISK_LIMIT);
    }

    const now = new Date();
    const day = dateKey(now, this.config.timezone);
    const hour = hourKey(now, this.config.timezone);
    const device = truncate(deviceId, 64) || ip || 'unknown';

    const guard = await this.cache.smsGuard({
      intervalKey: this.keys.smsInterval(phone),
      dayKey: this.keys.smsDay(phone, day),
      ipKey: this.keys.riskIp(ip, hour),
      deviceKey: this.keys.riskDevice(device, hour),
      intervalTtlSeconds: Math.max(1, settings.sendIntervalSeconds),
      dayTtlSeconds: secondsUntilEndOfDay(now, this.config.timezone),
      ipTtlSeconds: 3600,
      deviceTtlSeconds: 3600,
      dayMax: settings.dailySendLimit,
      ipMax: settings.ipHourLimit,
      deviceMax: settings.deviceHourLimit,
    });

    if (guard !== 'ok') {
      this.logger.warn(
        `验证码发送被限流 reason=${guard} mask=${maskPhone(phone)} ip=${ip} device=${device.slice(0, 64)}`,
      );
    }
    if (guard === 'too_fast') throw new BizException(ErrorCode.SEND_TOO_FAST);
    if (guard === 'daily_limit') throw new BizException(ErrorCode.SEND_DAILY_LIMIT);
    if (guard === 'ip_limit' || guard === 'device_limit') {
      // 触发 IP/设备限流后，要求后续发送先通过滑块/图形验证（验证码组件启用时生效）。
      await this.markCaptchaRequired(phone);
      throw new BizException(ErrorCode.RISK_LIMIT);
    }

    const code = randomNumericCode(6);
    const codeKey = this.keys.smsCode(phone);
    const intervalKey = this.keys.smsInterval(phone);
    const hash = hashSmsCode(this.config.security.codeSalt, code);

    await this.cache.set(codeKey, hash, Math.max(1, settings.codeTtlSeconds));
    // 新验证码重新开始累计错误次数。
    await this.cache.del(this.keys.smsFail(phone));

    try {
      const accepted = await this.smsGateway.send({
        phone,
        templateCode: this.config.sms.templateCode,
        params: { code },
      });
      if (!accepted) throw new Error('短信网关未受理');
    } catch (error) {
      // 发送失败回滚验证码与 60 秒间隔，避免用户收不到码却被锁。
      await this.cache.del(codeKey, intervalKey);
      this.logger.warn(`短信发送失败 mask=${maskPhone(phone)} error=${(error as Error).name}`);
      throw new BizException(ErrorCode.SMS_FAILED);
    }

    const dayCount = Number((await this.cache.get(this.keys.smsDay(phone, day))) || 0);
    if (dayCount >= settings.dayCaptchaThreshold) {
      await this.markCaptchaRequired(phone);
    }

    this.logger.log(
      `验证码已发送 mask=${maskPhone(phone)} ip=${ip} device=${device.slice(0, 64)} ttl=${settings.codeTtlSeconds}s`,
    );

    return {
      expiresIn: settings.codeTtlSeconds,
      maskedPhone: maskPhone(phone),
      ...(this.config.devExposeSmsCode && this.config.sms.provider === 'mock' ? { devCode: code } : {}),
    };
  }

  async verify(phone: string, code: string): Promise<void> {
    const settings = this.config.verify;
    const result = await this.cache.verifyCode({
      lockKey: this.keys.smsLock(phone),
      codeKey: this.keys.smsCode(phone),
      failKey: this.keys.smsFail(phone),
      expectedHash: hashSmsCode(this.config.security.codeSalt, code),
      maxFails: Math.max(1, settings.maxFailAttempts),
      failTtlSeconds: Math.max(1, settings.failWindowSeconds),
      lockTtlSeconds: Math.max(1, settings.lockSeconds),
    });

    if (result === 'ok') return;
    if (result === 'wrong') throw new BizException(ErrorCode.CODE_ERROR);
    if (result === 'missing') throw new BizException(ErrorCode.CODE_EXPIRED);
    throw new BizException(ErrorCode.RISK_LIMIT);
  }

  private async markCaptchaRequired(phone: string): Promise<void> {
    await this.cache.set(
      this.keys.captchaRequired(phone),
      '1',
      Math.max(1, this.config.verify.captchaTtlSeconds),
    );
  }
}
