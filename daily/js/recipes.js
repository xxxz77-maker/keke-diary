(function () {
  'use strict';
  const KD = (window.KD = window.KD || {});
  const D = KD.DATA;
  const dom = () => KD.domain;
  const ui = () => KD.ui;
  const store = () => KD.store;
  const app = () => KD.app;
  const esc = (v) => KD.domain.escapeHTML(v);

  function safeForm(state) {
    return (state.plan && state.plan.form) || { tastes: ['都可以'], allergens: [], customAllergens: [], restrictions: [], kitchen: '有完整厨房', budget: '不想设置', takeoutFreq: '说不清' };
  }
  function budgetTier(text) { return { '30 元以内': 1, '31 至 60 元': 2, '61 至 100 元': 3, '100 元以上': 4 }[text] || 4; }
  function noKitchen(kitchen) { return ['无厨房只能加热', '完全不做饭'].includes(kitchen); }
  function todayPlanContext(state) {
    const today = dom().dateKey(); const gap = dom().getGap(state, today); const form = safeForm(state); const target = gap.summary.target;
    const remaining = Number(gap.summary.target.target) - gap.summary.actualKcal - gap.summary.plannedKcal;
    const lightMode = remaining < 220; const nextMeal = gap.nextMeal; const share = (D.mealMeta[nextMeal] || {}).defaultShare || 0.25;
    const mealBudget = lightMode ? Math.max(180, remaining > 0 ? remaining : 280) : Math.max(260, remaining * share);
    return { today, gap, form, target, remaining, lightMode, nextMeal, mealBudget };
  }
  function scoreRecipe(recipe, ctx, easy, state) {
    const nut = dom().recipeNutrition(recipe, 1); const form = ctx.form; const reasons = []; let score = 0;
    const kcalFit = 1 - dom().clamp(Math.abs(nut.kcal - ctx.mealBudget) / Math.max(ctx.mealBudget, 360), 0, 1); score += kcalFit * 35;
    const pGap = ctx.gap.pGap;
    const proteinFit = pGap > 12 ? dom().clamp(nut.p / Math.max(pGap * 0.65, 22), 0, 1) : dom().clamp(1 - Math.abs(nut.p - Math.max(18, ctx.target.protein * 0.28)) / 45, 0, 1);
    score += proteinFit * 30;
    const tastePref = form.tastes || ['都可以']; const tasteHit = tastePref.includes('都可以') ? 0.6 : (tastePref.some((t) => (recipe.tastes || []).includes(t)) ? 1 : 0.2); score += tasteHit * 15;
    const noCook = !!recipe.noCook; const kitchenNeed = noKitchen(form.kitchen);
    if (kitchenNeed) score += noCook ? 10 : -12; else score += recipe.time <= 20 ? 8 : (recipe.time <= 30 ? 5 : 2);
    const bTier = budgetTier(form.budget); score += recipe.costTier <= bTier ? 10 : Math.max(0, 10 - (recipe.costTier - bTier) * 4);
    if (ctx.lightMode) { if (nut.kcal <= 380) score += 18; if (nut.p >= 20) score += 8; if ((recipe.tags || []).some((t) => /蔬菜|素食|免开火/.test(t))) score += 6; }
    if (state.settings.hideWeight || state.settings.easyMode) { /* scoring unchanged; only labels change */ }
    if (easy) {
      if (kitchenNeed && noCook) reasons.push('不用开火');
      if (recipe.time <= 15) reasons.push('很快就能准备好');
      if (nut.p >= 22) reasons.push('蛋白质多一点');
      if ((recipe.tags || []).some((t) => /素食|蔬菜/.test(t)) || recipe.ingredients.some((it) => { const f = dom().getFood(it.foodId); return f && f.category === '蔬菜'; })) reasons.push('蔬菜多一点');
      if (ctx.lightMode) reasons.push('小份也舒服'); else reasons.push('适合现在吃');
    } else {
      if (ctx.lightMode) reasons.push(nut.kcal <= 380 ? `今天已经很充实，这一份约 ${nut.kcal} kcal，小份清淡一点` : '今天已经很充实，下一份可以选小份、清淡一点的');
      else reasons.push(`约 ${nut.kcal} kcal，适合${D.mealMeta[ctx.nextMeal].label}`);
      if (pGap > 10 && nut.p >= 18) reasons.push(`蛋白质约 ${nut.p}g，帮你补齐今天的缺口`);
      if (noCook) reasons.push(`免开火，${recipe.time} 分钟`);
      else if (recipe.time <= 20) reasons.push(`${recipe.time} 分钟就能端上桌`);
      if (form.tastes && !form.tastes.includes('都可以') && form.tastes.some((t) => recipe.tastes.includes(t))) reasons.push(`合你的${form.tastes.find((t) => recipe.tastes.includes(t))}口味`);
    }
    return { recipe, nut, score, reasons: reasons.slice(0, 2) };
  }
  function rankedRecipes(state) {
    const ctx = todayPlanContext(state); const easy = !!state.settings.easyMode; const form = ctx.form;
    let allowed = D.recipes.filter((r) => dom().recipeAllowed(r, form));
    if (noKitchen(form.kitchen) && allowed.some((r) => r.noCook)) allowed = allowed.filter((r) => r.noCook);
    const ranked = allowed.map((r) => scoreRecipe(r, ctx, easy, state)).sort((a, b) => b.score - a.score);
    return { ranked, ctx, allowedCount: allowed.length };
  }
  function reasonHtml(reasons) { return reasons.map((r) => `<span class="recommend-reason">${esc(r)}</span>`).join(''); }
  function recipeVisual(recipe, cls = '') { return `<div class="recipe-visual ${cls}" style="--recipe-color:${recipe.color}"><span class="recipe-emoji">${esc(recipe.emoji)}</span><span class="recipe-visual-tape"></span></div>`; }
  function recommendedCard(item, easy) {
    const r = item.recipe;
    return `<article class="recommend-card card" data-recommend-id="${esc(r.id)}">
      ${recipeVisual(r)}
      <div class="recommend-body"><div class="recommend-top"><h3>${esc(r.name)}</h3><span class="recommend-time">${ui().icon('clock')}${r.time} 分钟</span></div><div class="recommend-reasons">${reasonHtml(item.reasons)}</div><div class="recommend-bottom"><div class="recommend-tags"><span class="pill pill-soft">${r.noCook ? '免开火' : `${r.cookware.slice(0, 1).join('')}`}</span><button type="button" class="link-btn" data-open-recipe="${esc(r.id)}">看做法</button></div><button type="button" class="btn btn-primary btn-small" data-add-recipe="${esc(r.id)}">加入今日</button></div></div>
    </article>`;
  }
  function libraryCard(recipe, easy) {
    return `<button type="button" class="library-card card" data-open-recipe="${esc(recipe.id)}">
      ${recipeVisual(recipe)}
      <div class="library-card-body"><h3>${esc(recipe.name)}</h3><p>${esc(recipe.tags.slice(0, 2).join(' · '))}</p><span>${ui().icon('clock')}${recipe.time} 分钟${recipe.noCook ? ' · 免开火' : ''}</span></div>
    </button>`;
  }

  function openRecipeDetail(recipeId) {
    let portions = 1; const state = store().state; const easy = !!state.settings.easyMode; const form = safeForm(state); const recipe = dom().getRecipe(recipeId); if (!recipe) return;
    const paint = (panel) => {
      const nut = dom().recipeNutrition(recipe, portions); const fav = (state.favoriteRecipes || []).includes(recipe.id); const allergens = recipe.allergens || []; const restricted = (form.restrictions || []).some((r) => r === '素食' && !recipe.vegetarian || r === '不吃辣' && recipe.spicy);
      panel.querySelector('.modal-body').innerHTML = `<div class="recipe-detail">
        <div class="recipe-detail-hero" style="--recipe-color:${recipe.color}"><span class="recipe-detail-emoji">${esc(recipe.emoji)}</span><div><span class="eyebrow">${esc(recipe.tags.join(' · '))}</span><h3>${esc(recipe.name)}</h3><p>${esc(recipe.desc)}</p><div class="recipe-meta-row"><span>${ui().icon('clock')}${recipe.time} 分钟</span><span>${ui().icon('recipes')}${recipe.cookware.length ? recipe.cookware.join(' / ') : '不用开火'}</span><span>${recipe.costTier <= 2 ? '日常价格' : (recipe.costTier === 3 ? '价格适中' : '价格稍高')}</span></div></div></div>
        ${(allergens.length || restricted) ? `<div class="helper-banner warm">${ui().icon('sparkles')}<span>${restricted ? '包含你的忌口项或饮食禁忌，可以看看同页其他食谱。' : `含 ${allergens.join('、')}，如你已过敏请换一道。`}</span></div>` : ''}
        <div class="recipe-portion-row"><div><strong>份量</strong><span>食材克数与营养会一起变化</span></div><div class="segmented">${[0.5, 1, 1.5, 2].map((p) => `<button type="button" class="${portions === p ? 'is-active' : ''}" data-detail-portion="${p}">${p} 份</button>`).join('')}</div></div>
        <section class="recipe-detail-section"><div class="section-head"><h3>食材</h3><span class="tiny muted">${portions} 份</span></div><div class="ingredient-list">${recipe.ingredients.map((it) => { const f = dom().getFood(it.foodId); return `<div class="ingredient-row"><span>${esc(f.emoji)}</span><strong>${esc(f.name)}</strong><em>${Math.round(it.grams * portions)}g</em></div>`; }).join('')}${recipe.oil ? `<div class="ingredient-row"><span>🫗</span><strong>本餐用油</strong><em>${Math.round(recipe.oil * portions)}g</em></div>` : ''}</div></section>
        <section class="recipe-detail-section"><div class="section-head"><h3>做法</h3><span class="tiny muted">${recipe.cookware.length ? recipe.cookware.join(' · ') : '免开火'}</span></div><ol class="recipe-steps">${recipe.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol></section>
        ${easy ? `<div class="draft-easy-note"><span class="easy-badge">轻松模式中</span><p>热量、营养素与剩余量文案已收起；食材、做法、份数与一键加入都保留。</p></div>` : `<div class="recipe-nutrition-summary"><div><span>这一份</span><strong>${nut.kcal} <small>kcal</small></strong></div><div class="macro-row"><div class="macro-item protein"><span class="macro-label">蛋白质</span><strong class="macro-value">${nut.p}g</strong></div><div class="macro-item carb"><span class="macro-label">碳水</span><strong class="macro-value">${nut.c}g</strong></div><div class="macro-item fat"><span class="macro-label">脂肪</span><strong class="macro-value">${nut.f}g</strong></div></div></div>`}
      </div>`;
      panel.querySelector('.modal-footer').innerHTML = `<button type="button" class="btn ${fav ? 'btn-teal' : 'btn-soft'}" data-recipe-fav>${ui().icon('heart')}${fav ? '已收藏' : '收藏'}</button><button type="button" class="btn btn-primary" data-recipe-add>${ui().icon('plus')}加入今日</button>`;
      panel.querySelectorAll('[data-detail-portion]').forEach((btn) => { btn.onclick = () => { portions = Number(btn.dataset.detailPortion); paint(panel); }; });
      panel.querySelector('[data-recipe-fav]').onclick = () => { state.favoriteRecipes = state.favoriteRecipes || []; const idx = state.favoriteRecipes.indexOf(recipe.id); if (idx >= 0) state.favoriteRecipes.splice(idx, 1); else state.favoriteRecipes.push(recipe.id); store().save(); paint(panel); ui().toast(idx >= 0 ? '已取消收藏' : '已收藏这道食谱'); };
      panel.querySelector('[data-recipe-add]').onclick = () => openRecipeAddModal(recipe.id, portions);
    };
    ui().openModal({ title: recipe.name, eyebrow: '食谱详情', className: 'modal-tall modal-recipe-detail', content: `<div class="recipe-detail"></div>`, footer: '<button class="btn btn-soft">收藏</button><button class="btn btn-primary">加入今日</button>', onMount: paint });
  }

  function openRecipeAddModal(recipeId, initialPortions = 1) {
    const recipe = dom().getRecipe(recipeId); if (!recipe) return; const state = store().state; const easy = !!state.settings.easyMode; const today = dom().dateKey();
    const draft = { recipe, date: today, meal: dom().suggestMealByHour(new Date().getHours()), portions: initialPortions, grams: recipe.ingredients.map((it) => Math.round(it.grams * initialPortions)), oil: Math.round((recipe.oil || 0) * initialPortions) };
    const calcDraft = () => {
      let kcal = 0, p = 0, c = 0, f = 0;
      recipe.ingredients.forEach((it, idx) => { const food = dom().getFood(it.foodId); if (!food) return; const n = dom().foodNutrition(food, Number(draft.grams[idx]) || 0); kcal += n.kcal; p += n.p; c += n.c; f += n.f; });
      kcal += (Number(draft.oil) || 0) * 9; f += Number(draft.oil) || 0; return { kcal: Math.round(kcal), p: Math.round(p * 10) / 10, c: Math.round(c * 10) / 10, f: Math.round(f * 10) / 10 };
    };
    const paint = (panel) => {
      const nut = calcDraft(); const maxDate = dom().addDays(today, 7); const planned = draft.date > today; const s = dom().daySummary(state, draft.date); const recKcal = planned ? 0 : nut.kcal; const afterKcal = s.actualKcal + recKcal; const dup = (state.records || []).some((r) => r.recipeId === recipe.id && r.date === draft.date);
      const impact = easy ? '加入后更接近今天的节奏' : (planned ? `会先作为待确认预记保存，不计入 ${dom().formatDate(draft.date, 'short')} 的已摄入` : `加入后今日约 ${Math.round(afterKcal)} kcal，蛋白质 +${nut.p}g（当日目标 ${s.target.target} kcal）`);
      const allergens = (recipe.allergens || []); const form = safeForm(state); const conflict = allergens.some((a) => [...(form.allergens || []), ...(form.customAllergens || [])].some((x) => dom().allergenMatches({ name: a, aliases: [], allergens: [a], tags: [] }, x)));
      panel.querySelector('.modal-body').innerHTML = `<div class="recipe-add-modal">
        <div class="recipe-add-head">${recipeVisual(recipe, 'small')}<div><span class="eyebrow">一键加入当日记录</span><h3>${esc(recipe.name)}</h3><p>${esc(recipe.desc)}</p></div></div>
        ${dup ? `<div class="helper-banner warm">${ui().icon('sparkles')}<span>今天已经加过一次，要再加一份吗？壳壳不会拦你，只是先告诉你一声。</span></div>` : ''}
        ${conflict ? `<div class="helper-banner warm">${ui().icon('sparkles')}<span>这道食谱含你的过敏原 ${esc(allergens.join('、'))}，建议换一道；如果你确认仍要记录，也可以继续。</span></div>` : ''}
        <section class="draft-section"><div class="draft-section-head"><div><h3>份数与食材克数</h3><p>选份数，或直接改下面任一食材克数</p></div></div><div class="segmented wide">${[0.5, 1, 1.5, 2].map((p) => `<button type="button" class="${draft.portions === p ? 'is-active' : ''}" data-add-portion="${p}">${p} 份</button>`).join('')}</div><div class="ingredient-edit-list">${recipe.ingredients.map((it, idx) => { const f = dom().getFood(it.foodId); return `<label class="ingredient-edit-row"><span>${esc(f.emoji)} ${esc(f.name)}</span><span><input type="number" min="0" max="1000" step="5" value="${draft.grams[idx]}" data-ingredient-grams="${idx}"><em>g</em></span></label>`; }).join('')}</div>${recipe.oil ? `<label class="field form-row"><span class="field-label">本餐用油</span><div class="input-group"><input class="input" id="recipe-add-oil" type="number" min="0" max="30" value="${draft.oil}"><span class="input-suffix">g（替换食谱基准用油）</span></div></label>` : ''}</section>
        <section class="draft-section"><div class="draft-section-head"><div><h3>加到哪一天</h3><p>默认按当前时间推断餐次，可修改</p></div></div><div class="chip-row">${Object.keys(D.mealMeta).map((k) => `<button type="button" class="chip tiny-chip ${draft.meal === k ? 'is-selected' : ''}" data-add-meal="${k}">${D.mealMeta[k].icon} ${D.mealMeta[k].label}</button>`).join('')}</div><div class="draft-date-row"><label class="field"><span class="field-label">日期</span><input class="input" id="recipe-add-date" type="date" value="${draft.date}" max="${maxDate}"></label></div>${planned ? `<div class="helper-banner warm">${ui().icon('clock')}<span>明天或未来日期会按预记保存：虚线贴纸 + 小时钟，不计入今天的已摄入。</span></div>` : ''}</section>
        <section class="draft-final-summary recipe-impact"><span class="eyebrow">加入后的影响</span><p>${esc(impact)}</p>${easy ? '' : `<div class="draft-summary-macros"><span>蛋白质 +${nut.p}g</span><span>碳水 ${nut.c}g</span><span>脂肪 ${nut.f}g</span></div>`}</section>
        <div class="draft-actions"><button type="button" class="btn btn-ghost" data-recipe-add-cancel>再看看</button><button type="button" class="btn btn-primary" data-recipe-add-save>${ui().icon('check')}${dup ? '再加一份' : (planned ? '预记到这天' : '加入今日')}</button></div>
      </div>`;
      panel.querySelectorAll('[data-add-portion]').forEach((btn) => { btn.onclick = () => { draft.portions = Number(btn.dataset.addPortion); draft.grams = recipe.ingredients.map((it) => Math.round(it.grams * draft.portions)); draft.oil = Math.round((recipe.oil || 0) * draft.portions); paint(panel); }; });
      panel.querySelectorAll('[data-ingredient-grams]').forEach((input) => { input.onchange = () => { const idx = Number(input.dataset.ingredientGrams); draft.grams[idx] = dom().clamp(Math.round(Number(input.value) || 0), 0, 1000); draft.portions = null; paint(panel); }; });
      const oilInput = panel.querySelector('#recipe-add-oil'); if (oilInput) oilInput.onchange = () => { draft.oil = dom().clamp(Math.round(Number(oilInput.value) || 0), 0, 30); paint(panel); };
      panel.querySelectorAll('[data-add-meal]').forEach((btn) => { btn.onclick = () => { draft.meal = btn.dataset.addMeal; paint(panel); }; });
      panel.querySelector('#recipe-add-date').onchange = (e) => { if (!e.target.value || e.target.value > maxDate) { ui().toast('最多可以选择未来 7 天'); return; } draft.date = e.target.value; paint(panel); };
      panel.querySelector('[data-recipe-add-cancel]').onclick = () => ui().closeModal();
      panel.querySelector('[data-recipe-add-save]').onclick = () => {
        const isPlanned = draft.date > today; const specs = recipe.ingredients.map((it, idx) => ({ foodId: it.foodId, grams: draft.grams[idx], estimated: false })).filter((it) => it.grams > 0);
        if (!specs.length) { ui().toast('至少保留一种食材再保存'); return; }
        const rec = store().buildRecord(specs, { date: draft.date, meal: draft.meal, status: isPlanned ? 'planned' : 'actual', source: 'recipe', oil: recipe.oil ? draft.oil : 0, coverEmoji: recipe.emoji, coverColor: recipe.color, note: recipe.name });
        rec.recipeId = recipe.id; rec.recipeName = recipe.name; rec.portions = draft.portions || 1;
        store().addRecord(rec); ui().closeModal(true); if (KD.app.setSelectedDate) KD.app.setSelectedDate(rec.date); if (KD.app.refresh) KD.app.refresh(); if (KD.app.pulseEgg) KD.app.pulseEgg('recorded'); if (KD.app.evaluateAdaptive) KD.app.evaluateAdaptive();
        ui().toast(isPlanned ? '预记已经贴到日历' : '已贴到日历', { actionText: '撤销', duration: 5000, onAction: () => { store().deleteRecord(rec.id); if (KD.app.refresh) KD.app.refresh(); if (KD.app.evaluateAdaptive) KD.app.evaluateAdaptive(); ui().announce('已撤销加入食谱'); } });
        ui().announce('已加入当日记录并生成一枚贴纸');
      };
    };
    ui().openModal({ title: '加入今日记录', eyebrow: '确认份数与餐次', className: 'modal-tall modal-recipe-add', content: '<div class="recipe-add-modal"></div>', onMount: paint });
  }

  function openAllergenSettings() { ui().closeModal(true); app().ui.openPlanPrefs = true; app().switchTab('plan'); }

  KD.tabs = KD.tabs || {};
  KD.tabs.recipes = {
    render(root) {
      const state = store().state; const easy = !!state.settings.easyMode; const status = app().statusStrip('recipes'); const { ranked, ctx } = rankedRecipes(state);
      const batch = Math.max(0, Number(app().ui.recipeBatch) || 0); const maxBatch = Math.max(1, Math.ceil(ranked.length / 3)); const safeBatch = Math.min(batch, maxBatch - 1); app().ui.recipeBatch = safeBatch;
      const current = ranked.slice(safeBatch * 3, safeBatch * 3 + 3); const nextBatchDisabled = safeBatch >= maxBatch - 1;
      const isMaintenance = ctx.target.source === 'maintenance';
      const recommendationHtml = ranked.length === 0
        ? `<div class="state-empty recipe-empty">${ui().icon('recipes')}<h3>按你的过敏设置，当前没有合适的食谱</h3><p>过敏原会被硬过滤，壳壳不会拿含过敏原的替代品来凑数。</p><div class="empty-actions"><button type="button" class="btn btn-soft btn-small" data-allergen-settings>查看过敏设置</button><button type="button" class="btn btn-primary btn-small" data-search-other>搜索其他食谱</button></div></div>`
        : `<div class="recommend-strip" aria-label="今天适合吃推荐">${current.map((item) => recommendedCard(item, easy)).join('')}</div>`;
      const categories = ['全部', '快手', '高蛋白', '免开火', '素食', '家常', '早餐'];
      const libCategory = app().ui.recipeCategory || '全部'; const libQuery = String(app().ui.recipeQuery || '').trim().toLowerCase();
      const libRecipes = D.recipes.filter((r) => {
        if (libCategory !== '全部' && !(r.tags || []).includes(libCategory)) return false;
        if (!libQuery) return true;
        return [r.name, r.desc, ...(r.tags || []), ...(r.ingredients || []).map((it) => (dom().getFood(it.foodId) || {}).name || '')].join(' ').toLowerCase().includes(libQuery);
      });
      root.innerHTML = `<div class="page recipes-page">
        <header class="page-header"><div><div class="page-title-row"><h1>食谱</h1><span class="pill pill-green">下一餐灵感</span></div><p class="subtitle">按今天的缺口、偏好与厨房条件，找到吃得上的那一餐。</p></div><button type="button" class="icon-btn" data-allergen-settings aria-label="查看过敏设置">${ui().icon('settings')}</button></header>
        ${status}
        ${isMaintenance ? `<div class="helper-banner warm plan-hint-banner">${ui().icon('leaf')}<span>还没有正式目标，先按维持估算推荐；去计划页生成一周计划会更合适。</span><button type="button" class="link-btn" data-go-plan>去计划页${ui().icon('chevronRight')}</button></div>` : ''}
        <section class="recommend-section"><div class="section-head"><div><h2>今天适合吃</h2><p>${easy ? '轻松模式中，用定性理由帮你选' : `按${D.mealMeta[ctx.nextMeal].label}的可用额度与今天的营养缺口匹配`}</p></div><button type="button" class="btn btn-soft btn-tiny" data-next-batch ${nextBatchDisabled ? 'disabled' : ''}>${ui().icon('sparkles')}${nextBatchDisabled ? '已看过这一批' : '换一批'}</button></div>${recommendationHtml}</section>
        <section class="library-section"><div class="section-head"><div><h2>食谱库</h2><p>${libRecipes.length} 道食谱 · 可按分类与关键词慢慢选</p></div></div>
          <div class="search-box recipe-search">${ui().icon('search')}<input type="search" id="recipe-library-search" placeholder="搜食谱名、食材或标签…" value="${esc(app().ui.recipeQuery || '')}" autocomplete="off" aria-label="搜索食谱库"></div>
          <div class="chip-row library-cats">${categories.map((c) => `<button type="button" class="chip tiny-chip ${libCategory === c ? 'is-selected teal' : ''}" data-recipe-cat="${esc(c)}">${esc(c)}</button>`).join('')}</div>
          <div class="recipe-library-grid">${libRecipes.length ? libRecipes.map((r) => libraryCard(r, easy)).join('') : `<div class="state-empty small-empty">${ui().icon('recipes')}<h3>没有找到匹配的食谱</h3><p>换个关键词，或切回“全部”看看。</p></div>`}</div>
        </section>
      </div>`;
      const page = root.querySelector('.recipes-page'); const strip = page.querySelector('.status-strip'); if (strip) strip.onclick = () => app().openTodayOverview();
      page.querySelectorAll('[data-allergen-settings]').forEach((btn) => { btn.onclick = () => openAllergenSettings(); });
      page.querySelectorAll('[data-go-plan]').forEach((btn) => { btn.onclick = () => app().switchTab('plan'); });
      const next = page.querySelector('[data-next-batch]'); if (next) next.onclick = () => { if (nextBatchDisabled) { ui().toast('今天适合吃的已经都看过了，去食谱库慢慢选吧'); return; } app().ui.recipeBatch = safeBatch + 1; app().refresh(); };
      page.querySelectorAll('[data-open-recipe]').forEach((btn) => { btn.onclick = () => openRecipeDetail(btn.dataset.openRecipe); });
      page.querySelectorAll('[data-add-recipe]').forEach((btn) => { btn.onclick = () => openRecipeAddModal(btn.dataset.addRecipe, 1); });
      const searchOther = page.querySelector('[data-search-other]'); if (searchOther) searchOther.onclick = () => { app().ui.recipeCategory = '全部'; app().ui.recipeQuery = ''; app().refresh(); setTimeout(() => { const s = document.getElementById('recipe-library-search'); if (s) { s.scrollIntoView({ behavior: 'smooth', block: 'center' }); s.focus(); } }, 50); };
      const libSearch = page.querySelector('#recipe-library-search'); if (libSearch) libSearch.oninput = () => { app().ui.recipeQuery = libSearch.value; window.clearTimeout(KD.tabs.recipes._timer); KD.tabs.recipes._timer = window.setTimeout(() => { app().refresh({ keepFocus: '#recipe-library-search' }); }, 260); };
      page.querySelectorAll('[data-recipe-cat]').forEach((btn) => { btn.onclick = () => { app().ui.recipeCategory = btn.dataset.recipeCat; app().refresh(); }; });
    }
  };
})();
