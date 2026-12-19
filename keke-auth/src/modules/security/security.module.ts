import { Global, Inject, Injectable, Module } from '@nestjs/common';
import { AppConfigService } from '../../config/app-config.service';
import { CACHE_DRIVER, CacheDriver } from '../../cache/cache-driver.interface';
import { KeyBuilder } from '../../cache/key-builder.service';
import { BizException } from '../../common/exceptions/biz.exception';
import { ErrorCode } from '../../common/constants/result-code';
import { CAPTCHA_VERIFIER, CaptchaVerifier, NoopCaptchaVerifier } from './captcha.service';

@Injectable()
export class RiskService {
  constructor(
    @Inject(CACHE_DRIVER) private readonly cache: CacheDriver,
    private readonly keys: KeyBuilder,
    private readonly config: AppConfigService,
    @Inject(CAPTCHA_VERIFIER) private readonly captcha: CaptchaVerifier,
  ) {}

  /** 登录前置风控：手机号处于验证码错误锁定状态时直接拒绝。 */
  async checkLogin(phone: string): Promise<void> {
    if (await this.cache.exists(this.keys.smsLock(phone))) {
      throw new BizException(ErrorCode.RISK_LIMIT);
    }
  }

  async checkCaptchaIfNeeded(phone: string, captchaToken: string, ip: string): Promise<void> {
    if (!this.config.captcha.enabled) return;
    const required = await this.cache.exists(this.keys.captchaRequired(phone));
    if (!required) return;
    if (!captchaToken) {
      throw new BizException(ErrorCode.CAPTCHA_REQUIRED);
    }
    const passed = await this.captcha.verify(captchaToken, ip);
    if (!passed) {
      throw new BizException(ErrorCode.CAPTCHA_REQUIRED);
    }
  }

  async markCaptchaRequired(phone: string): Promise<void> {
    await this.cache.set(
      this.keys.captchaRequired(phone),
      '1',
      Math.max(1, this.config.verify.captchaTtlSeconds),
    );
  }
}

@Global()
@Module({
  providers: [
    RiskService,
    NoopCaptchaVerifier,
    {
      provide: CAPTCHA_VERIFIER,
      inject: [AppConfigService, NoopCaptchaVerifier],
      useFactory: (config: AppConfigService, noop: NoopCaptchaVerifier): CaptchaVerifier => {
        if (config.captcha.enabled) {
          throw new Error(
            `CAPTCHA_ENABLED=true，但当前没有 CAPTCHA_PROVIDER=${config.captcha.provider} 的验证实现；请先接入滑块/图形验证码 SDK，或保持 CAPTCHA_ENABLED=false`,
          );
        }
        return noop;
      },
    },
  ],
  exports: [RiskService],
})
export class SecurityModule {}
