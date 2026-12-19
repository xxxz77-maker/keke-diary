import { MemoryCacheDriver } from './memory-cache.driver';

describe('MemoryCacheDriver', () => {
  let cache: MemoryCacheDriver;

  beforeEach(() => {
    cache = new MemoryCacheDriver();
  });

  afterEach(() => {
    cache.close();
  });

  const smsParams = (overrides: Partial<Parameters<MemoryCacheDriver['smsGuard']>[0]> = {}) => ({
    intervalKey: 'interval',
    dayKey: 'day',
    ipKey: 'ip',
    deviceKey: 'device',
    intervalTtlSeconds: 60,
    dayTtlSeconds: 86400,
    ipTtlSeconds: 3600,
    deviceTtlSeconds: 3600,
    dayMax: 10,
    ipMax: 30,
    deviceMax: 20,
    ...overrides,
  });

  it('reserves a send atomically and blocks the 60s interval', async () => {
    const params = smsParams();
    await expect(cache.smsGuard(params)).resolves.toBe('ok');
    await expect(cache.smsGuard(params)).resolves.toBe('too_fast');
    expect(await cache.get('day')).toBe('1');
    expect(await cache.get('ip')).toBe('1');
    expect(await cache.get('device')).toBe('1');
  });

  it('enforces day, ip and device limits', async () => {
    const day = smsParams({ dayMax: 2, ipMax: 100, deviceMax: 100 });
    await cache.smsGuard(day);
    await cache.del('interval');
    await cache.smsGuard(day);
    await cache.del('interval');
    await expect(cache.smsGuard(day)).resolves.toBe('daily_limit');

    const ip = smsParams({ intervalKey: 'i2', dayKey: 'd2', ipKey: 'ip2', deviceKey: 'dev2', ipMax: 1 });
    await cache.smsGuard(ip);
    await cache.del('i2');
    await expect(cache.smsGuard(ip)).resolves.toBe('ip_limit');

    const device = smsParams({
      intervalKey: 'i3',
      dayKey: 'd3',
      ipKey: 'ip3',
      deviceKey: 'dev3',
      deviceMax: 1,
    });
    await cache.smsGuard(device);
    await cache.del('i3');
    await expect(cache.smsGuard(device)).resolves.toBe('device_limit');
  });

  it('keeps the code on wrong attempts and locks after max failures', async () => {
    await cache.set('code', 'expected', 300);
    const params = {
      lockKey: 'lock',
      codeKey: 'code',
      failKey: 'fail',
      expectedHash: 'expected',
      maxFails: 3,
      failTtlSeconds: 600,
      lockTtlSeconds: 600,
    };

    await expect(cache.verifyCode(params)).resolves.toBe('ok');
    expect(await cache.get('code')).toBeNull();
    expect(await cache.get('fail')).toBeNull();

    await cache.set('code', 'expected', 300);
    await expect(cache.verifyCode({ ...params, expectedHash: 'wrong' })).resolves.toBe('wrong');
    await expect(cache.verifyCode({ ...params, expectedHash: 'wrong' })).resolves.toBe('wrong');
    await expect(cache.verifyCode({ ...params, expectedHash: 'wrong' })).resolves.toBe('locked');
    expect(await cache.get('code')).toBeNull();
    expect(await cache.exists('lock')).toBe(true);
    await expect(cache.verifyCode(params)).resolves.toBe('locked');
  });

  it('reports missing codes and supports compare-and-delete', async () => {
    const params = {
      lockKey: 'lock',
      codeKey: 'code',
      failKey: 'fail',
      expectedHash: 'expected',
      maxFails: 3,
      failTtlSeconds: 600,
      lockTtlSeconds: 600,
    };
    await expect(cache.verifyCode(params)).resolves.toBe('missing');

    await cache.set('session', 'hash', 300);
    await expect(cache.compareAndDelete('session', 'other')).resolves.toBe(false);
    expect(await cache.get('session')).toBe('hash');
    await expect(cache.compareAndDelete('session', 'hash')).resolves.toBe(true);
    expect(await cache.get('session')).toBeNull();
  });

  it('deletes keys by prefix', async () => {
    await cache.set('kk:auth:refresh:1:a', '1', 10);
    await cache.set('kk:auth:refresh:1:b', '2', 10);
    await cache.set('kk:auth:refresh:2:a', '3', 10);
    await expect(cache.deleteByPrefix('kk:auth:refresh:1:')).resolves.toBe(2);
    expect(await cache.exists('kk:auth:refresh:2:a')).toBe(true);
  });
});
