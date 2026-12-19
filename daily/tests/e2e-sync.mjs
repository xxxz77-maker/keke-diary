import fs from 'node:fs';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

/**
 * 账号业务同步浏览器测试。
 * 前置：keke-auth 运行在 3000，daily 静态页面运行在 8080。
 * 覆盖：首次上传、本机并发编辑与另一设备编辑的合并、删除墓碑、体型照片云同步开关、设置页同步状态。
 */
const here = path.dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.KD_DEBUG_PORT || 9333);
const externalBrowser = !!process.env.KD_DEBUG_PORT;
const pageUrl = process.env.KD_PAGE_URL || 'http://127.0.0.1:8080/index.html';
const profile = path.join(here, '.chrome-sync-e2e');
let child = null;

if (!externalBrowser) {
  fs.rmSync(profile, { recursive: true, force: true });
  const candidates = [
    process.env.CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  ].filter(Boolean);
  const browser = candidates.find((candidate) => fs.existsSync(candidate));
  if (!browser) throw new Error('Chrome or Edge was not found. Set CHROME_PATH to run the sync browser test.');
  child = spawn(
    browser,
    [
      '--headless=new', '--disable-gpu', '--no-sandbox', '--no-first-run', '--disable-extensions',
      '--remote-allow-origins=*', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--window-size=390,844', pageUrl,
    ],
    { windowsHide: true, stdio: 'ignore' },
  );
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function getTarget() {
  for (let i = 0; i < 80; i += 1) {
    try {
      const list = await fetch(`http://127.0.0.1:${port}/json`).then((r) => r.json());
      const page = list.find((item) => item.type === 'page' && (item.url === pageUrl || item.url.startsWith(pageUrl)));
      if (page) return page;
    } catch (_) {}
    await sleep(200);
  }
  throw new Error('Timed out waiting for the browser debug target.');
}

const scenario = `(async () => {
  const checks = [];
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const check = (name, condition, detail = '') => {
    checks.push({ name, pass: !!condition, detail: String(detail || '') });
    if (!condition) throw new Error('CHECK FAILED: ' + name + (detail ? ' :: ' + detail : ''));
  };
  const waitFor = async (fn, label, timeout = 15000) => {
    const start = Date.now();
    while (Date.now() - start < timeout) {
      try { if (fn()) return true; } catch (_) {}
      await wait(150);
    }
    throw new Error('Timed out waiting for: ' + label);
  };
  const input = (el, value) => {
    el.value = value;
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  };
  const submit = (form) => form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
  const serverDoc = () => KD.auth.request('/sync', { auth: true });
  const waitForServer = async (predicate, label, timeout = 20000) => {
    const start = Date.now();
    let last = null;
    while (Date.now() - start < timeout) {
      try {
        last = await serverDoc();
        if (predicate(last)) return last;
      } catch (_) {}
      await wait(250);
    }
    throw new Error('Timed out waiting for server: ' + label);
  };
  const closeAll = async () => { KD.ui.closeModal(true); await wait(220); };

  await waitFor(() => window.KD && KD.app && KD.auth && KD.account && KD.sync && KD.syncCore, 'app ready', 15000);
  if (KD.auth.state.status === 'loading') await waitFor(() => KD.auth.state.status !== 'loading', 'auth init', 8000);
  if (KD.auth.state.status !== 'anonymous') { await KD.auth.logout(false); await wait(250); }
  closeAll();

  // 登录并等待首次上传
  document.querySelector('[data-account-chip]').click();
  await waitFor(() => !!document.querySelector('[data-account-modal]'), 'account sheet');
  document.querySelector('[data-account-modal] [data-auth-action="login"]').click();
  await waitFor(() => !!document.querySelector('[data-login-form]'), 'login form');
  const phone = '139' + String(Math.floor(10000000 + Math.random() * 89999999));
  input(document.querySelector('#login-phone'), phone);
  document.querySelector('[data-send-code]').click();
  await waitFor(() => /^\\d{6}$/.test(document.querySelector('#login-code').value), 'dev code', 15000);
  submit(document.querySelector('[data-login-form]'));
  await waitFor(() => KD.auth.state.status === 'authenticated', 'authenticated', 15000);
  await waitFor(() => KD.sync.status().initialSyncDone && !KD.sync.status().syncing, 'initial sync', 20000);
  closeAll();

  const initial = await serverDoc();
  check('first login uploads the diary document', initial.revision >= 1 && Array.isArray(initial.state.records) && initial.state.records.length > 0, JSON.stringify({ revision: initial.revision, records: initial.state && initial.state.records && initial.state.records.length }));
  check('local-only settings are not uploaded', initial.state.settings === undefined);
  check('body photos stay off the cloud by default', (initial.state.checkins || []).every((c) => !c.photo));

  // 模拟另一台设备基于旧版本写入，同时本机新增一条记录，随后合并
  const base = await serverDoc();
  const today = KD.domain.dateKey();
  const localId = 'local_sync_' + Date.now();
  const remoteId = 'remote_sync_' + (Date.now() + 1);
  const localRecord = KD.store.buildRecord([['rice', 100]], { id: localId, date: today, meal: 'lunch', source: 'search', createdAt: new Date().toISOString() });
  const remoteRecord = KD.store.buildRecord([['egg', 50]], { id: remoteId, date: today, meal: 'breakfast', source: 'search', createdAt: new Date(Date.now() + 1).toISOString() });
  KD.store.addRecord(localRecord);

  const remoteState = KD.syncCore.clone(base.state);
  remoteState.records = (remoteState.records || []).concat([remoteRecord]);
  const remoteMeta = KD.syncCore.metaForTransport(base.meta);
  remoteMeta.timestamps.records = Object.assign({}, remoteMeta.timestamps.records, { [remoteId]: { t: Date.now(), h: KD.syncCore.hashValue(remoteRecord) } });
  if (remoteMeta.tombstones.records) delete remoteMeta.tombstones.records[remoteId];
  const remotePut = await KD.auth.request('/sync', { method: 'PUT', auth: true, body: { baseRevision: base.revision, state: remoteState, meta: remoteMeta } });
  check('second device writes a newer revision', remotePut.revision === base.revision + 1, JSON.stringify({ base: base.revision, remote: remotePut.revision }));

  const syncResult = await KD.sync.syncNow();
  await waitFor(() => !KD.sync.status().syncing, 'merge sync', 15000);
  const merged = await waitForServer((doc) => (doc.state.records || []).some((r) => r.id === localId) && (doc.state.records || []).some((r) => r.id === remoteId), 'both records on server');
  check('concurrent local and remote edits merge on the server', !!merged && merged.revision >= remotePut.revision, JSON.stringify({ result: syncResult, revision: merged.revision }));
  check('merged state reaches this device', KD.store.state.records.some((r) => r.id === localId) && KD.store.state.records.some((r) => r.id === remoteId));

  // 另一台设备删除远程记录，墓碑应传播到本机
  const beforeDelete = await serverDoc();
  const deleteState = KD.syncCore.clone(beforeDelete.state);
  deleteState.records = (deleteState.records || []).filter((r) => r.id !== remoteId);
  const deleteMeta = KD.syncCore.metaForTransport(beforeDelete.meta);
  deleteMeta.tombstones.records = Object.assign({}, deleteMeta.tombstones.records, { [remoteId]: Date.now() + 2 });
  if (deleteMeta.timestamps.records) delete deleteMeta.timestamps.records[remoteId];
  await KD.auth.request('/sync', { method: 'PUT', auth: true, body: { baseRevision: beforeDelete.revision, state: deleteState, meta: deleteMeta } });
  await KD.sync.syncNow();
  await waitFor(() => !KD.store.state.records.some((r) => r.id === remoteId), 'tombstone delete locally', 15000);
  check('remote delete propagates through a tombstone', !KD.store.state.records.some((r) => r.id === remoteId) && KD.store.state.records.some((r) => r.id === localId));

  // 体型照片开关：开启后上传，关闭后云端移除但本机照片保留
  KD.store.setSetting('bodyCloudSync', true);
  const bodyOn = await waitForServer((doc) => (doc.state.checkins || []).some((c) => !!c.photo), 'body photo upload');
  check('enabling body cloud sync uploads body photos', (bodyOn.state.checkins || []).some((c) => !!c.photo));
  KD.store.setSetting('bodyCloudSync', false);
  const bodyOff = await waitForServer((doc) => (doc.state.checkins || []).every((c) => !c.photo), 'body photo removal');
  check('disabling body cloud sync removes cloud photos', (bodyOff.state.checkins || []).every((c) => !c.photo));
  check('local body photos are preserved after turning sync off', KD.store.state.checkins.some((c) => !!c.photo));
  await waitFor(() => !KD.sync.status().syncing && !KD.sync.status().dirty, 'sync settled before settings check', 15000);

  await closeAll();
  document.querySelector('[data-open-settings]').click();
  await waitFor(() => !!document.querySelector('[data-account-section]'), 'settings account section');
  const sectionText = document.querySelector('[data-account-section]').textContent || '';
  check('settings shows sync status and a manual sync action', /数据同步/.test(sectionText) && /立即同步/.test(sectionText));
  closeAll();

  // 两个账号共用同一个浏览器：切换账号不能把上一个账号的数据上传到新账号
  const userA = KD.auth.state.user.id;
  const logout = await KD.auth.logout(false);
  check('account A logs out', logout.remote === true && KD.auth.state.status === 'anonymous');
  check('local data stays after logout', KD.store.state.records.some((r) => r.id === localId));

  document.querySelector('[data-account-chip]').click();
  await waitFor(() => !!document.querySelector('[data-account-modal]'), 'account sheet B');
  document.querySelector('[data-account-modal] [data-auth-action="login"]').click();
  await waitFor(() => !!document.querySelector('[data-login-form]'), 'login form B');
  const phoneB = '139' + String(Math.floor(10000000 + Math.random() * 89999999));
  input(document.querySelector('#login-phone'), phoneB);
  document.querySelector('[data-send-code]').click();
  await waitFor(() => /^\\d{6}$/.test(document.querySelector('#login-code').value), 'dev code B', 15000);
  submit(document.querySelector('[data-login-form]'));
  await waitFor(() => KD.auth.state.status === 'authenticated' && KD.auth.state.user.id !== userA, 'account B login', 15000);
  await waitFor(() => KD.sync.status().ownerUserId === KD.auth.state.user.id && KD.sync.status().initialSyncDone && !KD.sync.status().syncing, 'account B sync', 20000);
  closeAll();
  const bDoc = await serverDoc();
  check('switching accounts does not upload the previous account data', !KD.store.state.records.some((r) => r.id === localId) && (bDoc.state.records || []).every((r) => r.id !== localId));
  const backup = window.localStorage.getItem('keke-diary-state-backup-v1:' + userA);
  check('previous account state is backed up locally', !!backup && backup.includes(localId));
  return { passed: checks.length, checks };
})()`;

let ws;
const browserErrors = [];
try {
  const target = await getTarget();
  ws = new WebSocket(target.webSocketDebuggerUrl);
  let seq = 0;
  const pending = new Map();
  ws.addEventListener('message', (event) => {
    const msg = JSON.parse(event.data);
    if (msg.method === 'Runtime.exceptionThrown') {
      browserErrors.push(msg.params.exceptionDetails.exception?.description || msg.params.exceptionDetails.text);
    }
    if (msg.id && pending.has(msg.id)) {
      const p = pending.get(msg.id);
      pending.delete(msg.id);
      msg.error ? p.reject(new Error(JSON.stringify(msg.error))) : p.resolve(msg.result);
    }
  });
  await new Promise((resolve, reject) => { ws.addEventListener('open', resolve); ws.addEventListener('error', reject); });
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const id = ++seq;
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });
  await send('Runtime.enable');
  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true, screenWidth: 390, screenHeight: 844 });
  await sleep(500);
  const result = await send('Runtime.evaluate', { expression: scenario, awaitPromise: true, returnByValue: true, userGesture: true });
  if (result.exceptionDetails) {
    const desc = result.exceptionDetails.exception?.description || result.exceptionDetails.text;
    throw new Error('Browser sync scenario failed: ' + desc);
  }
  const value = result.result.value;
  for (const item of value.checks) console.log(`${item.pass ? 'PASS' : 'FAIL'} ${item.name}`);
  console.log(`\n${value.passed} browser sync checks passed.`);
  if (browserErrors.length) {
    console.log(`Browser reported ${browserErrors.length} console/exception item(s):`);
    for (const message of browserErrors.slice(0, 10)) console.log('- ' + String(message).split('\\n')[0]);
  }
} finally {
  try { if (ws) ws.close(); } catch (_) {}
  try {
    if (child) {
      if (process.platform === 'win32') spawnSync('taskkill', ['/PID', String(child.pid), '/T', '/F'], { windowsHide: true, stdio: 'ignore' });
      else child.kill('SIGTERM');
    }
  } catch (_) {}
  if (!externalBrowser) {
    await sleep(650);
    try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 12, retryDelay: 250 }); } catch (_) {}
  }
}
