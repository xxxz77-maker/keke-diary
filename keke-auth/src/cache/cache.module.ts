import { Global, Module } from '@nestjs/common';
import { AppConfigService } from '../config/app-config.service';
import { CACHE_DRIVER, CacheDriver } from './cache-driver.interface';
import { KeyBuilder } from './key-builder.service';
import { MemoryCacheDriver } from './memory-cache.driver';
import { RedisCacheDriver } from './redis-cache.driver';

@Global()
@Module({
  providers: [
    {
      provide: CACHE_DRIVER,
      inject: [AppConfigService],
      useFactory: (config: AppConfigService): CacheDriver => {
        if (config.cache.driver === 'redis') {
          return new RedisCacheDriver(config.cache);
        }
        return new MemoryCacheDriver();
      },
    },
    KeyBuilder,
  ],
  exports: [CACHE_DRIVER, KeyBuilder],
})
export class CacheModule {}
