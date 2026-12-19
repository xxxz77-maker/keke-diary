import { createHash, createHmac, randomInt, timingSafeEqual } from 'node:crypto';

export const PHONE_PATTERN = /^1[3-9]\d{9}$/;

export function maskPhone(phone: string | null | undefined): string {
  const value = String(phone || '');
  if (value.length < 7) return '****';
  return `${value.slice(0, 3)}****${value.slice(-4)}`;
}

export function hmacPhone(phone: string, key: string): string {
  return createHmac('sha256', key).update(phone).digest('hex');
}

export function sha256Hex(value: string): string {
  return createHash('sha256').update(value).digest('hex');
}

export function hashSmsCode(salt: string, code: string): string {
  return sha256Hex(`${salt}:${code}`);
}

export function safeEqualHex(a: string, b: string): boolean {
  const left = Buffer.from(String(a), 'utf8');
  const right = Buffer.from(String(b), 'utf8');
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

export function randomNumericCode(length = 6): string {
  // 使用密码学安全的随机数，拒绝 Math.random / 时间戳。
  return String(randomInt(0, 10 ** length)).padStart(length, '0');
}

export function truncate(value: string | null | undefined, max: number): string | null {
  if (value === null || value === undefined) return null;
  const cleaned = String(value).replace(/[\u0000-\u001f\u007f]/g, ' ').trim();
  if (!cleaned) return null;
  return cleaned.length > max ? cleaned.slice(0, max) : cleaned;
}
