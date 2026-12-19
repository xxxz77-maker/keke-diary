(function () {
  'use strict';
  const KD = (window.KD = window.KD || {});
  const META_KEY = 'keke-sync-meta-v1';
  const BACKUP_STATE_PREFIX = 'keke-diary-state-backup-v1:';
  const BACKUP_META_PREFIX = 'keke-sync-meta-backup-v1:';
  const OBSERVE_DELAY = 220;
  const SYNC_DELAY = 900;
  const MAX_ATTEMPTS = 4;

  const core = () => KD.syncCore;
  let meta = null;
  let syncing = false;
  let pending = false;
  let applying = false;
  let initialized = false;
  let observeTimer = null;
  let syncTimer = null;
  let pendingEditAt = 0;
  let needsRefresh = false;
  const listeners = new Set();

  function storageGet(key) {
    try {
      return window.localStorage ? window.localStorage.getItem(key) : null;
    } catch (_) {
      return null;
    }
  }

  function storageSet(key, value) {
    try {
      if (window.localStorage) window.localStorage.setItem(key, value);
      return true;
    } catch (_) {
      return false;
    }
  }

  function parseJson(raw) {
    if (!raw) return null;
    try { return JSON.parse(raw); } catch (_) { return null; }
  }

  function isAuthenticated() {
    return !!(KD.auth && KD.auth.state && KD.auth.state.status === 'authenticated' && KD.auth.state.user);
  }

  function currentUserId() {
    return isAuthenticated() ? String(KD.auth.state.user.id) : null;
  }

  function createLocalMeta(ownerUserId) {
    return {
      version: 1,
      ownerUserId: ownerUserId || null,
      revision: 0,
      initialSyncDone: false,
      lastSyncedAt: null,
      dirty: false,
      lastError: null,
      clientId: (KD.auth && typeof KD.auth.deviceId === 'function' && KD.auth.deviceId()) || '',
      timestamps: {},
      tombstones: {}
    };
  }

  function normalizeLocalMeta(raw) {
    const base = createLocalMeta(raw && raw.ownerUserId ? String(raw.ownerUserId) : null);
    if (!raw || typeof raw !== 'object') return base;
    const normalized = core().normalizeMeta(raw);
    base.revision = Number(raw.revision) || 0;
    base.initialSyncDone = !!raw.initialSyncDone;
    base.lastSyncedAt = typeof raw.lastSyncedAt === 'string' ? raw.lastSyncedAt : null;
    base.dirty = !!raw.dirty;
    base.lastError = typeof raw.lastError === 'string' ? raw.lastError : null;
    base.clientId = typeof raw.clientId === 'string' && raw.clientId ? raw.clientId : base.clientId;
    base.timestamps = normalized.timestamps;
    base.tombstones = normalized.tombstones;
    return base;
  }

  function readMeta() {
    const raw = parseJson(storageGet(META_KEY));
    return raw ? normalizeLocalMeta(raw) : null;
  }

  function writeMeta() {
    if (!meta) return;
    storageSet(META_KEY, JSON.stringify(meta));
  }

  function ensureMeta() {
    if (meta) return meta;
    const stored = readMeta();
    if (stored) {
      meta = stored;
      return meta;
    }
    meta = createLocalMeta(null);
    const observed = core().observeState(KD.store.state, core().emptyMeta(), {
      now: Date.now(),
      initial: true
    });
    meta.timestamps = observed.meta.timestamps;
    meta.tombstones = observed.meta.tombstones;
    meta.dirty = observed.changed;
    writeMeta();
    return meta;
  }

  function statusSnapshot() {
    return {
      available: isAuthenticated(),
      syncing,
      pending,
      ownerUserId: meta ? meta.ownerUserId : null,
      revision: meta ? meta.revision : 0,
      lastSyncedAt: meta ? meta.lastSyncedAt : null,
      dirty: !!(meta && meta.dirty),
      lastError: meta ? meta.lastError : null,
      initialSyncDone: !!(meta && meta.initialSyncDone)
    };
  }

  function emit() {
    const snapshot = statusSnapshot();
    listeners.forEach((listener) => {
      try { listener(snapshot); } catch (_) {}
    });
    try { window.dispatchEvent(new CustomEvent('keke-sync-change', { detail: snapshot })); } catch (_) {}
  }

  function onChange(listener) {
    if (typeof listener !== 'function') return () => {};
    listeners.add(listener);
    return () => listeners.delete(listener);
  }

  function flushObserve() {
    if (!meta) ensureMeta();
    if (applying) return;
    const observed = core().observeState(
      KD.store.state,
      { timestamps: meta.timestamps, tombstones: meta.tombstones },
      { now: pendingEditAt || Date.now(), initial: false }
    );
    pendingEditAt = 0;
    if (!observed.changed) return;
    meta.timestamps = observed.meta.timestamps;
    meta.tombstones = observed.meta.tombstones;
    meta.dirty = true;
    writeMeta();
    emit();
  }

  function onStoreSaved() {
    if (applying) return;
    pendingEditAt = Date.now();
    if (!meta) ensureMeta();
    if (observeTimer) clearTimeout(observeTimer);
    observeTimer = setTimeout(() => {
      observeTimer = null;
      flushObserve();
      if (isAuthenticated()) schedule(SYNC_DELAY);
    }, OBSERVE_DELAY);
  }

  function schedule(delay) {
    if (!isAuthenticated()) return;
    if (syncTimer) clearTimeout(syncTimer);
    syncTimer = setTimeout(() => {
      syncTimer = null;
      syncNow();
    }, Math.max(0, Number(delay) || 0));
  }

  function backupLocalState(ownerId, reason) {
    try {
      const stateKey = `${BACKUP_STATE_PREFIX}${ownerId}`;
      const metaKey = `${BACKUP_META_PREFIX}${ownerId}`;
      storageSet(stateKey, JSON.stringify({
        savedAt: new Date().toISOString(),
        reason,
        state: KD.store.state
      }));
      storageSet(metaKey, JSON.stringify(meta || {}));
    } catch (_) {}
  }

  function describeError(error) {
    if (!error) return '同步失败，请稍后重试';
    if (error.code === 41301) return '同步数据过大，请先清理照片后再试';
    if (error.code === 'NETWORK') return '网络连接不上，数据仍保存在本机';
    return error.message || '同步失败，请稍后重试';
  }

  function refreshApp() {
    if (!KD.app || typeof KD.app.refresh !== 'function' || !KD.app.ui || !KD.app.ui.activeTab) {
      needsRefresh = true;
      return;
    }
    if (KD.ui && typeof KD.ui.isModalOpen === 'function' && KD.ui.isModalOpen()) {
      needsRefresh = true;
      return;
    }
    needsRefresh = false;
    try { KD.app.refresh({ keepScroll: true }); } catch (_) {}
  }

  function applyServerView(view, options = {}) {
    const userId = currentUserId();
    if (!userId) return;
    if (!meta) ensureMeta();
    if (meta.ownerUserId !== userId) return;

    // 网络请求期间用户可能又改了本机数据，先落定这些改动的时间戳再合并。
    flushObserve();
    const current = KD.store.state;
    const currentMeta = { timestamps: meta.timestamps, tombstones: meta.tombstones };
    let merged;
    if (options.direct && (core().isDemo(current) || core().isPristine(current))) {
      merged = {
        partial: view.state || core().emptyPartial(),
        meta: core().metaForTransport(view.meta)
      };
    } else {
      merged = core().mergePartial(core().pickSyncState(current), currentMeta, view.state, view.meta);
    }

    const nextFull = core().applyPartial(current, merged.partial);
    applying = true;
    let saved = true;
    try {
      saved = KD.store.replaceState(nextFull);
    } finally {
      applying = false;
    }

    meta.ownerUserId = userId;
    meta.revision = Number(view.revision) || 0;
    meta.timestamps = merged.meta.timestamps;
    meta.tombstones = merged.meta.tombstones;
    meta.initialSyncDone = true;
    meta.lastSyncedAt = new Date().toISOString();
    meta.lastError = saved ? null : '本机存储空间不足，云端数据未能完整保存';
    const appliedPartial = core().pickSyncState(KD.store.state);
    const differs =
      !view.state ||
      !core().samePartial(appliedPartial, view.state) ||
      !core().sameMeta(merged.meta, view.meta);
    meta.dirty = !!differs;
    writeMeta();
    emit();
    if (differs) schedule(400);
    refreshApp();
  }

  function requestGet() {
    return KD.auth.request('/sync', { method: 'GET', auth: true });
  }

  function requestPut(payload) {
    return KD.auth.request('/sync', { method: 'PUT', body: payload, auth: true });
  }

  async function syncNow() {
    if (!isAuthenticated()) return { ok: false, error: '请先登录' };
    if (syncing) {
      pending = true;
      return { ok: true, alreadySyncing: true };
    }
    ensureMeta();
    const userId = currentUserId();
    if (!userId) return { ok: false, error: '请先登录' };
    if (meta.ownerUserId !== userId) {
      await activate(userId);
      return { ok: true, alreadySyncing: false };
    }

    flushObserve();
    syncing = true;
    emit();
    try {
      for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
        if (!isAuthenticated()) throw new Error('登录状态已变化');
        const server = await requestGet();
        if (!isAuthenticated()) throw new Error('登录状态已变化');

        const local = KD.store.state;
        const localMeta = { timestamps: meta.timestamps, tombstones: meta.tombstones };
        const firstClaimReplace =
          !meta.initialSyncDone &&
          !!server.state &&
          (core().isDemo(local) || core().isPristine(local));

        if (firstClaimReplace) {
          backupLocalState(userId, 'first-sync');
          applyServerView(server, { direct: true });
          return { ok: true };
        }

        const merged = core().mergePartial(core().pickSyncState(local), localMeta, server.state, server.meta);
        const needPush =
          !server.state ||
          !core().samePartial(merged.partial, server.state) ||
          !core().sameMeta(merged.meta, server.meta);

        if (!needPush) {
          applyServerView(server);
          return { ok: true };
        }

        try {
          const result = await requestPut({
            baseRevision: Number(server.revision) || 0,
            state: merged.partial,
            meta: merged.meta
          });
          applyServerView(result);
          return { ok: true };
        } catch (error) {
          if (error && error.code === 40901) continue; // 其他设备先写入，重新拉取后合并重试
          throw error;
        }
      }
      throw new Error('同步冲突次数过多，请稍后重试');
    } catch (error) {
      if (!isAuthenticated()) return { ok: false, error: '登录状态已变化' };
      const message = describeError(error);
      meta.lastError = message;
      meta.dirty = true;
      writeMeta();
      emit();
      return { ok: false, error: message };
    } finally {
      syncing = false;
      emit();
      if (pending) {
        pending = false;
        schedule(300);
      }
    }
  }

  async function switchOwner(userId) {
    backupLocalState(meta && meta.ownerUserId ? meta.ownerUserId : 'anonymous', 'owner-switch');
    applying = true;
    try {
      KD.store.resetFresh();
    } finally {
      applying = false;
    }
    const nextMeta = createLocalMeta(userId);
    const observed = core().observeState(KD.store.state, core().emptyMeta(), {
      now: Date.now(),
      initial: true
    });
    nextMeta.timestamps = observed.meta.timestamps;
    nextMeta.tombstones = observed.meta.tombstones;
    nextMeta.dirty = observed.changed;
    meta = nextMeta;
    writeMeta();
    emit();
    refreshApp();
    await syncNow();
  }

  async function activate(userId) {
    if (!userId) return;
    ensureMeta();
    if (meta.ownerUserId && meta.ownerUserId !== userId) {
      await switchOwner(userId);
      return;
    }
    if (!meta.ownerUserId) {
      meta.ownerUserId = String(userId);
      meta.initialSyncDone = false;
      meta.revision = 0;
      meta.lastSyncedAt = null;
      meta.lastError = null;
      writeMeta();
    }
    flushObserve();
    await syncNow();
  }

  function deactivate() {
    if (syncTimer) {
      clearTimeout(syncTimer);
      syncTimer = null;
    }
    emit();
  }

  function onAuthChange(detail) {
    const state = detail || {};
    if (state.status === 'authenticated' && state.user && state.user.id) {
      activate(String(state.user.id)).catch(() => {});
    } else {
      deactivate();
    }
  }

  function onModalClosed() {
    if (!needsRefresh) return;
    needsRefresh = false;
    refreshApp();
  }

  function init() {
    if (initialized) return;
    initialized = true;
    ensureMeta();
    window.addEventListener('keke-store-saved', onStoreSaved);
    window.addEventListener('keke-auth-change', (event) => onAuthChange(event.detail));
    window.addEventListener('keke-modal-closed', onModalClosed);
    window.addEventListener('keke-app-ready', onModalClosed);
    window.addEventListener('online', () => {
      if (isAuthenticated()) schedule(400);
    });
    flushObserve();
    emit();
    if (isAuthenticated()) activate(currentUserId()).catch(() => {});
  }

  KD.sync = {
    init,
    activate,
    deactivate,
    syncNow,
    status: statusSnapshot,
    onChange
  };
})();
