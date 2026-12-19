(function () {
  'use strict';
  const KD = (window.KD = window.KD || {});
  const D = KD.DATA;
  const dom = () => KD.domain;
  const ui = () => KD.ui;
  const store = () => KD.store;
  const esc = (v) => KD.domain.escapeHTML(v);
  const mealOrder = { breakfast: 0, lunch: 1, snack: 2, dinner: 3 };

  const AI_TEMPLATES = [
    { key: 'rice_bowl', match: /(饭|盖饭|便当|盒饭|炒饭|bowl|rice)/i, items: [['rice', 160, 0.92], ['chicken_breast', 100, 0.84], ['broccoli', 100, 0.82]], oil: 8, emoji: '🍱' },
    { key: 'home_meal', match: /(家常|中餐|番茄|炒蛋|晚饭|午餐|dinner|lunch)/i, items: [['rice', 150, 0.91], ['tomato_egg', 170, 0.56], ['stir_fry_greens', 100, 0.83]], oil: 10, emoji: '🍳' },
    { key: 'light_bowl', match: /(沙拉|轻食|蔬菜|salad|healthy)/i, items: [['lettuce', 90, 0.9], ['cucumber', 100, 0.88], ['corn', 100, 0.83], ['chicken_breast', 110, 0.8]], oil: 3, emoji: '🥗' },
    { key: 'breakfast', match: /(早餐|面包|鸡蛋|牛奶|breakfast|toast)/i, items: [['whole_bread', 70, 0.9], ['egg', 50, 0.88], ['milk', 200, 0.86]], oil: 0, emoji: '🍳' },
    { key: 'milk_tea', match: /(奶茶|饮品|饮料|茶|milk.?tea|drink)/i, items: [['milk_tea', 450, 0.76]], oil: 0, emoji: '🧋' },
    { key: 'wrap', match: /(面|卷|三明治|面点|noodle|wrap|sandwich)/i, items: [['mantou', 100, 0.76], ['lean_beef', 100, 0.82], ['bokchoy', 150, 0.79]], oil: 8, emoji: '🥙' },
    { key: 'fruit_yogurt', match: /(水果|酸奶|燕麦|fruit|yogurt)/i, items: [['yogurt', 150, 0.88], ['apple', 150, 0.85], ['almonds', 10, 0.8]], oil: 0, emoji: '🥣' }
  ];

  function normalizeDraft(draft) {
    draft.items = draft.items || []; draft.oil = Number(draft.oil) || 0; draft.photo = draft.photo || null;
    draft.coverEmoji = draft.coverEmoji || '🍽️'; draft.coverColor = draft.coverColor || '#f2c8b5';
    draft.planned = !!draft.planned; draft.reminder = !!draft.reminder; draft.rotation = draft.rotation == null ? -2 : draft.rotation;
    return draft;
  }
  function recordFromDraft(draft) {
    return { date: draft.date, meal: draft.meal, status: draft.planned ? 'planned' : 'actual', items: draft.items, oil: Number(draft.oil) || 0, photo: draft.photo, coverEmoji: draft.coverEmoji, coverColor: draft.coverColor, sticker: { rotation: draft.rotation || -2 } };
  }
  function draftNutrition(draft) { return dom().calcRecord(recordFromDraft(draft)); }
  function isFutureDate(date) { return date > dom().dateKey(); }
  function derivePlanned(date, requested) { return date > dom().dateKey() || (date === dom().dateKey() && !!requested); }

  function recognizeByTemplate(draft, fileName = '', attempt = 0) {
    const lower = String(fileName || '');
    let tmpl = AI_TEMPLATES.find((t) => t.match.test(lower));
    if (!tmpl) tmpl = AI_TEMPLATES[(attempt + lower.length + (draft.photo ? draft.photo.length : 0)) % AI_TEMPLATES.length];
    if (attempt > 0 && tmpl.key !== 'milk_tea') {
      const idx = AI_TEMPLATES.findIndex((t) => t.key === tmpl.key);
      tmpl = AI_TEMPLATES[(idx + attempt) % (AI_TEMPLATES.length - 1)];
    }
    const items = tmpl.items.map(([foodId, grams, confidence]) => {
      const f = dom().getFood(foodId);
      return { foodId, name: f.name, grams, estimated: true, spread: 0.12, confidence, emoji: f.emoji };
    });
    draft.items = items; draft.oil = Number(tmpl.oil) || 0; draft.coverEmoji = tmpl.emoji; draft.coverColor = (dom().getFood(items[0].foodId).color || '#f2c8b5');
    draft.aiDone = true; draft.aiFailed = false; draft.aiTemplate = tmpl.key; draft.lowConfidence = items.some((it) => it.confidence < 0.6);
    return draft;
  }

  function rangeOrExact(n, low, high, unit = '', easy = false, prefix = '') {
    if (easy) return '';
    const lo = Math.round(Number(low) || 0), hi = Math.round(Number(high) || 0);
    if (hi > lo) return `${prefix}约 ${lo}${unit} 至 ${hi}${unit}`;
    return `${prefix}${lo}${unit}`;
  }

  function renderDraftSummary(draft, n, domType) {
    const easy = !!store().state.settings.easyMode;
    if (easy) return `<div class="draft-easy-note"><span class="easy-badge">轻松模式中</span><p>数值先收起来，贴纸和记录都还在。这一餐仍会按后台规则记录与计算。</p></div>`;
    const range = n.hasEstimate;
    return `<div class="draft-summary-grid">
      <div class="draft-summary-main"><span>本餐合计</span><strong>${range ? `约 ${n.low} 至 ${n.high}` : Math.round(n.kcal)} <small>kcal</small></strong>${range ? '<em>含 AI 估算</em>' : ''}</div>
      <div class="draft-summary-macros">
        <span>蛋白质 ${range ? `${Math.round(n.pLow)}–${Math.round(n.pHigh)}` : n.p}g</span>
        <span>碳水 ${range ? `${Math.round(n.cLow)}–${Math.round(n.cHigh)}` : n.c}g</span>
        <span>脂肪 ${range ? `${Math.round(n.fLow)}–${Math.round(n.fHigh)}` : n.f}g</span>
      </div>
      <div class="draft-dominant"><i style="background:${domType.color}"></i>${esc(domType.label)} · 贴纸会随营养构成换边缘颜色</div>
    </div>`;
  }

  function candidatesFor(item) {
    const ids = ['tomato_egg', 'stir_fry_greens', 'mapo_tofu', 'chicken_breast', 'tofu'];
    return ids.filter((id) => id !== item.foodId).slice(0, 3).map((id) => dom().getFood(id)).filter(Boolean);
  }

  function renderDraftItem(item, idx, easy) {
    const n = dom().itemNutrition(item); const spread = item.estimated ? (Number(item.spread) || 0.12) : 0; const food = item.foodId ? dom().getFood(item.foodId) : null;
    const low = item.estimated ? `${Math.round(n.kcal * (1 - spread))}–${Math.round(n.kcal * (1 + spread))}` : `${Math.round(n.kcal)}`;
    const macro = (v) => item.estimated ? `${Math.max(0, Math.round(v * (1 - spread) * 10) / 10)}–${Math.round(v * (1 + spread) * 10) / 10}g` : `${Math.round(v * 10) / 10}g`;
    const lowConf = item.estimated && Number(item.confidence) < 0.6;
    return `<div class="draft-item ${lowConf ? 'is-low-confidence' : ''}" data-draft-item="${idx}">
      <div class="draft-item-top">
        <span class="draft-item-emoji">${esc(item.emoji || (food && food.emoji) || '🍽️')}</span>
        <div class="draft-item-name"><strong>${esc(item.name)}</strong><span>${item.estimated ? '<em class="ai-tag">AI 估算</em>只作参考' : '<em class="db-tag">食物库</em>按数据库值计算'}</span></div>
        <button class="icon-btn small plain" type="button" data-remove-item="${idx}" aria-label="移除${esc(item.name)}">${ui().icon('close')}</button>
      </div>
      ${lowConf ? `<div class="confidence-note"><span>置信度 ${Math.round(Number(item.confidence) * 100)}%，帮我确认一下</span><div class="chip-row">${candidatesFor(item).map((f) => `<button type="button" class="chip tiny-chip" data-candidate="${esc(f.id)}" data-item-index="${idx}">${esc(f.emoji)} ${esc(f.name)}</button>`).join('')}</div></div>` : ''}
      <div class="draft-item-controls">
        <label class="grams-field"><span>克数</span><input class="input" type="number" inputmode="numeric" min="1" max="2000" step="5" value="${Math.round(Number(item.grams) || 0)}" data-item-grams="${idx}" aria-label="${esc(item.name)}克数"><em>g</em></label>
        <div class="draft-item-nutrition">${easy ? '<span class="muted">数值已收起</span>' : `<strong>${low} kcal</strong><span>蛋 ${macro(n.p)} · 碳 ${macro(n.c)} · 脂 ${macro(n.f)}</span>`}</div>
      </div>
    </div>`;
  }

  function renderPicker(draft, panelData) {
    const easy = !!store().state.settings.easyMode;
    const picker = draft.picker; const query = String(picker.q || '').trim().toLowerCase();
    const categories = ['全部', '主食', '肉蛋奶', '豆制品', '蔬菜', '水果', '家常菜', '便利店', '饮品', '奶茶', '零食'];
    const form = (store().state.plan && store().state.plan.form) || {};
    const foods = D.foods.filter((f) => {
      if (picker.category && picker.category !== '全部' && f.category !== picker.category) return false;
      if (!query) return true;
      return [f.name, ...(f.aliases || []), f.category].join(' ').toLowerCase().includes(query);
    }).slice(0, 32);
    return `<div class="food-picker">
      <div class="picker-head"><button type="button" class="link-btn" data-picker-back>${ui().icon('chevronLeft')}返回</button><span>${picker.index != null ? '替换这一项' : '手动选食物'}</span></div>
      ${picker.failed ? `<div class="helper-banner warm">${ui().icon('sparkles')}<span>这次没认出来，先手动选一选。照片和贴纸都会保留，不影响保存。</span></div>` : ''}
      <div class="search-box">${ui().icon('search')}<input type="search" id="picker-search" placeholder="搜番茄、米饭、鸡胸肉…" value="${esc(picker.q || '')}" autocomplete="off" aria-label="搜索食物"></div>
      <div class="picker-cats chip-row" id="picker-cats">${categories.map((c) => `<button type="button" class="chip tiny-chip ${c === picker.category ? 'is-selected' : ''}" data-picker-cat="${esc(c)}">${esc(c)}</button>`).join('')}</div>
      <div class="picker-results" id="picker-results">${renderPickerResults(foods, easy, form)}</div>
    </div>`;
  }

  function renderPickerResults(foods, easy, form) {
    if (!foods.length) return `<div class="state-empty small-empty">${ui().icon('search')}<p>没有找到，换个常见叫法试试。</p></div>`;
    return foods.map((f) => {
      const allergenWarn = !dom().allergenAllowed(f, form || {});
      return `<button type="button" class="food-result" data-pick-food="${esc(f.id)}">
        <span class="food-result-emoji">${esc(f.emoji)}</span>
        <span class="food-result-main"><strong>${esc(f.name)}</strong><small>${esc(f.category)} · ${esc(f.servings && f.servings[0] || '100g')}${allergenWarn ? ' · 含过敏原' : ''}</small></span>
        <span class="food-result-kcal">${easy ? '<small>已收起</small>' : `<strong>${Math.round(f.kcal)}</strong><small>kcal/100g</small>`}</span>
      </button>`;
    }).join('');
  }

  function renderAddMealBody(draft) {
    normalizeDraft(draft);
    const easy = !!store().state.settings.easyMode;
    const today = dom().dateKey(); const maxDate = dom().addDays(today, 7); const n = draftNutrition(draft); const domType = dom().dominantType(n);
    if (draft.picker) return renderPicker(draft);

    const photoBox = draft.photo
      ? `<div class="photo-selected"><img src="${esc(draft.photo)}" alt="本餐照片预览"><div><strong>照片已经裁成方形贴纸</strong><p>图片保存在本机；登录账号后会随日记同步，不会公开发布或自动分享。</p></div><button type="button" class="btn btn-soft btn-small" data-replace-photo>换一张</button></div>`
      : `<div class="photo-empty">
          <div class="photo-empty-art">${ui().icon('camera')}<span>把这一餐拍下来</span><small>不选照片也可以，会使用手绘食物图标作为贴纸</small></div>
          <div class="photo-actions"><label class="btn btn-primary btn-small photo-label">${ui().icon('camera')}拍照<input type="file" accept="image/*" capture="environment" data-photo-input hidden></label><label class="btn btn-soft btn-small photo-label">从相册选<input type="file" accept="image/*" data-photo-input hidden></label></div>
        </div>`;

    const aiBox = draft.recognizing
      ? `<div class="ai-loading"><span class="skeleton-line"></span><span class="skeleton-line short"></span><p>壳壳正在看看这份餐，照片贴纸已经准备好啦…</p></div>`
      : draft.aiFailed ? `<div class="helper-banner warm">${ui().icon('search')}<div><strong>这次没认出来，先手动选一选</strong><p>没有网络或识别超时都不会影响记录，点下面直接打开食物搜索。</p></div></div><button type="button" class="btn btn-outline btn-small btn-block" data-open-picker>手动选一选</button>`
      : draft.aiDone ? `<div class="ai-status"><span class="pill pill-teal">AI 估算 · 只作参考</span><p>识别结果不会自动保存，确认后才会贴到日历。</p><div><button type="button" class="link-btn" data-re-recognize>重新识别</button><button type="button" class="link-btn" data-open-picker>手动添加</button></div></div>` : '';

    const itemsHtml = draft.items.length
      ? `<div class="draft-items">${draft.items.map((it, idx) => renderDraftItem(it, idx, easy)).join('')}</div>`
      : (!draft.recognizing ? `<button type="button" class="manual-empty-btn" data-open-picker>${ui().icon('search')}<span><strong>手动搜索食物</strong><small>选数据库里的食物和克数，按明确数值计算</small></span>${ui().icon('chevronRight')}</button>` : '');

    const oilNeeded = dom().needsOil(draft.items);
    const oilBox = oilNeeded ? `<section class="draft-section oil-section">
      <div class="draft-section-head"><div><h3>本餐用油</h3><p>1 瓷勺约 10g，调整会替换菜品基准用油</p></div><strong><span id="oil-value">${Math.round(draft.oil)}</span><small>g</small></strong></div>
      <input id="oil-slider" type="range" min="0" max="30" step="1" value="${Math.round(draft.oil)}" aria-label="本餐用油量">
      <div class="oil-ticks">${[['不加油', 0], ['少油', 5], ['常规', 10], ['外食', 20]].map(([label, val]) => `<button type="button" class="oil-tick ${Number(draft.oil) === val ? 'is-active' : ''}" data-oil-quick="${val}"><strong>${label}</strong><small>${val}g</small></button>`).join('')}</div>
      <p class="oil-extra" id="oil-extra">${easy ? '只显示克数与油量刻度，营养数值已收起。' : `每增加 1g 油，脂肪 +1g、热量 +9 kcal；本餐用油约贡献 ${Math.round(Number(draft.oil) * 9)} kcal。`}</p>
    </section>` : '';

    const dateMax = maxDate; const mealButtons = Object.keys(D.mealMeta).map((k) => `<button type="button" class="chip tiny-chip ${draft.meal === k ? 'is-selected' : ''}" data-draft-meal="${k}">${D.mealMeta[k].icon} ${D.mealMeta[k].label}</button>`).join('');
    const plannedForced = isFutureDate(draft.date);
    const statusHtml = draft.editing ? '' : (plannedForced ? `<div class="helper-banner warm">${ui().icon('clock')}<span>未来日期会保存为预记：虚线贴纸 + 小时钟，不计入已摄入，到日期后可以确认已吃。</span></div>` : `<div class="segmented wide draft-status-seg"><button type="button" class="${!draft.planned ? 'is-active' : ''}" data-draft-status="actual">已经吃了</button><button type="button" class="${draft.planned ? 'is-active' : ''}" data-draft-status="planned">先预记</button></div>`);
    const reminderHtml = derivePlanned(draft.date, draft.planned) ? `<label class="check-row"><input type="checkbox" data-draft-reminder ${draft.reminder ? 'checked' : ''}><span><strong>到点提醒我</strong><small>默认关闭，只在该餐次时间提醒一次，不会重复催促</small></span></label>` : '';

    return `<div class="add-meal-body">
      <section class="draft-hero card-warm">
        <div class="draft-sticker-slot">${draft.items.length || draft.photo ? ui().stickerArt(recordFromDraft(draft), { attrs: 'data-draft-sticker' }) : `<div class="sticker-placeholder">${ui().icon('camera')}<span>贴纸预览</span></div>`}</div>
        <div class="draft-hero-copy"><span class="eyebrow">${draft.editing ? '修改贴纸' : '手账新贴纸'}</span><h3>${esc(dom().formatDate(draft.date, 'short'))} · ${esc(D.mealMeta[draft.meal].label)}</h3><p>${derivePlanned(draft.date, draft.planned) ? '待确认预记 · 不计入已摄入' : '实际已吃 · 保存后计入当日'}</p><div class="draft-hero-badges"><span class="pill ${easy ? 'pill-teal' : 'pill-coral'}">${easy ? '轻松记录中' : `${n.hasEstimate ? '约 ' : ''}${n.hasEstimate ? Math.round(n.kcal) : Math.round(n.kcal)} kcal`}</span><span class="pill">${esc(domType.label)}</span></div></div>
      </section>
      ${photoBox}
      ${aiBox}
      <section class="draft-section"><div class="draft-section-head"><div><h3>这一餐吃了什么</h3><p>克数、条目和用油都可以改，确认后才会保存</p></div><button type="button" class="link-btn" data-open-picker>${ui().icon('plus')}添加</button></div>${itemsHtml}</section>
      <section class="draft-section"><div class="draft-section-head"><div><h3>餐次与日期</h3><p>补记选过去，预记选今天稍后或未来 7 天</p></div></div><div class="chip-row">${mealButtons}</div><div class="draft-date-row"><label class="field"><span class="field-label">日期</span><input class="input" type="date" value="${esc(draft.date)}" max="${dateMax}" data-draft-date></label></div>${statusHtml}</section>
      ${oilBox}
      ${reminderHtml}
      <section class="draft-final-summary" id="draft-final-summary">${renderDraftSummary(draft, n, domType)}</section>
      <div class="draft-actions"><button type="button" class="btn btn-ghost" data-draft-cancel>先不保存</button><button type="button" class="btn btn-primary" data-save-draft ${(!draft.items.length || draft.recognizing) ? 'disabled' : ''}>${ui().icon('check')}${draft.editing ? '保存修改' : (derivePlanned(draft.date, draft.planned) ? '保存预记贴纸' : '保存贴纸')}</button></div>
    </div>`;
  }

  function refreshDraftVisuals(panel, draft) {
    const easy = !!store().state.settings.easyMode; const n = draftNutrition(draft); const domType = dom().dominantType(n);
    const slot = panel.querySelector('.draft-sticker-slot');
    if (slot) slot.innerHTML = (draft.items.length || draft.photo) ? ui().stickerArt(recordFromDraft(draft), { attrs: 'data-draft-sticker' }) : `<div class="sticker-placeholder">${ui().icon('camera')}<span>贴纸预览</span></div>`;
    const badges = panel.querySelector('.draft-hero-badges');
    if (badges) badges.innerHTML = `<span class="pill ${easy ? 'pill-teal' : 'pill-coral'}">${easy ? '轻松记录中' : `${n.hasEstimate ? '约 ' : ''}${Math.round(n.kcal)} kcal`}</span><span class="pill">${esc(domType.label)}</span>`;
    const summary = panel.querySelector('#draft-final-summary');
    if (summary) summary.innerHTML = renderDraftSummary(draft, n, domType);
    const oilExtra = panel.querySelector('#oil-extra');
    if (oilExtra) oilExtra.textContent = easy ? '只显示克数与油量刻度，营养数值已收起。' : `每增加 1g 油，脂肪 +1g、热量 +9 kcal；本餐用油约贡献 ${Math.round(Number(draft.oil) * 9)} kcal。`;
  }

  function paintAddModal(panel, draft) {
    normalizeDraft(draft);
    const title = panel.querySelector('.modal-header h2'); if (title) title.textContent = draft.editing ? '修改这一餐贴纸' : (draft.picker ? '选一种食物' : (derivePlanned(draft.date, draft.planned) ? '预记一餐' : '记一餐 · 贴一枚手账贴纸'));
    const body = panel.querySelector('.modal-body'); body.innerHTML = renderAddMealBody(draft);
    bindAddModal(panel, draft);
    body.scrollTop = 0;
  }

  function updatePickerResults(panel, draft) {
    const box = panel.querySelector('#picker-results'); if (!box || !draft.picker) return;
    const query = String(draft.picker.q || '').trim().toLowerCase(); const easy = !!store().state.settings.easyMode;
    const form = (store().state.plan && store().state.plan.form) || {};
    const foods = D.foods.filter((f) => {
      if (draft.picker.category && draft.picker.category !== '全部' && f.category !== draft.picker.category) return false;
      if (!query) return true;
      return [f.name, ...(f.aliases || []), f.category].join(' ').toLowerCase().includes(query);
    }).slice(0, 32);
    box.innerHTML = renderPickerResults(foods, easy, form);
  }

  function pickFoodForDraft(panel, draft, foodId) {
    const food = dom().getFood(foodId); if (!food) return;
    const picker = draft.picker || {};
    if (picker.index != null && draft.items[picker.index]) {
      const old = draft.items[picker.index];
      draft.items[picker.index] = { foodId: food.id, name: food.name, grams: Math.round(Number(old.grams) || food.servingGrams), estimated: false, spread: 0, emoji: food.emoji };
    } else {
      draft.items.push({ foodId: food.id, name: food.name, grams: food.servingGrams || 100, estimated: false, spread: 0, emoji: food.emoji });
      if (!draft.photo) { draft.coverEmoji = food.emoji; draft.coverColor = food.color || '#f2c8b5'; }
    }
    if (dom().needsOil(draft.items)) draft.oil = Math.min(30, Math.max(Number(draft.oil) || 0, dom().defaultOil(draft.items)));
    else draft.oil = 0;
    draft.picker = null; draft.aiFailed = false;
    paintAddModal(panel, draft);
  }

  function bindPicker(panel, draft) {
    const back = panel.querySelector('[data-picker-back]');
    if (back) back.onclick = () => { const failed = draft.picker && draft.picker.failed; draft.picker = null; if (failed) draft.aiFailed = true; paintAddModal(panel, draft); };
    const input = panel.querySelector('#picker-search');
    if (input) input.oninput = () => { draft.picker.q = input.value; updatePickerResults(panel, draft); };
    panel.querySelectorAll('[data-picker-cat]').forEach((btn) => {
      btn.onclick = () => { draft.picker.category = btn.dataset.pickerCat; paintAddModal(panel, draft); };
    });
    const results = panel.querySelector('#picker-results');
    if (results) results.onclick = (e) => { const btn = e.target.closest('[data-pick-food]'); if (btn) pickFoodForDraft(panel, draft, btn.dataset.pickFood); };
  }

  function runRecognition(panel, draft, fileName, attempt = 0) {
    draft.recognizing = true; draft.aiDone = false; draft.aiFailed = false; draft.picker = null; paintAddModal(panel, draft);
    const delay = 620 + Math.min(700, String(fileName).length * 20);
    setTimeout(() => {
      if (!panel.isConnected || !panel.querySelector('.modal-panel, [role="dialog"]') && !panel.matches('[role="dialog"]')) return;
      const failed = !navigator.onLine || /(fail|offline|识别失败|断网)/i.test(String(fileName));
      draft.recognizing = false;
      if (failed) {
        draft.aiFailed = true; draft.picker = { q: '', category: '全部', failed: true };
        paintAddModal(panel, draft);
        return;
      }
      recognizeByTemplate(draft, fileName, attempt);
      paintAddModal(panel, draft);
    }, delay);
  }

  function handlePhoto(file, panel, draft) {
    if (!file) return;
    ui().compressImage(file, 820, 0.75).then((img) => {
      draft.photo = img.dataUrl; draft.photoName = file.name || 'photo.jpg'; draft.source = 'photo'; draft.coverColor = '#e6bba7'; draft.aiFailed = false; draft.aiDone = false;
      runRecognition(panel, draft, file.name || 'photo.jpg', 0);
    }).catch(() => {
      draft.aiFailed = true; draft.picker = { q: '', category: '全部', failed: true }; paintAddModal(panel, draft);
    });
  }

  function saveDraft(panel, draft) {
    if (!draft.items.length) { ui().toast('先选一张照片或手动添加食物'); return; }
    const planned = derivePlanned(draft.date, draft.planned);
    const specs = draft.items.map((it) => ({ foodId: it.foodId, grams: Math.max(1, Math.round(Number(it.grams) || 1)), estimated: !!it.estimated }));
    const opts = { date: draft.date, meal: draft.meal, status: planned ? 'planned' : 'actual', source: draft.photo ? 'photo' : 'search', photo: draft.photo || null, coverEmoji: draft.coverEmoji, coverColor: draft.coverColor, oil: Number(draft.oil) || 0, reminder: planned && !!draft.reminder };
    const built = store().buildRecord(specs, opts);
    built.items.forEach((it, idx) => { const src = draft.items[idx]; if (src && src.estimated) { it.confidence = src.confidence; it.spread = src.spread || 0.12; } });
    let saved;
    if (draft.editing && draft.id) {
      const existing = store().state.records.find((r) => r.id === draft.id);
      const patch = { date: built.date, meal: built.meal, status: built.status, items: built.items, oil: built.oil, baseOil: built.baseOil, photo: built.photo, coverEmoji: built.coverEmoji, coverColor: built.coverColor, reminder: built.reminder, source: built.photo ? 'photo' : (existing.source === 'recipe' ? 'recipe' : 'search') };
      if (planned === false && existing && existing.status === 'planned') patch.confirmedFromPlanned = true;
      saved = store().updateRecord(draft.id, patch);
    } else {
      saved = store().addRecord(built);
    }
    ui().closeModal(true);
    if (KD.app && KD.app.setSelectedDate) KD.app.setSelectedDate(saved.date);
    if (KD.app && KD.app.afterMealSaved) KD.app.afterMealSaved(saved, draft.editing ? '修改已经保存' : (planned ? '预记贴纸贴好了，到时间记得确认' : '这一餐贴好了'));
  }

  function bindAddModal(panel, draft) {
    if (draft.picker) { bindPicker(panel, draft); return; }
    panel.querySelectorAll('[data-photo-input]').forEach((input) => { input.onchange = () => handlePhoto(input.files && input.files[0], panel, draft); });
    const replace = panel.querySelector('[data-replace-photo]');
    if (replace) replace.onclick = () => { draft.photo = null; draft.coverEmoji = draft.items[0] ? (dom().getFood(draft.items[0].foodId) || {}).emoji || '🍽️' : '🍽️'; paintAddModal(panel, draft); };
    panel.querySelectorAll('[data-open-picker]').forEach((btn) => { btn.onclick = () => { draft.picker = { q: '', category: '全部' }; paintAddModal(panel, draft); }; });
    const redo = panel.querySelector('[data-re-recognize]');
    if (redo) redo.onclick = () => runRecognition(panel, draft, draft.photoName || 'photo.jpg', 1);
    panel.querySelectorAll('[data-remove-item]').forEach((btn) => { btn.onclick = () => { draft.items.splice(Number(btn.dataset.removeItem), 1); if (!dom().needsOil(draft.items)) draft.oil = 0; else draft.oil = Math.min(30, dom().defaultOil(draft.items)); if (!draft.items.length && !draft.photo) draft.aiDone = false; paintAddModal(panel, draft); }; });
    panel.querySelectorAll('[data-item-grams]').forEach((input) => { input.onchange = () => { const idx = Number(input.dataset.itemGrams); const val = dom().clamp(Math.round(Number(input.value) || 1), 1, 2000); draft.items[idx].grams = val; paintAddModal(panel, draft); }; });
    panel.querySelectorAll('[data-candidate]').forEach((btn) => { btn.onclick = () => { const idx = Number(btn.dataset.itemIndex); const food = dom().getFood(btn.dataset.candidate); if (!food) return; const old = draft.items[idx]; draft.items[idx] = { foodId: food.id, name: food.name, grams: old.grams, estimated: false, spread: 0, emoji: food.emoji }; if (dom().needsOil(draft.items)) draft.oil = Math.min(30, Math.max(draft.oil, dom().defaultOil(draft.items))); paintAddModal(panel, draft); }; });
    panel.querySelectorAll('[data-draft-meal]').forEach((btn) => { btn.onclick = () => { draft.meal = btn.dataset.draftMeal; paintAddModal(panel, draft); }; });
    const dateInput = panel.querySelector('[data-draft-date]'); if (dateInput) dateInput.onchange = () => { if (!dateInput.value) return; const max = dom().addDays(dom().dateKey(), 7); if (dateInput.value > max) { ui().toast('预记最多可以选到未来 7 天'); dateInput.value = draft.date; return; } const wasFuture = isFutureDate(draft.date); draft.date = dateInput.value; if (isFutureDate(draft.date)) draft.planned = true; else if (wasFuture) draft.planned = false; paintAddModal(panel, draft); };
    panel.querySelectorAll('[data-draft-status]').forEach((btn) => { btn.onclick = () => { draft.planned = btn.dataset.draftStatus === 'planned'; paintAddModal(panel, draft); }; });
    const slider = panel.querySelector('#oil-slider');
    if (slider) {
      slider.oninput = () => { draft.oil = Number(slider.value); const ov = panel.querySelector('#oil-value'); if (ov) ov.textContent = Math.round(draft.oil); panel.querySelectorAll('[data-oil-quick]').forEach((b) => b.classList.toggle('is-active', Number(b.dataset.oilQuick) === Number(draft.oil))); refreshDraftVisuals(panel, draft); };
      slider.onchange = () => paintAddModal(panel, draft);
    }
    panel.querySelectorAll('[data-oil-quick]').forEach((btn) => { btn.onclick = () => { draft.oil = Number(btn.dataset.oilQuick); paintAddModal(panel, draft); }; });
    const reminder = panel.querySelector('[data-draft-reminder]'); if (reminder) reminder.onchange = () => { draft.reminder = reminder.checked; };
    const cancel = panel.querySelector('[data-draft-cancel]'); if (cancel) cancel.onclick = () => ui().closeModal();
    const save = panel.querySelector('[data-save-draft]'); if (save) save.onclick = () => saveDraft(panel, draft);
  }

  function openAddMealModal(opts = {}) {
    const today = dom().dateKey();
    let draft;
    if (opts.record) {
      const r = opts.record;
      draft = normalizeDraft({
        id: r.id, editing: true, date: r.date, meal: r.meal, planned: r.status === 'planned', reminder: !!r.reminder,
        items: (r.items || []).map((it) => { const f = it.foodId ? dom().getFood(it.foodId) : null; return { foodId: it.foodId, name: it.name, grams: it.grams, estimated: !!it.estimated, spread: it.spread || 0.12, confidence: it.confidence, emoji: it.emoji || (f && f.emoji) || '🍽️' }; }),
        oil: Number(r.oil) || 0, photo: r.photo || null, coverEmoji: r.coverEmoji || '🍽️', coverColor: r.coverColor || '#f2c8b5',
        rotation: r.sticker ? r.sticker.rotation : -2, source: r.source, aiDone: !!(r.items || []).some((it) => it.estimated), aiFailed: false, recognizing: false, picker: null
      });
    } else {
      const date = opts.date || today; const meal = opts.meal || dom().suggestMealByHour(new Date().getHours());
      draft = normalizeDraft({ date, meal, planned: opts.planned != null ? opts.planned : date > today, items: [], oil: 0, photo: null, coverEmoji: '🍽️', coverColor: '#f2c8b5', aiDone: false, aiFailed: false, recognizing: false, picker: null, source: null });
    }
    ui().openModal({
      title: draft.editing ? '修改这一餐贴纸' : '记一餐', eyebrow: '拍照 · 识别 · 贴纸', className: 'modal-tall modal-meal',
      content: '<div class="add-meal-body"></div>', onMount: (panel) => paintAddModal(panel, draft)
    });
  }

  function scheduleDeleteRecord(record) {
    const snapshot = store().deleteRecord(record.id);
    if (!snapshot) return;
    if (KD.app && KD.app.refresh) KD.app.refresh();
    ui().toast('已删除这枚贴纸', { actionText: '撤销', duration: 6500, onAction: () => { store().restoreRecord(snapshot); if (KD.app && KD.app.setSelectedDate) KD.app.setSelectedDate(record.date); KD.app.refresh(); KD.app.evaluateAdaptive(); ui().announce('已恢复餐食记录和贴纸'); } });
    if (KD.app && KD.app.evaluateAdaptive) KD.app.evaluateAdaptive();
  }

  function renderDayRecord(record, date, easy) {
    const n = dom().calcRecord(record); const domType = dom().dominantType(n); const planned = record.status === 'planned';
    const items = record.items.map((it) => `${esc(it.name)} ${Math.round(Number(it.grams) || 0)}g`).join(' · ');
    const range = n.hasEstimate;
    const nutrition = easy ? `<div class="day-record-easy"><span class="easy-badge">轻松记录中</span><span>营养数值已收起</span></div>` : `<div class="day-record-nutrition"><strong>${planned ? '预记 ' : ''}${range ? `约 ${n.low} 至 ${n.high}` : Math.round(n.kcal)} <small>kcal</small></strong>${range ? '<span class="pill pill-yellow">含估算</span>' : ''}<p>蛋 ${n.p}g · 碳 ${n.c}g · 脂 ${n.f}g</p></div>`;
    const canConfirm = planned && date <= dom().dateKey();
    const actions = `<div class="day-record-actions">
      ${canConfirm ? `<button type="button" class="btn btn-teal btn-tiny" data-confirm-record="${esc(record.id)}">${ui().icon('check')}确认已吃</button>` : ''}
      ${planned && date > dom().dateKey() ? `<span class="pill pill-yellow">到日期后可确认</span>` : ''}
      <button type="button" class="btn btn-soft btn-tiny" data-edit-record="${esc(record.id)}">${ui().icon('edit')}修改</button>
      <button type="button" class="btn btn-soft btn-tiny" data-adjust-sticker="${esc(record.id)}">调整贴纸</button>
      <button type="button" class="btn btn-danger-soft btn-tiny" data-delete-record="${esc(record.id)}">${ui().icon('trash')}删除</button>
    </div>`;
    return `<article class="day-record ${planned ? 'is-planned' : ''}">
      <div class="day-record-sticker">${ui().stickerArt(record)}</div>
      <div class="day-record-main">
        <div class="day-record-head"><span class="pill ${planned ? 'pill-yellow' : 'pill-coral'}">${esc(D.mealMeta[record.meal].label)}</span><span class="pill pill-outline">${planned ? '待确认预记' : '已吃'}</span>${record.source === 'recipe' ? '<span class="pill pill-green">来自食谱</span>' : ''}${record.hasOwnProperty('recipeId') ? '' : ''}</div>
        <p class="day-record-items">${items}</p>
        <p class="day-record-meta">${Number(record.oil) > 0 ? `本餐用油 ${Math.round(Number(record.oil))}g · ` : ''}${esc(domType.label)}</p>
        ${nutrition}${actions}
      </div>
    </article>`;
  }

  function openDayDetail(date) {
    const state = store().state; const easy = !!state.settings.easyMode; const s = dom().daySummary(state, date); const today = dom().dateKey();
    const order = ['breakfast', 'lunch', 'snack', 'dinner'];
    const groups = order.filter((m) => s.records.some((r) => r.meal === m)).map((m) => {
      const recs = s.records.filter((r) => r.meal === m).sort((a, b) => (a.createdAt || '').localeCompare(b.createdAt || ''));
      return `<section class="day-meal-group"><div class="day-meal-head"><h3>${D.mealMeta[m].icon} ${D.mealMeta[m].label}</h3><span>${recs.length} 枚贴纸</span></div>${recs.map((r) => renderDayRecord(r, date, easy)).join('')}</section>`;
    }).join('');
    const targetSource = s.target.source === 'maintenance' ? '维持估算 · 尚未制定计划' : (s.target.source === 'plan-adjustment' ? '计划调整后的目标快照' : '当日目标快照');
    const hero = easy
      ? `<div class="day-detail-hero easy"><div><span class="eyebrow">轻松模式中</span><h3>今天已贴 ${s.actualCount} 枚贴纸</h3><p>实际餐食与待确认预记都好好收着，数值已收起。</p></div><div class="day-detail-stats"><span><strong>${s.plannedCount}</strong>待确认预记</span><span><strong>${s.water}</strong>ml 饮水</span><span><strong>${s.exerciseMin}</strong>分钟运动</span></div></div>`
      : `<div class="day-detail-hero"><div><span class="eyebrow">${esc(targetSource)}</span><h3>已摄入 ${s.actualKcal} <small>/ ${s.target.target} kcal</small></h3><p>${s.remaining >= 0 ? `今天还剩约 ${s.remaining} kcal` : `今天已经很充实，超出约 ${Math.abs(s.remaining)} kcal，下一餐按饿不饿来就好`}${s.plannedKcal ? ` · 预记 ${s.plannedKcal} kcal 待确认` : ''}</p></div><div class="progress ${s.ratio > 1 ? 'over' : ''}"><span style="width:${dom().clamp(s.ratio * 100, 0, 100)}%"></span></div><div class="macro-row day-detail-macros"><div class="macro-item protein"><span class="macro-label">蛋白质</span><strong class="macro-value">${s.actualP} / ${s.target.protein}g</strong></div><div class="macro-item carb"><span class="macro-label">碳水</span><strong class="macro-value">${s.actualC} / ${s.target.carbs}g</strong></div><div class="macro-item fat"><span class="macro-label">脂肪</span><strong class="macro-value">${s.actualF} / ${s.target.fat}g</strong></div></div></div>`;
    const content = `<div class="day-detail">
      ${hero}
      <div class="day-detail-utility"><span>${ui().icon('drop')}饮水 ${s.water} / ${s.waterGoal} ml</span><span>${ui().icon('shoe')}运动 ${s.exerciseMin} 分钟${easy ? '' : ` · 估算 ${s.exerciseKcal} kcal`}</span></div>
      ${groups || `<div class="state-empty">${ui().icon('calendar')}<h3>这一天还没有贴纸</h3><p>${date > today ? '可以提前预记一餐，到日期后再确认。' : '把吃过的食物拍下来或搜一搜，贴一枚就好。'}</p></div>`}
      <div class="day-detail-bottom-actions">
        ${date <= today ? `<button type="button" class="btn btn-soft" data-day-add="actual">${ui().icon('plus')}补记一餐</button>` : ''}
        ${date >= today && date <= dom().addDays(today, 7) ? `<button type="button" class="btn btn-primary" data-day-add="planned">${ui().icon('clock')}预记一餐</button>` : ''}
      </div>
    </div>`;
    ui().openModal({ title: `${dom().formatDate(date, 'short')} · 当日手账`, eyebrow: '贴纸详情与修改', className: 'modal-tall modal-day-detail', content, onMount: (panel) => {
      const records = store().state.records;
      panel.querySelectorAll('[data-confirm-record]').forEach((btn) => { btn.onclick = () => { const rec = store().confirmRecord(btn.dataset.confirmRecord); if (!rec) return; if (KD.app && KD.app.pulseEgg) KD.app.pulseEgg('recorded'); if (KD.app && KD.app.refresh) KD.app.refresh(); ui().toast('已确认，这枚贴纸计入当天啦'); openDayDetail(date); }; });
      panel.querySelectorAll('[data-edit-record]').forEach((btn) => { btn.onclick = () => { const rec = records.find((r) => r.id === btn.dataset.editRecord); if (rec) openAddMealModal({ record: rec }); }; });
      panel.querySelectorAll('[data-adjust-sticker]').forEach((btn) => { btn.onclick = () => { const rec = records.find((r) => r.id === btn.dataset.adjustSticker); ui().closeModal(true); if (KD.app && KD.app.enterStickerEdit) KD.app.enterStickerEdit(date, rec ? rec.id : null); }; });
      panel.querySelectorAll('[data-delete-record]').forEach((btn) => { btn.onclick = async () => { const rec = records.find((r) => r.id === btn.dataset.deleteRecord); if (!rec) return; const ok = await ui().confirm({ title: '删除这枚贴纸', message: '删除后，这一餐的营养数据和贴纸都会移除', detail: '删除后的几秒内可以撤销。', confirmText: '删除贴纸', cancelText: '先留着', danger: true }); if (ok) { scheduleDeleteRecord(rec); } else { openDayDetail(date); } }; });
      panel.querySelectorAll('[data-day-add]').forEach((btn) => { btn.onclick = () => openAddMealModal({ date, planned: btn.dataset.dayAdd === 'planned', meal: dom().suggestMealByHour(new Date().getHours()) }); });
    }});
  }

  function openFoodSearch(date) {
    const targetDate = date || dom().dateKey(); const uiState = { q: '', category: '全部' };
    const categories = ['全部', '主食', '肉蛋奶', '豆制品', '蔬菜', '水果', '家常菜', '便利店', '饮品', '奶茶', '零食'];
    const content = `<div class="food-search-modal">
      <div class="search-box">${ui().icon('search')}<input type="search" id="food-search-input" placeholder="搜番茄、米饭、鸡胸肉…" autocomplete="off" aria-label="搜索食物"></div>
      <div class="chip-row food-search-cats" id="food-search-cats">${categories.map((c) => `<button type="button" class="chip tiny-chip ${c === '全部' ? 'is-selected' : ''}" data-search-cat="${esc(c)}">${esc(c)}</button>`).join('')}</div>
      <p class="search-context">记录到 <strong>${esc(dom().formatDate(targetDate, 'short'))}</strong> · 按数据库数值计算，明确不标估算</p>
      <div id="food-search-results"></div>
    </div>`;
    ui().openModal({ title: '食物搜索', eyebrow: '份数快捷选择', className: 'modal-tall modal-search', content, onMount: (panel) => {
      const renderResults = () => {
        const easy = !!store().state.settings.easyMode;
        const foods = D.foods.filter((f) => { if (uiState.category !== '全部' && f.category !== uiState.category) return false; if (!uiState.q) return true; return [f.name, ...(f.aliases || []), f.category].join(' ').toLowerCase().includes(uiState.q); }).slice(0, 60);
        const box = panel.querySelector('#food-search-results');
        box.innerHTML = foods.length ? foods.map((f) => `<button type="button" class="food-result" data-search-food="${esc(f.id)}"><span class="food-result-emoji">${esc(f.emoji)}</span><span class="food-result-main"><strong>${esc(f.name)}</strong><small>${esc(f.category)} · ${esc((f.servings && f.servings[0]) || '100g')}</small></span><span class="food-result-kcal">${easy ? '<small>数值已收起</small>' : `<strong>${Math.round(f.kcal)}</strong><small>kcal/100g</small>`}</span></button>`).join('') : `<div class="state-empty small-empty">${ui().icon('search')}<p>没有找到，换个常见叫法试试。</p></div>`;
      };
      renderResults();
      const input = panel.querySelector('#food-search-input'); input.oninput = () => { uiState.q = input.value.trim().toLowerCase(); renderResults(); };
      panel.querySelector('#food-search-cats').onclick = (e) => { const btn = e.target.closest('[data-search-cat]'); if (!btn) return; uiState.category = btn.dataset.searchCat; panel.querySelectorAll('[data-search-cat]').forEach((b) => b.classList.toggle('is-selected', b === btn)); renderResults(); };
      panel.querySelector('#food-search-results').onclick = (e) => { const btn = e.target.closest('[data-search-food]'); if (btn) openQuickAddModal(btn.dataset.searchFood, targetDate); };
    }});
  }

  function openQuickAddModal(foodId, date) {
    const food = dom().getFood(foodId); if (!food) return;
    const today = dom().dateKey();
    const draft = { food, date: date || today, meal: dom().suggestMealByHour(new Date().getHours()), grams: food.servingGrams || 100, portions: 1, oil: food.noOil ? 0 : Number(food.baseOil) || 0, planned: (date || today) > today, reminder: false };
    const paint = (panel) => {
      const easy = !!store().state.settings.easyMode; const item = { foodId: food.id, name: food.name, grams: Number(draft.grams) || 0, estimated: false }; const n = dom().itemNutrition(item); const oil = food.noOil ? 0 : Number(draft.oil) || 0; const kcal = n.kcal + oil * 9; const f = n.f + oil;
      const maxDate = dom().addDays(today, 7); const plannedForced = draft.date > today;
      const body = `<div class="quick-add">
        <div class="quick-food-head"><span class="quick-food-emoji">${esc(food.emoji)}</span><div><span class="eyebrow">${esc(food.category)}</span><h3>${esc(food.name)}</h3><p>${esc((food.servings && food.servings[0]) || '常见份量')} · 食物库明确条目</p></div></div>
        <section class="draft-section"><div class="draft-section-head"><div><h3>份数快捷选择</h3><p>也可以直接改克数</p></div></div><div class="chip-row">${[0.5, 1, 1.5, 2].map((p) => `<button type="button" class="chip tiny-chip ${draft.portions === p ? 'is-selected' : ''}" data-quick-portion="${p}">${p} 份</button>`).join('')}</div><div class="draft-date-row"><label class="field"><span class="field-label">克数</span><div class="input-group"><input class="input" id="quick-grams" type="number" min="1" max="2000" step="5" value="${Math.round(Number(draft.grams) || 0)}"><span class="input-suffix">g</span></div></label></div></section>
        <section class="draft-section"><div class="draft-section-head"><div><h3>餐次与日期</h3><p>未来日期按预记保存</p></div></div><div class="chip-row">${Object.keys(D.mealMeta).map((k) => `<button type="button" class="chip tiny-chip ${draft.meal === k ? 'is-selected' : ''}" data-quick-meal="${k}">${D.mealMeta[k].icon} ${D.mealMeta[k].label}</button>`).join('')}</div><div class="draft-date-row"><label class="field"><span class="field-label">日期</span><input class="input" id="quick-date" type="date" value="${draft.date}" max="${maxDate}"></label></div>${plannedForced ? `<div class="helper-banner warm">${ui().icon('clock')}<span>将保存为待确认预记，不计入已摄入。</span></div>` : `<div class="segmented wide"><button type="button" class="${!draft.planned ? 'is-active' : ''}" data-quick-status="actual">已经吃了</button><button type="button" class="${draft.planned ? 'is-active' : ''}" data-quick-status="planned">先预记</button></div>`}</section>
        ${food.noOil ? '' : `<section class="draft-section oil-section"><div class="draft-section-head"><div><h3>本餐用油</h3><p>替换菜品基准用油；1 瓷勺约 10g</p></div><strong><span id="quick-oil-val">${Math.round(oil)}</span><small>g</small></strong></div><input id="quick-oil" type="range" min="0" max="30" step="1" value="${Math.round(oil)}"><div class="oil-ticks">${[['不加油', 0], ['少油', 5], ['常规', 10], ['外食', 20]].map(([label, val]) => `<button type="button" class="oil-tick ${Number(oil) === val ? 'is-active' : ''}" data-quick-oil="${val}"><strong>${label}</strong><small>${val}g</small></button>`).join('')}</div></section>`}
        ${(plannedForced || draft.planned) ? `<label class="check-row"><input type="checkbox" id="quick-reminder" ${draft.reminder ? 'checked' : ''}><span><strong>到点提醒我</strong><small>只在该餐次提醒一次</small></span></label>` : ''}
        <section class="draft-final-summary">${easy ? `<div class="draft-easy-note"><span class="easy-badge">轻松模式中</span><p>数值先收起来，食材克数与份数仍会保留。</p></div>` : `<div class="draft-summary-main"><span>这一份约</span><strong>${Math.round(kcal)} <small>kcal</small></strong></div><div class="draft-summary-macros"><span>蛋白质 ${Math.round(n.p * 10) / 10}g</span><span>碳水 ${Math.round(n.c * 10) / 10}g</span><span>脂肪 ${Math.round(f * 10) / 10}g</span></div>`}</section>
        <div class="draft-actions"><button type="button" class="btn btn-ghost" data-quick-cancel>返回搜索</button><button type="button" class="btn btn-primary" data-quick-save>${ui().icon('check')}${draft.planned || plannedForced ? '保存预记' : '加入这一餐'}</button></div>
      </div>`;
      const bodyEl = panel.querySelector('.modal-body'); bodyEl.innerHTML = body;
      panel.querySelectorAll('[data-quick-portion]').forEach((btn) => { btn.onclick = () => { draft.portions = Number(btn.dataset.quickPortion); draft.grams = Math.max(1, Math.round((food.servingGrams || 100) * draft.portions / 5) * 5); paint(panel); }; });
      const gramsInput = panel.querySelector('#quick-grams'); gramsInput.onchange = () => { draft.grams = dom().clamp(Math.round(Number(gramsInput.value) || 1), 1, 2000); draft.portions = null; paint(panel); };
      panel.querySelectorAll('[data-quick-meal]').forEach((btn) => { btn.onclick = () => { draft.meal = btn.dataset.quickMeal; paint(panel); }; });
      const dateInput = panel.querySelector('#quick-date'); dateInput.onchange = () => { if (!dateInput.value || dateInput.value > maxDate) { ui().toast('预记最多可以选到未来 7 天'); return; } const wasFuture = draft.date > today; draft.date = dateInput.value; if (draft.date > today) draft.planned = true; else if (wasFuture) draft.planned = false; paint(panel); };
      panel.querySelectorAll('[data-quick-status]').forEach((btn) => { btn.onclick = () => { draft.planned = btn.dataset.quickStatus === 'planned'; paint(panel); }; });
      const oilSlider = panel.querySelector('#quick-oil'); if (oilSlider) oilSlider.oninput = () => { draft.oil = Number(oilSlider.value); panel.querySelector('#quick-oil-val').textContent = draft.oil; panel.querySelectorAll('[data-quick-oil]').forEach((b) => b.classList.toggle('is-active', Number(b.dataset.quickOil) === draft.oil)); };
      panel.querySelectorAll('[data-quick-oil]').forEach((btn) => { btn.onclick = () => { draft.oil = Number(btn.dataset.quickOil); paint(panel); }; });
      const reminder = panel.querySelector('#quick-reminder'); if (reminder) reminder.onchange = () => { draft.reminder = reminder.checked; };
      panel.querySelector('[data-quick-cancel]').onclick = () => openFoodSearch(date);
      panel.querySelector('[data-quick-save]').onclick = () => {
        const planned = draft.date > today || (draft.date === today && !!draft.planned);
        const rec = store().buildRecord([{ foodId: food.id, grams: draft.grams, estimated: false }], { date: draft.date, meal: draft.meal, status: planned ? 'planned' : 'actual', source: 'search', oil: food.noOil ? 0 : draft.oil, coverEmoji: food.emoji, coverColor: food.color, reminder: planned && !!draft.reminder });
        store().addRecord(rec); ui().closeModal(true); if (KD.app.setSelectedDate) KD.app.setSelectedDate(rec.date); if (KD.app.afterMealSaved) KD.app.afterMealSaved(rec, planned ? '预记已贴好' : '已经加到这一天啦');
      };
    };
    ui().openModal({ title: '记一餐', eyebrow: '份数快捷选择', className: 'modal-tall modal-quick-add', content: '<div class="quick-add"></div>', onMount: paint });
  }

  function addWaterWithGoal(date, amount) {
    const today = dom().dateKey(); const goal = Number(store().state.settings.waterGoal) || 1800; const before = dom().waterForDate(store().state, date);
    const after = store().addWater(date, amount);
    if (date === today && before < goal && after >= goal && store().state.egg.lastWaterGoalDate !== today) {
      store().state.egg.lastWaterGoalDate = today; store().save(); if (KD.app && KD.app.pulseEgg) KD.app.pulseEgg('water');
      ui().toast('今天的水喝够了，壳壳亮晶晶的。');
    }
    return after;
  }
  function quickAddWater(date, amount) { addWaterWithGoal(date || dom().dateKey(), amount); if (KD.app && KD.app.refresh) KD.app.refresh(); }
  function openWaterModal(date) {
    const targetDate = date || dom().dateKey(); const goal = Number(store().state.settings.waterGoal) || 1800;
    const paint = (panel) => {
      const cur = dom().waterForDate(store().state, targetDate);
      panel.querySelector('.modal-body').innerHTML = `<div class="water-modal">
        <div class="water-hero"><div class="water-drop">${ui().icon('drop')}</div><div><span class="eyebrow">${esc(dom().formatDate(targetDate, 'short'))}</span><h3>${cur} <small>/ ${goal} ml</small></h3><p>${cur >= goal ? '今天的水喝够了，保持舒服的节奏就好。' : `再喝 ${Math.max(0, goal - cur)} ml 就达到今天的小目标`}</p></div></div>
        <div class="progress teal"><span style="width:${dom().clamp(cur / goal * 100, 0, 100)}%"></span></div>
        <div class="water-presets">${[250, 500, 330, 1000].map((ml) => `<button type="button" class="water-preset" data-water-add="${ml}"><strong>+${ml}</strong><span>ml</span></button>`).join('')}</div>
        <div class="water-custom"><input class="input" id="water-custom" type="number" min="1" max="3000" placeholder="输入自定义毫升数"><button type="button" class="btn btn-primary" id="water-custom-add">记一笔</button></div>
        <p class="tiny muted">饮水目标只影响饮水记录与壳壳状态，不会抵扣热量或改变每日可摄入目标。</p>
      </div>`;
      panel.querySelectorAll('[data-water-add]').forEach((btn) => { btn.onclick = () => { addWaterWithGoal(targetDate, Number(btn.dataset.waterAdd)); paint(panel); if (KD.app && KD.app.refresh) KD.app.refresh(); }; });
      panel.querySelector('#water-custom-add').onclick = () => { const v = Math.round(Number(panel.querySelector('#water-custom').value)); if (!v || v < 1) { ui().toast('先填一个毫升数'); return; } addWaterWithGoal(targetDate, v); paint(panel); if (KD.app && KD.app.refresh) KD.app.refresh(); };
    };
    ui().openModal({ title: '喝水记录', eyebrow: '饮水 · 不抵扣摄入', className: 'modal-dialog', content: '<div class="water-modal"></div>', onMount: paint });
  }

  const EXERCISE_RATES = { '饭后散步': 3.5, '户外快走': 4.2, '慢跑': 7.5, '舒缓瑜伽': 3.1, '力量训练': 5.5, '骑行': 6.5, '其他运动': 4.0 };
  function openExerciseModal(date) {
    const targetDate = date || dom().dateKey(); const state = store().state; const easy = !!state.settings.easyMode;
    const draft = { type: '饭后散步', minutes: 30, kcal: 105, note: '' };
    const paint = (panel) => {
      const current = dom().exercisesForDate(state, targetDate); const totalMin = current.reduce((s, e) => s + Number(e.minutes || 0), 0); const totalKcal = current.reduce((s, e) => s + Number(e.kcal || 0), 0);
      panel.querySelector('.modal-body').innerHTML = `<div class="exercise-modal">
        <div class="exercise-summary card-teal"><div><span class="eyebrow">${esc(dom().formatDate(targetDate, 'short'))} · 运动记录</span><h3>${totalMin} 分钟${easy ? '' : ` · 估算 ${totalKcal} kcal`}</h3><p>${easy ? '轻松模式中，运动消耗数值已收起；运动时长仍会保留。' : '运动消耗为估算值，单独统计，不抵扣已摄入，也不改变目标。'}</p></div>${ui().icon('shoe')}</div>
        ${current.length ? `<div class="exercise-list">${current.map((e) => `<div class="exercise-row"><span>${ui().icon('shoe')}</span><div><strong>${esc(e.type)}</strong><small>${e.minutes} 分钟${easy ? '' : ` · 约 ${e.kcal} kcal`}${e.time ? ` · ${esc(e.time)}` : ''}</small></div><button type="button" class="icon-btn small plain" data-del-exercise="${esc(e.id)}" aria-label="删除${esc(e.type)}">${ui().icon('close')}</button></div>`).join('')}</div>` : ''}
        <section class="draft-section"><div class="draft-section-head"><div><h3>记一次运动</h3><p>录入即触发壳壳的运动完成状态，不评价运动量多少</p></div></div><div class="chip-row">${Object.keys(EXERCISE_RATES).map((t) => `<button type="button" class="chip tiny-chip ${draft.type === t ? 'is-selected' : ''}" data-ex-type="${esc(t)}">${esc(t)}</button>`).join('')}</div><div class="form-grid exercise-form-grid"><label class="field"><span class="field-label">时长</span><div class="input-group"><input class="input" id="ex-minutes" type="number" min="1" max="600" value="${draft.minutes}"><span class="input-suffix">分钟</span></div></label><label class="field"><span class="field-label">消耗估算${easy ? '（数值收起）' : ''}</span><div class="input-group"><input class="input" id="ex-kcal" type="number" min="0" max="3000" value="${draft.kcal}" ${easy ? 'disabled' : ''}><span class="input-suffix">kcal</span></div></label></div><label class="field form-row"><span class="field-label">备注（选填）</span><input class="input" id="ex-note" maxlength="40" placeholder="比如：晚饭后绕小区走两圈" value="${esc(draft.note)}"></label></section>
        <button type="button" class="btn btn-teal btn-block" id="ex-save">${ui().icon('check')}保存运动记录</button>
      </div>`;
      panel.querySelectorAll('[data-ex-type]').forEach((btn) => { btn.onclick = () => { draft.type = btn.dataset.exType; draft.kcal = Math.round(draft.minutes * EXERCISE_RATES[draft.type]); paint(panel); }; });
      const minInput = panel.querySelector('#ex-minutes'); const kcalInput = panel.querySelector('#ex-kcal');
      minInput.onchange = () => { draft.minutes = dom().clamp(Math.round(Number(minInput.value) || 1), 1, 600); draft.kcal = Math.round(draft.minutes * EXERCISE_RATES[draft.type]); paint(panel); };
      kcalInput.onchange = () => { draft.kcal = Math.max(0, Math.round(Number(kcalInput.value) || 0)); };
      panel.querySelector('#ex-note').oninput = () => { draft.note = panel.querySelector('#ex-note').value; };
      panel.querySelector('#ex-save').onclick = () => { const rec = Object.assign({}, draft); store().addExercise(targetDate, rec); if (targetDate === dom().dateKey() && KD.app && KD.app.pulseEgg) KD.app.pulseEgg('exercise'); ui().toast('动一动之后，壳壳也跟着精神了。'); paint(panel); if (KD.app && KD.app.refresh) KD.app.refresh(); };
      panel.querySelectorAll('[data-del-exercise]').forEach((btn) => { btn.onclick = () => { store().deleteExercise(targetDate, btn.dataset.delExercise); paint(panel); if (KD.app && KD.app.refresh) KD.app.refresh(); }; });
    };
    ui().openModal({ title: '运动记录', eyebrow: '估算消耗 · 不抵扣摄入', className: 'modal-tall', content: '<div class="exercise-modal"></div>', onMount: paint });
  }

  function roundRect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2); ctx.beginPath(); ctx.moveTo(x + rr, y); ctx.arcTo(x + w, y, x + w, y + h, rr); ctx.arcTo(x + w, y + h, x, y + h, rr); ctx.arcTo(x, y + h, x, y, rr); ctx.arcTo(x, y, x + w, y, rr); ctx.closePath();
  }
  function wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 2) {
    const chars = Array.from(String(text || '')); let line = '', lines = [];
    chars.forEach((ch) => { if (ctx.measureText(line + ch).width > maxWidth && line) { lines.push(line); line = ch; } else line += ch; });
    if (line) lines.push(line);
    lines.slice(0, maxLines).forEach((ln, i) => ctx.fillText(ln, x, y + i * lineHeight));
  }
  function buildMonthlyPoster(state, year, month) {
    const report = dom().buildMonthlyReport(state, year, month);
    const W = 900, H = 1260; const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H; const ctx = canvas.getContext('2d');
    const bg = ctx.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#fff9f2'); bg.addColorStop(.55, '#fbe9df'); bg.addColorStop(1, '#f6ded2'); ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(255,255,255,.42)'; for (let y = 22; y < H; y += 26) for (let x = 20 + (Math.floor(y / 26) % 2) * 13; x < W; x += 26) { ctx.beginPath(); ctx.arc(x, y, 1.5, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#c66f61'; ctx.font = '700 20px "Microsoft YaHei", sans-serif'; ctx.fillText('SHELL DIARY · 本月手账', 68, 76);
    ctx.fillStyle = '#493327'; ctx.font = '800 56px "YouYuan", "Microsoft YaHei", sans-serif'; ctx.fillText(report.monthName, 66, 145);
    ctx.fillStyle = '#8f7466'; ctx.font = '500 22px "Microsoft YaHei", sans-serif'; ctx.fillText('把每一餐贴成手账，让日子有迹可循。', 68, 185);
    // stats
    const stats = [['记录天数', `${report.recordDays}`], ['贴纸总数', `${report.stickers}`], ['饮水达标', `${report.waterDays}`], ['运动时长', `${report.exerciseMinutes} 分钟`]];
    stats.forEach(([label, val], i) => { const x = 68 + i * 192; roundRect(ctx, x, 220, 176, 104, 24); ctx.fillStyle = 'rgba(255,250,244,.82)'; ctx.fill(); ctx.strokeStyle = '#ebd4c6'; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = '#5d4336'; ctx.font = '800 34px "YouYuan", "Microsoft YaHei", sans-serif'; ctx.fillText(val, x + 18, 270); ctx.fillStyle = '#8f7466'; ctx.font = '500 18px "Microsoft YaHei", sans-serif'; ctx.fillText(label, x + 18, 302); });
    // calendar
    const gridX = 66, gridY = 362, cellW = 110, cellH = 94;
    roundRect(ctx, 48, 338, 804, 626, 34); ctx.fillStyle = 'rgba(255,250,244,.79)'; ctx.fill(); ctx.strokeStyle = '#ead4c7'; ctx.lineWidth = 2; ctx.stroke();
    ['一', '二', '三', '四', '五', '六', '日'].forEach((w, i) => { ctx.fillStyle = '#b18e7e'; ctx.font = '700 18px "Microsoft YaHei", sans-serif'; ctx.textAlign = 'center'; ctx.fillText(w, gridX + cellW * i + cellW / 2, gridY + 12); }); ctx.textAlign = 'left';
    const first = new Date(year, month - 1, 1); const offset = (first.getDay() + 6) % 7; const daysInMonth = new Date(year, month, 0).getDate();
    for (let d = 1; d <= daysInMonth; d += 1) {
      const idx = offset + d - 1; const col = idx % 7, row = Math.floor(idx / 7); const x = gridX + col * cellW, y = gridY + 42 + row * cellH;
      roundRect(ctx, x + 4, y + 3, cellW - 8, cellH - 7, 16); ctx.fillStyle = row % 2 ? 'rgba(250,237,228,.56)' : 'rgba(255,248,241,.66)'; ctx.fill();
      ctx.fillStyle = '#7e6253'; ctx.font = '700 17px "Microsoft YaHei", sans-serif'; ctx.fillText(String(d), x + 13, y + 23);
      const key = `${year}-${dom().pad(month)}-${dom().pad(d)}`; const day = report.summaries.find((s) => s.date === key); const recs = day ? day.summary.actualRecords.slice(0, 3) : [];
      recs.forEach((r, ri) => { const cx = x + 24 + ri * 28, cy = y + 53; ctx.beginPath(); ctx.arc(cx, cy, 15, 0, Math.PI * 2); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.strokeStyle = dom().dominantType(dom().calcRecord(r)).color; ctx.lineWidth = 3; ctx.stroke(); ctx.font = '20px "Segoe UI Emoji", "Microsoft YaHei", sans-serif'; ctx.textAlign = 'center'; ctx.fillText(r.coverEmoji || (r.items[0] && r.items[0].emoji) || '🍽️', cx, cy + 7); ctx.textAlign = 'left'; });
      if (day && day.summary.actualRecords.length > 3) { ctx.fillStyle = '#c66f61'; ctx.font = '700 14px "Microsoft YaHei", sans-serif'; ctx.fillText(`+${day.summary.actualRecords.length - 3}`, x + 79, y + 84); }
    }
    // sentence
    roundRect(ctx, 68, 996, 764, 128, 26); ctx.fillStyle = 'rgba(255,250,244,.9)'; ctx.fill(); ctx.strokeStyle = '#ebcfc1'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#c66f61'; ctx.font = '700 17px "Microsoft YaHei", sans-serif'; ctx.fillText('壳壳的月度短句', 96, 1035);
    ctx.fillStyle = '#5d4336'; ctx.font = '700 27px "YouYuan", "Microsoft YaHei", sans-serif'; wrapCanvasText(ctx, report.sentence, 96, 1077, 690, 38, 2);
    ctx.fillStyle = '#9b8172'; ctx.font = '500 18px "Microsoft YaHei", sans-serif'; ctx.fillText('每一枚贴纸都算数 · 默认不含体重与体型照片', 70, 1190);
    ctx.textAlign = 'right'; ctx.fillStyle = '#c66f61'; ctx.font = '800 21px "YouYuan", "Microsoft YaHei", sans-serif'; ctx.fillText('壳壳日记', 832, 1190); ctx.textAlign = 'left';
    return { dataUrl: canvas.toDataURL('image/png'), report };
  }

  function openMonthlyPoster(year, month) {
    const state = store().state; const { dataUrl, report } = buildMonthlyPoster(state, year, month);
    const today = dom().dateKey(); const currentPrefix = today.slice(0, 7); const prefix = `${year}-${dom().pad(month)}`;
    const content = `<div class="poster-modal">
      <div class="helper-banner ${prefix === currentPrefix ? 'warm' : ''}">${ui().icon('sparkles')}<span>${prefix === currentPrefix ? '本月底 20:00 会自动生成正式月报；现在可以先保存或分享这张本地预览。' : '月报使用本地模板生成，默认只展示贴纸与统计，不含体重和体型照片。'}</span></div>
      <div class="poster-preview"><img src="${dataUrl}" alt="${esc(report.monthName)}手账海报预览"></div>
      <div class="poster-actions"><button type="button" class="btn btn-soft" id="poster-save">${ui().icon('download')}保存海报</button><button type="button" class="btn btn-primary" id="poster-share">${ui().icon('share')}主动分享</button></div>
      <p class="tiny muted text-center">自动生成不等于自动发布，只有你点击分享并确认后才会离开本机。</p>
    </div>`;
    ui().openModal({ title: '本月手账', eyebrow: `${year} 年 ${month} 月`, className: 'modal-tall modal-poster', content, onMount: (panel) => {
      panel.querySelector('#poster-save').onclick = () => { ui().downloadDataUrl(dataUrl, `壳壳日记_${year}-${dom().pad(month)}_本月手账.png`); ui().toast('海报已经保存到本地'); };
      panel.querySelector('#poster-share').onclick = async () => {
        try {
          const blob = await (await fetch(dataUrl)).blob(); const file = new File([blob], `壳壳日记_${year}-${dom().pad(month)}_本月手账.png`, { type: 'image/png' });
          if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: `${report.monthName} · 壳壳日记` }); }
          else { ui().downloadDataUrl(dataUrl, file.name); ui().toast('已保存海报，可手动分享；未自动发布到任何平台', { duration: 4200 }); }
        } catch (err) { if (err && err.name === 'AbortError') return; ui().toast('分享没有完成，海报仍保存在本地'); }
      };
    }});
  }

  KD.meal = KD.meal || {};
  Object.assign(KD.meal, {
    openAddMealModal, openDayDetail, openFoodSearch, openQuickAddModal, quickAddWater, openWaterModal, openExerciseModal,
    buildMonthlyPoster, openMonthlyPoster, scheduleDeleteRecord, addWaterWithGoal
  });
})();
