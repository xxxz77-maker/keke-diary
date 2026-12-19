import { Inject, Injectable } from '@nestjs/common';
import { randomBytes, randomUUID } from 'node:crypto';
import { AppConfigService } from '../../config/app-config.service';
import { CACHE_DRIVER, CacheDriver } from '../../cache/cache-driver.interface';
import { KeyBuilder } from '../../cache/key-builder.service';
import { BizException } from '../../common/exceptions/biz.exception';
import { ErrorCode } from '../../common/constants/result-code';
import { safeEqualHex, sha256Hex } from '../../common/utils/phone.util';
import { AuthenticatedUser } from '../../common/types/authenticated-user';
import { SysUser } from '../../database/entities/sys-user.entity';
import { UserService } from '../user/user.service';
import { JwtTokenService } from './jwt-token.service';

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  tokenType: 'Bearer';
  expiresIn: number;
  sid: string;
}

export interface RefreshResult {
  tokens: TokenPair;
  user: SysUser;
}

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

@Injectable()
export class TokenService {
  constructor(
    @Inject(CACHE_DRIVER) private readonly cache: CacheDriver,
    private readonly keys: KeyBuilder,
    private readonly config: AppConfigService,
    private readonly jwt: JwtTokenService,
    private readonly users: UserService,
  ) {}

  /**
   * 生成 access + refresh。
   * @param markRefreshInterval 登录时首次刷新不设最小间隔；刷新轮换后对新会话设置 30 秒最小间隔。
   */
  async issuePair(userId: string, markRefreshInterval: boolean): Promise<TokenPair> {
    const sid = randomUUID();
    const secret = randomBytes(32).toString('base64url');
    const refreshToken = `${userId}.${sid}.${secret}`;
    const refreshTtl = Math.max(1, this.config.jwt.refreshTtlSeconds);

    await this.cache.set(this.keys.refresh(userId, sid), sha256Hex(refreshToken), refreshTtl);
    if (markRefreshInterval && this.config.jwt.refreshMinIntervalSeconds > 0) {
      await this.cache.set(
        this.keys.refreshInterval(userId, sid),
        '1',
        Math.max(1, this.config.jwt.refreshMinIntervalSeconds),
      );
    }

    const access = this.jwt.signAccessToken(userId, sid);
    return {
      accessToken: access.token,
      refreshToken,
      tokenType: 'Bearer',
      expiresIn: Math.max(1, this.config.jwt.accessTtlSeconds),
      sid,
    };
  }

  async refresh(refreshToken: string): Promise<RefreshResult> {
    const { uid, sid } = this.parseRefreshToken(refreshToken);
    const intervalKey = this.keys.refreshInterval(uid, sid);
    if (await this.cache.exists(intervalKey)) {
      throw new BizException(ErrorCode.RISK_LIMIT);
    }

    const refreshKey = this.keys.refresh(uid, sid);
    const stored = await this.cache.get(refreshKey);
    if (!stored) {
      throw new BizException(ErrorCode.REFRESH_INVALID);
    }
    if (!safeEqualHex(stored, sha256Hex(refreshToken))) {
      throw new BizException(ErrorCode.REFRESH_INVALID);
    }

    const user = await this.users.findById(uid);
    if (!user || user.status !== 1) {
      await this.cache.del(refreshKey, intervalKey);
      throw new BizException(ErrorCode.REFRESH_INVALID);
    }

    // 比较并删除必须原子，避免并发刷新同时成功。
    const consumed = await this.cache.compareAndDelete(refreshKey, stored);
    if (!consumed) {
      throw new BizException(ErrorCode.REFRESH_INVALID);
    }
    await this.cache.del(intervalKey);

    const tokens = await this.issuePair(uid, true);
    return { tokens, user };
  }

  async logout(user: AuthenticatedUser, allDevices: boolean): Promise<void> {
    if (allDevices) {
      await this.cache.deleteByPrefix(this.keys.refreshPrefix(user.uid));
      await this.cache.set(
        this.keys.revokedBefore(user.uid),
        String(Date.now()),
        Math.max(1, this.config.jwt.accessTtlSeconds) + 1,
      );
    } else {
      await this.cache.del(
        this.keys.refresh(user.uid, user.sid),
        this.keys.refreshInterval(user.uid, user.sid),
      );
    }

    const nowSeconds = Math.floor(Date.now() / 1000);
    const remainSeconds = user.exp - nowSeconds;
    if (remainSeconds > 0) {
      await this.cache.set(this.keys.blacklist(user.jti), '1', remainSeconds);
    }
  }

  async isAccessRevoked(claims: AuthenticatedUser): Promise<boolean> {
    if (await this.cache.exists(this.keys.blacklist(claims.jti))) {
      return true;
    }
    const cut = await this.cache.get(this.keys.revokedBefore(claims.uid));
    if (cut) {
      const cutMs = Number(cut);
      if (Number.isFinite(cutMs) && claims.iatMs < cutMs) {
        return true;
      }
    }
    return false;
  }

  private parseRefreshToken(refreshToken: string): { uid: string; sid: string } {
    const parts = String(refreshToken || '').split('.');
    if (parts.length !== 3) throw new BizException(ErrorCode.REFRESH_INVALID);
    const [uid, sid, secret] = parts;
    if (!/^\d{1,20}$/.test(uid) || !UUID_PATTERN.test(sid) || secret.length < 20) {
      throw new BizException(ErrorCode.REFRESH_INVALID);
    }
    return { uid, sid };
  }
}
