import { ErrorCode, RESULT_CODE_META } from '../constants/result-code';

export class BizException extends Error {
  readonly resultCode: ErrorCode;
  readonly httpStatus: number;

  constructor(resultCode: ErrorCode, message?: string) {
    const meta = RESULT_CODE_META[resultCode];
    super(message || meta.message);
    this.resultCode = resultCode;
    this.httpStatus = meta.httpStatus;
    this.name = 'BizException';
  }
}
