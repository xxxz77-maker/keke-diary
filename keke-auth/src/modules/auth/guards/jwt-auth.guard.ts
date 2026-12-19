import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_KEY } from '../../../common/decorators/public.decorator';
import { ALLOW_REVOKED_TOKEN_KEY } from '../../../common/decorators/allow-revoked-token.decorator';
import { BizException } from '../../../common/exceptions/biz.exception';
import { ErrorCode } from '../../../common/constants/result-code';
import { RequestContext } from '../../../common/types/authenticated-user';
import { UserService } from '../../user/user.service';
import { JwtTokenService } from '../jwt-token.service';
import { TokenService } from '../token.service';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly jwt: JwtTokenService,
    private readonly tokens: TokenService,
    private readonly users: UserService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const request = context.switchToHttp().getRequest<RequestContext>();
    const header = request.headers.authorization;
    const match = header ? /^Bearer\s+(.+)$/i.exec(header) : null;
    if (!match) throw new BizException(ErrorCode.UNAUTHORIZED);

    const allowRevoked = this.reflector.getAllAndOverride<boolean>(ALLOW_REVOKED_TOKEN_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    const claims = this.jwt.verifyAccessToken(match[1].trim());
    if (!allowRevoked && (await this.tokens.isAccessRevoked(claims))) {
      throw new BizException(ErrorCode.UNAUTHORIZED);
    }

    const user = await this.users.findById(claims.uid);
    if (!user) throw new BizException(ErrorCode.UNAUTHORIZED);
    if (user.status !== 1) throw new BizException(ErrorCode.USER_DISABLED);

    request.user = claims;
    return true;
  }
}
