import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { LoginLogModule } from '../log/login-log.module';
import { SecurityModule } from '../security/security.module';
import { UserModule } from '../user/user.module';
import { VerifyModule } from '../verify/verify.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { JwtTokenService } from './jwt-token.service';
import { TokenService } from './token.service';

@Module({
  imports: [VerifyModule, UserModule, LoginLogModule, SecurityModule],
  controllers: [AuthController],
  providers: [
    JwtTokenService,
    TokenService,
    AuthService,
    JwtAuthGuard,
    {
      provide: APP_GUARD,
      useExisting: JwtAuthGuard,
    },
  ],
  exports: [JwtTokenService, TokenService, AuthService],
})
export class AuthModule {}
