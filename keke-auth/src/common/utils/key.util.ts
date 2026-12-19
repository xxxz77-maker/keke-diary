import { createPrivateKey, createPublicKey, KeyObject } from 'node:crypto';

function normalizeKeyMaterial(input: string): string | Buffer {
  const trimmed = String(input || '').trim();
  if (!trimmed) {
    throw new Error('密钥内容为空');
  }
  const unescaped = trimmed.includes('\\n') ? trimmed.replace(/\\n/g, '\n') : trimmed;
  if (unescaped.includes('-----BEGIN')) {
    return unescaped;
  }
  const decoded = Buffer.from(unescaped, 'base64');
  const asText = decoded.toString('utf8');
  if (asText.includes('-----BEGIN')) {
    return asText;
  }
  return decoded;
}

export function parsePrivateKey(input: string): KeyObject {
  const material = normalizeKeyMaterial(input);
  if (typeof material === 'string') {
    return createPrivateKey(material);
  }
  for (const type of ['pkcs8', 'pkcs1'] as const) {
    try {
      return createPrivateKey({ key: material, format: 'der', type });
    } catch {
      // try the next encoding
    }
  }
  throw new Error('无法解析 JWT 私钥，请确认是 RSA PKCS#8/PKCS#1 或 Base64 编码的 PEM');
}

export function parsePublicKey(input: string): KeyObject {
  const material = normalizeKeyMaterial(input);
  if (typeof material === 'string') {
    return createPublicKey(material);
  }
  for (const type of ['spki', 'pkcs1'] as const) {
    try {
      return createPublicKey({ key: material, format: 'der', type });
    } catch {
      // try the next encoding
    }
  }
  throw new Error('无法解析 JWT 公钥，请确认是 RSA SPKI 或 Base64 编码的 PEM');
}

export function publicPemFromPrivate(input: string): string {
  return createPublicKey(parsePrivateKey(input))
    .export({ type: 'spki', format: 'pem' })
    .toString();
}
