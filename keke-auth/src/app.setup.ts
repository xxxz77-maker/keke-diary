import { randomBytes } from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { json } from 'express';
import helmet from 'helmet';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppConfigService } from './config/app-config.service';
import type { RequestContext } from './common/types/authenticated-user';

export function setupApp(app: NestExpressApplication): void {
  const config = app.get(AppConfigService);
  const express = app.getHttpAdapter().getInstance();

  if (config.trustProxy) {
    express.set('trust proxy', 1);
  }

  app.use((request: RequestContext, response: Response, next: NextFunction) => {
    const traceId = randomBytes(6).toString('hex');
    request.traceId = traceId;
    response.setHeader('X-Trace-Id', traceId);
    next();
  });

  app.use(helmet());

  const corsOrigins =
    config.corsOrigins === '*'
      ? true
      : config.corsOrigins
          .split(',')
          .map((origin) => origin.trim())
          .filter(Boolean);

  app.enableCors({
    origin: corsOrigins,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Device-Id'],
    exposedHeaders: ['X-Trace-Id'],
    maxAge: 600,
  });

  // 业务同步可能包含照片，单独放宽 /api/v1/sync 的 JSON 体积；认证接口保持 64kb 左右的上限。
  const normalJson = json({ limit: config.bodyLimit });
  const syncJson = json({ limit: config.sync.bodyLimit });
  app.use((request: RequestContext, response: Response, next: NextFunction) => {
    const isSyncPath =
      request.path === '/api/v1/sync' || request.path.startsWith('/api/v1/sync/');
    if (isSyncPath) return syncJson(request, response, next);
    return normalJson(request, response, next);
  });
  app.setGlobalPrefix('api/v1');
}
