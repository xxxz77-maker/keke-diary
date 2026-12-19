(function () {
  'use strict';
  const KD = (window.KD = window.KD || {});
  const D = KD.DATA;
  const dom = () => KD.domain;
  const ui = () => KD.ui;
  const store = () => KD.store;
  const app = () => KD.app;
  const esc = (v) => KD.domain.escapeHTML(v);
  let idleTimer = null;

  const STATES = {
    touched: { key: 'touched', label: '被触摸', copy: '我在呢。', duration: 2600 },
    recorded: { key: 'recorded', label: '刚记录', copy: '这一餐贴好了。', duration: 5000 },
    exercise: { key: 'exercise', label: '运动完成', copy: '动一动之后，壳壳也跟着精神了。', duration: 6000 },
    water: { key: 'water', label: '饮水达标', copy: '今天的水喝够了，壳壳亮晶晶的。', duration: 6000 },
    over: { key: 'over', label: '吃得饱饱的', copy: '今天吃得饱饱的。下一餐按饿不饿来就好，壳壳陪你慢慢消化。' },
    exerciseBase: { key: 'exerciseBase', label: '运动完成', copy: '动一动之后，壳壳也跟着精神了。' },
    waterBase: { key: 'waterBase', label: '喝够水啦', copy: '今天的水喝够了，壳壳亮晶晶的。' },
    night: { key: 'night', label: '夜间休息', copy: '今天到这里就很好，明天见。' },
    daily: { key: 'daily', label: '日常', copy: '今天也一起慢慢过吧。' }
  };
  const STAGE_NAMES = ['刚住进来的小蛋壳', '会探出头的小蛋壳', '会收贴纸的小蛋壳', '会递贴纸的小蛋壳', '把房间照得暖暖的蛋壳'];

  function stageForGrowth(growth) { return dom().clamp(1 + Math.floor((Number(growth) || 0) / 20), 1, 5); }
  function baseState(state, now = new Date()) {
    const today = dom().dateKey(now); const s = dom().daySummary(state, today); const easy = !!state.settings.easyMode; const h = now.getHours() + now.getMinutes() / 60;
    if (s.over110 && !easy) return STATES.over;
    if (s.exercises.length > 0) return STATES.exerciseBase;
    if (s.water >= s.waterGoal && s.water > 0) return STATES.waterBase;
    if (h >= 22.5 || h < 6) return STATES.night;
    const dailyCopy = ['今天也一起慢慢过吧。', '壳壳在小房间里，等你贴一枚贴纸。', '风轻轻吹过，今天也慢慢来。'][Number(state.egg.touches || 0) % 3];
    return Object.assign({}, STATES.daily, { copy: dailyCopy });
  }
  function currentEggState(state) {
    const trans = app().ui.eggTransient;
    if (trans && trans.until > Date.now() && STATES[trans.type]) { const base = STATES[trans.type]; const st = STATE_COPY_OVERRIDE[trans.type] || base; return Object.assign({}, st, { transient: true }); }
    if (trans && trans.until <= Date.now()) app().ui.eggTransient = null;
    return baseState(state);
  }
  const STATE_COPY_OVERRIDE = {
    touched: STATES.touched, recorded: STATES.recorded, exercise: STATES.exercise, water: STATES.water
  };

  function mascotMarkup(state, eggState, reduceMotion) {
    const pose = eggState.key;
    const roomId = app().ui.eggRoom && state.egg.unlockedRooms.includes(app().ui.eggRoom) ? app().ui.eggRoom : (state.egg.unlockedRooms[0] || 'sunroom');
    const room = D.rooms.find((r) => r.id === roomId) || D.rooms[0];
    const poseClass = pose === 'exerciseBase' ? 'pose-exercise' : (pose === 'waterBase' ? 'pose-water' : (pose === 'exercise' ? 'pose-exercise' : (pose === 'water' ? 'pose-water' : `pose-${pose}`)));
    const accessory = pose === 'recorded' ? '<span class="egg-accessory accessory-sticker">🍙</span><span class="egg-sparkles">✦ ✧</span>' : (pose === 'touched' ? '<span class="egg-sparkles">✦ ♡ ✧</span>' : (pose === 'exercise' || pose === 'exerciseBase' ? '<span class="egg-accessory accessory-towel">🧺</span>' : (pose === 'water' || pose === 'waterBase' ? '<span class="egg-accessory accessory-cup">💧</span>' : (pose === 'night' ? '<span class="egg-accessory accessory-moon">🌙</span>' : (pose === 'over' ? '<span class="egg-accessory accessory-cushion">☁️</span>' : '<span class="egg-accessory accessory-leaf">🌱</span>')))));
    return `<div class="egg-stage room-${esc(roomId)} ${poseClass} ${reduceMotion ? 'reduce-motion' : ''}" data-egg-stage role="button" tabindex="0" aria-label="摸摸壳壳，当前状态：${esc(eggState.label)}">
      <div class="egg-room-decor"><span class="egg-room-icon">${esc(room.icon)}</span><span class="egg-shelf"></span><span class="egg-window"></span></div>
      <div class="egg-glow"></div>
      <div class="egg-bubble"><span class="egg-state-label">${esc(eggState.label)}</span><p>${esc(eggState.copy)}</p></div>
      <div class="egg-mascot ${poseClass}">
        <span class="egg-shadow"></span>
        <div class="pet-stage">
          <img class="pet-img pet-full" src="assets/pet.png" alt="" draggable="false">
          <img class="pet-img pet-shell" src="assets/pet-shell.png" alt="" draggable="false">
          <img class="pet-img pet-dog" src="assets/pet-dog.png" alt="" draggable="false">
          ${accessory}
          <span class="egg-sleep-cap"></span>
        </div>
      </div>
      <span class="egg-touch-hint">${ui().icon('heart')}戳我：跳一跳 · 转圈 · 跳出蛋壳</span>
    </div>`;
  }

  function renderReviewCard(state, today) {
    const now = new Date(); const before21 = now.getHours() < 21; const prior = state.reviews && state.reviews[today];
    let review = null;
    if (!before21) { try { review = dom().getOrCreateReview(state, today, now); } catch (err) { console.warn('复盘生成失败', err); } }
    if ((!before21 && review) && review !== prior) { try { store().save(); } catch (_) {} }
    const reviewIsNew = !!review && state.meta.reviewDotDate !== today;
    if (reviewIsNew) { state.meta.reviewDotDate = today; try { store().save(); } catch (_) {} }
    if (!review) {
      return `<section class="review-card card-paper" id="egg-review"><div class="review-head"><div><span class="eyebrow">每日 AI 复盘</span><h2>今日复盘</h2></div><span class="pill pill-outline">${ui().icon('clock')}21:00 后生成</span></div><div class="review-waiting"><span class="review-waiting-egg"><img class="pet-mini" src="assets/pet.png" alt=""></span><div><strong>壳壳还在整理今天的贴纸，21:00 后来看</strong><p>今天已经留下 ${dom().daySummary(state, today).actualCount} 枚餐食贴纸。到 21:00 后，复盘会固定写成“今天的一句话、壳壳发现、明天可以试试”三段；21:00 后再改记录，会自动刷新同一张卡片。</p></div></div></section>`;
    }
    const rewrites = Number(review.rewriteIndex) || 0; const maxed = rewrites >= 2;
    return `<section class="review-card card-paper" id="egg-review"><div class="review-head"><div><div class="review-eyebrow-row"><span class="eyebrow">每日 AI 复盘 · ${esc(dom().formatDate(today, 'short'))}</span>${reviewIsNew ? '<span class="review-new-dot" aria-label="今日复盘已生成"></span>' : ''}</div><h2>今日复盘</h2></div><span class="pill pill-teal">${ui().icon('sparkles')}第 ${review.version || 1} 版</span></div>
      <div class="review-sections"><div class="review-section"><span class="review-num">01</span><div><h3>今天的一句话</h3><p>${esc(review.summary)}</p></div></div><div class="review-section"><span class="review-num">02</span><div><h3>壳壳发现</h3><p>${esc(review.discovery)}</p></div></div><div class="review-section advice"><span class="review-num">03</span><div><h3>明天可以试试</h3><p>${esc(review.advice)}</p></div></div></div>
      <div class="review-foot"><p>${review.containsEstimated ? '今天包含估算条目，复盘按区间中值理解。' : '复盘只使用今天的记录、饮水、运动与目标，没有数据的地方如实说暂时看不出。'}${state.settings.easyMode ? ' 轻松模式中只采用定性表达。' : ''}</p><button type="button" class="btn btn-soft btn-small" data-rewrite-review ${maxed ? 'disabled' : ''}>${ui().icon('sparkles')}${maxed ? '今天已换过 2 次' : '换一句说法'}</button></div>
    </section>`;
  }

  function renderWeeklyCard(state, today) {
    const report = dom().buildWeeklyReport(state, today); const easy = !!state.settings.easyMode;
    return `<button type="button" class="egg-weekly-card card-teal" data-egg-weekly><span class="egg-weekly-icon">${ui().icon('calendar')}</span><span class="egg-weekly-copy"><span class="eyebrow">上周周报</span><strong>${report.canDisplay ? '上周的小手账已经收好啦' : '本周周报将在下周一生成'}</strong><small>${report.canDisplay ? `记录 ${report.recordDays}/7 天 · ${report.stickers} 枚贴纸 · 饮水达标 ${report.waterGoalDays} 天 · 运动 ${report.exerciseMinutes} 分钟` : '先贴一张今天的贴纸，壳壳会慢慢整理。'}${easy ? ' · 数值相关展示已收起' : ''}</small></span><span class="egg-weekly-arrow">${ui().icon('chevronRight')}</span></button>`;
  }

  function renderProfile(state) {
    const growth = Number(state.egg.growth) || 0; const stage = stageForGrowth(growth); const inStage = growth % 20; const pct = growth >= 100 ? 100 : inStage / 20 * 100; const fish = Number(state.egg.fish) || 0; const total = Number(state.egg.totalFish) || 0;
    const rooms = D.rooms.map((r) => { const unlocked = state.egg.unlockedRooms.includes(r.id); const selected = app().ui.eggRoom === r.id || (!app().ui.eggRoom && state.egg.unlockedRooms[0] === r.id); return `<button type="button" class="room-tile ${unlocked ? 'is-unlocked' : 'is-locked'} ${selected ? 'is-selected' : ''}" data-room-select="${esc(r.id)}" ${unlocked ? '' : 'disabled'} aria-label="${esc(r.name)}${unlocked ? '，点击切换房间' : `，还差 ${Math.max(0, r.need - total)} 枚收集`}"><span class="room-tile-emoji">${unlocked ? esc(r.icon) : ui().icon('lock')}</span><strong>${esc(r.name)}</strong><small>${unlocked ? (selected ? '正在这里住' : '点一下去看看') : `收集 ${r.need} 枚解锁`}</small></button>`; }).join('');
    return `<section class="egg-profile card"><div class="egg-profile-head"><div><span class="eyebrow">蛋蛋资料</span><h2>${esc(STAGE_NAMES[Math.max(0, stage - 1)])}</h2><p>成长只做正向累加：某天没记录，壳壳也不会变灰、生病，或扣掉小鱼干与成长值。</p></div><span class="pill pill-coral">第 ${stage} 阶段</span></div>
      <div class="growth-row"><div class="growth-copy"><span>成长值</span><strong>${growth}<small>/100</small></strong></div><div class="growth-bar-wrap"><div class="progress"><span style="width:${pct}%"></span></div><small>${growth >= 100 ? '已经长成暖暖的大蛋壳啦' : '每次实际记录 +1 成长，最多累计到 100'}</small></div></div>
      <div class="egg-collection-row"><div class="fish-balance"><span class="fish-icon">🐟</span><div><strong>${fish} 条小鱼干</strong><small>累计收集 ${total} 枚 · 不因漏记扣除</small></div></div><button type="button" class="btn btn-soft btn-small" data-feed-fish ${fish <= 0 ? 'disabled' : ''}>${ui().icon('heart')}喂一条</button></div>
      <div class="egg-collection-row"><div class="fish-balance"><span class="fish-icon">${ui().icon('heart')}</span><div><strong>已经摸过壳壳 ${Number(state.egg.touches) || 0} 次</strong><small>点一点上方蛋壳，壳壳会跳一跳、转圈圈，或者从蛋壳里跳出来</small></div></div></div>
      <div class="divider"></div><div class="section-head"><div><h3>房间收集</h3><p>既有房间与解锁门槛全部保留，不新增货币</p></div><span class="tiny muted">已解锁 ${state.egg.unlockedRooms.length}/${D.rooms.length}</span></div><div class="room-grid">${rooms}</div>
    </section>`;
  }

  KD.tabs = KD.tabs || {};
  KD.tabs.egg = {
    render(root) {
      clearInterval(idleTimer); idleTimer = null;
      const state = store().state; const today = dom().dateKey();
      // 正向收集达到门槛后自动解锁房间
      let newlyUnlocked = [];
      D.rooms.forEach((r) => { if ((Number(state.egg.totalFish) || 0) >= r.need && !state.egg.unlockedRooms.includes(r.id)) { state.egg.unlockedRooms.push(r.id); newlyUnlocked.push(r.name); } });
      state.egg.stage = stageForGrowth(state.egg.growth); if (newlyUnlocked.length) store().save();
      const eggState = currentEggState(state); const roomId = app().ui.eggRoom && state.egg.unlockedRooms.includes(app().ui.eggRoom) ? app().ui.eggRoom : (state.egg.unlockedRooms[0] || 'sunroom');
      const status = app().statusStrip('egg'); const reduceMotion = !!state.settings.reduceMotion;
      root.innerHTML = `<div class="page egg-page">
        <header class="page-header"><div><div class="page-title-row"><h1>蛋蛋</h1><span class="pill pill-coral">温柔陪伴</span></div><p class="subtitle">壳壳是一只住在日历里的小狗蛋壳，不评分，只陪你慢慢过日子。</p></div><button type="button" class="icon-btn" data-open-settings aria-label="陪伴与提醒设置">${ui().icon('settings')}</button></header>
        ${status}
        <section class="egg-room-card card"><div class="egg-room-title"><div><span class="eyebrow">壳壳的小房间</span><h2>${esc((D.rooms.find((r) => r.id === roomId) || D.rooms[0]).name)}</h2></div><span class="pill ${state.settings.easyMode ? 'pill-teal' : 'pill-coral'}">${state.settings.easyMode ? '轻松陪伴中' : esc(eggState.label)}</span></div>${mascotMarkup(state, eggState, reduceMotion)}<div class="egg-party-row"><button type="button" class="egg-party-btn" data-egg-action="hop">🦘 跳一跳</button><button type="button" class="egg-party-btn" data-egg-action="spin">🌀 转圈圈</button><button type="button" class="egg-party-btn" data-egg-action="out">🐣 跳出蛋壳</button></div><p class="egg-room-note">点一点蛋壳，它会随机跳一跳、转圈圈或从蛋壳里跳出来；也可以点下面的按钮指定动作。状态会在记录、饮水或运动变化后 1 秒内更新。</p></section>
        ${renderReviewCard(state, today)}
        ${renderWeeklyCard(state, today)}
        ${renderProfile(state)}
        <section class="egg-voice-note card-paper"><span>${ui().icon('heart')}</span><p>壳壳不会说“你应该”“你必须”，也不会用体重数字评价你。建议短、具体、可以做，也允许你随时不做。</p></section>
      </div>`;

      const page = root.querySelector('.egg-page'); const strip = page.querySelector('.status-strip'); if (strip) strip.onclick = () => app().openTodayOverview();
      page.querySelector('[data-open-settings]').onclick = () => app().openSettings();
      const ACTION_COPY = {
        hop: ['跳一跳', '嘿咻！跳得高高的～'],
        spin: ['转圈圈', '转呀转，心情也转晴啦～'],
        wiggle: ['晃一晃', '晃晃脑袋，今天也慢慢来。'],
        out: ['跳出蛋壳', '我出来啦！壳壳也想透透气～']
      };
      const noAnim = () => !!state.settings.reduceMotion || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
      let actionTimer = null;
      const spawnHearts = (action) => {
        const stageEl = page.querySelector('.egg-stage');
        if (!stageEl || noAnim()) return;
        const glyphs = action === 'out' ? ['✨', '💛', '🫧', '⭐'] : ['💗', '✨', '⭐', '🌸'];
        for (let i = 0; i < 5; i += 1) {
          const s = document.createElement('span');
          s.className = 'egg-float-heart'; s.textContent = glyphs[i % glyphs.length];
          s.style.left = `${30 + Math.random() * 38}%`;
          s.style.setProperty('--dx', `${Math.round(Math.random() * 80 - 40)}px`);
          s.style.animationDelay = `${i * 60}ms`;
          stageEl.appendChild(s);
          setTimeout(() => s.remove(), 1250);
        }
      };
      const setEggCopy = (labelText, copyText) => {
        const labelEl = page.querySelector('.egg-state-label'); const pEl = page.querySelector('.egg-bubble p');
        if (labelEl) labelEl.textContent = labelText;
        if (pEl) pEl.textContent = copyText;
      };
      const playAction = (action) => {
        const m = page.querySelector('.egg-mascot'); if (!m) return;
        const act = ACTION_COPY[action] ? action : 'hop';
        const cls = act === 'out' ? 'is-split' : `is-${act}`;
        m.classList.remove('is-hop', 'is-spin', 'is-wiggle', 'is-split');
        void m.offsetWidth;
        m.classList.add(cls);
        spawnHearts(act);
        setEggCopy(ACTION_COPY[act][0], ACTION_COPY[act][1]);
        clearTimeout(actionTimer);
        actionTimer = setTimeout(() => {
          m.classList.remove(cls);
          const st = currentEggState(state);
          setEggCopy(st.label, st.copy);
        }, act === 'out' ? 1250 : (act === 'spin' ? 950 : 730));
      };
      const actions = ['hop', 'spin', 'out', 'wiggle'];
      const touchEgg = () => { playAction(actions[Math.floor(Math.random() * actions.length)]); };
      const stage = page.querySelector('[data-egg-stage]'); stage.onclick = touchEgg; stage.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); touchEgg(); } };
      page.querySelectorAll('[data-egg-action]').forEach((btn) => { btn.onclick = (e) => { e.stopPropagation(); playAction(btn.dataset.eggAction); }; });
      if (!noAnim()) {
        idleTimer = setInterval(() => {
          if (!document.body.contains(page) || document.hidden) return;
          if (root.querySelector('.modal-backdrop')) return;
          playAction(Math.random() < 0.55 ? 'wiggle' : 'hop');
        }, 11000);
      }
      const rewrite = page.querySelector('[data-rewrite-review]'); if (rewrite) rewrite.onclick = () => { const cur = state.reviews[today]; if (!cur || (Number(cur.rewriteIndex) || 0) >= 2) return; const nextIdx = (Number(cur.rewriteIndex) || 0) + 1; const next = dom().buildReview(state, today, nextIdx); next.version = (cur.version || 1) + 1; state.reviews[today] = next; store().save(); app().refresh(); ui().toast('换了一种说法，事实和结构都没有改变'); };
      page.querySelector('[data-egg-weekly]').onclick = () => { if (KD.tabs.trends && KD.tabs.trends.openWeeklyReport) KD.tabs.trends.openWeeklyReport(); };
      page.querySelectorAll('[data-room-select]').forEach((btn) => { btn.onclick = () => { const id = btn.dataset.roomSelect; if (!state.egg.unlockedRooms.includes(id)) return; app().ui.eggRoom = id; app().refresh(); }; });
      const feed = page.querySelector('[data-feed-fish]'); if (feed) feed.onclick = () => { if ((Number(state.egg.fish) || 0) <= 0) return; state.egg.fish -= 1; state.egg.growth = Math.min(100, (Number(state.egg.growth) || 0) + 2); state.egg.stage = stageForGrowth(state.egg.growth); state.egg.touches = (Number(state.egg.touches) || 0) + 1; store().save(); app().refresh(); ui().toast('壳壳吃掉一条小鱼干，开心地晃了晃'); };
      if (newlyUnlocked.length) ui().toast(`收集到新的小鱼干，${newlyUnlocked.join('、')}解锁啦`, { duration: 4200 });
    },
    unmount() {
      clearInterval(idleTimer); idleTimer = null;
    }
  };
  KD.tabs.egg.getState = currentEggState;
  KD.tabs.egg.baseState = baseState;
})();
