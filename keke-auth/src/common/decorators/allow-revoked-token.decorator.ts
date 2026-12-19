import { SetMetadata } from '@nestjs/common';

export const ALLOW_REVOKED_TOKEN_KEY = 'allowRevokedToken';

/**
 * 仅用于登出等幂等操作：签名有效但已进入黑名单/被 allDevices 撤销的
 * Access Token 仍可调用该接口，重复登出返回成功。
 */
export const AllowRevokedToken = () => SetMetadata(ALLOW_REVOKED_TOKEN_KEY, true);
