import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import {
  Module,
  ValidationPipe,
} from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER, APP_INTERCEPTOR, APP_PIPE } from '@nestjs/core';
import { TypeOrmModule, TypeOrmModuleOptions } from '@nestjs/typeorm';
import configuration from './config/configuration';
import { validateEnv } from './config/validate-env';
import { AppConfigModule } from './config/app-config.module';
import { AppConfigService } from './config/app-config.service';
import { CacheModule } from './cache/cache.module';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { BizException } from './common/exceptions/biz.exception';
import { ErrorCode } from './common/constants/result-code';
import { TransformInterceptor } from './common/http/transform.interceptor';
import { SysUser } from './database/entities/sys-user.entity';
import { LoginLog } from './database/entities/login-log.entity';
import { SyncDocument } from './database/entities/sync-document.entity';
import { AuthModule } from './modules/auth/auth.module';
import { SyncModule } from './modules/sync/sync.module';
import { HealthController } from './health.controller';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      validate: validateEnv,
    }),
    AppConfigModule,
    CacheModule,
    TypeOrmModule.forRootAsync({
      inject: [AppConfigService],
      useFactory: (config: AppConfigService): TypeOrmModuleOptions => {
        const db = config.database;
        const entities = [SysUser, LoginLog, SyncDocument];
        if (db.type === 'mysql') {
          const base: TypeOrmModuleOptions = {
            type: 'mysql',
            entities,
            synchronize: db.synchronize,
            logging: db.logging,
            charset: 'utf8mb4',
            timezone: 'Z',
            extra: { supportBigNumbers: true, bigNumberStrings: true },
          };
          if (db.url) return { ...base, url: db.url };
          return {
            ...base,
            host: db.host,
            port: db.port,
            username: db.username,
            password: db.password,
            database: db.name,
          };
        }
        const inMemory = db.sqlitePath === ':memory:';
        if (!inMemory) {
          const folder = dirname(db.sqlitePath);
          if (folder && folder !== '.') mkdirSync(folder, { recursive: true });
        }
        // 开发/测试使用 sql.js（WASM，无需本机编译）；生产使用 MySQL。
        return {
          type: 'sqljs',
          location: inMemory ? undefined : db.sqlitePath,
          autoSave: !inMemory,
          entities,
          synchronize: db.synchronize,
          logging: db.logging,
        };
      },
    }),
    AuthModule,
    SyncModule,
  ],
  controllers: [HealthController],
  providers: [
    {
      provide: APP_PIPE,
      useValue: new ValidationPipe({
        whitelist: true,
        transform: true,
        exceptionFactory: () => new BizException(ErrorCode.PARAM_ERROR),
      }),
    },
    {
      provide: APP_FILTER,
      useClass: AllExceptionsFilter,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: TransformInterceptor,
    },
  ],
})
export class AppModule {}
