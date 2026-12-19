import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  CacheConfig,
  CaptchaConfig,
  DatabaseConfig,
  JwtConfig,
  SecurityConfig,
  SmsConfig,
  SyncConfig,
  VerifyConfig,
} from './configuration';

@Injectable()
export class AppConfigService {
  constructor(private readonly config: ConfigService) {}

  get nodeEnv(): string {
    return this.config.get<string>('nodeEnv') || 'development';
  }

  get isProduction(): boolean {
    return this.config.get<boolean>('isProduction') === true;
  }

  get port(): number {
    return this.config.get<number>('port') ?? 3000;
  }

  get trustProxy(): boolean {
    return this.config.get<boolean>('trustProxy') === true;
  }

  get corsOrigins(): string {
    return this.config.get<string>('corsOrigins') || '*';
  }

  get bodyLimit(): string {
    return this.config.get<string>('bodyLimit') || '64kb';
  }

  get timezone(): string {
    return this.config.get<string>('timezone') || 'Asia/Shanghai';
  }

  get devExposeSmsCode(): boolean {
    return this.config.get<boolean>('devExposeSmsCode') === true;
  }

  get generatedDevKeys(): boolean {
    return this.config.get<boolean>('generatedDevKeys') === true;
  }

  get database(): DatabaseConfig {
    return this.config.get<DatabaseConfig>('database') as DatabaseConfig;
  }

  get cache(): CacheConfig {
    return this.config.get<CacheConfig>('cache') as CacheConfig;
  }

  get jwt(): JwtConfig {
    return this.config.get<JwtConfig>('jwt') as JwtConfig;
  }

  get security(): SecurityConfig {
    return this.config.get<SecurityConfig>('security') as SecurityConfig;
  }

  get sms(): SmsConfig {
    return this.config.get<SmsConfig>('sms') as SmsConfig;
  }

  get verify(): VerifyConfig {
    return this.config.get<VerifyConfig>('verify') as VerifyConfig;
  }

  get captcha(): CaptchaConfig {
    return this.config.get<CaptchaConfig>('captcha') as CaptchaConfig;
  }

  get sync(): SyncConfig {
    return this.config.get<SyncConfig>('sync') as SyncConfig;
  }
}
