import { Injectable } from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { AppConfigService } from '../../config/app-config.service';
import { SyncDocument } from '../../database/entities/sync-document.entity';
import { BizException } from '../../common/exceptions/biz.exception';
import { ErrorCode } from '../../common/constants/result-code';
import { formatOffsetDateTime } from '../../common/utils/time.util';
import { PutSyncDto } from './dto/put-sync.dto';
import { SyncConflictException } from './sync-conflict.exception';
import { SyncView } from './sync.types';

const META_VERSION = 1;

@Injectable()
export class SyncService {
  /**
   * 同一进程内按用户串行化同步写操作。
   * MySQL 多实例场景下，事务内还会对文档行加悲观锁。
   */
  private readonly writeQueues = new Map<string, Promise<unknown>>();

  constructor(
    @InjectDataSource() private readonly dataSource: DataSource,
    @InjectRepository(SyncDocument) private readonly repo: Repository<SyncDocument>,
    private readonly config: AppConfigService,
  ) {}

  async get(userId: string): Promise<SyncView> {
    const doc = await this.repo.findOne({ where: { userId } });
    return doc ? this.toView(doc) : this.emptyView();
  }

  async put(userId: string, dto: PutSyncDto): Promise<SyncView> {
    if (!dto.state || typeof dto.state !== 'object' || Array.isArray(dto.state)) {
      throw new BizException(ErrorCode.PARAM_ERROR);
    }
    if (!dto.meta || typeof dto.meta !== 'object' || Array.isArray(dto.meta)) {
      throw new BizException(ErrorCode.PARAM_ERROR);
    }
    if ((dto.meta as { version?: unknown }).version !== META_VERSION) {
      throw new BizException(ErrorCode.PARAM_ERROR);
    }

    const stateJson = JSON.stringify(dto.state);
    const metaJson = JSON.stringify(dto.meta);
    const totalBytes = Buffer.byteLength(stateJson, 'utf8') + Buffer.byteLength(metaJson, 'utf8');
    if (totalBytes > this.config.sync.maxBytes) {
      throw new BizException(ErrorCode.SYNC_TOO_LARGE);
    }

    try {
      return await this.withUserLock(userId, () =>
        this.dataSource.transaction(async (manager) => {
          const repo = manager.getRepository(SyncDocument);
          const isMysql = this.dataSource.options.type === 'mysql';
          const doc = isMysql
            ? await repo.findOne({ where: { userId }, lock: { mode: 'pessimistic_write' } })
            : await repo.findOne({ where: { userId } });

          if (!doc) {
            if (dto.baseRevision !== 0) {
              throw new SyncConflictException(null);
            }
            const created = repo.create({
              userId,
              stateJson,
              metaJson,
              revision: 1,
              updatedAt: new Date(),
            });
            await repo.insert(created);
            return this.toView(created);
          }

          if (doc.revision !== dto.baseRevision) {
            throw new SyncConflictException(this.toView(doc));
          }

          doc.stateJson = stateJson;
          doc.metaJson = metaJson;
          doc.revision += 1;
          doc.updatedAt = new Date();
          await repo.save(doc);
          return this.toView(doc);
        }),
      );
    } catch (error) {
      if (error instanceof SyncConflictException) throw error;
      if (this.isDuplicateKey(error)) {
        const current = await this.repo.findOne({ where: { userId } });
        throw new SyncConflictException(current ? this.toView(current) : null);
      }
      throw error;
    }
  }

  private emptyView(): SyncView {
    return { revision: 0, updatedAt: null, state: null, meta: null };
  }

  private toView(doc: SyncDocument): SyncView {
    const updatedAt = doc.updatedAt instanceof Date ? doc.updatedAt : new Date(doc.updatedAt);
    let state: Record<string, unknown>;
    let meta: Record<string, unknown>;
    try {
      state = JSON.parse(doc.stateJson) as Record<string, unknown>;
      meta = JSON.parse(doc.metaJson) as Record<string, unknown>;
    } catch {
      throw new Error('同步文档 JSON 解析失败');
    }
    return {
      revision: doc.revision,
      updatedAt: formatOffsetDateTime(updatedAt, this.config.timezone),
      state,
      meta,
    };
  }

  private withUserLock<T>(userId: string, run: () => Promise<T>): Promise<T> {
    const previous = this.writeQueues.get(userId) || Promise.resolve();
    const current = previous.then(run, run);
    this.writeQueues.set(userId, current);
    return current.finally(() => {
      if (this.writeQueues.get(userId) === current) {
        this.writeQueues.delete(userId);
      }
    });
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
