import { SnowflakeIdGenerator } from './snowflake';

describe('SnowflakeIdGenerator', () => {
  it('produces increasing numeric ids within the safe integer range', () => {
    const generator = new SnowflakeIdGenerator(0);
    const ids = Array.from({ length: 2000 }, () => generator.next());
    for (let i = 1; i < ids.length; i += 1) {
      expect(BigInt(ids[i]) > BigInt(ids[i - 1])).toBe(true);
    }
    for (const id of ids) {
      expect(id).toMatch(/^\d+$/);
      expect(Number.isSafeInteger(Number(id))).toBe(true);
    }
  });

  it('separates workers', () => {
    const a = new SnowflakeIdGenerator(0);
    const b = new SnowflakeIdGenerator(1);
    const ids = new Set<string>();
    for (let i = 0; i < 1000; i += 1) {
      ids.add(a.next());
      ids.add(b.next());
    }
    expect(ids.size).toBe(2000);
  });

  it('rejects invalid worker ids', () => {
    expect(() => new SnowflakeIdGenerator(32)).toThrow();
    expect(() => new SnowflakeIdGenerator(-1)).toThrow();
    expect(() => new SnowflakeIdGenerator(1.5)).toThrow();
  });
});
