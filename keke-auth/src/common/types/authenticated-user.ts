import type { Request } from 'express';

export interface AuthenticatedUser {
  uid: string;
  jti: string;
  sid: string;
  /** 标准 iat（秒） */
  iat: number;
  /** 签发毫秒时间戳，用于“退出所有设备”的精确撤销 */
  iatMs: number;
  exp: number;
}

export interface RequestContext extends Request {
  traceId?: string;
  user?: AuthenticatedUser;
}
