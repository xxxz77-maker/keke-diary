export enum ErrorCode {
  OK = 0,
  PARAM_ERROR = 40001,
  CODE_ERROR = 40002,
  CODE_EXPIRED = 40003,
  SEND_TOO_FAST = 40004,
  SEND_DAILY_LIMIT = 40005,
  RISK_LIMIT = 40006,
  CAPTCHA_REQUIRED = 40007,
  USER_DISABLED = 40008,
  UNAUTHORIZED = 40101,
  TOKEN_EXPIRED = 40102,
  REFRESH_INVALID = 40103,
  NOT_FOUND = 40400,
  SYNC_CONFLICT = 40901,
  SYNC_TOO_LARGE = 41301,
  INTERNAL_ERROR = 50000,
  SMS_FAILED = 50001,
}

export interface ResultCodeMeta {
  code: ErrorCode;
  httpStatus: number;
  message: string;
}

export const RESULT_CODE_META: Record<ErrorCode, ResultCodeMeta> = {
  [ErrorCode.OK]: { code: ErrorCode.OK, httpStatus: 200, message: 'ok' },
  [ErrorCode.PARAM_ERROR]: { code: ErrorCode.PARAM_ERROR, httpStatus: 400, message: '参数有误，请检查后重试' },
  [ErrorCode.CODE_ERROR]: { code: ErrorCode.CODE_ERROR, httpStatus: 400, message: '验证码不正确' },
  [ErrorCode.CODE_EXPIRED]: { code: ErrorCode.CODE_EXPIRED, httpStatus: 400, message: '验证码已过期，请重新获取' },
  [ErrorCode.SEND_TOO_FAST]: { code: ErrorCode.SEND_TOO_FAST, httpStatus: 429, message: '请 60 秒后再试' },
  [ErrorCode.SEND_DAILY_LIMIT]: { code: ErrorCode.SEND_DAILY_LIMIT, httpStatus: 429, message: '今日获取次数已用完' },
  [ErrorCode.RISK_LIMIT]: { code: ErrorCode.RISK_LIMIT, httpStatus: 429, message: '操作太频繁，请稍后再试' },
  [ErrorCode.CAPTCHA_REQUIRED]: { code: ErrorCode.CAPTCHA_REQUIRED, httpStatus: 400, message: '请先完成安全验证' },
  [ErrorCode.USER_DISABLED]: { code: ErrorCode.USER_DISABLED, httpStatus: 403, message: '账号不可用，请联系客服' },
  [ErrorCode.UNAUTHORIZED]: { code: ErrorCode.UNAUTHORIZED, httpStatus: 401, message: '请先登录' },
  [ErrorCode.TOKEN_EXPIRED]: { code: ErrorCode.TOKEN_EXPIRED, httpStatus: 401, message: '登录已过期，请重新登录' },
  [ErrorCode.REFRESH_INVALID]: { code: ErrorCode.REFRESH_INVALID, httpStatus: 401, message: '登录状态失效，请重新登录' },
  [ErrorCode.NOT_FOUND]: { code: ErrorCode.NOT_FOUND, httpStatus: 404, message: '接口不存在' },
  [ErrorCode.SYNC_CONFLICT]: { code: ErrorCode.SYNC_CONFLICT, httpStatus: 409, message: '数据已在其他设备更新，请重试同步' },
  [ErrorCode.SYNC_TOO_LARGE]: { code: ErrorCode.SYNC_TOO_LARGE, httpStatus: 413, message: '同步数据过大，请先清理照片后再试' },
  [ErrorCode.INTERNAL_ERROR]: { code: ErrorCode.INTERNAL_ERROR, httpStatus: 500, message: '服务暂时不可用，请稍后重试' },
  [ErrorCode.SMS_FAILED]: { code: ErrorCode.SMS_FAILED, httpStatus: 500, message: '短信发送失败，请稍后重试' },
};
