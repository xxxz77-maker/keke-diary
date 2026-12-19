import { Body, Controller, Get, HttpCode, HttpStatus, Put } from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { AuthenticatedUser } from '../../common/types/authenticated-user';
import { PutSyncDto } from './dto/put-sync.dto';
import { SyncService } from './sync.service';
import { SyncView } from './sync.types';

@Controller('sync')
export class SyncController {
  constructor(private readonly syncService: SyncService) {}

  @Get()
  get(@CurrentUser() user: AuthenticatedUser): Promise<SyncView> {
    // 用户分区只取 JWT 中的 uid，不接受 userId 入参。
    return this.syncService.get(user.uid);
  }

  @Put()
  @HttpCode(HttpStatus.OK)
  put(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: PutSyncDto,
  ): Promise<SyncView> {
    return this.syncService.put(user.uid, dto);
  }
}
