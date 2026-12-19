import { Transform } from 'class-transformer';
import { IsOptional, IsString, Matches, MaxLength } from 'class-validator';
import { PHONE_PATTERN } from '../../../common/utils/phone.util';

export class LoginDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @Matches(PHONE_PATTERN, { message: '手机号格式错误' })
  phone: string;

  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @Matches(/^\d{6}$/, { message: '验证码需为 6 位数字' })
  code: string;

  @IsOptional()
  @IsString()
  @MaxLength(64)
  deviceId?: string;
}
