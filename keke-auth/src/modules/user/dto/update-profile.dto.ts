import { Transform } from 'class-transformer';
import { IsString, Length, Matches, MaxLength, ValidateIf } from 'class-validator';

export class UpdateProfileDto {
  @ValidateIf((_object, value) => value !== undefined)
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @Length(1, 32, { message: '昵称长度需在 1 到 32 个字符之间' })
  nickname?: string;

  @ValidateIf((_object, value) => value !== undefined && value !== null)
  @Transform(({ value }) => (value === '' ? null : value))
  @IsString()
  @MaxLength(512)
  @Matches(/^https?:\/\/\S+$/i, { message: '头像地址需为 http(s) 链接' })
  avatarUrl?: string | null;
}
