import { SnowflakeIdGenerator } from './snowflake';

let generator: SnowflakeIdGenerator | null = null;

/**
 * 进程内共享的 ID 生成器。
 * 延迟到第一次使用时创建，确保 .env 中的 WORKER_ID 已被 ConfigModule 加载。
 */
export const idGenerator = {
  next(): string {
    if (!generator) {
      generator = new SnowflakeIdGenerator(Number(process.env.WORKER_ID || '0'));
    }
    return generator.next();
  },
};
