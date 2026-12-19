import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn, spawnSync } from 'node:child_process';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const port = Number(process.env.KD_DEBUG_PORT || 9333);
const externalBrowser = !!process.env.KD_DEBUG_PORT;
const profile = path.join(here, '.chrome-e2e');
const pageUrl = process.env.KD_PAGE_URL || ('file:///' + path.join(root, 'index.html').replace(/\\/g, '/'));
let child = null;
if (!externalBrowser) {
  fs.rmSync(profile, { recursive: true, force: true });
  const browserCandidates = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].filter(Boolean);
  const browser = browserCandidates.find((candidate) => fs.existsSync(candidate));
  if (!browser) throw new Error('Chrome or Edge was not found. Set CHROME_PATH to run the browser smoke test.');
  child = spawn(browser, ['--headless=new', '--disable-gpu', '--no-sandbox', '--no-first-run', '--disable-extensions', '--remote-allow-origins=*', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--window-size=390,844', pageUrl], { windowsHide: true, stdio: 'ignore' });
}
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function getTargets() { for (let i = 0; i < 60; i += 1) { try { const list = await fetch(`http://127.0.0.1:${port}/json`).then((r) => r.json()); const page = list.find((x) => x.type === 'page' && (x.url === pageUrl || x.url.includes('/daily/index.html'))); if (page) return page; } catch (_) {} await sleep(200); } throw new Error('Timed out waiting for the browser debug target.'); }
let ws;
try {
  const target = await getTargets();
  ws = new WebSocket(target.webSocketDebuggerUrl);
  let seq = 0; const pending = new Map();
  ws.addEventListener('message', (event) => { const msg = JSON.parse(event.data); if (msg.id && pending.has(msg.id)) { const p = pending.get(msg.id); pending.delete(msg.id); msg.error ? p.reject(new Error(JSON.stringify(msg.error))) : p.resolve(msg.result); } });
  await new Promise((resolve, reject) => { ws.addEventListener('open', resolve); ws.addEventListener('error', reject); });
  const send = (method, params = {}) => new Promise((resolve, reject) => { const id = ++seq; pending.set(id, { resolve, reject }); ws.send(JSON.stringify({ id, method, params })); });
  await send('Runtime.enable'); await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true, screenWidth: 390, screenHeight: 844 });
  await sleep(500);
  const scenario = fs.readFileSync(path.join(here, 'e2e-scenario.js'), 'utf8');
  const result = await send('Runtime.evaluate', { expression: scenario, awaitPromise: true, returnByValue: true, userGesture: true });
  if (result.exceptionDetails) { const desc = result.exceptionDetails.exception?.description || result.exceptionDetails.text; throw new Error('Browser scenario failed: ' + desc); }
  const value = result.result.value;
  for (const item of value.checks) console.log(`${item.pass ? 'PASS' : 'FAIL'} ${item.name}`);
  console.log(`\n${value.passed} browser smoke checks passed.`);
} finally {
  try { if (ws) ws.close(); } catch (_) {}
  try { if (child) { if (process.platform === 'win32') spawnSync('taskkill', ['/PID', String(child.pid), '/T', '/F'], { windowsHide: true, stdio: 'ignore' }); else child.kill('SIGTERM'); } } catch (_) {}
  if (!externalBrowser) {
    await sleep(650);
    try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 12, retryDelay: 250 }); } catch (_) {}
  }
}
