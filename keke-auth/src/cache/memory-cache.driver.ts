import { CacheDriver, SmsGuardResult, SmsGuardParams, VerifyCodeParams, VerifyCodeResult } from './cache-driver.interface';

interface Entry {
  value: string;
  expiresAt: number;
}

/**
 * 单进程内存缓存，用于本地开发与测试。
 * Node 单线程执行这些同步操作，天然满足“计数/消费”的原子性；
 * 生产环境请使用 REDIS 驱动（见 README 的部署说明）。
 */
export class MemoryCacheDriver implements CacheDriver {
  private readonly store = new Map<string, Entry>();

  private getEntry(key: string): Entry | null {
    const entry = this.store.get(key);
    if (!entry) return null;
    if (entry.expiresAt <= Date.now()) {
      this.store.delete(key);
      return null;
    }
    return entry;
  }

  private setEntry(key: string, value: string, ttlSeconds: number): void {
    this.store.set(key, { value, expiresAt: Date.now() + Math.max(1, ttlSeconds) * 1000 });
  }

  async get(key: string): Promise<string | null> {
    return this.getEntry(key)?.value ?? null;
  }

  async set(key: string, value: string, ttlSeconds: number): Promise<void> {
    this.setEntry(key, value, ttlSeconds);
  }

  async del(...keys: string[]): Promise<void> {
    for (const key of keys) this.store.delete(key);
  }

  async exists(key: string): Promise<boolean> {
    return this.getEntry(key) !== null;
  }

  async incrWithTtl(key: string, ttlSeconds: number): Promise<number> {
    const entry = this.getEntry(key);
    const next = Number(entry?.value ?? 0) + 1;
    if (entry) {
      this.store.set(key, { value: String(next), expiresAt: entry.expiresAt });
    } else {
      this.setEntry(key, String(next), ttlSeconds);
    }
    return next;
  }

  async compareAndDelete(key: string, expectedValue: string): Promise<boolean> {
    const entry = this.getEntry(key);
    if (!entry || entry.value !== expectedValue) return false;
    this.store.delete(key);
    return true;
  }

  async deleteByPrefix(prefix: string): Promise<number> {
    let count = 0;
    for (const key of [...this.store.keys()]) {
      if (!key.startsWith(prefix)) continue;
      if (this.getEntry(key) !== null) count += 1;
      this.store.delete(key);
    }
    return count;
  }

  async smsGuard(params: SmsGuardParams): Promise<SmsGuardResult> {
    if (this.getEntry(params.intervalKey)) return 'too_fast';
    const day = Number(this.getEntry(params.dayKey)?.value ?? 0);
    if (day >= params.dayMax) return 'daily_limit';
    const ip = Number(this.getEntry(params.ipKey)?.value ?? 0);
    if (ip >= params.ipMax) return 'ip_limit';
    const device = Number(this.getEntry(params.deviceKey)?.value ?? 0);
    if (device >= params.deviceMax) return 'device_limit';

    this.setEntry(params.intervalKey, '1', params.intervalTtlSeconds);
    this.incrEntry(params.dayKey, params.dayTtlSeconds);
    this.incrEntry(params.ipKey, params.ipTtlSeconds);
    this.incrEntry(params.deviceKey, params.deviceTtlSeconds);
    return 'ok';
  }

  private incrEntry(key: string, ttlSeconds: number): number {
    const entry = this.getEntry(key);
    const next = Number(entry?.value ?? 0) + 1;
    if (entry) {
      this.store.set(key, { value: String(next), expiresAt: entry.expiresAt });
    } else {
      this.setEntry(key, String(next), ttlSeconds);
    }
    return next;
  }

  async verifyCode(params: VerifyCodeParams): Promise<VerifyCodeResult> {
    if (this.getEntry(params.lockKey)) return 'locked';
    const code = this.getEntry(params.codeKey);
    if (!code) return 'missing';
    if (code.value === params.expectedHash) {
      this.store.delete(params.codeKey);
      this.store.delete(params.failKey);
      return 'ok';
    }
    const fails = this.incrEntry(params.failKey, params.failTtlSeconds);
    if (fails >= params.maxFails) {
      this.store.delete(params.codeKey);
      this.setEntry(params.lockKey, '1', params.lockTtlSeconds);
      return 'locked';
    }
    return 'wrong';
  }

  close(): void {
    this.store.clear();
  }
}
