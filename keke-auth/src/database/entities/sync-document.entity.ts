import { Column, Entity, PrimaryColumn } from 'typeorm';

const bigintToString = {
  to: (value: string) => value,
  from: (value: string | number | null) => (value === null || value === undefined ? value : String(value)),
};

/**
 * 每个用户一份业务同步文档。
 * state_json = 前端 KD.store 的可同步字段（业务数据）
 * meta_json  = 客户端合并用的实体时间戳与删除墓碑（服务端按不透明 JSON 保存）
 *
 * 说明：TypeORM 在 sql.js 下把 text 当作不限长文本；生产 MySQL 迁移脚本使用 LONGTEXT。
 */
@Entity({ name: 'sys_sync_doc', comment: '用户业务数据同步文档' })
export class SyncDocument {
  @PrimaryColumn({ name: 'user_id', type: 'bigint', transformer: bigintToString })
  userId: string;

  @Column({ name: 'state_json', type: 'text' })
  stateJson: string;

  @Column({ name: 'meta_json', type: 'text' })
  metaJson: string;

  @Column({ type: 'int', default: 0 })
  revision: number;

  @Column({ name: 'updated_at', type: 'datetime' })
  updatedAt: Date;
}
