const EPOCH_MS = 1577836800000n; // 2020-01-01T00:00:00Z
const SEQUENCE_SPACE = 10000n;
const MAX_WORKERS = 32;
const SEQUENCE_PER_WORKER = Math.floor(10000 / MAX_WORKERS);

/**
 * 雪花 ID（字符友好版）：
 *   (毫秒时间戳 - 2020 epoch) * 10000 + workerId * 312 + 同毫秒序号
 *
 * - 当前量级在 JS 安全整数（2^53-1）内，可直接放进 BIGINT 列并在 API 输出字符串；
 * - 最多 32 个实例（WORKER_ID=0..31），每个实例每毫秒最多 312 个 ID；
 * - 多实例部署时必须为每个实例分配不同的 WORKER_ID。
 */
export class SnowflakeIdGenerator {
  private readonly workerId: number;
  private lastMs = -1n;
  private sequence = 0n;

  constructor(workerId = 0) {
    if (!Number.isInteger(workerId) || workerId < 0 || workerId >= MAX_WORKERS) {
      throw new Error(`WORKER_ID 必须是 0 到 ${MAX_WORKERS - 1} 之间的整数`);
    }
    this.workerId = workerId;
  }

  next(): string {
    let now = BigInt(Date.now());
    if (now < this.lastMs) {
      now = this.lastMs;
    }
    if (now === this.lastMs) {
      this.sequence += 1n;
      if (this.sequence >= BigInt(SEQUENCE_PER_WORKER)) {
        now = this.lastMs + 1n;
        this.sequence = 0n;
      }
    } else {
      this.sequence = 0n;
    }
    this.lastMs = now;
    const slot = BigInt(this.workerId * SEQUENCE_PER_WORKER) + this.sequence;
    return ((now - EPOCH_MS) * SEQUENCE_SPACE + slot).toString();
  }
}
