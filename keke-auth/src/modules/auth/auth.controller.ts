import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Req,
} from '@nestjs/common';
import { AppConfigService } from '../../config/app-config.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { AllowRevokedToken } from '../../common/decorators/allow-revoked-token.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { AuthenticatedUser, RequestContext } from '../../common/types/authenticated-user';
import { getClientIp } from '../../common/utils/ip.util';
import { truncate } from '../../common/utils/phone.util';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { LogoutDto } from './dto/logout.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { SendCodeDto } from './dto/send-code.dto';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly config: AppConfigService,
  ) {}

  @Public()
  @Post('sms/code')
  @HttpCode(HttpStatus.OK)
  sendCode(@Body() dto: SendCodeDto, @Req() request: RequestContext) {
    const ip = this.ipOf(request);
    return this.auth.sendCode(dto, ip, this.deviceOf(request) || ip);
  }

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  login(@Body() dto: LoginDto, @Req() request: RequestContext) {
    return this.auth.login(
      dto,
      this.ipOf(request),
      request.headers['user-agent'],
      this.deviceOf(request),
    );
  }

  @Public()
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  refresh(@Body() dto: RefreshTokenDto, @Req() request: RequestContext) {
    const ip = this.ipOf(request);
    return this.auth.refresh(
      dto.refreshToken,
      ip,
      request.headers['user-agent'],
      this.deviceOf(request) || ip,
    );
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @AllowRevokedToken()
  logout(@CurrentUser() user: AuthenticatedUser, @Body() dto: LogoutDto) {
    return this.auth.logout(user, !!dto?.allDevices);
  }

  private ipOf(request: RequestContext): string {
    return getClientIp(request, this.config.trustProxy);
  }

  private deviceOf(request: RequestContext): string {
    const raw = request.headers['x-device-id'];
    const value = Array.isArray(raw) ? raw[0] : raw;
    return truncate(value, 64) || '';
  }
}
