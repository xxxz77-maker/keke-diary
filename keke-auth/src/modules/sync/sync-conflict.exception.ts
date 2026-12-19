import { ErrorCode, RESULT_CODE_META } from '../../common/constants/result-code';
import { SyncView } from './sync.types';

/**
 * 客户端提交的 baseRevision 与服务端当前版本不一致。
 * current 为冲突时的服务端最新文档，客户端用它做实体级合并后重试。
 */
export class SyncConflictException extends Error {
  constructor(readonly current: SyncView | null) {
    super(RESULT_CODE_META[ErrorCode.SYNC_CONFLICT].message);
    this.name = 'SyncConflictException';
  }
}
