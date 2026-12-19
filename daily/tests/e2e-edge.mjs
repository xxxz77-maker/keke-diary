import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn, spawnSync } from 'node:child_process';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const fixtures = path.join(here, 'fixtures');
const port = 9334;
const profile = path.join(here, '.chrome-edge');
fs.rmSync(profile, { recursive: true, force: true });
const browserCandidates = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].filter(Boolean);
const browser = browserCandidates.find((candidate) => fs.existsSync(candidate));
if (!browser) throw new Error('Chrome or Edge was not found. Set CHROME_PATH to run the browser edge test.');
const pageUrl = 'file:///' + path.join(root, 'index.html').replace(/\\/g, '/');
const child = spawn(browser, ['--headless=new', '--disable-gpu', '--no-sandbox', '--no-first-run', '--disable-extensions', '--remote-allow-origins=*', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--window-size=390,844', pageUrl], { windowsHide: true, stdio: 'ignore' });
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
let ws; let passed = 0;
const check = (name, condition, detail = '') => { if (!condition) throw new Error('CHECK FAILED: ' + name + (detail ? ' :: ' + detail : '')); passed += 1; console.log('PASS ' + name); };
async function getTarget() { for (let i = 0; i < 70; i += 1) { try { const list = await fetch(`http://127.0.0.1:${port}/json`).then((r) => r.json()); const page = list.find((x) => x.url.includes('/daily/index.html')); if (page) return page; } catch (_) {} await sleep(200); } throw new Error('Timed out waiting for browser target.'); }
try {
  const target = await getTarget();
  ws = new WebSocket(target.webSocketDebuggerUrl);
  let seq = 0; const pending = new Map();
  ws.addEventListener('message', (event) => { const msg = JSON.parse(event.data); if (msg.id && pending.has(msg.id)) { const p = pending.get(msg.id); pending.delete(msg.id); msg.error ? p.reject(new Error(JSON.stringify(msg.error))) : p.resolve(msg.result); } });
  await new Promise((resolve, reject) => { ws.addEventListener('open', resolve); ws.addEventListener('error', reject); });
  const send = (method, params = {}) => new Promise((resolve, reject) => { const id = ++seq; pending.set(id, { resolve, reject }); ws.send(JSON.stringify({ id, method, params })); });
  const evaluate = async (expression) => { const out = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, userGesture: true }); if (out.exceptionDetails) throw new Error(out.exceptionDetails.exception?.description || out.exceptionDetails.text); return out.result.value; };
  const setFile = async (selector, filePath) => { const doc = await send('DOM.getDocument', { depth: 1 }); const node = await send('DOM.querySelector', { nodeId: doc.root.nodeId, selector }); if (!node.nodeId) throw new Error('File input not found: ' + selector); await send('DOM.setFileInputFiles', { nodeId: node.nodeId, files: [filePath] }); };
  const viewport = async (width, height) => { await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: true, screenWidth: width, screenHeight: height }); await sleep(220); };
  const reset = async (tab = 'calendar', easy = false) => { await evaluate(`KD.ui.closeModal(true); KD.store.resetDemo(); KD.store.setEasyMode(${easy}); KD.app.applyPreferences(); KD.app.resetRuntimeState('${tab}'); document.getElementById('toast-root').innerHTML=''; 'ok'`); await sleep(430); };
  await send('Runtime.enable'); await send('Page.enable'); await send('DOM.enable'); await viewport(390, 844); await sleep(450);

  // Photo recognition, low-confidence candidate confirmation, re-recognition and saved photo sticker.
  await reset('calendar');
  await evaluate(`document.querySelector('[data-add-today]').click(); 'opened'`); await sleep(100);
  await setFile('input[data-photo-input]:not([capture])', path.join(fixtures, 'home-lunch.svg')); await sleep(1800);
  const ai = await evaluate(`(() => ({ photo: !!document.querySelector('.photo-selected img'), items: document.querySelectorAll('.draft-item').length, low: document.querySelectorAll('.draft-item.is-low-confidence').length, candidates: document.querySelectorAll('.confidence-note [data-candidate]').length, status: document.querySelector('.ai-status')?.innerText || '', summary: document.querySelector('#draft-final-summary')?.innerText || '', saveDisabled: document.querySelector('[data-save-draft]')?.disabled }))()`);
  check('photo flow creates a sticker, simulated AI ranges and low-confidence candidates', ai.photo && ai.items === 3 && ai.low === 1 && ai.candidates > 0 && ai.candidates <= 3 && ai.status.includes('AI 估算') && ai.summary.includes('含 AI 估算') && !ai.saveDisabled, JSON.stringify(ai));
  const candidate = await evaluate(`(() => { const btn = document.querySelector('.confidence-note [data-candidate]'); btn.click(); return { low: document.querySelectorAll('.draft-item.is-low-confidence').length, db: document.querySelectorAll('.db-tag').length }; })()`);
  check('low-confidence candidate confirmation converts the item to database values', candidate.low === 0 && candidate.db >= 1, JSON.stringify(candidate));
  await evaluate(`document.querySelector('[data-re-recognize]').click(); 'redo'`); await sleep(1700);
  const redone = await evaluate(`({ photo: !!document.querySelector('.photo-selected img'), items: document.querySelectorAll('.draft-item').length, status: !!document.querySelector('.ai-status') })`);
  check('re-recognition keeps the photo and produces new reference items', redone.photo && redone.items > 0 && redone.status, JSON.stringify(redone));
  const beforeSave = await evaluate(`KD.store.state.records.length`);
  await evaluate(`document.querySelector('[data-save-draft]').click(); 'save'`); await sleep(180);
  const photoRec = await evaluate(`(() => { const r = KD.store.state.records[KD.store.state.records.length - 1]; return { count: KD.store.state.records.length, photo: (r.photo || '').startsWith('data:image/'), source: r.source, estimated: r.items.some(x => x.estimated) }; })()`);
  check('confirmed AI meal saves one photo sticker with estimated items', photoRec.count === beforeSave + 1 && photoRec.photo && photoRec.source === 'photo' && photoRec.estimated, JSON.stringify(photoRec));

  // Offline / recognition-failure fallback retains the photo and allows manual entry.
  await reset('calendar');
  await evaluate(`document.querySelector('[data-add-today]').click(); 'opened'`); await sleep(100);
  await setFile('input[data-photo-input]:not([capture])', path.join(fixtures, 'fail-food.svg')); await sleep(1800);
  const failedAi = await evaluate(`({ picker: !!document.querySelector('.food-picker'), failed: (document.querySelector('.food-picker .helper-banner')?.innerText || '').includes('这次没认出来') })`);
  check('recognition failure opens manual food search without blocking', failedAi.picker && failedAi.failed, JSON.stringify(failedAi));
  await evaluate(`document.querySelector('[data-pick-food="rice"]').click(); 'picked'`); await sleep(100);
  const fallback = await evaluate(`({ photoKept: !!document.querySelector('.photo-selected img'), saveDisabled: document.querySelector('[data-save-draft]')?.disabled, estimated: document.querySelectorAll('.ai-tag').length })`);
  check('manual fallback keeps the photo sticker and saves database values', fallback.photoKept && !fallback.saveDisabled && fallback.estimated === 0, JSON.stringify(fallback));
  await evaluate(`document.querySelector('[data-save-draft]').click(); 'saved'`); await sleep(170);
  const fallbackRec = await evaluate(`(() => { const r = KD.store.state.records[KD.store.state.records.length - 1]; return { photo: !!r.photo, source: r.source, estimated: r.items.some(x => x.estimated) }; })()`);
  check('photo retained after manual fallback is saved on the record', fallbackRec.photo && fallbackRec.source === 'photo' && !fallbackRec.estimated, JSON.stringify(fallbackRec));

  // Sticker long-press edit, rotate and bounded drag persistence.
  await reset('calendar');
  const sticker = await evaluate(`(() => { const today = KD.domain.dateKey(); const rec = KD.domain.recordsForDate(KD.store.state, today).find(r => r.status === 'actual'); KD.app.enterStickerEdit(today, rec.id); return { id: rec.id, cellW: document.querySelector('.cal-cell[data-cal-day="' + today + '"]')?.getBoundingClientRect().width || 0 }; })()`); await sleep(120);
  const dragResult = await evaluate(`(() => { const today = KD.domain.dateKey(); const rec = KD.domain.recordsForDate(KD.store.state, today).find(r => r.id === '${sticker.id}'); const bar = document.querySelector('#sticker-edit-bar'); const slider = bar.querySelector('input'); slider.value = -10; slider.dispatchEvent(new Event('input', { bubbles: true })); slider.dispatchEvent(new Event('change', { bubbles: true })); const wrap = document.querySelector('.cal-sticker[data-sticker-id="${sticker.id}"]'); const r = wrap.getBoundingClientRect(); const cellW = wrap.closest('.cal-cell').getBoundingClientRect().width; const pe = (type, x, y) => wrap.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 41, pointerType: 'mouse', button: 0, buttons: type === 'pointerup' ? 0 : 1, clientX: x, clientY: y })); pe('pointerdown', r.left + 8, r.top + 8); pe('pointermove', r.left + 40, r.top + 20); pe('pointerup', r.left + 40, r.top + 20); const s = rec.sticker; document.querySelector('[data-finish-sticker-edit]').click(); return { rotation: s.rotation, dx: s.offsetX, dy: s.offsetY, limit: cellW * 0.15, barGone: !document.querySelector('#sticker-edit-bar') }; })()`); await sleep(150);
  const persisted = await evaluate(`(() => { const r = KD.store.state.records.find(x => x.id === '${sticker.id}'); const el = document.querySelector('.cal-sticker[data-sticker-id="${sticker.id}"]'); return { rotation: r.sticker.rotation, dx: r.sticker.offsetX, dy: r.sticker.offsetY, style: el?.getAttribute('style') || '' }; })()`);
  check('sticker layout stays within ±15%, rotates within ±12° and persists', dragResult.barGone && dragResult.rotation === -10 && Math.abs(dragResult.dx) <= dragResult.limit + 0.2 && Math.abs(dragResult.dy) <= dragResult.limit + 0.2 && persisted.rotation === -10 && persisted.style.includes('translate('), JSON.stringify({ dragResult, persisted }));

  // Water and exercise records drive egg states and goal copy.
  await reset('calendar');
  await evaluate(`document.querySelector('[data-water-quick="500"]').click(); 'water'`); await sleep(130);
  const waterState = await evaluate(`(() => { const w = KD.store.state.waters[KD.domain.dateKey()]; const tr = KD.app.ui.eggTransient?.type; KD.app.switchTab('egg'); return { w, tr }; })()`); await sleep(120);
  const eggWater = await evaluate(`({ pose: document.querySelector('.egg-mascot')?.className || '', bubble: document.querySelector('.egg-bubble')?.innerText || '', strip: document.querySelector('.status-strip')?.innerText || '' })`);
  check('first water-goal achievement triggers the water state and bubble', waterState.w === 1850 && waterState.tr === 'water' && eggWater.pose.includes('pose-water') && eggWater.bubble.includes('今天的水喝够了') && eggWater.strip.includes('喝够水啦'), JSON.stringify({ waterState, eggWater }));
  await evaluate(`KD.app.ui.eggTransient = null; KD.app.ui.eggLastPulse = 0; KD.app.refresh(); 'base'`); await sleep(100);
  const eggWaterBase = await evaluate(`({ pose: document.querySelector('.egg-mascot')?.className || '', bubble: document.querySelector('.egg-bubble')?.innerText || '' })`);
  check('water state falls back to the non-transient base state', eggWaterBase.pose.includes('pose-water') && eggWaterBase.bubble.includes('今天的水喝够了'), JSON.stringify(eggWaterBase));
  await evaluate(`KD.app.switchTab('calendar'); 'calendar'`); await sleep(380);
  await evaluate(`document.querySelector('[data-exercise-manager]').click(); 'open-ex';`); await sleep(100);
  const exResult = await evaluate(`(() => { const b = [...document.querySelectorAll('[data-ex-type]')].find(x => x.dataset.exType === '慢跑'); b.click(); const m = document.querySelector('#ex-minutes'); m.value = 35; m.dispatchEvent(new Event('change', { bubbles: true })); document.querySelector('#ex-save').click(); return true; })()`); await sleep(140);
  const exercise = await evaluate(`(() => { const e = KD.domain.exercisesForDate(KD.store.state, KD.domain.dateKey())[0]; const tr = KD.app.ui.eggTransient?.type; KD.app.switchTab('egg'); return { type: e?.type, minutes: e?.minutes, kcal: e?.kcal, tr }; })()`); await sleep(120);
  const eggExercise = await evaluate(`({ pose: document.querySelector('.egg-mascot')?.className || '', strip: document.querySelector('.status-strip')?.innerText || '' })`);
  check('exercise entry records estimate and triggers exercise feedback', exResult && exercise.type === '慢跑' && exercise.minutes === 35 && exercise.kcal === 263 && exercise.tr === 'exercise' && eggExercise.pose.includes('pose-exercise') && eggExercise.strip.includes('运动完成'), JSON.stringify({ exercise, eggExercise }));

  // Body check-in upload from album, misalignment marking, compare, slider preview and share privacy defaults.
  await reset('wardrobe');
  await evaluate(`document.querySelector('[data-body-checkin]').click(); 'open'`); await sleep(120);
  await setFile('input[data-body-photo="album"]', path.join(fixtures, 'home-lunch.svg')); await sleep(1800);
  const bodyDraft = await evaluate(`({ photo: !!document.querySelector('.checkin-current-photo'), overlay: !!document.querySelector('.checkin-overlay-photo'), warn: (document.querySelector('.viewfinder-badge.warn')?.innerText || ''), saveDisabled: document.querySelector('[data-checkin-save]')?.disabled })`);
  check('album body photo is marked as not following the baseline angle', bodyDraft.photo && bodyDraft.overlay && bodyDraft.warn.includes('未按基准角度') && !bodyDraft.saveDisabled, JSON.stringify(bodyDraft));
  await evaluate(`(() => { const set=(s,v)=>{const e=document.querySelector(s);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));}; set('#body-weight','58.2'); set('#body-waist','71.5'); set('#body-note','相册测试'); document.querySelector('[data-checkin-save]').click(); })()`); await sleep(170);
  const checkinSaved = await evaluate(`(() => { const c = KD.store.state.checkins[0]; return { count: KD.store.state.checkins.length, misaligned: c.misaligned, source: c.source, weight: c.weight, waist: c.waist, note: c.note, photo: (c.photo || '').startsWith('data:image/') }; })()`);
  check('body check-in saves optional metrics and album misalignment', checkinSaved.count === 5 && checkinSaved.misaligned && checkinSaved.source === 'album' && checkinSaved.weight === 58.2 && checkinSaved.waist === 71.5 && checkinSaved.note === '相册测试' && checkinSaved.photo, JSON.stringify(checkinSaved));
  await evaluate(`document.querySelector('.body-entry-main').click(); 'records'`); await sleep(120);
  await evaluate(`document.querySelector('[data-generate-compare]').click(); 'compare'`); await sleep(420);
  const compare = await evaluate(`(() => { const c = KD.store.state.comparisons[0]; return { comps: KD.store.state.comparisons.length, warning: (document.querySelector('.body-compare-modal .helper-banner')?.innerText || ''), png: (c?.dataUrl || '').startsWith('data:image/png;base64,'), metrics: c?.options?.includeMetrics, note: c?.options?.includeNote }; })()`);
  check('same-view compare warns on angle mismatch and saves a PNG with safe defaults', compare.comps === 1 && compare.warning.includes('变化仅供参考') && compare.png && compare.metrics === false && compare.note === false, JSON.stringify(compare));
  await evaluate(`document.querySelector('[data-compare-share]').click(); 'share'`); await sleep(100);
  const checklist = await evaluate(`({ date: document.querySelector('#share-include-date')?.checked, metrics: document.querySelector('#share-include-metrics')?.checked, note: document.querySelector('#share-include-note')?.checked })`);
  check('share checklist defaults to photos and date only', checklist.date === true && checklist.metrics === false && checklist.note === false, JSON.stringify(checklist));
  await evaluate(`document.querySelector('[data-share-checklist-cancel]').click(); 'cancel'`); await sleep(100);
  await evaluate(`document.querySelector('[data-compare-style="slider"]').click(); 'slider'`); await sleep(120);
  const slider = await evaluate(`(() => { const range = document.querySelector('#compare-slider-range'); range.value = 34; range.dispatchEvent(new Event('input', { bubbles: true })); return { id: KD.store.state.comparisons[0].style, clip: document.querySelector('#compare-slider-to')?.style.clipPath || '', handle: document.querySelector('#compare-slider-handle')?.style.left || '' }; })()`);
  check('draggable comparison slider updates clip and handle together', slider.id === 'slider' && slider.clip.includes('34%') && slider.handle === '34%', JSON.stringify(slider));
  await evaluate(`KD.ui.closeModal(true); 'closed'`);

  // Weekly and monthly local generated posters.
  await reset('trends');
  await evaluate(`document.querySelector('[data-open-weekly]').click(); 'weekly'`); await sleep(180);
  const weekly = await evaluate(`({ png: (document.querySelector('#weekly-poster-img')?.src || '').startsWith('data:image/png;base64,'), len: document.querySelector('#weekly-poster-img')?.src.length || 0, weightDefault: document.querySelector('#weekly-include-weight')?.checked })`);
  check('weekly poster generates locally and excludes weight by default', weekly.png && weekly.len > 100000 && weekly.weightDefault === false, JSON.stringify(weekly));
  await evaluate(`KD.ui.closeModal(true); KD.app.switchTab('calendar'); 'calendar'`); await sleep(400);
  await evaluate(`document.querySelector('[data-month-poster]').click(); 'monthly'`); await sleep(180);
  const monthly = await evaluate(`({ png: (document.querySelector('.poster-preview img')?.src || '').startsWith('data:image/png;base64,'), len: document.querySelector('.poster-preview img')?.src.length || 0, actions: document.querySelectorAll('.poster-actions .btn').length })`);
  check('monthly journal poster generates locally with save/share actions', monthly.png && monthly.len > 100000 && monthly.actions === 2, JSON.stringify(monthly));
  await evaluate(`KD.ui.closeModal(true); 'closed'`);

  // Plan preferences round-trip including custom restriction and custom allergen tags.
  await reset('plan');
  await evaluate(`document.querySelector('[data-edit-plan]').click(); 'edit'`); await sleep(150);
  await evaluate(`(() => { const r=document.querySelector('[data-custom-input="restrictions"]'); r.value='不吃芹菜'; document.querySelector('[data-custom-add="restrictions"]').click(); const a=document.querySelector('[data-custom-input="allergens"]'); a.value='奶制品'; document.querySelector('[data-custom-add="allergens"]').click(); document.querySelector('[data-generate-plan]').click(); })()`); await sleep(1100);
  const planRound = await evaluate(`({ form: KD.store.state.plan.form, result: !!document.querySelector('.plan-result-card'), valid: KD.store.state.plan.mealPlan.every(d => KD.domain.validatePlanDay(d, KD.store.state.plan).ok) })`);
  check('custom restrictions and allergens are included in generated plan form', planRound.result && planRound.valid && planRound.form.restrictions.includes('不吃芹菜') && planRound.form.customAllergens.includes('奶制品'), JSON.stringify({ restrictions: planRound.form.restrictions, customAllergens: planRound.form.customAllergens }));
  await evaluate(`document.querySelector('[data-edit-plan]').click(); 'reedit'`); await sleep(150);
  const roundTags = await evaluate(`({ restrictions: [...document.querySelectorAll('[data-custom-list="restrictions"] .custom-tag')].map(x => x.dataset.customValue), allergens: [...document.querySelectorAll('[data-custom-list="allergens"] .custom-tag')].map(x => x.dataset.customValue) })`);
  check('custom preference tags survive an edit round-trip', roundTags.restrictions.includes('不吃芹菜') && roundTags.allergens.includes('奶制品'), JSON.stringify(roundTags));

  // Storage quota feedback and positive-only egg collection.
  await reset('calendar');
  const storageToast = await evaluate(`(() => { const original = Storage.prototype.setItem; Storage.prototype.setItem = function () { throw new DOMException('QuotaExceededError', 'QuotaExceededError'); }; try { KD.store.setSetting('waterGoal', 1900); } finally { Storage.prototype.setItem = original; } return { toast: document.querySelector('.toast-item')?.innerText || '', lastError: !!KD.store.lastSaveError }; })()`); await sleep(100);
  check('storage quota failure shows a non-blocking warning', storageToast.toast.includes('存储空间不足') && storageToast.lastError, JSON.stringify(storageToast));
  await reset('calendar');
  const collection = await evaluate(`(() => { const today = KD.domain.dateKey(); for (let i = 0; i < 2; i += 1) KD.store.addRecord(KD.store.buildRecord([['apple', 180]], { id: 'fish_gain_' + i, date: today, meal: 'snack', source: 'search' })); const before = { unlocked: KD.store.state.egg.unlockedRooms.slice(), fish: KD.store.state.egg.fish, growth: KD.store.state.egg.growth, total: KD.store.state.egg.totalFish }; KD.app.switchTab('egg'); document.querySelector('[data-feed-fish]').click(); return { before, after: { unlocked: KD.store.state.egg.unlockedRooms.slice(), fish: KD.store.state.egg.fish, growth: KD.store.state.egg.growth }, roomTiles: document.querySelectorAll('.room-tile').length }; })()`); await sleep(120);
  check('positive records unlock the next room and feeding fish only raises growth', collection.before.unlocked.length === 2 && collection.after.unlocked.includes('garden') && collection.roomTiles === 4 && collection.before.total === 16 && collection.after.fish === collection.before.fish - 1 && collection.after.growth === collection.before.growth + 2, JSON.stringify(collection));

  // Responsive checks at 320px and 430px.
  for (const [width, height] of [[320, 700], [430, 900]]) {
    await viewport(width, height); await reset('calendar');
    const layout = await evaluate(`(async () => { const wait = ms => new Promise(r => setTimeout(r, ms)); const out = []; for (const tab of ['calendar','trends','wardrobe','recipes','plan','egg']) { KD.app.switchTab(tab); await wait(330); const root = document.getElementById('page-root'), page = root.querySelector('.page'); out.push({ tab, docSW: document.documentElement.scrollWidth, rootSW: root.scrollWidth, rootCW: root.clientWidth, pageSW: page.scrollWidth, pageCW: page.clientWidth }); } const tabs = [...document.querySelectorAll('.tab-btn')].map(b => { const r=b.getBoundingClientRect(), i=b.querySelector('.tab-icon').getBoundingClientRect(); return { w:r.width, top:r.top, bottom:r.bottom, iconTop:i.top, iconBottom:i.bottom }; }); return { iw: innerWidth, out, tabs }; })()`);
    check(`${width}px keeps all tabs and pages free of horizontal overflow`, layout.iw === width && layout.out.every((x) => x.docSW <= width && x.rootSW <= x.rootCW && x.pageSW <= x.pageCW + 3) && layout.tabs.length === 6 && layout.tabs.every((t) => t.w >= 44 && t.iconTop >= t.top && t.iconBottom <= t.bottom), JSON.stringify(layout));
  }

  console.log(`\n${passed} browser edge checks passed.`);
} finally {
  try { if (ws) ws.close(); } catch (_) {}
  try { if (process.platform === 'win32') spawnSync('taskkill', ['/PID', String(child.pid), '/T', '/F'], { windowsHide: true, stdio: 'ignore' }); else child.kill('SIGTERM'); } catch (_) {}
  await sleep(650);
  try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 12, retryDelay: 250 }); } catch (_) {}
}
