import { maskPhone } from './phone.util';

/** 日志脱敏：手机号、Bearer Token、敏感字段、长哈希。 */
export function redactForLog(text: string): string {
  return String(text || '')
    .replace(/(^|[^\d])(1[3-9]\d{9})(?!\d)/g, (_match, prefix: string, phone: string) => `${prefix}${maskPhone(phone)}`)
    .replace(/(Bearer\s+)[A-Za-z0-9._~-]+/gi, '$1***')
    .replace(/((?:code|token|password|phone|authorization)"?\s*[:=]\s*"?)[^",\s}]+/gi, '$1***')
    .replace(/\b[a-f0-9]{64}\b/gi, '***');
}

export function truncateUserAgent(value: string | null | undefined, max = 256): string | null {
  if (!value) return null;
  const cleaned = String(value).replace(/[\u0000-\u001f\u007f]/g, ' ').trim();
  if (!cleaned) return null;
  return cleaned.length > max ? cleaned.slice(0, max) : cleaned;
}
