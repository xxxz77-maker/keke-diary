import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import jwt, { JwtPayload } from 'jsonwebtoken';
import { AppConfigService } from '../../config/app-config.service';
import { AuthenticatedUser } from '../../common/types/authenticated-user';
import { BizException } from '../../common/exceptions/biz.exception';
import { ErrorCode } from '../../common/constants/result-code';
import { parsePrivateKey, parsePublicKey } from '../../common/utils/key.util';

@Injectable()
export class JwtTokenService {
  private readonly privateKey: ReturnType<typeof parsePrivateKey>;
  private readonly publicKeys = new Map<string, ReturnType<typeof parsePublicKey>>();
  private readonly defaultKid: string;
  private readonly accessTtlSeconds: number;

  constructor(private readonly config: AppConfigService) {
    const jwtConfig = config.jwt;
    this.privateKey = parsePrivateKey(jwtConfig.privateKey);
    this.defaultKid = jwtConfig.kid;
    this.accessTtlSeconds = Math.max(1, jwtConfig.accessTtlSeconds);

    for (const [kid, pem] of Object.entries(jwtConfig.publicKeys || {})) {
      try {
        this.publicKeys.set(kid, parsePublicKey(pem));
      } catch {
        throw new Error(`AUTH_JWT 公钥解析失败（kid=${kid}）`);
      }
    }
    if (!this.publicKeys.has(this.defaultKid)) {
      throw new Error(`AUTH_JWT 公钥集合缺少签名使用的 kid=${this.defaultKid}`);
    }
  }

  signAccessToken(uid: string, sid: string): {
    token: string;
    jti: string;
    iat: number;
    iatMs: number;
    exp: number;
  } {
    const jti = randomUUID();
    const iatMs = Date.now();
    const iat = Math.floor(iatMs / 1000);
    const exp = iat + this.accessTtlSeconds;
    const token = jwt.sign({ sub: uid, typ: 'access', sid, iatMs }, this.privateKey, {
      algorithm: 'RS256',
      keyid: this.defaultKid,
      jwtid: jti,
      expiresIn: this.accessTtlSeconds,
    });
    return { token, jti, iat, iatMs, exp };
  }

  verifyAccessToken(token: string): AuthenticatedUser {
    const decoded = jwt.decode(token, { complete: true }) as
      | { header?: { alg?: string; kid?: string } }
      | null;
    if (!decoded || !decoded.header || decoded.header.alg !== 'RS256') {
      throw new BizException(ErrorCode.UNAUTHORIZED);
    }
    const kid = decoded.header.kid || this.defaultKid;
    const publicKey = this.publicKeys.get(kid);
    if (!publicKey) {
      throw new BizException(ErrorCode.UNAUTHORIZED);
    }

    let payload: string | JwtPayload;
    try {
      payload = jwt.verify(token, publicKey, { algorithms: ['RS256'] });
    } catch (error) {
      if ((error as Error).name === 'TokenExpiredError') {
        throw new BizException(ErrorCode.TOKEN_EXPIRED);
      }
      throw new BizException(ErrorCode.UNAUTHORIZED);
    }

    if (!payload || typeof payload === 'string') {
      throw new BizException(ErrorCode.UNAUTHORIZED);
    }
    const claims = payload as JwtPayload;
    if (claims.typ !== 'access') {
      throw new BizException(ErrorCode.UNAUTHORIZED);
    }
    const uid = typeof claims.sub === 'string' ? claims.sub : '';
    const jti = typeof claims.jti === 'string' ? claims.jti : '';
    const sid = typeof claims.sid === 'string' ? claims.sid : '';
    const iat = typeof claims.iat === 'number' ? claims.iat : NaN;
    const exp = typeof claims.exp === 'number' ? claims.exp : NaN;
    const iatMs =
      typeof claims.iatMs === 'number' ? claims.iatMs : Number.isFinite(iat) ? iat * 1000 : NaN;

    if (!uid || !jti || !sid || !Number.isFinite(iat) || !Number.isFinite(iatMs) || !Number.isFinite(exp)) {
      throw new BizException(ErrorCode.UNAUTHORIZED);
    }

    return { uid, jti, sid, iat, iatMs, exp };
  }
}
