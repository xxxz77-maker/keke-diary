export const CACHE_DRIVER = 'CACHE_DRIVER';

export type SmsGuardResult = 'ok' | 'too_fast' | 'daily_limit' | 'ip_limit' | 'device_limit';
export type VerifyCodeResult = 'ok' | 'wrong' | 'missing' | 'locked';

export interface SmsGuardParams {
  intervalKey: string;
  dayKey: string;
  ipKey: string;
  deviceKey: string;
  intervalTtlSeconds: number;
  dayTtlSeconds: number;
  ipTtlSeconds: number;
  deviceTtlSeconds: number;
  dayMax: number;
  ipMax: number;
  deviceMax: number;
}

export interface VerifyCodeParams {
  lockKey: string;
  codeKey: string;
  failKey: string;
  expectedHash: string;
  maxFails: number;
  failTtlSeconds: number;
  lockTtlSeconds: number;
}

export interface CacheDriver {
  get(key: string): Promise<string | null>;
  set(key: string, value: string, ttlSeconds: number): Promise<void>;
  del(...keys: string[]): Promise<void>;
  exists(key: string): Promise<boolean>;
  incrWithTtl(key: string, ttlSeconds: number): Promise<number>;
  compareAndDelete(key: string, expectedValue: string): Promise<boolean>;
  deleteByPrefix(prefix: string): Promise<number>;
  smsGuard(params: SmsGuardParams): Promise<SmsGuardResult>;
  verifyCode(params: VerifyCodeParams): Promise<VerifyCodeResult>;
  close?(): Promise<void> | void;
  onModuleInit?(): Promise<void> | void;
}
