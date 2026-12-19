import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AppConfigService } from '../../config/app-config.service';
import { LoginLog } from '../../database/entities/login-log.entity';
import { idGenerator } from '../../common/utils/ids';
import { redactForLog, truncateUserAgent } from '../../common/utils/logger.util';
import { hmacPhone, maskPhone, truncate } from '../../common/utils/phone.util';

export type LoginType = 'SMS_CODE' | 'REFRESH' | 'PASSWORD';

export interface RecordLoginInput {
  userId?: string | null;
  phone: string;
  loginType: LoginType;
  ip: string;
  deviceId?: string | null;
  userAgent?: string | null;
  result: 0 | 1;
  failReason?: string | null;
}

@Injectable()
export class LoginLogService {
  private readonly logger = new Logger(LoginLogService.name);

  constructor(
    @InjectRepository(LoginLog) private readonly repo: Repository<LoginLog>,
    private readonly config: AppConfigService,
  ) {}

  /** 审计写入失败不能反过来阻断登录，但会输出脱敏告警。 */
  async record(input: RecordLoginInput): Promise<void> {
    try {
      const entity = this.repo.create({
        id: idGenerator.next(),
        userId: input.userId ?? null,
        phoneMask: maskPhone(input.phone),
        phoneHash: input.phone ? hmacPhone(input.phone, this.config.security.phoneHmacKey) : null,
        loginType: input.loginType,
        ip: truncate(input.ip, 64) || 'unknown',
        deviceId: truncate(input.deviceId, 64),
        userAgent: truncateUserAgent(input.userAgent, 256),
        result: input.result,
        failReason: input.failReason ? input.failReason.slice(0, 64) : null,
        createdAt: new Date(),
      });
      await this.repo.insert(entity);
    } catch (error) {
      this.logger.warn(`登录审计写入失败：${redactForLog((error as Error).message).slice(0, 200)}`);
    }
  }
}
