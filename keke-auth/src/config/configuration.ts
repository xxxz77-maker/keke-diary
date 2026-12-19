import { generateKeyPairSync, randomBytes } from 'node:crypto';
import { publicPemFromPrivate } from '../common/utils/key.util';

export type DatabaseType = 'sqlite' | 'mysql';
export type CacheDriverType = 'memory' | 'redis';

export interface DatabaseConfig {
  type: DatabaseType;
  url: string;
  host: string;
  port: number;
  username: string;
  password: string;
  name: string;
  sqlitePath: string;
  synchronize: boolean;
  logging: boolean;
}

export interface CacheConfig {
  driver: CacheDriverType;
  redisUrl: string;
  host: string;
  port: number;
  password: string;
  db: number;
  keyPrefix: string;
}

export interface JwtConfig {
  privateKey: string;
  publicKey: string;
  publicKeys: Record<string, string>;
  kid: string;
  accessTtlSeconds: number;
  refreshTtlSeconds: number;
  refreshMinIntervalSeconds: number;
}

export interface SecurityConfig {
  codeSalt: string;
  phoneHmacKey: string;
}

export interface SmsConfig {
  provider: string;
  templateCode: string;
  signName: string;
  webhookUrl: string;
  webhookToken: string;
  webhookTimeoutMs: number;
}

export interface VerifyConfig {
  codeTtlSeconds: number;
  sendIntervalSeconds: number;
  dailySendLimit: number;
  maxFailAttempts: number;
  lockSeconds: number;
  failWindowSeconds: number;
  ipHourLimit: number;
  deviceHourLimit: number;
  dayCaptchaThreshold: number;
  captchaTtlSeconds: number;
}

export interface CaptchaConfig {
  enabled: boolean;
  provider: string;
}

export interface SyncConfig {
  /** /api/v1/sync 的 JSON 请求体上限（express limit 字符串） */
  bodyLimit: string;
  /** 同步文档 state_json + meta_json 的最大字节数 */
  maxBytes: number;
}

function intEnv(name: string, fallback: number): number {
  const raw = process.env[name];
  if (raw === undefined || raw === '') return fallback;
  const value = Number(raw);
  if (!Number.isInteger(value) || value < 0) {
    throw new Error(`环境变量 ${name} 必须是大于等于 0 的整数`);
  }
  return value;
}

function boolEnv(name: string, fallback: boolean): boolean {
  const raw = process.env[name];
  if (raw === undefined || raw === '') return fallback;
  return ['1', 'true', 'yes', 'on'].includes(String(raw).toLowerCase());
}

export default () => {
  const nodeEnv = process.env.NODE_ENV || 'development';
  const isProduction = nodeEnv === 'production';
  const timezone = process.env.APP_TIMEZONE || 'Asia/Shanghai';
  const workerId = intEnv('WORKER_ID', 0);
  if (workerId > 31) {
    throw new Error('环境变量 WORKER_ID 必须是 0 到 31 之间的整数（多实例部署需各不相同）');
  }

  const dbType = (process.env.DB_TYPE || (isProduction ? 'mysql' : 'sqlite')) as DatabaseType;
  const cacheDriver = (process.env.CACHE_DRIVER || (isProduction ? 'redis' : 'memory')) as CacheDriverType;
  const smsProvider = (process.env.SMS_PROVIDER || 'mock').toLowerCase();

  let privateKey = process.env.AUTH_JWT_PRIVATE_KEY;
  let publicKey = process.env.AUTH_JWT_PUBLIC_KEY;
  let kid = process.env.AUTH_JWT_KID || '';
  let generatedDevKeys = false;

  if (privateKey && !publicKey) {
    publicKey = publicPemFromPrivate(privateKey);
  }
  if (!privateKey && !publicKey) {
    if (isProduction) {
      throw new Error('生产环境必须通过 AUTH_JWT_PRIVATE_KEY 提供 RS256 签名私钥');
    }
    const pair = generateKeyPairSync('rsa', {
      modulusLength: 2048,
      publicKeyEncoding: { type: 'spki', format: 'pem' },
      privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
    });
    privateKey = pair.privateKey;
    publicKey = pair.publicKey;
    generatedDevKeys = true;
  }
  if (!privateKey) {
    throw new Error('AUTH_JWT_PRIVATE_KEY 缺失，无法签发 Access Token');
  }
  if (!kid) kid = generatedDevKeys ? 'dev' : 'k1';

  let publicKeys: Record<string, string> = { [kid]: publicKey as string };
  if (process.env.AUTH_JWT_PUBLIC_KEYS) {
    try {
      const parsed = JSON.parse(process.env.AUTH_JWT_PUBLIC_KEYS) as Record<string, string>;
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        throw new Error('必须是 kid -> 公钥 的 JSON 对象');
      }
      publicKeys = { ...parsed, ...publicKeys };
    } catch (err) {
      throw new Error(`AUTH_JWT_PUBLIC_KEYS 解析失败：${(err as Error).message}`);
    }
  }

  const codeSalt = process.env.SMS_CODE_SALT || (isProduction ? '' : randomBytes(32).toString('hex'));
  const phoneHmacKey = process.env.PHONE_HMAC_KEY || (isProduction ? '' : randomBytes(32).toString('hex'));
  if (isProduction && (!codeSalt || !phoneHmacKey)) {
    throw new Error('生产环境必须配置 SMS_CODE_SALT 与 PHONE_HMAC_KEY');
  }

  return {
    nodeEnv,
    isProduction,
    port: intEnv('PORT', 3000),
    trustProxy: boolEnv('TRUST_PROXY', false),
    corsOrigins: process.env.CORS_ORIGINS || (isProduction ? '' : '*'),
    bodyLimit: process.env.BODY_LIMIT || '64kb',
    timezone,
    workerId,
    devExposeSmsCode:
      boolEnv('DEV_EXPOSE_SMS_CODE', !isProduction && smsProvider === 'mock') &&
      !isProduction,
    generatedDevKeys,
    database: {
      type: dbType,
      url: process.env.DB_URL || '',
      host: process.env.DB_HOST || '127.0.0.1',
      port: intEnv('DB_PORT', 3306),
      username: process.env.DB_USER || '',
      password: process.env.DB_PASSWORD || '',
      name: process.env.DB_NAME || 'keke_auth',
      sqlitePath: process.env.DB_SQLITE_PATH || './data/keke-auth.sqlite',
      synchronize: boolEnv('DB_SYNCHRONIZE', dbType === 'sqlite' && !isProduction),
      logging: boolEnv('DB_LOGGING', false),
    },
    cache: {
      driver: cacheDriver,
      redisUrl: process.env.REDIS_URL || '',
      host: process.env.REDIS_HOST || '127.0.0.1',
      port: intEnv('REDIS_PORT', 6379),
      password: process.env.REDIS_PASSWORD || '',
      db: intEnv('REDIS_DB', 0),
      keyPrefix: process.env.REDIS_KEY_PREFIX || 'kk',
    },
    jwt: {
      privateKey,
      publicKey,
      publicKeys,
      kid,
      accessTtlSeconds: intEnv('ACCESS_TTL_SECONDS', intEnv('ACCESS_TTL', 7200)),
      refreshTtlSeconds: intEnv('REFRESH_TTL_SECONDS', intEnv('REFRESH_TTL', 2592000)),
      refreshMinIntervalSeconds: intEnv('REFRESH_MIN_INTERVAL_SECONDS', 30),
    },
    security: {
      codeSalt,
      phoneHmacKey,
    },
    sms: {
      provider: smsProvider,
      templateCode: process.env.SMS_TEMPLATE_CODE || 'SMS_LOGIN',
      signName: process.env.SMS_SIGN_NAME || '壳壳日记',
      webhookUrl: process.env.SMS_WEBHOOK_URL || '',
      webhookToken: process.env.SMS_WEBHOOK_TOKEN || '',
      webhookTimeoutMs: intEnv('SMS_WEBHOOK_TIMEOUT_MS', 5000),
    },
    verify: {
      codeTtlSeconds: intEnv('SMS_CODE_TTL_SECONDS', 300),
      sendIntervalSeconds: intEnv('SMS_SEND_INTERVAL_SECONDS', 60),
      dailySendLimit: intEnv('SMS_DAILY_LIMIT', 10),
      maxFailAttempts: intEnv('SMS_MAX_FAIL_ATTEMPTS', 5),
      lockSeconds: intEnv('SMS_LOCK_SECONDS', 600),
      failWindowSeconds: intEnv('SMS_FAIL_WINDOW_SECONDS', 600),
      ipHourLimit: intEnv('SMS_IP_HOUR_LIMIT', 30),
      deviceHourLimit: intEnv('SMS_DEVICE_HOUR_LIMIT', 20),
      dayCaptchaThreshold: intEnv('SMS_DAY_CAPTCHA_THRESHOLD', 5),
      captchaTtlSeconds: intEnv('CAPTCHA_REQUIRED_TTL_SECONDS', 1800),
    },
    captcha: {
      enabled: boolEnv('CAPTCHA_ENABLED', false),
      provider: process.env.CAPTCHA_PROVIDER || 'none',
    },
    sync: {
      bodyLimit: process.env.SYNC_BODY_LIMIT || '10mb',
      maxBytes: intEnv('SYNC_MAX_BYTES', 8 * 1024 * 1024),
    },
  };
};
