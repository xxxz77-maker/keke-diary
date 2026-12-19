(function () {
  'use strict';
  const KD = (window.KD = window.KD || {});

  const SESSION_KEY = 'keke-auth-session-v1';
  const ACCESS_KEY = 'keke-auth-access-v1';
  const DEVICE_KEY = 'keke-device-id';
  const listeners = new Set();

  const state = { status: 'anonymous', user: null, accessToken: null, expiresAt: 0 };
  let refreshPromise = null;
  let initPromise = null;
  let cachedDeviceId = null;

  class ApiError extends Error {
    constructor(code, message, httpStatus, traceId, retryAfter, data) {
      super(message || '请求失败');
      this.name = 'ApiError';
      this.code = code;
      this.httpStatus = httpStatus || 0;
      this.traceId = traceId || '';
      this.retryAfter = retryAfter || 0;
      this.data = data === undefined ? null : data;
    }
  }

  function storage(kind) {
    try {
      return kind === 'session' ? window.sessionStorage : window.localStorage;
    } catch (_) {
      return null;
    }
  }

  function readRaw(kind, key) {
    try {
      const s = storage(kind);
      return s ? s.getItem(key) : null;
    } catch (_) {
      return null;
    }
  }

  function writeRaw(kind, key, value) {
    try {
      const s = storage(kind);
      if (s) s.setItem(key, value);
      return true;
    } catch (_) {
      return false;
    }
  }

  function removeRaw(kind, key) {
    try {
      const s = storage(kind);
      if (s) s.removeItem(key);
    } catch (_) {
      // ignore storage errors
    }
  }

  function parseJson(raw) {
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch (_) {
      return null;
    }
  }

  function readSession() {
    const value = parseJson(readRaw('local', SESSION_KEY));
    return value && typeof value === 'object' ? value : null;
  }

  function writeSession(session) {
    if (!session) {
      removeRaw('local', SESSION_KEY);
      return;
    }
    writeRaw('local', SESSION_KEY, JSON.stringify(session));
  }

  function readAccess() {
    const value = parseJson(readRaw('session', ACCESS_KEY));
    return value && value.token && typeof value.expiresAt === 'number' ? value : null;
  }

  function writeAccess(token, expiresIn) {
    if (!token) {
      removeRaw('session', ACCESS_KEY);
      state.accessToken = null;
      state.expiresAt = 0;
      return;
    }
    const expiresAt = Date.now() + Math.max(1, Number(expiresIn) || 0) * 1000;
    writeRaw('session', ACCESS_KEY, JSON.stringify({ token, expiresAt }));
    state.accessToken = token;
    state.expiresAt = expiresAt;
  }

  function apiBase() {
    const config = window.KD_AUTH_CONFIG || {};
    if (config.apiBase) return String(config.apiBase).replace(/\/+$/, '');
    const loc = window.location || {};
    const hostname = loc.hostname || '';
    const local = loc.protocol === 'file:' || hostname === 'localhost' || hostname === '127.0.0.1';
    if (local) {
      const host = hostname || 'localhost';
      const proto = loc.protocol === 'https:' ? 'https:' : 'http:';
      return `${proto}//${host}:3000/api/v1`;
    }
    return `${loc.origin || ''}/api/v1`;
  }

  function deviceId() {
    if (cachedDeviceId) return cachedDeviceId;
    let id = readRaw('local', DEVICE_KEY);
    if (!id) {
      try {
        id = window.crypto && window.crypto.randomUUID ? window.crypto.randomUUID() : `d-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
      } catch (_) {
        id = `d-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
      }
      writeRaw('local', DEVICE_KEY, id);
    }
    cachedDeviceId = id;
    return id;
  }

  function snapshot() {
    return {
      status: state.status,
      user: state.user ? Object.assign({}, state.user) : null,
      expiresAt: state.expiresAt
    };
  }

  function emit() {
    const detail = snapshot();
    listeners.forEach((listener) => {
      try {
        listener(detail);
      } catch (_) {
        // 单个订阅者出错不影响其他 UI
      }
    });
    try {
      window.dispatchEvent(new CustomEvent('keke-auth-change', { detail }));
    } catch (_) {
      // ignore
    }
  }

  function clearLocal() {
    removeRaw('local', SESSION_KEY);
    removeRaw('session', ACCESS_KEY);
    state.status = 'anonymous';
    state.user = null;
    state.accessToken = null;
    state.expiresAt = 0;
    emit();
  }

  function rememberUser(user) {
    state.user = user;
    const session = readSession();
    if (session) writeSession(Object.assign({}, session, { user }));
  }

  function makeError(payload, response) {
    const code = payload && payload.code !== undefined ? payload.code : `HTTP_${response ? response.status : 0}`;
    const message = (payload && payload.message) || `请求失败（HTTP ${response ? response.status : 0}）`;
    const retryAfter = Number(response && response.headers && response.headers.get ? response.headers.get('Retry-After') : 0) || 0;
    return new ApiError(
      code,
      message,
      response ? response.status : 0,
      payload && payload.traceId,
      retryAfter,
      payload && payload.data
    );
  }

  async function rawRequest(path, options = {}) {
    const method = options.method || 'GET';
    const body = options.body;
    const useAuth = options.auth !== false;
    const retry = options.retry !== false;
    const headers = {
      'Content-Type': 'application/json',
      'X-Device-Id': deviceId()
    };
    if (useAuth && state.accessToken) headers.Authorization = `Bearer ${state.accessToken}`;

    let response;
    try {
      response = await fetch(apiBase() + path, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
        credentials: 'omit',
        cache: 'no-store'
      });
    } catch (_) {
      throw new ApiError('NETWORK', '网络连接不上，请确认后端服务已启动', 0, '');
    }

    let payload = null;
    try {
      payload = await response.json();
    } catch (_) {
      payload = null;
    }

    if (!payload || typeof payload.code !== 'number') {
      throw new ApiError(`HTTP_${response.status}`, `服务返回了无法解析的响应（HTTP ${response.status}）`, response.status, '');
    }

    if (payload.code === 0 && response.ok) return payload.data;

    if (payload.code === 40102 && useAuth && retry) {
      const refreshed = await refreshAccessToken();
      if (refreshed) return rawRequest(path, Object.assign({}, options, { retry: false }));
    }

    if (useAuth && path !== '/auth/logout' && (payload.code === 40101 || payload.code === 40103 || payload.code === 40008)) {
      clearLocal();
    }

    throw makeError(payload, response);
  }

  function refreshAccessToken() {
    if (refreshPromise) return refreshPromise;
    refreshPromise = (async () => {
      for (let attempt = 0; attempt < 2; attempt += 1) {
        const session = readSession();
        if (!session || !session.refreshToken) {
          clearLocal();
          return null;
        }
        try {
          const data = await rawRequest('/auth/refresh', {
            method: 'POST',
            body: { refreshToken: session.refreshToken },
            auth: false,
            retry: false
          });
          writeAccess(data.accessToken, data.expiresIn);
          writeSession({
            refreshToken: data.refreshToken,
            user: state.user || session.user || null
          });
          state.status = 'authenticated';
          emit();
          return data;
        } catch (error) {
          if (attempt === 0) {
            const latest = readSession();
            if (latest && latest.refreshToken !== session.refreshToken) {
              // 另一个标签页刚完成轮换，用最新令牌重试一次
              continue;
            }
          }
          if (error && (error.code === 40103 || error.code === 40101)) {
            clearLocal();
          } else if (error && error.code === 'NETWORK') {
            state.status = 'offline';
            state.user = state.user || session.user || null;
            state.accessToken = null;
            state.expiresAt = 0;
            removeRaw('session', ACCESS_KEY);
            emit();
          }
          return null;
        }
      }
      return null;
    })().finally(() => {
      refreshPromise = null;
    });
    return refreshPromise;
  }

  async function init() {
    if (state.status === 'authenticated') return snapshot();
    if (initPromise) return initPromise;
    initPromise = (async () => {
      const session = readSession();
      const access = readAccess();
      if (access && access.expiresAt > Date.now() + 15000) {
        state.accessToken = access.token;
        state.expiresAt = access.expiresAt;
        state.status = 'authenticated';
        state.user = (session && session.user) || null;
        emit();
        if (!state.user) {
          try {
            await me();
          } catch (_) {
            // rawRequest 已按错误码处理登录态
          }
        }
        return snapshot();
      }
      if (session && session.refreshToken) {
        state.status = 'loading';
        state.user = session.user || null;
        emit();
        const data = await refreshAccessToken();
        if (data && session && !state.user) {
          try {
            await me();
          } catch (_) {
            // ignore
          }
        }
        if (!data && state.status === 'loading') {
          state.status = 'anonymous';
          emit();
        }
        return snapshot();
      }
      state.status = 'anonymous';
      state.user = null;
      emit();
      return snapshot();
    })().finally(() => {
      initPromise = null;
    });
    return initPromise;
  }

  async function retry() {
    if (state.status === 'authenticated' || state.status === 'loading') return snapshot();
    const session = readSession();
    if (!session || !session.refreshToken) {
      state.status = 'anonymous';
      state.user = null;
      emit();
      return snapshot();
    }
    state.status = 'loading';
    state.user = session.user || state.user || null;
    emit();
    const data = await refreshAccessToken();
    if (data && !state.user) {
      try {
        await me();
      } catch (_) {
        // ignore
      }
    }
    if (state.status === 'loading') {
      state.status = 'anonymous';
      emit();
    }
    return snapshot();
  }

  async function sendCode(phone) {
    return rawRequest('/auth/sms/code', {
      method: 'POST',
      body: { phone },
      auth: false,
      retry: false
    });
  }

  async function login(phone, code) {
    const data = await rawRequest('/auth/login', {
      method: 'POST',
      body: { phone, code },
      auth: false,
      retry: false
    });
    writeAccess(data.accessToken, data.expiresIn);
    writeSession({ refreshToken: data.refreshToken, user: data.user });
    state.user = data.user;
    state.status = 'authenticated';
    emit();
    return data;
  }

  async function me() {
    const user = await rawRequest('/users/me', { auth: true });
    rememberUser(user);
    state.status = 'authenticated';
    emit();
    return user;
  }

  async function updateProfile(patch) {
    const user = await rawRequest('/users/me', { method: 'PATCH', body: patch, auth: true });
    rememberUser(user);
    state.status = 'authenticated';
    emit();
    return user;
  }

  async function logout(allDevices = false) {
    let remote = false;
    try {
      if (state.accessToken) {
        await rawRequest('/auth/logout', {
          method: 'POST',
          body: { allDevices: !!allDevices },
          auth: true,
          retry: true
        });
        remote = true;
      }
    } catch (_) {
      // 网络异常或令牌失效时也要清理本机登录态
    } finally {
      clearLocal();
    }
    return { remote };
  }

  function onChange(listener) {
    if (typeof listener !== 'function') return () => {};
    listeners.add(listener);
    return () => listeners.delete(listener);
  }

  window.addEventListener('online', () => {
    if (state.status === 'offline') retry();
  });

  KD.auth = {
    state,
    ApiError,
    apiBase,
    deviceId,
    request: rawRequest,
    init,
    retry,
    sendCode,
    login,
    me,
    updateProfile,
    logout,
    refresh: refreshAccessToken,
    onChange,
    getState: snapshot
  };
})();
