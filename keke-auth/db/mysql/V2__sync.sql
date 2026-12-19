-- 壳壳日记 · 业务数据同步文档
-- 在 V1__init.sql 之后执行。

CREATE TABLE IF NOT EXISTS sys_sync_doc (
  user_id      BIGINT    NOT NULL COMMENT '用户ID',
  state_json   LONGTEXT  NOT NULL COMMENT '可同步业务数据（JSON）',
  meta_json    LONGTEXT  NOT NULL COMMENT '实体时间戳与删除墓碑（JSON）',
  revision     INT       NOT NULL DEFAULT 0 COMMENT '乐观锁版本号',
  updated_at   DATETIME  NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '最后同步时间',
  PRIMARY KEY (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='用户业务数据同步文档';
