import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
} from '@nestjs/common';
import { randomBytes } from 'node:crypto';
import type { Response } from 'express';
import { AppConfigService } from '../../config/app-config.service';
import { ErrorCode, RESULT_CODE_META } from '../constants/result-code';
import { BizException } from '../exceptions/biz.exception';
import { SyncConflictException } from '../../modules/sync/sync-conflict.exception';
import { RequestContext } from '../types/authenticated-user';
import { redactForLog } from '../utils/logger.util';

@Catch()
@Injectable()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  constructor(private readonly config: AppConfigService) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const request = ctx.getRequest<RequestContext>();
    const response = ctx.getResponse<Response>();
    if (response.headersSent) return;

    const traceId = request.traceId || randomBytes(6).toString('hex');

    let code: ErrorCode = ErrorCode.INTERNAL_ERROR;
    let httpStatus = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = RESULT_CODE_META[ErrorCode.INTERNAL_ERROR].message;
    let stackForLog = '';
    let responseData: unknown = null;

    if (exception instanceof BizException) {
      code = exception.resultCode;
      httpStatus = exception.httpStatus;
      message = exception.message;
    } else if (exception instanceof SyncConflictException) {
      code = ErrorCode.SYNC_CONFLICT;
      httpStatus = HttpStatus.CONFLICT;
      message = RESULT_CODE_META[ErrorCode.SYNC_CONFLICT].message;
      responseData = { current: exception.current };
    } else if (exception instanceof HttpException) {
      const status = exception.getStatus();
      httpStatus = status;
      const mapped = this.mapHttpStatus(status);
      code = mapped.code;
      message = mapped.message;
    } else {
      // body-parser 等 Express 层错误不是 HttpException 实例，但带有 status/statusCode。
      const status = this.rawHttpStatus(exception);
      if (status !== null) {
        httpStatus = status;
        const mapped = this.mapHttpStatus(status);
        code = mapped.code;
        message = mapped.message;
      }
    }

    if (httpStatus >= 500) {
      const detail = exception instanceof Error ? exception.message : String(exception);
      stackForLog = exception instanceof Error ? exception.stack || '' : '';
      this.logger.error(
        `traceId=${traceId} status=${httpStatus} error=${redactForLog(detail).slice(0, 500)}`,
        this.config.isProduction ? undefined : redactForLog(stackForLog).slice(0, 4000),
      );
    } else {
      // 4xx 不记录请求体，避免验证码/手机号落入日志。
      const detail = exception instanceof Error ? exception.message : '';
      this.logger.debug(
        `traceId=${traceId} status=${httpStatus} code=${code} detail=${redactForLog(detail).slice(0, 200)}`,
      );
    }

    response.status(httpStatus).json({
      code,
      message,
      data: responseData,
      traceId,
    });
  }

  private mapHttpStatus(status: number): { code: ErrorCode; message: string } {
    let code: ErrorCode;
    if (status === HttpStatus.NOT_FOUND) code = ErrorCode.NOT_FOUND;
    else if (status === HttpStatus.UNAUTHORIZED) code = ErrorCode.UNAUTHORIZED;
    else if (status === HttpStatus.FORBIDDEN) code = ErrorCode.USER_DISABLED;
    else if (status === HttpStatus.TOO_MANY_REQUESTS) code = ErrorCode.RISK_LIMIT;
    else if (status === HttpStatus.PAYLOAD_TOO_LARGE) code = ErrorCode.SYNC_TOO_LARGE;
    else if (status >= 400 && status < 500) code = ErrorCode.PARAM_ERROR;
    else code = ErrorCode.INTERNAL_ERROR;
    return { code, message: RESULT_CODE_META[code].message };
  }

  private rawHttpStatus(exception: unknown): number | null {
    if (!exception || typeof exception !== 'object') return null;
    const err = exception as { status?: unknown; statusCode?: unknown };
    const raw = err.status !== undefined ? err.status : err.statusCode;
    return typeof raw === 'number' && raw >= 400 && raw < 600 ? raw : null;
  }
}
