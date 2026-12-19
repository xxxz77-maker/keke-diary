import type { Request } from 'express';

export function normalizeIp(raw: string | undefined | null): string {
  const value = String(raw || '').trim();
  if (!value) return 'unknown';
  if (value.startsWith('::ffff:')) return value.slice(7);
  if (value === '::1') return '127.0.0.1';
  return value.slice(0, 64);
}

/**
 * 只在显式配置 TRUST_PROXY=true 时读取 X-Forwarded-For，
 * 避免客户端伪造代理头绕过 IP 限流。
 */
export function getClientIp(req: Request, trustProxy: boolean): string {
  if (trustProxy) {
    const forwarded = req.headers['x-forwarded-for'];
    const raw = Array.isArray(forwarded) ? forwarded[0] : forwarded;
    if (raw) {
      const first = String(raw).split(',')[0].trim();
      if (first) return normalizeIp(first);
    }
  }
  return normalizeIp(req.ip || req.socket?.remoteAddress);
}
