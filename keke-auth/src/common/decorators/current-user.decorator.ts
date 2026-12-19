import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { AuthenticatedUser, RequestContext } from '../types/authenticated-user';

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthenticatedUser => {
    const request = ctx.switchToHttp().getRequest<RequestContext>();
    if (!request.user) {
      throw new Error('CurrentUser 只能在受保护接口中使用');
    }
    return request.user;
  },
);
