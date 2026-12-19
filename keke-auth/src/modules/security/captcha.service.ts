import { Injectable } from '@nestjs/common';

export const CAPTCHA_VERIFIER = 'CAPTCHA_VERIFIER';

export interface CaptchaVerifier {
  verify(token: string, ip: string): Promise<boolean>;
}

/**
 * 默认 Noop 实现：仅在 CAPTCHA_ENABLED=false 时使用，
 * 真正启用滑块/图形验证时需要替换为对应厂商实现。
 */
@Injectable()
export class NoopCaptchaVerifier implements CaptchaVerifier {
  async verify(): Promise<boolean> {
    return true;
  }
}
