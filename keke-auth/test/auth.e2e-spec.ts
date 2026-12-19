import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import type { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { Repository } from 'typeorm';
import { AppModule } from '../src/app.module';
import { setupApp } from '../src/app.setup';
import { AppConfigService } from '../src/config/app-config.service';
import { CACHE_DRIVER, CacheDriver } from '../src/cache/cache-driver.interface';
import { KeyBuilder } from '../src/cache/key-builder.service';
import { TokenService } from '../src/modules/auth/token.service';
import { UserService } from '../src/modules/user/user.service';
import { SysUser } from '../src/database/entities/sys-user.entity';
import { LoginLog } from '../src/database/entities/login-log.entity';
import { dateKey } from '../src/common/utils/time.util';

describe('用户账户后端 (e2e)', () => {
  let app: INestApplication;
  let cache: CacheDriver;
  let keys: KeyBuilder;
  let config: AppConfigService;
  let users: UserService;
  let tokens: TokenService;
  let userRepo: Repository<SysUser>;
  let logRepo: Repository<LoginLog>;

  let phoneSeq = 0;
  const nextPhone = () => `1390000${String(++phoneSeq).padStart(4, '0')}`;
  const device = (name: string) => `e2e-${name}`;

  const http = () => request(app.getHttpServer());

  async function sendCode(phone: string, deviceId = device('common')) {
    const res = await http()
      .post('/api/v1/auth/sms/code')
      .set('X-Device-Id', deviceId)
      .send({ phone });
    return res;
  }

  async function loginWithCode(phone: string, deviceId = device('common')) {
    const sent = await sendCode(phone, deviceId);
    expect(sent.status).toBe(200);
    expect(sent.body.code).toBe(0);
    const code = sent.body.data.devCode as string;
    const res = await http()
      .post('/api/v1/auth/login')
      .set('X-Device-Id', deviceId)
      .send({ phone, code });
    return res;
  }

  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    process.env.PORT = '0';
    process.env.DB_TYPE = 'sqlite';
    process.env.DB_SQLITE_PATH = ':memory:';
    process.env.CACHE_DRIVER = 'memory';
    process.env.SMS_PROVIDER = 'mock';
    process.env.SMS_CODE_SALT = 'e2e-code-salt';
    process.env.PHONE_HMAC_KEY = 'e2e-phone-hmac-key';
    process.env.DEV_EXPOSE_SMS_CODE = 'true';
    process.env.CORS_ORIGINS = '*';
    delete process.env.AUTH_JWT_PRIVATE_KEY;
    delete process.env.AUTH_JWT_PUBLIC_KEY;
    delete process.env.AUTH_JWT_PUBLIC_KEYS;

    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication<NestExpressApplication>({ bodyParser: false });
    setupApp(app as NestExpressApplication);
    await app.init();

    cache = app.get<CacheDriver>(CACHE_DRIVER);
    keys = app.get(KeyBuilder);
    config = app.get(AppConfigService);
    users = app.get(UserService);
    tokens = app.get(TokenService);
    userRepo = app.get<Repository<SysUser>>(getRepositoryToken(SysUser));
    logRepo = app.get<Repository<LoginLog>>(getRepositoryToken(LoginLog));
  });

  afterAll(async () => {
    await app.close();
  });

  it('health check is public and returns the unified envelope', async () => {
    const res = await http().get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body.code).toBe(0);
    expect(res.body.message).toBe('ok');
    expect(res.body.data.status).toBe('ok');
    expect(res.body.traceId).toMatch(/^[0-9a-f]{12}$/);
    expect(res.headers['x-trace-id']).toBe(res.body.traceId);
  });

  it('rejects invalid phone numbers with code 40001', async () => {
    const res = await http()
      .post('/api/v1/auth/sms/code')
      .send({ phone: '12345' });
    expect(res.status).toBe(400);
    expect(res.body.code).toBe(40001);
    expect(res.body.data).toBeNull();
    expect(res.body.traceId).toMatch(/^[0-9a-f]{12}$/);
  });

  it('sends a code once per 60 seconds and masks the phone', async () => {
    const phone = nextPhone();
    const first = await sendCode(phone, device('send-1'));
    expect(first.status).toBe(200);
    expect(first.body.code).toBe(0);
    expect(first.body.data.expiresIn).toBe(300);
    expect(first.body.data.maskedPhone).toBe(`${phone.slice(0, 3)}****${phone.slice(-4)}`);
    expect(first.body.data.devCode).toMatch(/^\d{6}$/);

    const second = await sendCode(phone, device('send-1'));
    expect(second.status).toBe(429);
    expect(second.body.code).toBe(40004);
  });

  it('wrong code keeps the code usable; correct code logs in and consumes it', async () => {
    const phone = nextPhone();
    const sent = await sendCode(phone, device('login-1'));
    expect(sent.status).toBe(200);
    const correct = sent.body.data.devCode as string;
    const wrong = correct === '000000' ? '111111' : '000000';

    const bad = await http()
      .post('/api/v1/auth/login')
      .set('X-Device-Id', device('login-1'))
      .send({ phone, code: wrong });
    expect(bad.status).toBe(400);
    expect(bad.body.code).toBe(40002);

    const good = await http()
      .post('/api/v1/auth/login')
      .set('X-Device-Id', device('login-1'))
      .send({ phone, code: correct });
    expect(good.status).toBe(200);
    expect(good.body.code).toBe(0);
    expect(good.body.data.isNewUser).toBe(true);
    expect(good.body.data.tokenType).toBe('Bearer');
    expect(good.body.data.expiresIn).toBe(7200);
    expect(good.body.data.refreshToken).toMatch(/^\d+\.[0-9a-f-]{36}\.[\w-]+$/);
    expect(good.body.data.accessToken.split('.')).toHaveLength(3);
    expect(good.body.data.user.id).toEqual(expect.any(String));
    expect(good.body.data.user.nickname).toBe('壳壳用户');
    expect(good.body.data.user.status).toBe(1);

    const me = await http()
      .get('/api/v1/users/me')
      .set('Authorization', `Bearer ${good.body.data.accessToken}`);
    expect(me.status).toBe(200);
    expect(me.body.data.id).toBe(good.body.data.user.id);
    expect(me.body.data.phoneMasked).toBe(`${phone.slice(0, 3)}****${phone.slice(-4)}`);
    expect(me.body.data.createdAt).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\+08:00$/);

    const reused = await http()
      .post('/api/v1/auth/login')
      .set('X-Device-Id', device('login-1'))
      .send({ phone, code: correct });
    expect(reused.status).toBe(400);
    expect(reused.body.code).toBe(40003);
  });

  it('requires a valid bearer token on protected endpoints', async () => {
    const noToken = await http().get('/api/v1/users/me');
    expect(noToken.status).toBe(401);
    expect(noToken.body.code).toBe(40101);

    const badToken = await http()
      .get('/api/v1/users/me')
      .set('Authorization', 'Bearer not-a-token');
    expect(badToken.status).toBe(401);
    expect(badToken.body.code).toBe(40101);
  });

  it('updates and validates the current user profile', async () => {
    const phone = nextPhone();
    const login = await loginWithCode(phone, device('profile'));
    expect(login.status).toBe(200);
    const access = login.body.data.accessToken as string;

    const updated = await http()
      .patch('/api/v1/users/me')
      .set('Authorization', `Bearer ${access}`)
      .send({ nickname: '  小满测试  ', avatarUrl: 'https://example.com/avatar.png' });
    expect(updated.status).toBe(200);
    expect(updated.body.data.nickname).toBe('小满测试');
    expect(updated.body.data.avatarUrl).toBe('https://example.com/avatar.png');

    const cleared = await http()
      .patch('/api/v1/users/me')
      .set('Authorization', `Bearer ${access}`)
      .send({ avatarUrl: null });
    expect(cleared.status).toBe(200);
    expect(cleared.body.data.avatarUrl).toBeNull();
    expect(cleared.body.data.nickname).toBe('小满测试');

    const invalid = await http()
      .patch('/api/v1/users/me')
      .set('Authorization', `Bearer ${access}`)
      .send({ nickname: '   ' });
    expect(invalid.status).toBe(400);
    expect(invalid.body.code).toBe(40001);

    const badAvatar = await http()
      .patch('/api/v1/users/me')
      .set('Authorization', `Bearer ${access}`)
      .send({ avatarUrl: 'javascript:alert(1)' });
    expect(badAvatar.status).toBe(400);
    expect(badAvatar.body.code).toBe(40001);

    const forged = await http()
      .get(`/api/v1/users/me?userId=${login.body.data.user.id}`);
    expect(forged.status).toBe(401);
    expect(forged.body.code).toBe(40101);
  });

  it('rotates refresh tokens, rejects reuse, and enforces the 30s minimum interval', async () => {
    const phone = nextPhone();
    const login = await loginWithCode(phone, device('refresh'));
    expect(login.status).toBe(200);
    const oldRefresh = login.body.data.refreshToken as string;
    const oldAccess = login.body.data.accessToken as string;
    expect(oldRefresh).toBeTruthy();

    const refreshed = await http()
      .post('/api/v1/auth/refresh')
      .set('X-Device-Id', device('refresh'))
      .send({ refreshToken: oldRefresh });
    expect(refreshed.status).toBe(200);
    expect(refreshed.body.code).toBe(0);
    expect(refreshed.body.data.accessToken).toBeTruthy();
    expect(refreshed.body.data.refreshToken).not.toBe(oldRefresh);
    expect(refreshed.body.data.tokenType).toBe('Bearer');

    const reused = await http()
      .post('/api/v1/auth/refresh')
      .send({ refreshToken: oldRefresh });
    expect(reused.status).toBe(401);
    expect(reused.body.code).toBe(40103);

    const tooFast = await http()
      .post('/api/v1/auth/refresh')
      .send({ refreshToken: refreshed.body.data.refreshToken });
    expect(tooFast.status).toBe(429);
    expect(tooFast.body.code).toBe(40006);

    const meNew = await http()
      .get('/api/v1/users/me')
      .set('Authorization', `Bearer ${refreshed.body.data.accessToken}`);
    expect(meNew.status).toBe(200);

    const meOld = await http()
      .get('/api/v1/users/me')
      .set('Authorization', `Bearer ${oldAccess}`);
    expect(meOld.status).toBe(200);
  });

  it('logout revokes access and refresh, and is idempotent', async () => {
    const phone = nextPhone();
    const login = await loginWithCode(phone, device('logout'));
    expect(login.status).toBe(200);
    const access = login.body.data.accessToken as string;
    const refresh = login.body.data.refreshToken as string;

    const out = await http()
      .post('/api/v1/auth/logout')
      .set('Authorization', `Bearer ${access}`)
      .send({});
    expect(out.status).toBe(200);
    expect(out.body.code).toBe(0);
    expect(out.body.data).toBeNull();

    const me = await http()
      .get('/api/v1/users/me')
      .set('Authorization', `Bearer ${access}`);
    expect(me.status).toBe(401);
    expect(me.body.code).toBe(40101);

    const refreshed = await http()
      .post('/api/v1/auth/refresh')
      .send({ refreshToken: refresh });
    expect(refreshed.status).toBe(401);
    expect(refreshed.body.code).toBe(40103);

    const again = await http()
      .post('/api/v1/auth/logout')
      .set('Authorization', `Bearer ${access}`)
      .send({});
    expect(again.status).toBe(200);
    expect(again.body.code).toBe(0);
  });

  it('logout allDevices revokes every session of the user', async () => {
    const phone = nextPhone();
    const login = await loginWithCode(phone, device('all-devices'));
    expect(login.status).toBe(200);
    const userId = login.body.data.user.id as string;
    const accessA = login.body.data.accessToken as string;
    const refreshA = login.body.data.refreshToken as string;
    const pairB = await tokens.issuePair(userId, false);

    const out = await http()
      .post('/api/v1/auth/logout')
      .set('Authorization', `Bearer ${accessA}`)
      .send({ allDevices: true });
    expect(out.status).toBe(200);
    expect(out.body.code).toBe(0);

    const meA = await http()
      .get('/api/v1/users/me')
      .set('Authorization', `Bearer ${accessA}`);
    expect(meA.status).toBe(401);

    const meB = await http()
      .get('/api/v1/users/me')
      .set('Authorization', `Bearer ${pairB.accessToken}`);
    expect(meB.status).toBe(401);
    expect(meB.body.code).toBe(40101);

    for (const refresh of [refreshA, pairB.refreshToken]) {
      const refreshed = await http().post('/api/v1/auth/refresh').send({ refreshToken: refresh });
      expect(refreshed.status).toBe(401);
      expect(refreshed.body.code).toBe(40103);
    }
  });

  it('blocks login and refresh for a disabled account', async () => {
    const phone = nextPhone();
    const existing = await users.findOrCreate(phone);
    await userRepo.update({ id: existing.user.id }, { status: 0 });

    const sent = await sendCode(phone, device('disabled'));
    expect(sent.status).toBe(200);
    const res = await http()
      .post('/api/v1/auth/login')
      .set('X-Device-Id', device('disabled'))
      .send({ phone, code: sent.body.data.devCode });
    expect(res.status).toBe(403);
    expect(res.body.code).toBe(40008);

    const activePhone = nextPhone();
    const login = await loginWithCode(activePhone, device('disabled-refresh'));
    expect(login.status).toBe(200);
    await userRepo.update({ id: login.body.data.user.id }, { status: 0 });

    const me = await http()
      .get('/api/v1/users/me')
      .set('Authorization', `Bearer ${login.body.data.accessToken}`);
    expect(me.status).toBe(403);
    expect(me.body.code).toBe(40008);

    const refreshed = await http()
      .post('/api/v1/auth/refresh')
      .send({ refreshToken: login.body.data.refreshToken });
    expect(refreshed.status).toBe(401);
    expect(refreshed.body.code).toBe(40103);
  });

  it('locks the phone for 10 minutes after 5 wrong codes', async () => {
    const phone = nextPhone();
    const sent = await sendCode(phone, device('lock'));
    expect(sent.status).toBe(200);
    const correct = sent.body.data.devCode as string;
    const wrong = correct === '000000' ? '111111' : '000000';

    for (let i = 0; i < 4; i += 1) {
      const res = await http()
        .post('/api/v1/auth/login')
        .set('X-Device-Id', device('lock'))
        .send({ phone, code: wrong });
      expect(res.status).toBe(400);
      expect(res.body.code).toBe(40002);
    }
    const fifth = await http()
      .post('/api/v1/auth/login')
      .set('X-Device-Id', device('lock'))
      .send({ phone, code: wrong });
    expect(fifth.status).toBe(429);
    expect(fifth.body.code).toBe(40006);

    const locked = await http()
      .post('/api/v1/auth/login')
      .set('X-Device-Id', device('lock'))
      .send({ phone, code: correct });
    expect(locked.status).toBe(429);
    expect(locked.body.code).toBe(40006);

    const resend = await sendCode(phone, device('lock'));
    expect(resend.status).toBe(429);
    expect(resend.body.code).toBe(40006);
  });

  it('enforces the daily send limit', async () => {
    const phone = nextPhone();
    const day = dateKey(new Date(), config.timezone);
    await cache.set(keys.smsDay(phone, day), '10', 3600);
    const res = await sendCode(phone, device('daily'));
    expect(res.status).toBe(429);
    expect(res.body.code).toBe(40005);
  });

  it('returns identical send responses for existing and new accounts', async () => {
    const existing = nextPhone();
    await users.findOrCreate(existing);
    const fresh = nextPhone();
    const a = await sendCode(existing, device('enum-a'));
    const b = await sendCode(fresh, device('enum-b'));
    expect(a.status).toBe(b.status);
    expect(a.status).toBe(200);
    expect(Object.keys(a.body.data).sort()).toEqual(Object.keys(b.body.data).sort());
    expect(a.body.data.maskedPhone).toBe(`${existing.slice(0, 3)}****${existing.slice(-4)}`);
  });

  it('writes masked audit rows without codes or full phone numbers', async () => {
    const rows = await logRepo.find({ order: { createdAt: 'DESC' }, take: 100 });
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.some((row) => row.loginType === 'SMS_CODE' && row.result === 1)).toBe(true);
    expect(rows.some((row) => row.loginType === 'SMS_CODE' && row.result === 0)).toBe(true);
    expect(rows.some((row) => row.loginType === 'REFRESH' && row.result === 1)).toBe(true);

    for (const row of rows) {
      expect(row.phoneMask).not.toMatch(/^1[3-9]\d{9}$/);
      expect(row.phoneHash === null || /^[0-9a-f]{64}$/.test(row.phoneHash)).toBe(true);
      expect(row.failReason === null || !/\b\d{6}\b/.test(row.failReason)).toBe(true);
    }
  });
});
