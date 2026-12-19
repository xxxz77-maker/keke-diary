import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import type { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { setupApp } from '../src/app.setup';

describe('业务数据同步 (e2e)', () => {
  let app: INestApplication;
  let phoneSeq = 0;

  const http = () => request(app.getHttpServer());
  const phone = () => `1370000${String(++phoneSeq).padStart(4, '0')}`;

  async function login() {
    const p = phone();
    const device = `sync-device-${phoneSeq}`;
    const sent = await http()
      .post('/api/v1/auth/sms/code')
      .set('X-Device-Id', device)
      .send({ phone: p });
    expect(sent.status).toBe(200);
    const res = await http()
      .post('/api/v1/auth/login')
      .set('X-Device-Id', device)
      .send({ phone: p, code: sent.body.data.devCode });
    expect(res.status).toBe(200);
    return { accessToken: res.body.data.accessToken as string, userId: res.body.data.user.id as string };
  }

  const auth = (token: string) => ['authorization', `Bearer ${token}`] as const;

  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    process.env.PORT = '0';
    process.env.DB_TYPE = 'sqlite';
    process.env.DB_SQLITE_PATH = ':memory:';
    process.env.CACHE_DRIVER = 'memory';
    process.env.SMS_PROVIDER = 'mock';
    process.env.SMS_CODE_SALT = 'sync-e2e-salt';
    process.env.PHONE_HMAC_KEY = 'sync-e2e-hmac';
    process.env.DEV_EXPOSE_SMS_CODE = 'true';
    process.env.CORS_ORIGINS = '*';
    process.env.BODY_LIMIT = '64kb';
    process.env.SYNC_BODY_LIMIT = '1mb';
    process.env.SYNC_MAX_BYTES = '200000';
    delete process.env.AUTH_JWT_PRIVATE_KEY;
    delete process.env.AUTH_JWT_PUBLIC_KEY;
    delete process.env.AUTH_JWT_PUBLIC_KEYS;

    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication<NestExpressApplication>({ bodyParser: false });
    setupApp(app as NestExpressApplication);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('requires authentication', async () => {
    const res = await http().get('/api/v1/sync');
    expect(res.status).toBe(401);
    expect(res.body.code).toBe(40101);
  });

  it('returns an empty document for a new user', async () => {
    const user = await login();
    const res = await http().get('/api/v1/sync').set(...auth(user.accessToken));
    expect(res.status).toBe(200);
    expect(res.body.code).toBe(0);
    expect(res.body.data).toEqual({ revision: 0, updatedAt: null, state: null, meta: null });
  });

  it('creates, reads and updates a sync document', async () => {
    const user = await login();
    const state = {
      records: [{ id: 'r1', date: '2026-12-17', name: '饭', photo: 'data:image/png;base64,AAAA' }],
      waters: { '2026-12-17': 1500 },
      settings: { localOnly: true },
    };
    const meta = {
      version: 1,
      timestamps: { records: { r1: { t: 100, h: 'hash' } } },
      tombstones: {},
    };

    const created = await http()
      .put('/api/v1/sync')
      .set(...auth(user.accessToken))
      .send({ baseRevision: 0, state, meta });
    expect(created.status).toBe(200);
    expect(created.body.code).toBe(0);
    expect(created.body.data.revision).toBe(1);
    expect(created.body.data.state).toEqual(state);
    expect(created.body.data.meta).toEqual(meta);
    expect(created.body.data.updatedAt).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\+08:00$/);

    const read = await http().get('/api/v1/sync').set(...auth(user.accessToken));
    expect(read.status).toBe(200);
    expect(read.body.data.revision).toBe(1);
    expect(read.body.data.state).toEqual(state);

    const updatedState = { ...state, waters: { '2026-12-17': 2000 } };
    const updated = await http()
      .put('/api/v1/sync')
      .set(...auth(user.accessToken))
      .send({ baseRevision: 1, state: updatedState, meta });
    expect(updated.status).toBe(200);
    expect(updated.body.data.revision).toBe(2);
    expect(updated.body.data.state.waters['2026-12-17']).toBe(2000);
  });

  it('returns 409 with the latest document when baseRevision is stale', async () => {
    const user = await login();
    const meta = { version: 1, timestamps: {}, tombstones: {} };
    const first = await http()
      .put('/api/v1/sync')
      .set(...auth(user.accessToken))
      .send({ baseRevision: 0, state: { records: [{ id: 'a' }] }, meta });
    expect(first.status).toBe(200);
    expect(first.body.data.revision).toBe(1);

    const stale = await http()
      .put('/api/v1/sync')
      .set(...auth(user.accessToken))
      .send({ baseRevision: 0, state: { records: [{ id: 'b' }] }, meta });
    expect(stale.status).toBe(409);
    expect(stale.body.code).toBe(40901);
    expect(stale.body.data.current.revision).toBe(1);
    expect(stale.body.data.current.state.records[0].id).toBe('a');
  });

  it('serializes concurrent writes with the same baseRevision', async () => {
    const user = await login();
    const meta = { version: 1, timestamps: {}, tombstones: {} };
    const first = await http()
      .put('/api/v1/sync')
      .set(...auth(user.accessToken))
      .send({ baseRevision: 0, state: { records: [{ id: 'base' }] }, meta });
    expect(first.status).toBe(200);
    expect(first.body.data.revision).toBe(1);

    const [a, b] = await Promise.all([
      http()
        .put('/api/v1/sync')
        .set(...auth(user.accessToken))
        .send({ baseRevision: 1, state: { records: [{ id: 'from-a' }] }, meta }),
      http()
        .put('/api/v1/sync')
        .set(...auth(user.accessToken))
        .send({ baseRevision: 1, state: { records: [{ id: 'from-b' }] }, meta }),
    ]);
    const statuses = [a.status, b.status].sort();
    expect(statuses).toEqual([200, 409]);
    const conflict = a.status === 409 ? a : b;
    expect(conflict.body.data.current.revision).toBe(2);

    const read = await http().get('/api/v1/sync').set(...auth(user.accessToken));
    expect(read.body.data.revision).toBe(2);
  });

  it('isolates documents by user', async () => {
    const a = await login();
    const b = await login();
    const meta = { version: 1, timestamps: {}, tombstones: {} };

    await http()
      .put('/api/v1/sync')
      .set(...auth(a.accessToken))
      .send({ baseRevision: 0, state: { records: [{ id: 'only-a' }] }, meta });
    const bRead = await http().get('/api/v1/sync').set(...auth(b.accessToken));
    expect(bRead.body.data.revision).toBe(0);
    await http()
      .put('/api/v1/sync')
      .set(...auth(b.accessToken))
      .send({ baseRevision: 0, state: { records: [{ id: 'only-b' }] }, meta });

    const aRead = await http().get('/api/v1/sync').set(...auth(a.accessToken));
    expect(aRead.body.data.state.records[0].id).toBe('only-a');
  });

  it('allows a larger sync body than the 64kb auth limit', async () => {
    const user = await login();
    const meta = { version: 1, timestamps: {}, tombstones: {} };
    const state = { records: [{ id: 'big', note: 'x'.repeat(100000) }] };
    const res = await http()
      .put('/api/v1/sync')
      .set(...auth(user.accessToken))
      .send({ baseRevision: 0, state, meta });
    expect(res.status).toBe(200);
    expect(res.body.data.state.records[0].note).toHaveLength(100000);

    const oversizedAuth = await http()
      .post('/api/v1/auth/sms/code')
      .send({ phone: '13800138000', captchaToken: 'x'.repeat(100000) });
    expect(oversizedAuth.status).toBe(413);
    expect(oversizedAuth.body.code).toBe(41301);
  });

  it('rejects sync documents over SYNC_MAX_BYTES', async () => {
    const user = await login();
    const meta = { version: 1, timestamps: {}, tombstones: {} };
    const state = { records: [{ id: 'too-big', note: 'x'.repeat(300000) }] };
    const res = await http()
      .put('/api/v1/sync')
      .set(...auth(user.accessToken))
      .send({ baseRevision: 0, state, meta });
    expect(res.status).toBe(413);
    expect(res.body.code).toBe(41301);
  });

  it('validates baseRevision, state and meta version', async () => {
    const user = await login();
    const badRevision = await http()
      .put('/api/v1/sync')
      .set(...auth(user.accessToken))
      .send({ baseRevision: -1, state: {}, meta: { version: 1 } });
    expect(badRevision.status).toBe(400);
    expect(badRevision.body.code).toBe(40001);

    const missingState = await http()
      .put('/api/v1/sync')
      .set(...auth(user.accessToken))
      .send({ baseRevision: 0, meta: { version: 1 } });
    expect(missingState.status).toBe(400);
    expect(missingState.body.code).toBe(40001);

    const badMeta = await http()
      .put('/api/v1/sync')
      .set(...auth(user.accessToken))
      .send({ baseRevision: 0, state: {}, meta: { version: 999 } });
    expect(badMeta.status).toBe(400);
    expect(badMeta.body.code).toBe(40001);
  });
});
