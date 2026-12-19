import Redis from 'ioredis';
import { Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { CacheConfig } from '../config/configuration';
import { CacheDriver, SmsGuardResult, SmsGuardParams, VerifyCodeParams, VerifyCodeResult } from './cache-driver.interface';

const SMS_GUARD_SCRIPT = `
if redis.call('EXISTS', KEYS[1]) == 1 then return -1 end
local day = tonumber(redis.call('GET', KEYS[2]) or '0')
if day >= tonumber(ARGV[5]) then return -2 end
local ip = tonumber(redis.call('GET', KEYS[3]) or '0')
if ip >= tonumber(ARGV[6]) then return -3 end
local device = tonumber(redis.call('GET', KEYS[4]) or '0')
if device >= tonumber(ARGV[7]) then return -4 end
redis.call('SET', KEYS[1], '1', 'EX', tonumber(ARGV[1]))
local d = redis.call('INCR', KEYS[2])
if d == 1 then redis.call('EXPIRE', KEYS[2], tonumber(ARGV[2])) end
local i = redis.call('INCR', KEYS[3])
if i == 1 then redis.call('EXPIRE', KEYS[3], tonumber(ARGV[3])) end
local v = redis.call('INCR', KEYS[4])
if v == 1 then redis.call('EXPIRE', KEYS[4], tonumber(ARGV[4])) end
return 0
`;

const VERIFY_CODE_SCRIPT = `
if redis.call('EXISTS', KEYS[1]) == 1 then return 3 end
local stored = redis.call('GET', KEYS[2])
if not stored then return 2 end
if stored == ARGV[1] then
  redis.call('DEL', KEYS[2], KEYS[3])
  return 0
end
local fails = redis.call('INCR', KEYS[3])
if fails == 1 then redis.call('EXPIRE', KEYS[3], tonumber(ARGV[3])) end
if fails >= tonumber(ARGV[2]) then
  redis.call('DEL', KEYS[2])
  redis.call('SET', KEYS[1], '1', 'EX', tonumber(ARGV[4]))
  return 3
end
return 1
`;

const INCR_WITH_TTL_SCRIPT = `
local c = redis.call('INCR', KEYS[1])
if c == 1 then redis.call('EXPIRE', KEYS[1], tonumber(ARGV[1])) end
return c
`;

const COMPARE_AND_DELETE_SCRIPT = `
local v = redis.call('GET', KEYS[1])
if v and v == ARGV[1] then
  redis.call('DEL', KEYS[1])
  return 1
end
return 0
`;

export class RedisCacheDriver implements CacheDriver, OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RedisCacheDriver.name);
  private readonly client: Redis;

  constructor(config: CacheConfig) {
    this.client = config.redisUrl
      ? new Redis(config.redisUrl, { maxRetriesPerRequest: 2, connectTimeout: 5000 })
      : new Redis({
          host: config.host,
          port: config.port,
          password: config.password || undefined,
          db: config.db,
          maxRetriesPerRequest: 2,
          connectTimeout: 5000,
        });
    this.client.on('error', (err) => {
      this.logger.error(`Redis 连接异常：${err.name}`);
    });
  }

  async onModuleInit(): Promise<void> {
    const pong = await this.client.ping();
    if (pong !== 'PONG') throw new Error('Redis PING 失败');
  }

  async onModuleDestroy(): Promise<void> {
    await this.client.quit();
  }

  async get(key: string): Promise<string | null> {
    return this.client.get(key);
  }

  async set(key: string, value: string, ttlSeconds: number): Promise<void> {
    await this.client.set(key, value, 'EX', Math.max(1, Math.floor(ttlSeconds)));
  }

  async del(...keys: string[]): Promise<void> {
    if (!keys.length) return;
    await this.client.del(...keys);
  }

  async exists(key: string): Promise<boolean> {
    return (await this.client.exists(key)) === 1;
  }

  async incrWithTtl(key: string, ttlSeconds: number): Promise<number> {
    const result = await this.client.eval(INCR_WITH_TTL_SCRIPT, 1, key, String(Math.max(1, ttlSeconds)));
    return Number(result);
  }

  async compareAndDelete(key: string, expectedValue: string): Promise<boolean> {
    const result = await this.client.eval(COMPARE_AND_DELETE_SCRIPT, 1, key, expectedValue);
    return Number(result) === 1;
  }

  async deleteByPrefix(prefix: string): Promise<number> {
    // 先完整收集再删除，避免边 SCAN 边删除时漏掉后续键。
    let cursor = '0';
    const found: string[] = [];
    do {
      const [nextCursor, batch] = await this.client.scan(cursor, 'MATCH', `${prefix}*`, 'COUNT', 200);
      cursor = nextCursor;
      found.push(...batch);
    } while (cursor !== '0');

    let deleted = 0;
    for (let i = 0; i < found.length; i += 500) {
      const chunk = found.slice(i, i + 500);
      if (chunk.length) deleted += await this.client.del(...chunk);
    }
    return deleted;
  }

  async smsGuard(params: SmsGuardParams): Promise<SmsGuardResult> {
    const result = await this.client.eval(
      SMS_GUARD_SCRIPT,
      4,
      params.intervalKey,
      params.dayKey,
      params.ipKey,
      params.deviceKey,
      String(params.intervalTtlSeconds),
      String(params.dayTtlSeconds),
      String(params.ipTtlSeconds),
      String(params.deviceTtlSeconds),
      String(params.dayMax),
      String(params.ipMax),
      String(params.deviceMax),
    );
    switch (Number(result)) {
      case 0:
        return 'ok';
      case -1:
        return 'too_fast';
      case -2:
        return 'daily_limit';
      case -3:
        return 'ip_limit';
      case -4:
        return 'device_limit';
      default:
        return 'device_limit';
    }
  }

  async verifyCode(params: VerifyCodeParams): Promise<VerifyCodeResult> {
    const result = await this.client.eval(
      VERIFY_CODE_SCRIPT,
      3,
      params.lockKey,
      params.codeKey,
      params.failKey,
      params.expectedHash,
      String(params.maxFails),
      String(params.failTtlSeconds),
      String(params.lockTtlSeconds),
    );
    switch (Number(result)) {
      case 0:
        return 'ok';
      case 1:
        return 'wrong';
      case 2:
        return 'missing';
      case 3:
        return 'locked';
      default:
        return 'missing';
    }
  }
}
