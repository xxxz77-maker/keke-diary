import { Transform } from 'class-transformer';
import { IsOptional, IsString, Matches, MaxLength } from 'class-validator';
import { PHONE_PATTERN } from '../../../common/utils/phone.util';

export class SendCodeDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @Matches(PHONE_PATTERN, { message: '手机号格式错误' })
  phone: string;

  @IsOptional()
  @IsString()
  @MaxLength(2048)
  captchaToken?: string;
}
