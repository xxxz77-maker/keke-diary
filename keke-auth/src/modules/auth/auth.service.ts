import { Injectable } from '@nestjs/common';
import { AppConfigService } from '../../config/app-config.service';
import { BizException } from '../../common/exceptions/biz.exception';
import { ErrorCode } from '../../common/constants/result-code';
import { AuthenticatedUser } from '../../common/types/authenticated-user';
import { truncate } from '../../common/utils/phone.util';
import { RiskService } from '../security/security.module';
import { VerifyService, SendCodeResult } from '../verify/verify.service';
import { UserService, UserVO } from '../user/user.service';
import { LoginLogService } from '../log/login-log.service';
import { LoginDto } from './dto/login.dto';
import { SendCodeDto } from './dto/send-code.dto';
import { UpdateProfileDto } from '../user/dto/update-profile.dto';
import { TokenService } from './token.service';

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: 'Bearer';
  expiresIn: number;
  isNewUser: boolean;
  user: UserVO;
}

export interface RefreshResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: 'Bearer';
  expiresIn: number;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly risk: RiskService,
    private readonly verify: VerifyService,
    private readonly users: UserService,
    private readonly tokens: TokenService,
    private readonly logs: LoginLogService,
    private readonly config: AppConfigService,
  ) {}

  async sendCode(dto: SendCodeDto, ip: string, deviceId: string): Promise<SendCodeResult> {
    await this.risk.checkCaptchaIfNeeded(dto.phone, dto.captchaToken || '', ip);
    return this.verify.send(dto.phone, ip, deviceId);
  }

  async login(
    dto: LoginDto,
    ip: string,
    userAgent: string | undefined,
    headerDeviceId: string,
  ): Promise<LoginResponse> {
    const deviceId = truncate(headerDeviceId || dto.deviceId || ip, 64) || ip;

    try {
      // 1) 风控前置 2) 验证码校验并一次性消费 3) 查用户/自动注册
      await this.risk.checkLogin(dto.phone);
      await this.verify.verify(dto.phone, dto.code);

      const { user, isNew } = await this.users.findOrCreate(dto.phone);
      if (user.status !== 1) {
        throw new BizException(ErrorCode.USER_DISABLED);
      }

      await this.users.updateLastLogin(user.id, ip);
      const tokens = await this.tokens.issuePair(user.id, false);

      await this.logs.record({
        userId: user.id,
        phone: dto.phone,
        loginType: 'SMS_CODE',
        ip,
        deviceId,
        userAgent,
        result: 1,
      });

      return {
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        tokenType: tokens.tokenType,
        expiresIn: tokens.expiresIn,
        isNewUser: isNew,
        user: this.users.toUserVO(user),
      };
    } catch (error) {
      await this.logs.record({
        userId: null,
        phone: dto.phone,
        loginType: 'SMS_CODE',
        ip,
        deviceId,
        userAgent,
        result: 0,
        failReason: error instanceof BizException ? `CODE_${error.resultCode}` : 'INTERNAL_ERROR',
      });
      throw error;
    }
  }

  async refresh(
    refreshToken: string,
    ip: string,
    userAgent: string | undefined,
    deviceId: string,
  ): Promise<RefreshResponse> {
    const { tokens, user } = await this.tokens.refresh(refreshToken);
    await this.logs.record({
      userId: user.id,
      phone: user.phone,
      loginType: 'REFRESH',
      ip,
      deviceId,
      userAgent,
      result: 1,
    });
    return {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      tokenType: tokens.tokenType,
      expiresIn: tokens.expiresIn,
    };
  }

  async logout(user: AuthenticatedUser, allDevices: boolean): Promise<void> {
    await this.tokens.logout(user, allDevices);
  }

  me(userId: string): Promise<UserVO> {
    return this.users.getProfile(userId);
  }

  updateProfile(userId: string, dto: UpdateProfileDto): Promise<UserVO> {
    return this.users.updateProfile(userId, dto);
  }
}
