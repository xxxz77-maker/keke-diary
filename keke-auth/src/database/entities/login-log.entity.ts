import { Column, CreateDateColumn, Entity, Index, PrimaryColumn } from 'typeorm';

const bigintToString = {
  to: (value: string) => value,
  from: (value: string | number | null) => (value === null || value === undefined ? value : String(value)),
};

@Entity({ name: 'sys_login_log', comment: '登录审计日志' })
@Index('idx_user_created', ['userId', 'createdAt'])
@Index('idx_phone_hash_created', ['phoneHash', 'createdAt'])
@Index('idx_created', ['createdAt'])
export class LoginLog {
  @PrimaryColumn({ type: 'bigint', transformer: bigintToString })
  id: string;

  @Column({ name: 'user_id', type: 'bigint', nullable: true, transformer: bigintToString })
  userId: string | null;

  @Column({ name: 'phone_mask', type: 'varchar', length: 20 })
  phoneMask: string;

  @Column({ name: 'phone_hash', type: 'varchar', length: 64, nullable: true })
  phoneHash: string | null;

  @Column({ name: 'login_type', type: 'varchar', length: 20 })
  loginType: string;

  @Column({ type: 'varchar', length: 64 })
  ip: string;

  @Column({ name: 'device_id', type: 'varchar', length: 64, nullable: true })
  deviceId: string | null;

  @Column({ name: 'user_agent', type: 'varchar', length: 256, nullable: true })
  userAgent: string | null;

  @Column({ type: 'tinyint' })
  result: number;

  @Column({ name: 'fail_reason', type: 'varchar', length: 64, nullable: true })
  failReason: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'datetime' })
  createdAt: Date;
}
