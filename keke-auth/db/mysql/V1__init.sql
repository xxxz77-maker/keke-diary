-- 壳壳日记 · 用户账户后端
-- MySQL 8.0 / InnoDB / utf8mb4
-- 开发环境使用 sql.js 时由 TypeORM synchronize 建表；本脚本用于生产 MySQL 初始化。

CREATE TABLE IF NOT EXISTS sys_user (
  id             BIGINT       NOT NULL COMMENT '用户ID（雪花ID，API 以字符串返回）',
  phone          VARCHAR(20)  NOT NULL COMMENT '手机号（唯一，明文存储但查询/日志脱敏）',
  nickname       VARCHAR(64)  NOT NULL DEFAULT '壳壳用户' COMMENT '昵称',
  avatar_url     VARCHAR(512)          DEFAULT NULL COMMENT '头像URL',
  password_hash  VARCHAR(128)          DEFAULT NULL COMMENT '密码哈希（可选，预留密码登录，BCrypt）',
  status         TINYINT      NOT NULL DEFAULT 1 COMMENT '状态：0=禁用/封禁，1=正常',
  last_login_at  DATETIME              DEFAULT NULL COMMENT '最后登录时间',
  last_login_ip  VARCHAR(64)           DEFAULT NULL COMMENT '最后登录IP',
  created_at     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (id),
  UNIQUE KEY uk_phone (phone),
  KEY idx_status_created (status, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='用户表';

CREATE TABLE IF NOT EXISTS sys_login_log (
  id           BIGINT       NOT NULL COMMENT '日志ID',
  user_id      BIGINT                DEFAULT NULL COMMENT '用户ID，失败时可能为NULL',
  phone_mask   VARCHAR(20)  NOT NULL COMMENT '脱敏手机号：138****1234',
  phone_hash   VARCHAR(64)           DEFAULT NULL COMMENT '手机号HMAC，用于关联统计而不存明文',
  login_type   VARCHAR(20)  NOT NULL COMMENT 'SMS_CODE / PASSWORD / REFRESH',
  ip           VARCHAR(64)  NOT NULL COMMENT '客户端IP',
  device_id    VARCHAR(64)           DEFAULT NULL COMMENT '设备标识',
  user_agent   VARCHAR(256)          DEFAULT NULL COMMENT 'UA（截断）',
  result       TINYINT      NOT NULL COMMENT '1=成功 0=失败',
  fail_reason  VARCHAR(64)           DEFAULT NULL COMMENT '失败原因码，不含验证码明文',
  created_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '发生时间',
  PRIMARY KEY (id),
  KEY idx_user_created (user_id, created_at),
  KEY idx_phone_hash_created (phone_hash, created_at),
  KEY idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='登录审计日志';

-- 建议：生产按 created_at 做归档或按月分区，保留期 180 天；手机号列收紧数据库账号权限。
