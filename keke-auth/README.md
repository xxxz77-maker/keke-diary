# 壳壳日记 · 用户账户后端（keke-auth）

按《壳壳日记 - 用户后端系统设计方案》实现的用户账户与认证服务，采用 **Node.js + NestJS** 技术栈。

- 手机号 + 短信验证码登录 / 自动注册
- RS256 Access Token（2 小时）+ Refresh Token（30 天、轮换、只存哈希）
- 用户资料（昵称 / 头像）与当前用户接口
- 短信发送频控、验证码错误锁定、IP / 设备限流
- 登录审计（手机号脱敏 + HMAC 哈希，不记录验证码 / Token / 密码）
- 按用户的业务数据同步文档：版本号乐观锁、实体时间戳 / 墓碑合并、照片体积限制
- 可无缝切换的 MySQL / Redis 生产驱动；本地默认用 `sql.js` + 内存缓存，开箱即跑

> 边界：账号部分仍按原设计保持独立；业务数据通过 `/api/v1/sync` 以“每用户一份 JSON 文档”的方式同步，不拆成业务表。未登录时数据只保存在本机；登录后由前端 `KD.sync` 做离线优先的实体级合并。体型照片是否进入云同步由前端账号级开关 `bodyCloudSync` 控制，默认关闭。

## 快速开始

```powershell
cd keke-auth
pnpm install
Copy-Item .env.example .env
pnpm start:dev
```

默认监听 `http://127.0.0.1:3000`，接口前缀为 `/api/v1`。

开发环境默认：

| 能力 | 默认实现 |
| --- | --- |
| 数据库 | `sql.js`，文件 `./data/keke-auth.sqlite` |
| 缓存 | 进程内存，重启后验证码 / 会话丢失 |
| 短信 | `mock`，不真实发送 |
| RSA 密钥 | 启动时生成临时密钥，重启后旧 Token 失效 |
| 验证码回显 | 开启，发送接口的 `data.devCode` 会返回验证码（仅本地联调） |

## 接口

统一响应：

```json
{
  "code": 0,
  "message": "ok",
  "data": {},
  "traceId": "9f2a1c7e4b8d"
}
```

`code = 0` 为成功；错误码与 HTTP 状态码和设计方案一致。写接口均要求 `Content-Type: application/json`，建议带 `X-Device-Id` 请求头。

| 方法 | 路径 | 认证 | 说明 |
| --- | --- | --- | --- |
| GET | `/api/v1/health` | 否 | 健康检查 |
| POST | `/api/v1/auth/sms/code` | 否 | 发送 6 位短信验证码 |
| POST | `/api/v1/auth/login` | 否 | 验证码登录 / 自动注册 |
| POST | `/api/v1/auth/refresh` | 否 | 刷新 Access Token（Refresh 轮换） |
| POST | `/api/v1/auth/logout` | 是 | 退出当前设备或所有设备 |
| GET | `/api/v1/users/me` | 是 | 当前用户资料 |
| PATCH | `/api/v1/users/me` | 是 | 修改昵称 / 头像地址 |
| GET | `/api/v1/sync` | 是 | 拉取当前用户的同步文档 |
| PUT | `/api/v1/sync` | 是 | 提交本机合并后的同步文档（乐观锁） |

### 发送验证码

```bash
curl -X POST http://127.0.0.1:3000/api/v1/auth/sms/code \
  -H "Content-Type: application/json" \
  -H "X-Device-Id: local-demo-device" \
  -d '{"phone":"13800138000"}'
```

开发 / Mock 模式响应：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "expiresIn": 300,
    "maskedPhone": "138****8000",
    "devCode": "482913"
  },
  "traceId": "..."
}
```

生产环境不会返回 `devCode`，且配置校验会拒绝 `DEV_EXPOSE_SMS_CODE=true`。

### 登录 / 自动注册

```bash
curl -X POST http://127.0.0.1:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -H "X-Device-Id: local-demo-device" \
  -d '{"phone":"13800138000","code":"482913"}'
```

成功返回：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "accessToken": "eyJhbGciOiJSUzI1NiIs...",
    "refreshToken": "2195995986500000.9f2a1c7e-....xxxx",
    "tokenType": "Bearer",
    "expiresIn": 7200,
    "isNewUser": true,
    "user": {
      "id": "2195995986500000",
      "phoneMasked": "138****8000",
      "nickname": "壳壳用户",
      "avatarUrl": null,
      "status": 1,
      "createdAt": "2026-12-16T21:03:12+08:00"
    }
  },
  "traceId": "..."
}
```

### 当前用户

```bash
curl http://127.0.0.1:3000/api/v1/users/me \
  -H "Authorization: Bearer <accessToken>"
```

```bash
curl -X PATCH http://127.0.0.1:3000/api/v1/users/me \
  -H "Authorization: Bearer <accessToken>" \
  -H "Content-Type: application/json" \
  -d '{"nickname":"小满","avatarUrl":"https://example.com/avatar.png"}'
```

### 刷新 / 退出

```bash
curl -X POST http://127.0.0.1:3000/api/v1/auth/refresh \
  -H "Content-Type: application/json" \
  -d '{"refreshToken":"<refreshToken>"}'

curl -X POST http://127.0.0.1:3000/api/v1/auth/logout \
  -H "Authorization: Bearer <accessToken>" \
  -H "Content-Type: application/json" \
  -d '{"allDevices":false}'
```

`logout` 是幂等的：重复使用已撤销的 Access Token 调用仍返回成功；`allDevices=true` 会删除该用户全部刷新会话并让旧 Access Token 失效。

### 业务数据同步

服务端按 `user_id` 保存一份 `sys_sync_doc`：

```json
{
  "revision": 7,
  "updatedAt": "2026-12-17T09:30:00+08:00",
  "state": {
    "records": [], "waters": {}, "weights": [],
    "checkins": [], "comparisons": [], "clothes": [],
    "plan": null, "targets": {}, "reviews": {}, "egg": {},
    "user": {}, "preferences": { "bodyCloudSync": false }
  },
  "meta": {
    "version": 1,
    "timestamps": { "records": { "r1": { "t": 1766000000000, "h": "..." } } },
    "tombstones": { "records": { "deletedId": 1766000000000 } }
  }
}
```

- `GET /api/v1/sync`：没有文档时返回 `revision: 0, state: null, meta: null`。
- `PUT /api/v1/sync`：Body 为 `{ baseRevision, state, meta }`。
  - `baseRevision` 与当前 `revision` 一致 → 版本号 +1 并保存；
  - 不一致 → HTTP 409，`code=40901`，`data.current` 返回服务端最新文档，前端合并后重试；
  - `meta.version` 必须为 1；
  - `state_json + meta_json` 超过 `SYNC_MAX_BYTES` → HTTP 413，`code=41301`。
- 合并策略（在 PWA 的 `js/sync-core.js` 中实现并做了纯函数测试）：
  - 每个实体（记录 ID、日期键、`date::id` 等）是一个 LWW 寄存器，按毫秒时间戳取较新值；
  - 时间戳相同用内容哈希做确定性 tie-break，保证不同顺序合并结果一致；
  - 删除写墓碑，墓碑时间戳大于等于实体时间戳时删除；比墓碑新的重建可以复活该实体；
  - 墓碑保留在 `meta` 中随文档同步，不做立即清理；
  - `settings`、`health`、`meta`、`demo` 等设备偏好不上传；只有 `settings.bodyCloudSync` 作为 `preferences` 参与同步。
- 多端并发：服务端使用事务 + MySQL 行锁（sql.js 下单进程串行队列）保证版本号原子递增；客户端遇到 409 会重新拉取、合并、最多重试 4 次。
- 数据体量：默认同步接口 JSON 请求体上限 `10mb`（`SYNC_BODY_LIMIT`），文档上限 `8mb`（`SYNC_MAX_BYTES`）；其他认证接口仍受 `BODY_LIMIT`（默认 `64kb`）限制。
- 体型照片：默认 `bodyCloudSync=false`，此时只同步打卡 / 对比的结构化元数据，照片不上传；开启后照片随 `checkins` / `comparisons` 上传。关闭开关后下次同步会从云端移除照片副本，本机照片保留。
- 账号隔离：前端首次登录会把本机匿名数据合并进账号；如果同一浏览器切换到另一个账号，旧账号数据会在本机备份（`keke-diary-state-backup-v1:<userId>`），新账号使用自己的云端数据，不会把上一个账号的数据上传过去。

## 本地配置

复制 `.env.example` 为 `.env` 后按需修改。关键变量：

| 变量 | 说明 |
| --- | --- |
| `CORS_ORIGINS` | 开发默认 `*`；生产必须填具体前端来源 |
| `WORKER_ID` | 多实例部署时唯一，`0..31` |
| `DB_TYPE` / `DB_SQLITE_PATH` | 本地默认 `sqlite` + `./data/keke-auth.sqlite` |
| `CACHE_DRIVER` | 本地默认 `memory`；生产 `redis` |
| `AUTH_JWT_PRIVATE_KEY` / `AUTH_JWT_PUBLIC_KEY` | Base64 的 PEM 或直接 PEM；生产必填 |
| `SMS_CODE_SALT` / `PHONE_HMAC_KEY` | 验证码哈希盐与手机号日志 HMAC 密钥；生产必填 |
| `SMS_PROVIDER` | `mock`（开发）或 `webhook`（生产短信中继） |
| `DEV_EXPOSE_SMS_CODE` | 仅开发环境为 `true`，生产禁止 |
| `SYNC_BODY_LIMIT` | 仅 `/api/v1/sync` 的 JSON 请求体上限，默认 `10mb` |
| `SYNC_MAX_BYTES` | 同步文档 `state_json + meta_json` 上限，默认 `8388608`（8MB） |

### MySQL / Redis 生产模式

1. 初始化数据库：

   ```bash
   mysql -u root -p < db/mysql/V1__init.sql
   mysql -u root -p < db/mysql/V2__sync.sql
   ```

2. 配置环境变量（示例）：

   ```dotenv
   NODE_ENV=production
   DB_TYPE=mysql
   DB_URL=mysql://keke:change-me@127.0.0.1:3306/keke_auth?charset=utf8mb4
   DB_SYNCHRONIZE=false
   CACHE_DRIVER=redis
   REDIS_URL=redis://127.0.0.1:6379
   CORS_ORIGINS=https://diary.example.com
   SMS_PROVIDER=webhook
   SMS_WEBHOOK_URL=https://sms-relay.example.com/send
   SMS_WEBHOOK_TOKEN=...
   AUTH_JWT_PRIVATE_KEY=<base64 PEM>
   AUTH_JWT_PUBLIC_KEY=<base64 PEM>
   SMS_CODE_SALT=<至少 32 字节随机串>
   PHONE_HMAC_KEY=<独立的随机串>
   WORKER_ID=0
   SYNC_BODY_LIMIT=10mb
   SYNC_MAX_BYTES=8388608
   ```

3. 生成 RSA 密钥：

   ```bash
   openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:2048 -out private.pem
   openssl rsa -pubout -in private.pem -out public.pem
   ```

   Windows PowerShell 中可转 Base64：

   ```powershell
   [Convert]::ToBase64String([IO.File]::ReadAllBytes('private.pem'))
   [Convert]::ToBase64String([IO.File]::ReadAllBytes('public.pem'))
   ```

   生产环境建议将私钥托管在 KMS / 密钥管理服务，并通过密钥轮换配置 `AUTH_JWT_PUBLIC_KEYS`（JSON：`{"k1":"base64(公钥)","k2":"..."}`）。

4. 构建并启动：

   ```bash
   pnpm build
   pnpm start:prod
   ```

## 安全实现说明

- **验证码**：6 位密码学随机数，Redis 存 `sha256(salt + ":" + code)`；5 分钟过期；成功即消费；连续错误 5 次作废并锁定 10 分钟。
- **发送配额**：同一手机号 60 秒间隔、每日 10 条；同 IP 每小时 30 条；同设备每小时 20 条。Redis 使用 Lua 原子校验并写入计数；内存驱动以单线程同步操作保证同样语义。
- **短信失败回滚**：发送失败只删除验证码与 60 秒间隔键，避免用户收不到码却被锁定，按设计方案执行。
- **Access Token**：RS256，payload 含 `sub / jti / typ / sid / iat / iatMs / exp`；`sid` 用于把 Access 关联到刷新会话，`iatMs` 用于毫秒级“退出所有设备”撤销。
- **Refresh Token**：格式为 `<uid>.<sid>.<256bit secret>`，Redis 只保存整串的 SHA-256 哈希；刷新时比较并删除旧会话，签发新对；刷新后的新会话有 30 秒最小刷新间隔。
- **登出**：单设备登出删除当前刷新会话并把 Access `jti` 加入黑名单；`allDevices=true` 删除全部刷新会话并写入 `revoked-before` 时间戳。
- **防枚举**：发送验证码接口对已注册 / 未注册手机号返回相同结构；登录必须先通过验证码校验才查询用户。
- **审计**：`sys_login_log` 只写脱敏手机号、手机号 HMAC、IP、设备 ID、UA、结果码；不写验证码、密码、Token。
- **日志脱敏**：异常与日志输出前用正则屏蔽手机号、Bearer Token、敏感字段与长哈希。
- **短信网关**：`SmsGateway` 接口 + `mock` / `webhook` 两个实现；真实阿里云 / 腾讯云 SDK 可按同一接口扩展，业务代码无需改动。
- **图形 / 滑块验证码**：保留 `CaptchaVerifier` 接口与 `captcha:required` 标记；默认关闭。设置 `CAPTCHA_ENABLED=true` 时必须先接入真实实现，否则启动失败，避免“开了却没校验”的假安全。
- **同步文档**：`/sync` 只使用 JWT 中的 `uid` 作为分区键，不接受 `userId` 入参；请求体有独立的大小上限；同步文档不会被其他用户读取。服务端不解析业务状态，仅负责按版本号原子保存 `state + meta`，避免把业务模型耦合进认证模块。

## 与设计方案的几处明确取舍

1. **验证码错误不立即删除**：方案中的 `GETDEL` 会在第一次错误输入时消费验证码，和“连续错误 5 次锁定”语义冲突。本项目用 Redis Lua（内存驱动同步实现）原子地“成功才删除、错误累加、第 5 次删除并锁定”，同时满足一次性消费与 5 次锁定。
2. **Refresh Token 可反查**：方案中 `refresh` 的“从令牌反查会话”未定方案，本项目把 `uid` 与 `sid` 放进不透明的 Refresh 字符串中，Redis 仍只存整串哈希，支持 O(1) 查找与轮换。
3. **Access Token 增加 `sid` / `iatMs`**：均非敏感信息，用于单设备登出的会话关联与“退出所有设备”的精确撤销。
4. **登出幂等**：`/auth/logout` 允许签名有效但已撤销的 Access Token 调用，重复登出返回成功。
5. **开发数据库使用 sql.js**：为了零本机编译、跨平台开箱即跑；生产使用 MySQL，表结构与索引见 `db/mysql/V1__init.sql`。
6. **短信厂商**：本次内置 `mock` 和通用 `webhook` 中继；阿里云 / 腾讯云适配器按设计保留为扩展点，未直接引入厂商 SDK。
7. **增加 `PATCH /users/me`**：设计模块职责包含资料维护，但接口章节未列出，本项目补齐昵称 / 头像更新接口。
8. **增加健康检查**：`GET /api/v1/health`。
9. **业务同步采用“服务端 CAS + 客户端合并”**：服务端只维护版本号和最新文档，不解析每个业务实体；客户端用实体级 LWW + 墓碑做确定性合并，遇到 409 再次拉取合并。好处是后端不依赖前端状态结构，便于后续演进；代价是合并逻辑在前后端之间约定由前端单侧实现并测试。
10. **业务同步文档是 JSON 文档而不是业务表**：设计演进章节建议为日记 / 贴纸 / 体型照片增加 `user_id` 与 `updated_at` 做增量同步；本期为了覆盖现有 `KD.store` 的复杂状态，采用每用户一份可版本控制的文档，后续可再拆表。生产 MySQL 的 `state_json/meta_json` 使用 `LONGTEXT`。

## 测试

```bash
pnpm test        # 13 个单元测试（缓存、手机号工具、雪花 ID）
pnpm test:e2e    # 23 个端到端接口测试（14 个账号 + 9 个业务同步）
```

前端另有无依赖的 `tests/sync-merge.test.mjs`（8 个 LWW / 墓碑 / 照片开关 / 双端合并折叠测试）和浏览器 `tests/e2e-sync.mjs`（15 个真实双端合并与账号隔离检查）。

端到端测试使用 `sql.js` 内存库与内存缓存，不依赖外部服务。

## 目录结构

```text
keke-auth/
├─ src/
│  ├─ main.ts / app.module.ts / app.setup.ts
│  ├─ config/                 配置与生产环境校验
│  ├─ common/                 统一响应、错误、装饰器、脱敏与工具
│  ├─ cache/                  内存 / Redis 驱动与键构造
│  ├─ database/entities/      sys_user、sys_login_log、sys_sync_doc
│  ├─ sms/                    SmsGateway、mock、webhook
│  └─ modules/
│     ├─ auth/                控制器、AuthService、JWT、TokenService、守卫
│     ├─ verify/              验证码生成/校验/发送配额
│     ├─ user/                用户资料
│     ├─ security/            风控、验证码钩子
│     ├─ sync/                业务同步文档、版本冲突、大小限制
│     └─ log/                 登录审计
├─ db/mysql/V1__init.sql      账号 + 审计表
├─ db/mysql/V2__sync.sql      同步文档表
├─ test/auth.e2e-spec.ts
├─ test/sync.e2e-spec.ts
├─ .env.example
└─ pnpm-workspace.yaml        强制 hoisted 布局，避免 Windows 下 pnpm 符号链接解析问题
```
