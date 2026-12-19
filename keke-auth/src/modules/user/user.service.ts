import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AppConfigService } from '../../config/app-config.service';
import { SysUser } from '../../database/entities/sys-user.entity';
import { BizException } from '../../common/exceptions/biz.exception';
import { ErrorCode } from '../../common/constants/result-code';
import { maskPhone } from '../../common/utils/phone.util';
import { formatOffsetDateTime } from '../../common/utils/time.util';
import { idGenerator } from '../../common/utils/ids';

export interface UserVO {
  id: string;
  phoneMasked: string;
  nickname: string;
  avatarUrl: string | null;
  status: number;
  createdAt: string;
}

export interface UpdateProfileInput {
  nickname?: string;
  avatarUrl?: string | null;
}

export interface FindOrCreateResult {
  user: SysUser;
  isNew: boolean;
}

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(SysUser) private readonly repo: Repository<SysUser>,
    private readonly config: AppConfigService,
  ) {}

  findById(id: string): Promise<SysUser | null> {
    return this.repo.findOne({ where: { id } });
  }

  findByPhone(phone: string): Promise<SysUser | null> {
    return this.repo.findOne({ where: { phone } });
  }

  /**
   * 自动注册与查询放在同一事务；手机号唯一索引兜底并发首登。
   */
  async findOrCreate(phone: string): Promise<FindOrCreateResult> {
    try {
      return await this.repo.manager.transaction(async (manager) => {
        const repo = manager.getRepository(SysUser);
        let user = await repo.findOne({ where: { phone } });
        if (user) {
          return { user, isNew: false };
        }
        user = repo.create({
          id: idGenerator.next(),
          phone,
          nickname: '壳壳用户',
          avatarUrl: null,
          passwordHash: null,
          status: 1,
          lastLoginAt: null,
          lastLoginIp: null,
        });
        await repo.insert(user);
        return { user, isNew: true };
      });
    } catch (error) {
      if (this.isDuplicateKey(error)) {
        const user = await this.findByPhone(phone);
        if (user) return { user, isNew: false };
      }
      throw error;
    }
  }

  async getProfile(userId: string): Promise<UserVO> {
    const user = await this.findById(userId);
    if (!user) throw new BizException(ErrorCode.UNAUTHORIZED);
    if (user.status !== 1) throw new BizException(ErrorCode.USER_DISABLED);
    return this.toUserVO(user);
  }

  async updateProfile(userId: string, input: UpdateProfileInput): Promise<UserVO> {
    const user = await this.findById(userId);
    if (!user) throw new BizException(ErrorCode.UNAUTHORIZED);
    if (user.status !== 1) throw new BizException(ErrorCode.USER_DISABLED);

    if (input.nickname !== undefined) {
      user.nickname = input.nickname.trim();
    }
    if (input.avatarUrl !== undefined) {
      user.avatarUrl = input.avatarUrl === null || input.avatarUrl === '' ? null : input.avatarUrl;
    }
    await this.repo.save(user);
    return this.toUserVO(user);
  }

  async updateLastLogin(userId: string, ip: string): Promise<void> {
    await this.repo.update({ id: userId }, { lastLoginAt: new Date(), lastLoginIp: ip.slice(0, 64) });
  }

  toUserVO(user: SysUser): UserVO {
    const createdAt = user.createdAt instanceof Date ? user.createdAt : new Date(user.createdAt);
    return {
      id: String(user.id),
      phoneMasked: maskPhone(user.phone),
      nickname: user.nickname,
      avatarUrl: user.avatarUrl,
      status: user.status,
      createdAt: formatOffsetDateTime(createdAt, this.config.timezone),
    };
  }

  private isDuplicateKey(error: unknown): boolean {
    const err = error as { code?: string; driverError?: { code?: string }; message?: string };
    const code = err?.code || err?.driverError?.code || '';
    const message = err?.message || '';
    return (
      code === 'ER_DUP_ENTRY' ||
      code === 'SQLITE_CONSTRAINT' ||
      code === 'SQLITE_CONSTRAINT_UNIQUE' ||
      /UNIQUE constraint failed|Duplicate entry/i.test(message)
    );
  }
}
