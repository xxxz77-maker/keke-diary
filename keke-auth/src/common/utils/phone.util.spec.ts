import {
  hashSmsCode,
  hmacPhone,
  maskPhone,
  randomNumericCode,
  safeEqualHex,
  sha256Hex,
  truncate,
} from './phone.util';

describe('phone utils', () => {
  it('masks phones consistently', () => {
    expect(maskPhone('13812345678')).toBe('138****5678');
    expect(maskPhone('')).toBe('****');
    expect(maskPhone(null)).toBe('****');
  });

  it('hashes phone and code with independent keys', () => {
    const a = hmacPhone('13812345678', 'key-a');
    const b = hmacPhone('13812345678', 'key-b');
    expect(a).toHaveLength(64);
    expect(a).not.toBe(b);
    expect(hashSmsCode('salt', '123456')).toBe(sha256Hex('salt:123456'));
  });

  it('compares hashes safely', () => {
    const hash = sha256Hex('hello');
    expect(safeEqualHex(hash, hash)).toBe(true);
    expect(safeEqualHex(hash, 'not-the-same-length')).toBe(false);
    expect(safeEqualHex(hash, sha256Hex('hello!'))).toBe(false);
  });

  it('generates 6 digit cryptographically random codes', () => {
    const codes = new Set<string>();
    for (let i = 0; i < 200; i += 1) {
      const code = randomNumericCode(6);
      expect(code).toMatch(/^\d{6}$/);
      codes.add(code);
    }
    expect(codes.size).toBeGreaterThan(150);
  });

  it('truncates control characters and length', () => {
    expect(truncate('  abc\u0000def  ', 5)).toBe('abc d');
    expect(truncate('', 5)).toBeNull();
    expect(truncate(null, 5)).toBeNull();
  });
});
