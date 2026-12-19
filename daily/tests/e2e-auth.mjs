import fs from 'node:fs';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

/**
 * 账号登录链路浏览器测试。
 * 前置条件：
 *   1. keke-auth 后端运行在 http://127.0.0.1:3000（mock 短信、DEV_EXPOSE_SMS_CODE=true）
 *   2. daily 静态页面运行在 http://127.0.0.1:8080
 * 默认自动启动 Chrome/Edge；也可以先手动启动浏览器并通过 KD_DEBUG_PORT / KD_PAGE_URL 连接。
 */
const here = path.dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.KD_DEBUG_PORT || 9333);
const externalBrowser = !!process.env.KD_DEBUG_PORT;
const pageUrl = process.env.KD_PAGE_URL || 'http://127.0.0.1:8080/index.html';
const profile = path.join(here, '.chrome-auth-e2e');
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
  if (!browser) throw new Error('Chrome or Edge was not found. Set CHROME_PATH to run the auth browser test.');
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
  const cleanToasts = () => { const t = document.getElementById('toast-root'); if (t) t.innerHTML = ''; };
  const check = (name, condition, detail = '') => {
    checks.push({ name, pass: !!condition, detail: String(detail || '') });
    if (!condition) throw new Error('CHECK FAILED: ' + name + (detail ? ' :: ' + detail : ''));
  };
  const waitFor = async (fn, label, timeout = 10000) => {
    const start = Date.now();
    while (Date.now() - start < timeout) {
      try { if (fn()) return true; } catch (_) {}
      await wait(120);
    }
    throw new Error('Timed out waiting for: ' + label);
  };
  const input = (el, value) => {
    el.value = value;
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  };

  await waitFor(() => window.KD && KD.app && KD.auth && KD.account, 'app ready', 12000);
  cleanToasts();
  if (KD.auth.state.status === 'loading') await waitFor(() => KD.auth.state.status !== 'loading', 'auth init', 8000);
  if (KD.auth.state.status !== 'anonymous') {
    await KD.auth.logout(false);
    await wait(250);
  }
  check('initial auth state is anonymous', KD.auth.state.status === 'anonymous');
  const chip = document.querySelector('[data-account-chip]');
  check('header exposes account chip', !!chip && chip.textContent.includes('登录'), chip && chip.textContent);

  chip.click();
  await wait(180);
  check('account sheet opens from header chip', !!document.querySelector('[data-account-modal]'));
  const accountText = document.querySelector('[data-account-modal]')?.textContent || '';
  check('account sheet explains local-only diary data', /日记/.test(accountText) && /本机/.test(accountText));
  document.querySelector('[data-account-modal] [data-auth-action="login"]').click();
  await wait(180);
  check('login form opens', !!document.querySelector('[data-login-form]'));

  const phone = '139' + String(Math.floor(10000000 + Math.random() * 89999999));
  const phoneInput = document.querySelector('#login-phone');
  const codeInput = document.querySelector('#login-code');
  const sendBtn = document.querySelector('[data-send-code]');
  const hint = document.querySelector('[data-code-hint]');
  input(phoneInput, phone);
  sendBtn.click();
  check('send button enters busy state', sendBtn.disabled === true);
  await waitFor(() => /^\\d{6}$/.test(codeInput.value), 'dev code auto-fill', 10000);
  check('mock dev code is auto-filled', /^\\d{6}$/.test(codeInput.value), codeInput.value);
  check('send button starts 60s countdown', sendBtn.disabled === true && /秒|s 后重发/.test(sendBtn.textContent), sendBtn.textContent);
  check('code hint explains local mock mode', /本地演示模式/.test(hint.textContent) && hint.textContent.includes(codeInput.value), hint.textContent);

  const code = codeInput.value;
  document.querySelector('[data-login-submit]').click();
  await waitFor(() => KD.auth.state.status === 'authenticated', 'login complete', 10000);
  await waitFor(() => !!document.querySelector('[data-account-modal]'), 'account sheet reopened', 6000);
  check('login authenticates and stores refresh token', KD.auth.state.status === 'authenticated' && !!localStorage.getItem('keke-auth-session-v1'));
  check('access token is stored in sessionStorage', !!sessionStorage.getItem('keke-auth-access-v1'));
  const user = KD.auth.state.user;
  check('user profile is returned', !!user && user.nickname === '壳壳用户' && /^1\\d{2}\\*{4}\\d{4}$/.test(user.phoneMasked || ''), JSON.stringify(user));
  check('account sheet shows signed-in state', /已登录/.test(document.querySelector('[data-account-modal]')?.textContent || ''));
  check('account chip updates after login', /壳壳用户|壳/.test(document.querySelector('[data-account-chip]')?.textContent || ''));
  const me = await KD.auth.me();
  check('GET /users/me works through the frontend API layer', me && me.id === user.id);

  const beforeRefresh = JSON.parse(localStorage.getItem('keke-auth-session-v1')).refreshToken;
  const refreshed = await KD.auth.refresh();
  const afterRefresh = JSON.parse(localStorage.getItem('keke-auth-session-v1')).refreshToken;
  check('refresh rotates the refresh token', !!refreshed && !!afterRefresh && afterRefresh !== beforeRefresh && KD.auth.state.status === 'authenticated');

  document.querySelector('[data-auth-action="edit-profile"]').click();
  await wait(180);
  check('profile edit form opens', !!document.querySelector('[data-profile-form]'));
  const nickname = '小满' + String(Date.now()).slice(-4);
  input(document.querySelector('#profile-nickname'), nickname);
  document.querySelector('[data-profile-submit]').click();
  await waitFor(() => KD.auth.state.user && KD.auth.state.user.nickname === nickname, 'profile saved', 8000);
  await waitFor(() => !!document.querySelector('[data-account-modal]'), 'account sheet reopened after profile edit', 6000);
  check('profile nickname update is reflected in the UI', (document.querySelector('[data-account-modal]')?.textContent || '').includes(nickname));

  const recordsBeforeLogout = KD.store.state.records.length;
  document.querySelector('[data-auth-action="logout"]').click();
  await wait(180);
  check('logout asks for confirmation', !!document.querySelector('[data-confirm-ok]'));
  document.querySelector('[data-confirm-ok]').click();
  await waitFor(() => KD.auth.state.status === 'anonymous', 'logout clears auth state', 8000);
  check('logout clears local tokens', !localStorage.getItem('keke-auth-session-v1') && !sessionStorage.getItem('keke-auth-access-v1'));
  check('logout keeps local diary records', KD.store.state.records.length === recordsBeforeLogout && recordsBeforeLogout > 0, JSON.stringify({ before: recordsBeforeLogout, after: KD.store.state.records.length }));
  check('account chip returns to guest state', /登录/.test(document.querySelector('[data-account-chip]')?.textContent || ''));
  cleanToasts();
  KD.ui.closeModal(true);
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
    if (msg.method === 'Log.entryAdded' && msg.params.entry.level === 'error') {
      browserErrors.push(msg.params.entry.text);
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
  await send('Log.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true, screenWidth: 390, screenHeight: 844 });
  await sleep(500);

  const result = await send('Runtime.evaluate', { expression: scenario, awaitPromise: true, returnByValue: true, userGesture: true });
  if (result.exceptionDetails) {
    const desc = result.exceptionDetails.exception?.description || result.exceptionDetails.text;
    throw new Error('Browser auth scenario failed: ' + desc);
  }
  const value = result.result.value;
  for (const item of value.checks) console.log(`${item.pass ? 'PASS' : 'FAIL'} ${item.name}`);
  console.log(`\n${value.passed} browser auth checks passed.`);
  if (browserErrors.length) {
    console.log(`Browser reported ${browserErrors.length} console/exception item(s):`);
    for (const message of browserErrors.slice(0, 10)) console.log('- ' + String(message).split('\n')[0]);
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
