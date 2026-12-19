(function () {
  'use strict';
  const KD = (window.KD = window.KD || {});
  const dom = () => KD.domain;
  const ui = () => KD.ui;
  const store = () => KD.store;
  const esc = (v) => KD.domain.escapeHTML(v);
  const TABS = [
    { key: 'calendar', label: '日历', icon: 'calendar' },
    { key: 'trends', label: '趋势', icon: 'trends' },
    { key: 'wardrobe', label: '衣橱', icon: 'wardrobe' },
    { key: 'recipes', label: '食谱', icon: 'recipes' },
    { key: 'plan', label: '计划', icon: 'plan' },
    { key: 'egg', label: '蛋蛋', icon: 'egg' }
  ];
  const app = {
    activeTab: 'calendar', ui: {}, lastDay: null, startupAdaptive: null,
    init() {
      store().init();
      if (KD.account) KD.account.init();
      if (KD.sync) KD.sync.init();
      if (KD.auth) KD.auth.init();
      const state = store().state; const today = dom().dateKey();
      this.ui = {
        activeTab: 'calendar', selectedDate: today, calendarMonth: today.slice(0, 7), stickerEdit: null,
        eggTransient: null, trendRange: 7, recipeBatch: 0, recipeCategory: '全部', recipeQuery: '',
        planEditing: false, planDayIndex: 0, openPlanPrefs: false, wardrobeOccasion: '通勤', wardrobeFilter: '全部', eggRoom: (state.egg.unlockedRooms || [])[0] || 'sunroom'
      };
      this.lastDay = today; this.activeTab = 'calendar';
      this.applyPreferences();
      this.startupAdaptive = dom().checkAdaptive(state, today); if (this.startupAdaptive && this.startupAdaptive.applied) store().save();
      this.renderNav(); this.renderPage({ scrollTop: 0 });
      this.setupFloatDrag(); this.setupGlobalEvents();
      if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('./sw.js').catch(() => {});
      requestAnimationFrame(() => this.applyFloatPosition());
      if (this.startupAdaptive && this.startupAdaptive.applied) setTimeout(() => { ui().toast('这两天按原计划有点紧，壳壳把目标放宽了一点，计划页可以查看或撤销', { duration: 5200, tone: 'warm' }); }, 420);
      try { window.dispatchEvent(new CustomEvent('keke-app-ready')); } catch (_) {}
    },
    applyPreferences() {
      const rm = !!(store().state && store().state.settings.reduceMotion);
      document.documentElement.classList.toggle('reduce-motion', rm);
      document.body.classList.toggle('reduce-motion', rm);
      const appEl = document.getElementById('app'); if (appEl) appEl.classList.toggle('reduce-motion', rm);
    },
    renderNav() {
      const nav = document.getElementById('tabbar');
      nav.innerHTML = TABS.map((t) => `<button type="button" class="tab-btn" data-tab="${t.key}" aria-label="${t.label}页" aria-current="page"><span class="tab-icon">${ui().icon(t.icon)}</span><span class="tab-label">${t.label}</span></button>`).join('');
      nav.querySelectorAll('[data-tab]').forEach((btn) => { btn.onclick = () => this.switchTab(btn.dataset.tab); });
      this.updateNav();
    },
    updateNav() {
      document.querySelectorAll('#tabbar [data-tab]').forEach((btn) => { const active = btn.dataset.tab === this.activeTab; btn.classList.toggle('is-active', active); if (active) btn.setAttribute('aria-current', 'page'); else btn.removeAttribute('aria-current'); });
    },
    switchTab(tab, opts = {}) {
      if (!KD.tabs || !KD.tabs[tab]) return;
      if (this.activeTab === tab && !opts.force) { const root = document.getElementById('page-root'); if (root) root.scrollTo({ top: 0, behavior: 'smooth' }); return; }
      const current = KD.tabs[this.activeTab]; if (current && current.unmount) current.unmount();
      if (ui().isModalOpen()) ui().closeModal(true);
      this.ui.stickerEdit = null; this.activeTab = tab; this.ui.activeTab = tab; this.updateNav();
      this.renderPage({ scrollTop: 0 });
    },
    renderPage(opts = {}) {
      const root = document.getElementById('page-root'); const prevScroll = root.scrollTop; const module = KD.tabs[this.activeTab];
      try { module.render(root); }
      catch (err) { console.error('页面渲染失败', err); root.innerHTML = `<div class="page"><div class="card state-empty"><h3>页面刚才没有整理好</h3><p>记录都还在本机，可以切到其他 Tab，或点下面的按钮重新加载。</p><button type="button" class="btn btn-primary" onclick="location.reload()">重新加载</button></div></div>`; }
      this.updateNav(); const tabDef = TABS.find((t) => t.key === this.activeTab); document.title = `${tabDef ? tabDef.label : '日历'} · 壳壳日记`;
      requestAnimationFrame(() => {
        if (typeof opts.scrollTop === 'number') root.scrollTop = opts.scrollTop; else if (opts.keepScroll === true) root.scrollTop = prevScroll;
        if (opts.keepFocus) { const el = root.querySelector(opts.keepFocus); if (el) { el.focus(); if (el.setSelectionRange && el.value) { const len = el.value.length; try { el.setSelectionRange(len, len); } catch (_) {} } } }
      });
    },
    refresh(opts = {}) {
      if (opts.keepScroll == null) opts.keepScroll = true;
      this.renderPage(opts);
    },
    setSelectedDate(date) { if (!date) return; this.ui.selectedDate = date; this.ui.calendarMonth = date.slice(0, 7); },
    goToDate(date, openDetail = false) {
      if (!date) return;
      if (ui().isModalOpen()) ui().closeModal(true);
      const current = KD.tabs[this.activeTab]; if (current && current.unmount) current.unmount();
      this.ui.stickerEdit = null; this.ui.selectedDate = date; this.ui.calendarMonth = date.slice(0, 7); this.activeTab = 'calendar'; this.ui.activeTab = 'calendar'; this.updateNav(); this.renderPage({ scrollTop: 0 });
      setTimeout(() => {
        if (openDetail && KD.meal && KD.meal.openDayDetail) KD.meal.openDayDetail(date);
        else { const panel = document.querySelector('.selected-day-panel'); if (panel) panel.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
      }, 80);
    },

    statusStrip(tab) {
      const state = store().state; const today = dom().dateKey(); const s = dom().daySummary(state, today); const easy = !!state.settings.easyMode; let left = '', right = '', attention = false;
      if (easy) {
        if (tab === 'plan' && state.plan && (state.plan.adjustments || []).some((a) => !a.undone && a.effectiveDate >= today)) { left = '轻松记录中'; right = '有调整'; attention = true; }
        else { left = `轻松记录中 · 今天已贴 ${s.actualCount} 枚`; right = '<span class="easy-badge">数值已收起</span>'; }
      } else if (tab === 'trends') {
        left = `今日${s.hasEstimate ? '约 ' : ''}${s.actualKcal} / 目标 ${s.target.target} kcal`;
        right = `饮水 ${(s.water / 1000).toFixed(2).replace(/0$/, '')} / ${(s.waterGoal / 1000).toFixed(1)} L`;
      } else if (tab === 'wardrobe') {
        left = `今日已贴 ${s.actualCount} 枚贴纸`; right = `今日目标 ${s.target.target} kcal`;
      } else if (tab === 'recipes') {
        const gap = dom().getGap(state, today); left = gap.kcalGap >= 0 ? `今日剩余约 ${gap.kcalGap} kcal` : '今天已经吃得很充实'; right = gap.pGap > 0 ? `蛋白质还差 ${gap.pGap}g` : '蛋白质已够';
      } else if (tab === 'plan') {
        const pending = state.plan && (state.plan.adjustments || []).some((a) => !a.undone && a.effectiveDate >= today);
        if (s.target.source === 'maintenance') { left = `维持估算 ${s.target.target} kcal`; right = '尚未制定计划'; }
        else { left = `今日目标 ${s.target.target} kcal`; right = pending ? '有调整' : `碳 ${s.target.carbs}g · 蛋 ${s.target.protein}g · 脂 ${s.target.fat}g`; attention = pending; }
      } else if (tab === 'egg') {
        const eggState = KD.tabs.egg.getState(state); const map = { daily: '壳壳在陪你', touched: '我在呢', recorded: '刚记录', exercise: '运动完成', exerciseBase: '动过啦', water: '喝够水啦', waterBase: '喝够水啦', over: '吃得饱饱的', night: '夜间休息' };
        left = `今日已贴 ${s.actualCount} 枚贴纸`; right = map[eggState.key] || eggState.label;
      }
      return `<button type="button" class="status-strip" data-open-overview aria-label="打开今日速览"><span class="status-left">${esc(left)}</span><span class="status-right ${attention ? 'attention' : ''}">${right}</span></button>`;
    },

    openTodayOverview() {
      const paint = (panel) => {
        const state = store().state; const today = dom().dateKey(); const s = dom().daySummary(state, today); const easy = !!state.settings.easyMode; const isMaintenance = s.target.source === 'maintenance';
        const pending = s.plannedRecords.slice().sort((a, b) => String(a.createdAt || '').localeCompare(String(b.createdAt || '')));
        const pendingHtml = pending.length ? `<section class="overview-pending"><div class="section-head"><div><h3>待确认预记</h3><p>确认后才计入已摄入，未确认不参与当日状态判断</p></div><span class="pill pill-yellow">${pending.length} 枚</span></div>${pending.map((r) => { const n = dom().calcRecord(r); return `<div class="overview-pending-row"><span>${esc(r.coverEmoji || '🍽️')}</span><div><strong>${esc(KD.DATA.mealMeta[r.meal].label)} · ${esc((r.items || []).map((it) => it.name).slice(0, 3).join(' + '))}</strong><small>${easy ? '营养数值已收起' : `${Math.round(n.kcal)} kcal · 预记不计入已摄入`}</small></div><button type="button" class="btn btn-teal btn-tiny" data-overview-confirm="${esc(r.id)}">${ui().icon('check')}确认已吃</button></div>`; }).join('')}</section>` : '';
        const macros = easy ? '' : `<div class="overview-macro-grid">${[['蛋白质', s.actualP, s.target.protein, 'protein'], ['碳水', s.actualC, s.target.carbs, 'carb'], ['脂肪', s.actualF, s.target.fat, 'fat']].map(([label, val, target, cls]) => `<div class="overview-macro-card ${cls}"><div><span>${label}</span><strong>${val} / ${target}g</strong></div><div class="progress ${cls === 'protein' ? 'teal' : ''}"><span style="width:${dom().clamp(val / Math.max(target, 1) * 100, 0, 100)}%"></span></div><small>${val <= target ? `还剩 ${Math.round((target - val) * 10) / 10}g` : '今天已经吃得比较充实'}</small></div>`).join('')}</div>`;
        const hero = easy
          ? `<div class="overview-hero"><div><span class="eyebrow">${esc(dom().formatDate(today, 'full'))}</span><div class="hero-value">今天已贴 ${s.actualCount} 枚</div><div class="hero-label">数值先收起来，贴纸、餐次、饮水和运动都还在。</div></div><span class="easy-badge">数值已收起</span></div>`
          : `<div class="overview-hero"><div><span class="eyebrow">${esc(dom().formatDate(today, 'full'))}</span><div class="hero-value">${s.actualKcal} <small>/ ${s.target.target} kcal</small></div><div class="hero-label">${s.remaining >= 0 ? `今天还剩约 ${s.remaining} kcal` : `今天已经吃得很充实，超出约 ${Math.abs(s.remaining)} kcal，下一餐按饿不饿来就好`}${s.plannedKcal ? ` · 待确认预记 ${s.plannedKcal} kcal` : ''}</div></div><span class="pill ${isMaintenance ? 'pill-yellow' : 'pill-coral'}">${isMaintenance ? '维持估算' : '当日目标快照'}</span><div class="progress ${s.ratio > 1 ? 'over' : ''}"><span style="width:${dom().clamp(s.ratio * 100, 0, 100)}%"></span></div></div>`;
        const grid = easy
          ? `<div class="overview-grid"><div class="overview-mini"><span class="mini-label">${ui().icon('calendar')}贴纸数量</span><strong>${s.actualCount} 枚</strong></div><div class="overview-mini"><span class="mini-label">${ui().icon('recipes')}实际餐次</span><strong>${new Set(s.actualRecords.map((r) => r.meal)).size} 餐</strong></div><div class="overview-mini"><span class="mini-label">${ui().icon('drop')}饮水</span><strong>${s.water} ml</strong></div><div class="overview-mini"><span class="mini-label">${ui().icon('shoe')}运动时长</span><strong>${s.exerciseMin} 分钟</strong></div></div>`
          : `<div class="overview-grid"><div class="overview-mini"><span class="mini-label">${ui().icon('drop')}饮水</span><strong>${s.water} / ${s.waterGoal} ml</strong></div><div class="overview-mini"><span class="mini-label">${ui().icon('shoe')}运动</span><strong>${s.exerciseMin} 分钟 · 估算 ${s.exerciseKcal} kcal</strong></div><div class="overview-mini"><span class="mini-label">${ui().icon('calendar')}贴纸数量</span><strong>${s.actualCount} 枚</strong></div><div class="overview-mini"><span class="mini-label">${ui().icon('clock')}预记数量</span><strong>${s.plannedCount} 枚</strong></div></div>`;
        panel.querySelector('.modal-body').innerHTML = `<div class="overview-sheet">
          ${hero}${macros}${grid}
          ${isMaintenance ? `<div class="maintenance-note"><span>${ui().icon('leaf')}维持估算，尚未制定计划</span><button type="button" class="link-btn" data-overview-go-plan>去制定一周计划${ui().icon('arrowRight')}</button></div>` : ''}
          ${pendingHtml}
          <div class="overview-mode-row"><div><strong>轻松模式</strong><p>${easy ? '数值先收起来，贴纸和记录都还在。' : '打开后，全应用隐藏热量、宏量营养与占比数值。'}</p></div>${ui().settingSwitch(easy, 'data-overview-easy', '轻松模式')}</div>
          ${easy ? `<div class="overview-mode-row sub"><div><strong>同时隐藏体重</strong><p>默认关闭；体重数值也能一起收起。</p></div>${ui().settingSwitch(!!state.settings.hideWeight, 'data-overview-hide-weight', '同时隐藏体重')}</div>` : `<p class="overview-readonly-note">${ui().icon('lock')}今日速览是只读浮层，不提供记餐入口；补记和记一餐请回到日历。</p>`}
          <div class="overview-actions"><button type="button" class="btn btn-soft" data-overview-calendar>查看日历</button><button type="button" class="btn btn-primary" data-overview-close>关闭</button></div>
        </div>`;
        panel.querySelector('[data-overview-close]').onclick = () => ui().closeModal();
        panel.querySelector('[data-overview-calendar]').onclick = () => { ui().closeModal(true); this.goToDate(today, false); };
        const goPlan = panel.querySelector('[data-overview-go-plan]'); if (goPlan) goPlan.onclick = () => { ui().closeModal(true); this.switchTab('plan'); };
        panel.querySelector('[data-overview-easy]').onclick = () => { const next = !store().state.settings.easyMode; store().setEasyMode(next); this.applyPreferences(); this.refresh(); paint(panel); ui().toast(next ? '数值先收起来，贴纸和记录都还在。' : '数值恢复显示，记录和目标都没有改变。'); };
        const hide = panel.querySelector('[data-overview-hide-weight]'); if (hide) hide.onclick = () => { store().setSetting('hideWeight', !store().state.settings.hideWeight); this.refresh(); paint(panel); };
        panel.querySelectorAll('[data-overview-confirm]').forEach((btn) => { btn.onclick = () => { const rec = store().confirmRecord(btn.dataset.overviewConfirm); if (!rec) return; this.refresh(); this.pulseEgg('recorded'); paint(panel); ui().toast('已确认，这枚贴纸计入今天啦'); }; });
      };
      ui().openModal({ title: '今日速览', eyebrow: '只读 · 今天的记录与目标', className: 'modal-tall modal-overview', content: '<div class="overview-sheet"></div>', onMount: paint });
    },

    pulseEgg(type) {
      const durations = { touched: 2600, recorded: 5000, exercise: 6000, water: 6000 }; const duration = durations[type] || 3000;
      this.ui.eggTransient = { type, until: Date.now() + duration };
      const floatBtn = document.getElementById('egg-float'); if (floatBtn) { floatBtn.classList.remove('is-pulsing'); void floatBtn.offsetWidth; floatBtn.classList.add('is-pulsing'); setTimeout(() => floatBtn.classList.remove('is-pulsing'), 850); }
      if (this.activeTab === 'egg' && !ui().isModalOpen()) this.refresh({ keepScroll: true });
      clearTimeout(this.eggTransientTimer);
      this.eggTransientTimer = setTimeout(() => { if (this.ui.eggTransient && Date.now() >= this.ui.eggTransient.until) { this.ui.eggTransient = null; if (this.activeTab === 'egg' && !ui().isModalOpen()) this.refresh({ keepScroll: true }); } }, duration + 50);
    },
    showFloatBubble(text) {
      if (!text) return;
      let b = document.getElementById('egg-float-bubble');
      if (!b) { b = document.createElement('div'); b.id = 'egg-float-bubble'; b.className = 'egg-float-bubble'; b.setAttribute('aria-hidden', 'true'); document.body.appendChild(b); }
      b.textContent = text;
      const btn = document.getElementById('egg-float');
      if (btn) {
        const r = btn.getBoundingClientRect(); const bw = 210;
        const left = Math.min(window.innerWidth - bw - 10, Math.max(10, r.left + r.width / 2 - bw / 2));
        b.style.left = `${left}px`; b.style.width = `${bw}px`; b.style.top = `${Math.max(10, r.top - 46)}px`;
      }
      b.classList.add('is-show');
      clearTimeout(this.floatBubbleTimer);
      this.floatBubbleTimer = setTimeout(() => b.classList.remove('is-show'), 1800);
    },
    evaluateAdaptive() {
      const res = dom().checkAdaptive(store().state, dom().dateKey());
      if (res && res.applied) { store().save(); ui().toast(res.adjustment.increase > 0 ? '这两天按原计划有点紧，壳壳把目标放宽了一点，计划页可以查看或撤销' : '壳壳把餐单换得更方便了一点，计划页可以查看或撤销', { duration: 5200, tone: 'warm' }); }
      return res || { applied: false };
    },
    afterMealSaved(record, message) {
      this.ui.stickerEdit = null; this.refresh(); const adj = this.evaluateAdaptive();
      if (record && record.status === 'actual') this.pulseEgg('recorded');
      if (!adj.applied) ui().toast(message || '这一餐贴好了');
      ui().announce(record && record.status === 'planned' ? '预记贴纸已经保存，不计入已摄入' : '餐食和贴纸已保存，已计入当日记录');
    },
    enterStickerEdit(date, stickerId) {
      if (KD.tabs.calendar && KD.tabs.calendar.enterStickerEdit) KD.tabs.calendar.enterStickerEdit(date, stickerId);
    },

    resetRuntimeState(tab = 'calendar') {
      const state = store().state; const today = dom().dateKey(); const oldManualTab = this.activeTab;
      if (KD.tabs[oldManualTab] && KD.tabs[oldManualTab].unmount) KD.tabs[oldManualTab].unmount();
      this.ui = { activeTab: tab, selectedDate: today, calendarMonth: today.slice(0, 7), stickerEdit: null, eggTransient: null, trendRange: 7, recipeBatch: 0, recipeCategory: '全部', recipeQuery: '', planEditing: false, planDayIndex: 0, openPlanPrefs: false, wardrobeOccasion: '通勤', wardrobeFilter: '全部', eggRoom: (state.egg.unlockedRooms || [])[0] || 'sunroom' };
      this.activeTab = tab; this.lastDay = today; this.applyPreferences(); this.updateNav(); this.renderPage({ scrollTop: 0 }); requestAnimationFrame(() => this.applyFloatPosition());
    },

    openSettings() {
      const paint = (panel) => {
        const state = store().state; const s = state.settings; const easy = !!s.easyMode;
        const synced = !!(KD.auth && KD.auth.state && KD.auth.state.user && KD.auth.state.status !== 'anonymous');
        panel.querySelector('.modal-body').innerHTML = `<div class="settings-modal">
          <section class="settings-section" data-account-section>${KD.account ? KD.account.settingsSectionContent() : ''}</section>
          <section class="settings-section"><div class="settings-section-title">${ui().icon('sparkles')}显示偏好</div>
            <div class="setting-row"><div><strong>轻松模式</strong><p>全应用隐藏热量、宏量营养数值与供能占比；贴纸、克数、饮水、运动记录继续可用。</p></div>${ui().settingSwitch(easy, 'data-setting-easy', '轻松模式')}</div>
            <div class="setting-row sub ${easy ? '' : 'is-disabled'}"><div><strong>同时隐藏体重</strong><p>${easy ? '体重数值与体重趋势图一并收起；关闭轻松模式时自动恢复。' : '开启轻松模式后，可以选择把体重数值也一起收起。'}</p></div>${ui().settingSwitch(easy && !!s.hideWeight, `data-setting-hide-weight ${easy ? '' : 'disabled'}`, '同时隐藏体重')}</div>
          </section>
          <section class="settings-section"><div class="settings-section-title">${ui().icon('heart')}陪伴与提醒</div>
            <div class="setting-row"><div><strong>每日复盘提醒</strong><p>21:00 后提醒“壳壳把今天的复盘放在房间里了”；关闭后卡片仍会生成。</p></div>${ui().settingSwitch(!!s.reviewNotify, 'data-setting-review', '每日复盘提醒')}</div>
            <div class="setting-row"><div><strong>周报 / 月报轻提示</strong><p>周报与月报由本地模板自动生成，不自动发布到外部平台。</p></div>${ui().settingSwitch(!!s.weeklyNotify, 'data-setting-weekly', '周报轻提示')}</div>
            <div class="setting-row"><div><strong>减少动态效果</strong><p>壳壳、贴纸与页面切换动效降级为静态或淡入淡出。</p></div>${ui().settingSwitch(!!s.reduceMotion, 'data-setting-motion', '减少动态效果')}</div>
            <div class="setting-row"><div><strong>预记到点提醒</strong><p>预记提醒默认关闭；仅在创建预记时主动打开才会提醒一次。</p></div>${ui().settingSwitch(!!s.plannedReminders, 'data-setting-planned', '预记到点提醒')}</div>
            <div class="helper-banner warm">${ui().icon('sparkles')}<span>提醒开关只保存偏好：不会主动请求系统通知权限，也不会发送外部消息。</span></div>
          </section>
          <section class="settings-section"><div class="settings-section-title">${ui().icon('lock')}隐私与数据</div>
            <div class="setting-row static"><div><strong>数据位置</strong><p>${synced ? '未登录时只保存在本机；登录后餐食、计划与体重等会按账号同步到云端。体型照片仅在开启「体型照片云同步」后上传。' : '当前未登录，餐食、体型照片、体重、围度与全部记录只保存在此浏览器的本机存储中；登录后可按账号同步。'}</p></div><span class="pill pill-teal">${synced ? '本机 + 云端' : '仅本机'}</span></div>
            <div class="setting-row static"><div><strong>体型照片云同步</strong><p>${s.bodyCloudSync ? '已开启：体型打卡与对比照片会随账号同步；关闭后会从云端删除照片副本，本机照片保留。' : '默认关闭：只同步文字与数值，体型照片只保留在本机。'}</p></div><span class="pill ${s.bodyCloudSync ? 'pill-yellow' : 'pill-outline'}">${s.bodyCloudSync ? '已开启' : '已关闭'}</span></div>
            <div class="settings-data-actions"><button type="button" class="btn btn-soft btn-small" data-reset-demo>${ui().icon('sparkles')}恢复演示数据</button><button type="button" class="btn btn-danger-soft btn-small" data-reset-fresh>${ui().icon('trash')}清空为全新用户</button></div>
          </section>
          <section class="settings-about"><div class="settings-about-egg"><img class="pet-mini" src="assets/pet.png" alt=""></div><div><strong>壳壳日记 · V1.0</strong><p>把每一餐贴成手账，让数据有温度，让陪伴有分寸。</p><small>6 个 Tab 原位增强 · 本地优先 · 离线可用 · 可选账号同步</small></div></section>
        </div>`;
        const refreshAndPaint = () => { this.applyPreferences(); this.refresh(); paint(panel); };
        panel.querySelector('[data-setting-easy]').onclick = () => { const next = !store().state.settings.easyMode; store().setEasyMode(next); refreshAndPaint(); ui().toast(next ? '数值先收起来，贴纸和记录都还在。' : '数值恢复显示，记录和目标都没有改变。'); };
        const hide = panel.querySelector('[data-setting-hide-weight]'); if (hide) hide.onclick = () => { if (!store().state.settings.easyMode) { ui().toast('开启轻松模式后，也可以把体重一起收起'); return; } store().setSetting('hideWeight', !store().state.settings.hideWeight); refreshAndPaint(); };
        const bindToggle = (selector, key, messageOn, messageOff) => { const btn = panel.querySelector(selector); if (btn) btn.onclick = () => { const next = !store().state.settings[key]; store().setSetting(key, next); refreshAndPaint(); if (next && messageOn) ui().toast(messageOn); else if (!next && messageOff) ui().toast(messageOff); }; };
        bindToggle('[data-setting-review]', 'reviewNotify', '每日复盘提醒已开启（本地偏好）', '每日复盘提醒已关闭，21:00 后卡片仍会生成');
        bindToggle('[data-setting-weekly]', 'weeklyNotify', '周报 / 月报轻提示已开启', '周报 / 月报轻提示已关闭');
        bindToggle('[data-setting-motion]', 'reduceMotion', '已减少动态效果', '动效已恢复');
        bindToggle('[data-setting-planned]', 'plannedReminders', '预记提醒默认开启（本地偏好）', '预记到点提醒已关闭');
        const syncResetWarning = synced ? ' 已登录账号时，这次重置会同步到云端并影响其他设备；只想重置本机请先退出登录。' : '';
        panel.querySelector('[data-reset-demo]').onclick = async () => { const ok = await ui().confirm({ title: '恢复演示数据', message: '会覆盖当前本机上的所有记录，并恢复为带示例计划、贴纸与体型打卡的演示状态。', detail: `这个操作无法撤销。${syncResetWarning}`, confirmText: '恢复演示数据', cancelText: '先不恢复', danger: true }); if (!ok) { this.openSettings(); return; } store().resetDemo(); ui().closeModal(true); this.resetRuntimeState('calendar'); ui().toast('演示数据已经恢复'); };
        panel.querySelector('[data-reset-fresh]').onclick = async () => { const ok = await ui().confirm({ title: '清空为全新用户', message: '会删除当前本机上的计划、餐食、饮水、运动、复盘和体型打卡，只保留基础衣橱与默认设置。', detail: `这个操作无法撤销。新用户会先使用“维持估算”，并可从计划页制定一周计划。${syncResetWarning}`, confirmText: '清空并重新开始', cancelText: '先不清空', danger: true }); if (!ok) { this.openSettings(); return; } store().resetFresh(); ui().closeModal(true); this.resetRuntimeState('calendar'); ui().toast('已经准备好一份空白手账，慢慢来就好'); };
      };
      ui().openModal({ title: '设置与隐私', eyebrow: '显示 · 陪伴 · 隐私', className: 'modal-tall modal-settings', content: '<div class="settings-modal"></div>', onMount: paint });
    },

    setupFloatDrag() {
      const btn = document.getElementById('egg-float'); const appEl = document.getElementById('app'); if (!btn || !appEl) return;
      let drag = null; let suppressClick = 0;
      const floatLines = ['我在呢～', '今天想吃什么呀？', '点我，我会跳给你看！', '记得喝水呀～', '陪我玩一会儿嘛～'];
      const activate = () => { if (Date.now() < suppressClick) return; const wasEgg = this.activeTab === 'egg'; this.switchTab('egg'); setTimeout(() => this.pulseEgg('touched'), wasEgg ? 0 : 40); this.showFloatBubble(floatLines[Math.floor(Math.random() * floatLines.length)]); };
      btn.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        const appRect = appEl.getBoundingClientRect(); const btnRect = btn.getBoundingClientRect();
        drag = { id: e.pointerId, startX: e.clientX, startY: e.clientY, origLeft: btnRect.left - appRect.left, origTop: btnRect.top - appRect.top, width: btnRect.width, height: btnRect.height, appW: appRect.width, appH: appRect.height, moved: false, left: btnRect.left - appRect.left, top: btnRect.top - appRect.top };
        try { btn.setPointerCapture(e.pointerId); } catch (_) {}
        e.preventDefault();
      });
      btn.addEventListener('pointermove', (e) => {
        if (!drag || e.pointerId !== drag.id) return; const dx = e.clientX - drag.startX, dy = e.clientY - drag.startY;
        if (!drag.moved && Math.hypot(dx, dy) > 5) { drag.moved = true; btn.classList.add('is-dragging'); }
        if (!drag.moved) return;
        const maxTop = Math.max(8, drag.appH - 56 - drag.height - 8); drag.top = dom().clamp(drag.origTop + dy, 8, maxTop); drag.left = dom().clamp(drag.origLeft + dx, 4, drag.appW - drag.width - 4);
        btn.style.left = `${drag.left}px`; btn.style.top = `${drag.top}px`; btn.style.right = 'auto'; btn.style.bottom = 'auto';
      });
      const finish = (e) => {
        if (!drag || (e.pointerId != null && e.pointerId !== drag.id)) return;
        const d = drag; drag = null; btn.classList.remove('is-dragging');
        if (!d.moved) { activate(); return; }
        suppressClick = Date.now() + 300; const side = (d.left + d.width / 2) < d.appW / 2 ? 'left' : 'right'; const left = side === 'left' ? 6 : d.appW - d.width - 6; btn.style.left = `${left}px`; btn.style.top = `${d.top}px`; btn.style.right = 'auto'; btn.style.bottom = 'auto';
        store().setSetting('eggFloat', { top: Math.round(d.top), side });
      };
      btn.addEventListener('pointerup', finish); btn.addEventListener('pointercancel', finish);
      btn.addEventListener('click', (e) => { if (e.detail === 0) activate(); });
      btn.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activate(); } });
    },
    applyFloatPosition() {
      const btn = document.getElementById('egg-float'); const appEl = document.getElementById('app'); if (!btn || !appEl) return; const saved = store().state.settings.eggFloat;
      if (!saved) { btn.style.left = ''; btn.style.top = ''; btn.style.right = ''; btn.style.bottom = ''; return; }
      const maxTop = Math.max(8, appEl.clientHeight - 56 - btn.offsetHeight - 8); const top = dom().clamp(Number(saved.top) || 0, 8, maxTop); const left = saved.side === 'left' ? 6 : appEl.clientWidth - btn.offsetWidth - 6;
      btn.style.bottom = 'auto'; btn.style.right = 'auto'; btn.style.top = `${top}px`; btn.style.left = `${left}px`;
    },
    setupGlobalEvents() {
      window.addEventListener('keke-save-error', () => { const now = Date.now(); if (now - (this.ui.lastStorageErrorAt || 0) < 5000) return; this.ui.lastStorageErrorAt = now; ui().toast('本机存储空间不足，这次改动可能没有保存。可以先删除几张旧照片后再试', { duration: 5600, tone: 'warm' }); });
      window.addEventListener('resize', () => this.applyFloatPosition());
      window.addEventListener('online', () => ui().toast('网络回来了，AI 识别可以重新使用'));
      window.addEventListener('offline', () => ui().toast('现在离线也能拍照记餐、手动搜索和编辑，记录会保存在本机', { duration: 4200 }));
      window.addEventListener('beforeunload', () => { try { store().save(true); } catch (_) {} });
      window.addEventListener('error', () => { try { ui().toast('刚才有点小状况，你的记录仍保存在本机'); } catch (_) {} });
      setInterval(() => {
        const today = dom().dateKey(); const now = new Date();
        if (today !== this.lastDay) { this.lastDay = today; this.ui.selectedDate = today; this.ui.calendarMonth = today.slice(0, 7); this.evaluateAdaptive(); if (!ui().isModalOpen()) this.refresh({ scrollTop: 0 }); }
        else if (this.activeTab === 'egg' && !ui().isModalOpen()) this.refresh({ keepScroll: true });
        const dot = document.getElementById('egg-float'); if (dot) dot.classList.remove('has-dot');
      }, 30000);
    }
  };

  KD.app = app;
  try { app.init(); }
  catch (err) {
    console.error('应用初始化失败', err); const root = document.getElementById('page-root'); if (root) root.innerHTML = '<div class="page"><div class="card state-empty"><h3>壳壳日记没有成功打开</h3><p>请刷新页面重试。问题信息已输出到控制台。</p><button type="button" class="btn btn-primary" onclick="location.reload()">重新加载</button></div></div>';
  }
})();
