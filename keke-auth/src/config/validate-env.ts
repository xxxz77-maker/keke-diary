/**
 * 配置校验在 configuration() 里已经做了大部分强校验；
 * 这里补充生产环境的组合约束，避免不安全的默认值被带进生产。
 */
export function validateEnv(config: Record<string, unknown>): Record<string, unknown> {
  const nodeEnv = String(config.NODE_ENV || 'development');
  if (nodeEnv !== 'production') return config;

  const errors: string[] = [];
  const requireValue = (key: string) => {
    const value = config[key];
    if (value === undefined || String(value).trim() === '') {
      errors.push(`缺少 ${key}`);
    }
  };

  if (['true', '1', 'yes', 'on'].includes(String(config.DEV_EXPOSE_SMS_CODE || '').toLowerCase())) {
    errors.push('生产环境禁止开启 DEV_EXPOSE_SMS_CODE');
  }

  const smsProvider = String(config.SMS_PROVIDER || 'mock').toLowerCase();
  if (smsProvider === 'mock') {
    errors.push('生产环境禁止使用 mock 短信网关，请配置 webhook 或接入真实厂商适配器');
  }
  if (smsProvider === 'webhook') {
    requireValue('SMS_WEBHOOK_URL');
    requireValue('SMS_WEBHOOK_TOKEN');
  }

  requireValue('AUTH_JWT_PRIVATE_KEY');
  requireValue('SMS_CODE_SALT');
  requireValue('PHONE_HMAC_KEY');

  const corsOrigins = String(config.CORS_ORIGINS || '').trim();
  if (!corsOrigins) {
    errors.push('缺少 CORS_ORIGINS（生产环境不能为 *）');
  } else if (corsOrigins === '*') {
    errors.push('生产环境 CORS_ORIGINS 不能为 *，请列出允许的前端来源');
  }

  if (String(config.CACHE_DRIVER || 'redis') !== 'redis') {
    errors.push('生产环境 CACHE_DRIVER 必须为 redis');
  }
  if (!config.REDIS_URL && !config.REDIS_HOST) {
    errors.push('缺少 REDIS_URL 或 REDIS_HOST');
  }
  if (String(config.DB_TYPE || 'mysql') !== 'mysql') {
    errors.push('生产环境 DB_TYPE 必须为 mysql');
  }
  if (!config.DB_URL) {
    requireValue('DB_HOST');
    requireValue('DB_USER');
    requireValue('DB_PASSWORD');
    requireValue('DB_NAME');
  }

  if (config.WORKER_ID !== undefined && config.WORKER_ID !== '') {
    const workerId = Number(config.WORKER_ID);
    if (!Number.isInteger(workerId) || workerId < 0 || workerId > 31) {
      errors.push('WORKER_ID 必须是 0 到 31 之间的整数');
    }
  }

  if (String(config.CAPTCHA_ENABLED || '').toLowerCase() === 'true' && String(config.CAPTCHA_PROVIDER || 'none') === 'none') {
    errors.push('CAPTCHA_ENABLED=true 时必须配置 CAPTCHA_PROVIDER');
  }

  if (errors.length) {
    throw new Error(`生产环境配置校验失败：\n- ${errors.join('\n- ')}`);
  }
  return config;
}
