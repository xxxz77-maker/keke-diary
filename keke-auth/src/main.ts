import 'reflect-metadata';
import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';
import { setupApp } from './app.setup';
import { AppConfigService } from './config/app-config.service';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    bodyParser: false,
  });
  setupApp(app);
  app.enableShutdownHooks();

  const config = app.get(AppConfigService);
  await app.listen(config.port);

  const logger = new Logger('Bootstrap');
  logger.log(`壳壳日记用户后端已启动：http://127.0.0.1:${config.port}/api/v1`);
  logger.log(
    `运行模式：${config.nodeEnv}；数据库：${config.database.type}；缓存：${config.cache.driver}；短信：${config.sms.provider}`,
  );
  if (config.generatedDevKeys) {
    logger.warn('未配置 AUTH_JWT_*，当前使用进程内临时 RSA 密钥（仅限开发环境，重启后旧 Token 会失效）');
  }
  if (config.devExposeSmsCode) {
    logger.warn('DEV_EXPOSE_SMS_CODE 已开启：发送验证码接口会在 data.devCode 返回验证码，仅限本地联调');
  }
  if (config.cache.driver === 'memory') {
    logger.warn('当前使用内存缓存：重启后验证码与登录会话都会丢失，多实例部署请切换 CACHE_DRIVER=redis');
  }
}

bootstrap().catch((error) => {
  // 启动失败时只输出错误类型与脱敏后的摘要，避免把密钥写进日志。
  const logger = new Logger('Bootstrap');
  logger.error(`启动失败：${(error as Error).message}`);
  process.exitCode = 1;
});
