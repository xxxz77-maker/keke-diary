(function () {
  'use strict';
  const KD = (window.KD = window.KD || {});
  const dom = () => KD.domain;
  const ui = () => KD.ui;
  const store = () => KD.store;
  const app = () => KD.app;
  const esc = (v) => KD.domain.escapeHTML(v);

  const OPTIONS = {
    sex: [['female', '女性'], ['male', '男性'], ['unknown', '不愿透露']],
    activity: [['sedentary', '久坐少动'], ['light', '轻度活动'], ['moderate', '中度活动'], ['active', '高度活动'], ['very_active', '体力工作 / 高强度']],
    intensity: [['gentle', '温和起步'], ['steady', '稳步推进'], ['focused', '更紧凑一些']],
    tastes: ['喜辣', '喜甜', '喜酸', '清淡', '咸鲜', '都可以'],
    allergens: ['花生', '坚果', '牛奶', '鸡蛋', '小麦', '大豆', '海鲜'],
    restrictions: ['不吃辣', '不吃香菜', '不吃动物内脏', '素食'],
    takeout: ['几乎不', '每周 1 至 2 次', '每周 3 至 5 次', '几乎每天', '说不清'],
    kitchen: ['有完整厨房', '小厨房或共享厨房', '无厨房只能加热', '完全不做饭'],
    budget: ['30 元以内', '31 至 60 元', '61 至 100 元', '100 元以上', '不想设置'],
    exercise: ['居家无器械', '健身房', '户外场地', '办公室碎片时间', '暂时不运动'],
    health: [['none', '以上都没有'], ['pregnant', '孕期或哺乳期'], ['minor', '未成年人'], ['underweight', '体重过低'], ['chronic', '慢性病'], ['eating_disorder', '有进食障碍史']]
  };
  const mealDisplayOrder = ['breakfast', 'lunch', 'dinner', 'snack'];

  function optionLabel(list, value) { const found = list.find((x) => (Array.isArray(x) ? x[0] : x) === value); return Array.isArray(found) ? found[1] : (found || value || ''); }
  function effectiveGap(plan) { return Math.max(0, Number(plan.deficit) || (plan.tdee - plan.target) || 0); }

  function renderAlternativeCard(alt, easy) {
    const kcalText = easy ? '估算区间已收起' : `约 ${alt.kcalRange[0]} 至 ${alt.kcalRange[1]} kcal`;
    const proteinText = easy ? '' : ` · 蛋白质约 ${alt.proteinRange[0]} 至 ${alt.proteinRange[1]}g`;
    return `<article class="alternative-card"><div class="alternative-head"><span class="pill ${alt.kind === '便利店' ? 'pill-teal' : 'pill-coral'}">${esc(alt.kind)}</span><strong>${esc(alt.name)}</strong></div><p>${esc(alt.tip)}</p><div class="alternative-bottom"><span class="pill pill-outline">外食估算，仅供参考</span><small>${kcalText}${proteinText}</small></div></article>`;
  }
  function renderTakeoutToday(plan, easy) {
    const alts = [].concat((plan.alternatives && plan.alternatives.lunch) || [], (plan.alternatives && plan.alternatives.dinner) || []);
    if (!alts.length) return '';
    return `<section class="takeout-today card-teal"><div class="section-head"><div><span class="eyebrow">今天点外卖怎么选</span><h2>先看今天不费力的选择</h2><p>外卖频率高时，把可执行的备选放在首屏，不绑定任何品牌。</p></div><span class="pill pill-teal">${ui().icon('recipes')}外食估算</span></div><div class="takeout-today-list">${alts.slice(0, 2).map((a) => renderAlternativeCard(a, easy)).join('')}</div><p class="tiny muted">外卖请自行确认配料与过敏原；估算值可在记餐后自行修改克数与油量。</p></section>`;
  }

  function renderPlanMetrics(plan, easy) {
    if (easy) return `<div class="easy-plan-metrics"><span class="easy-badge">轻松模式中</span><div><strong>热量、TDEE、缺口与三大营养素目标都已收起</strong><p>餐次结构、食材名称、食材克数与计划份量仍可使用；计划自适应仍在后台守护节奏，提示会使用定性文案。</p></div></div>`;
    const gap = effectiveGap(plan);
    const gapNote = gap <= 0 ? (plan.floorApplied ? '当前以底线保护为先，暂不制造缺口' : '先保证吃够底线，暂不设置缺口') : 'TDEE 减去每日可摄入目标';
    return `<div class="plan-metrics">
      <div class="plan-metric"><span class="metric-label">每日总消耗（估算）</span><strong>${plan.tdee} <small>kcal</small></strong><p>这是身体一天消耗的估算，不是你要吃的量</p></div>
      <div class="plan-metric is-target"><span class="metric-label">每日可摄入目标${plan.floorApplied ? '<em class="pill pill-yellow">底线保护</em>' : ''}</span><strong>${plan.target} <small>kcal</small></strong><p>${plan.floorApplied ? `已按${optionLabel(OPTIONS.sex, plan.form.sex)}最低摄入底线调整` : '计划页唯一写入方，所有页面只读这份快照'}</p></div>
      <div class="plan-metric"><span class="metric-label">计划热量缺口（估算）</span><strong>${gap} <small>kcal</small></strong><p>${gapNote}</p></div>
    </div>
    <div class="plan-macro-targets"><div class="macro-item protein"><span class="macro-label">蛋白质目标</span><strong class="macro-value">${plan.macros.protein} g</strong></div><div class="macro-item carb"><span class="macro-label">碳水目标</span><strong class="macro-value">${plan.macros.carbs} g</strong></div><div class="macro-item fat"><span class="macro-label">脂肪目标</span><strong class="macro-value">${plan.macros.fat} g</strong></div></div>
    <p class="tiny muted plan-rounding-note">三大营养素按 4 / 4 / 9 kcal 计算并做吸收舍入：${plan.macros.protein * 4 + plan.macros.carbs * 4 + plan.macros.fat * 9} kcal，与目标偏差不超过 10 kcal。</p>`;
  }

  function renderAdjustmentCard(plan, easy) {
    const active = (plan.adjustments || []).filter((a) => !a.undone).sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
    if (!active.length) return '';
    const adj = active[0]; const today = dom().dateKey(); const effectiveText = adj.effectiveDate > today ? `明天（${dom().formatDate(adj.effectiveDate, 'short')}）00:00 起生效` : '已生效';
    const changed = adj.increase > 0;
    return `<section class="adjustment-card card-yellow"><div class="adjustment-icon">${ui().icon('heart')}</div><div class="adjustment-copy"><span class="eyebrow">计划自适应 · ${esc(effectiveText)}</span><h2>${easy ? '壳壳把计划放宽了一点' : (changed ? '壳壳把目标放宽了一点' : '壳壳把餐单换得更方便了一点')}</h2><p>${easy ? '这两天按原计划有点紧，壳壳把计划放宽了一点，加了一份更方便的选择。我们先把节奏走稳。' : `${adj.message}${changed ? ` 调整前 ${adj.from.target} kcal → 调整后 ${adj.to.target} kcal。` : ' 目标已到每日总消耗，只做餐单简化。'}`}</p><div class="adjustment-actions">${adj.effectiveDate >= today ? `<button type="button" class="btn btn-soft btn-small" data-undo-adjustment="${esc(adj.id)}">撤销这次调整</button>` : ''}<button type="button" class="btn btn-ghost btn-small" data-view-dynamics>查看计划动态</button></div></div></section>`;
  }

  function renderMealPlan(plan, easy, selectedDay) {
    const today = dom().dateKey(); const safeIndex = dom().clamp(Number(selectedDay) || 0, 0, 6); const dayIdx = Math.min(safeIndex, (plan.mealPlan || []).length - 1);
    const day = plan.mealPlan[dayIdx]; if (!day) return '';
    const date = dom().addDays(today, dayIdx); const valid = dom().validatePlanDay(day, plan);
    const dayTabs = plan.mealPlan.map((d, i) => { const dd = dom().addDays(today, i); return `<button type="button" class="plan-day-tab ${i === dayIdx ? 'is-active' : ''}" data-plan-day="${i}" role="tab" aria-selected="${i === dayIdx}"><span>第 ${i + 1} 天</span><strong>${i === 0 ? '今天' : dom().weekdayShort(dd)}</strong><small>${esc(dom().formatDate(dd, 'md'))}</small></button>`; }).join('');
    const mealCards = mealDisplayOrder.map((key) => {
      const meal = day.meals[key]; if (!meal) return '';
      const nutrition = easy ? '' : `<div class="plan-meal-nutrition"><strong>${meal.totals.kcal} kcal</strong><span>蛋 ${meal.totals.p}g · 碳 ${meal.totals.c}g · 脂 ${meal.totals.f}g</span></div>`;
      return `<article class="plan-meal-card ${meal.optional ? 'is-optional' : ''}"><div class="plan-meal-head"><div><span class="meal-icon">${KD.DATA.mealMeta[key].icon}</span><h3>${esc(meal.label)}</h3>${meal.optional ? '<em class="pill pill-outline">可选加餐</em>' : ''}</div><span class="plan-meal-meta">${ui().icon('clock')}${meal.minutes} 分钟 · ${esc((meal.cookware || ['免开火']).join(' / '))}</span></div><div class="plan-food-list">${meal.items.map((it) => `<div class="plan-food-row"><span>${esc(it.emoji || '🍽️')}</span><strong>${esc(it.name)}</strong><em>${Math.round(Number(it.grams) || 0)}g</em></div>`).join('')}${meal.oil > 0 ? `<div class="plan-food-row oil"><span>🫗</span><strong>烹调用油</strong><em>${Math.round(meal.oil)}g</em></div>` : ''}</div>${nutrition}</article>`;
    }).join('');
    const summary = easy ? `<span class="pill pill-teal">四餐齐全 · 数值已收起</span>` : `<span class="pill ${valid.ok ? 'pill-green' : 'pill-yellow'}">${valid.ok ? '热量与营养已校验' : '正在校验'}</span><span>合计 <strong>${day.totals.kcal} / ${plan.target} kcal</strong></span>`;
    return `<section class="meal-plan-section" id="plan-meal-section"><div class="section-head"><div><h2>这一周怎么吃</h2><p>每天早餐、午餐、晚餐与可选加餐齐全，食材克数可以直接照着准备</p></div><span class="pill pill-soft">${plan.form.kitchen === '无厨房只能加热' || plan.form.kitchen === '完全不做饭' ? '免开火方案' : '有厨房方案'}</span></div>
      <div class="plan-day-tabs" role="tablist" aria-label="选择计划日">${dayTabs}</div>
      <article class="plan-day-card card"><div class="plan-day-head"><div><span class="eyebrow">${esc(dom().formatDate(date, 'full'))}</span><h3>${dayIdx === 0 ? '今天的餐单' : `第 ${dayIdx + 1} 天餐单`}</h3></div><div class="plan-day-summary">${summary}</div></div><div class="plan-meals">${mealCards}</div><div class="plan-day-check"><span>${ui().icon('check')}</span>四餐齐全 · 无过敏原 · 总热量与三大营养素均在允许偏差内</div></article>
    </section>`;
  }

  function renderAlternatives(plan, easy) {
    const alts = plan.alternatives || { lunch: [], dinner: [] };
    const promoted = (plan.promotedAlternatives || []).filter((d) => d >= dom().dateKey()).length;
    return `<section class="alternatives-section"><div class="section-head"><div><h2>外卖与便利店备选</h2><p>每个午餐和晚餐都有可以直接说出口的选择方法</p></div>${promoted ? `<span class="pill pill-teal">已加 ${promoted} 份便利备选</span>` : ''}</div>
      <div class="alternatives-grid"><div class="alternative-group"><h3>${KD.DATA.mealMeta.lunch.icon} 午餐备选</h3>${(alts.lunch || []).map((a) => renderAlternativeCard(a, easy)).join('')}</div><div class="alternative-group"><h3>${KD.DATA.mealMeta.dinner.icon} 晚餐备选</h3>${(alts.dinner || []).map((a) => renderAlternativeCard(a, easy)).join('')}</div></div>
      <p class="tiny muted">外卖请自行确认配料与过敏原；所有备选均为通用品类，不含品牌广告。</p>
    </section>`;
  }

  function renderDynamics(plan, easy) {
    const list = (plan.adjustments || []).slice().reverse();
    const items = list.length ? list.map((a) => {
      const changed = a.increase > 0;
      const changeText = easy ? (changed ? '把目标放宽了一点，并加了更方便的备选' : '只把餐单换得更方便了一点') : (changed ? `目标 ${a.from.target} → ${a.to.target} kcal（+${a.increase}）` : `目标保持 ${a.to.target} kcal（已到每日总消耗），只简化餐单`);
      return `<div class="dynamics-row ${a.undone ? 'is-undone' : ''}"><span class="dynamics-dot"></span><div class="dynamics-main"><div><strong>${a.undone ? '已撤销的调整' : '壳壳把计划放宽了一点'}</strong><em class="pill pill-outline">${esc(dom().formatDate(a.effectiveDate, 'short'))} 生效</em></div><p>${esc(changeText)}</p><small>评估日：${esc(dom().formatDate(a.evaluatedOn, 'short'))} · 原因：连续两个完整自然日有实际记录，且摄入超过当日目标 110%</small></div>${!a.undone && a.effectiveDate >= dom().dateKey() ? `<button type="button" class="btn btn-soft btn-tiny" data-undo-adjustment="${esc(a.id)}">撤销</button>` : ''}</div>`;
    }).join('') : `<div class="dynamics-empty">${ui().icon('leaf')}<p>还没有调整记录。只有连续两个完整自然日都有实际餐食记录、且每天摄入都超过当日目标 110%，壳壳才会在次日把计划放宽一点。单日吃多、没有记录或只有预记都不会触发。</p></div>`;
    return `<section class="dynamics-section" id="plan-dynamics"><div class="section-head"><div><h2>计划动态</h2><p>每次调整的日期、前后目标与原因都保留在这里</p></div><span class="pill pill-soft">${list.length} 条</span></div><div class="card dynamics-card">${items}</div></section>`;
  }

  function renderPlanResult(state) {
    const plan = state.plan; const easy = !!state.settings.easyMode; const today = dom().dateKey(); const paused = !plan.active;
    const dayIndex = app().ui.planDayIndex || 0;
    const title = plan.maintenanceOnly ? '一周维持计划' : '一周启动减脂计划';
    const status = app().statusStrip('plan');
    const floorBanner = plan.floorApplied ? `<div class="floor-banner">${ui().icon('heart')}<div><strong>目标已按${optionLabel(OPTIONS.sex, plan.form.sex)}最低摄入底线调整为 ${easy ? '安全底线' : `${plan.target} kcal`}${easy ? '（数值已收起）' : ''}</strong><p>${easy ? '这个目标已经接近身体的最低需要，壳壳把它守在了底线上。我们先保证吃够，再慢慢来。' : `这个目标已经接近身体的最低需要，壳壳把它守在了 ${plan.target} kcal 的底线上。我们先保证吃够，再慢慢来。`}</p></div></div>` : '';
    const maintenanceBanner = plan.maintenanceOnly ? `<div class="helper-banner warm">${ui().icon('heart')}<span>目前只生成记录与维持型计划，不设置热量缺口；孕期、哺乳期、未成年人、体重过低或有相关健康情况时，请在专业人士指导下进行。</span></div>` : '';
    return `<div class="page plan-page">
      <header class="page-header"><div><div class="page-title-row"><h1>计划</h1><span class="pill pill-yellow">唯一目标来源</span></div><p class="subtitle">先帮自己走稳第一周，不追求一周内的体重变化。</p></div><button type="button" class="icon-btn" data-edit-plan aria-label="编辑计划偏好">${ui().icon('edit')}</button></header>
      ${status}
      ${paused ? `<section class="paused-banner card-warm"><div>${ui().icon('clock')}<div><strong>计划已暂停</strong><p>今天仍沿用当日目标快照，明天 00:00 起回落到维持估算；历史快照保持不变。</p></div></div><div class="paused-actions"><button type="button" class="btn btn-teal btn-small" data-resume-plan>恢复原计划</button><button type="button" class="btn btn-soft btn-small" data-edit-plan>重新制定计划</button></div></section>` : ''}
      ${plan.form.takeoutFreq === '几乎每天' ? renderTakeoutToday(plan, easy) : ''}
      ${renderAdjustmentCard(plan, easy)}
      <section class="plan-result-card card">
        <div class="plan-result-hero"><div><span class="eyebrow">${plan.maintenanceOnly ? '维持型计划' : '减脂启动计划'} · 第 ${plan.version} 版</span><h2>${title}</h2><p class="plan-explain">一周内的体重波动，大多来自水分、糖原和作息的变化；脂肪的减少需要更长周期。这一周我们先做三件事：吃够、吃稳、记录得下去。</p><div class="first-week-goal">${ui().icon('leaf')}第一周目标：建立可执行的三餐节奏</div></div><div class="plan-result-seal"><span><img class="pet-mini" src="assets/pet.png" alt=""></span><small>壳壳陪你<br>走稳第一周</small></div></div>
        ${floorBanner}${maintenanceBanner}
        ${renderPlanMetrics(plan, easy)}
        <div class="plan-result-actions"><button type="button" class="btn btn-primary" data-edit-plan>${ui().icon('edit')}调整表单并重新生成</button>${paused ? `<button type="button" class="btn btn-teal" data-resume-plan>恢复计划</button>` : `<button type="button" class="btn btn-soft" data-pause-plan>暂停计划</button>`}</div>
      </section>
      ${renderMealPlan(plan, easy, dayIndex)}
      ${renderAlternatives(plan, easy)}
      ${renderDynamics(plan, easy)}
      <section class="plan-safety card-paper"><span class="safety-label">安全提示</span><p>${esc(plan.safetyNote)}</p></section>
    </div>`;
  }

  function prefilledForm(state) {
    const base = state.plan && state.plan.form ? Object.assign({}, state.user, state.plan.form) : Object.assign({}, state.user, {
      tastes: ['都可以'], allergens: [], customAllergens: [], restrictions: [], takeoutFreq: '说不清', kitchen: '有完整厨房', budget: '不想设置', exercise: ['暂时不运动'], healthFlags: []
    });
    return dom().normalizeForm(base);
  }
  function chipButtons(group, options, selected, single = false) {
    const set = new Set(Array.isArray(selected) ? selected : [selected]);
    return options.map((opt) => { const value = Array.isArray(opt) ? opt[0] : opt; const label = Array.isArray(opt) ? opt[1] : opt; return `<button type="button" class="chip tiny-chip ${set.has(value) ? 'is-selected' : ''} ${single ? 'single-option' : 'multi-option'}" data-${single ? 'single' : 'chip'}-group="${esc(group)}" data-value="${esc(value)}" aria-pressed="${set.has(value)}">${esc(label)}</button>`; }).join('');
  }
  function customTag(value) { return `<span class="custom-tag" data-custom-value="${esc(value)}">${esc(value)}<button type="button" data-remove-custom aria-label="移除${esc(value)}">${ui().icon('close')}</button></span>`; }
  function renderCustomInput(target, label, placeholder, initial = []) {
    return `<div class="custom-input-wrap" data-custom-wrap="${target}"><div class="input-group"><input class="input" type="text" maxlength="20" data-custom-input="${target}" placeholder="${esc(placeholder)}" aria-label="${esc(label)}"><button type="button" class="btn btn-soft btn-small" data-custom-add="${target}">添加</button></div><div class="custom-tag-list" data-custom-list="${target}">${(initial || []).map(customTag).join('')}</div></div>`;
  }

  function renderPlanForm(state) {
    const form = prefilledForm(state); const status = app().statusStrip('plan'); const hasPlan = !!state.plan; const selectedHealth = (form.healthFlags && form.healthFlags.length) ? form.healthFlags : ['none'];
    const easyUi = !!state.settings.easyMode; const intensityHints = easyUi ? ['先适应节奏', '稳步推进', '适合已有记录习惯'] : ['每日缺口约 200 kcal，先适应节奏', '每日缺口约 350 kcal，稳步推进', '每日缺口约 500 kcal，适合已有记录习惯'];
    const customRestrictions = (form.restrictions || []).filter((r) => !OPTIONS.restrictions.includes(r));
    const activityOptions = OPTIONS.activity.map(([v, l]) => `<option value="${v}" ${form.activity === v ? 'selected' : ''}>${l}</option>`).join('');
    const healthChips = chipButtons('health', OPTIONS.health, selectedHealth, false);
    const sexButtons = OPTIONS.sex.map(([v, l]) => `<button type="button" class="seg-btn ${form.sex === v ? 'is-active' : ''}" data-seg-group="sex" data-value="${v}">${l}</button>`).join('');
    const intensityButtons = OPTIONS.intensity.map(([v, l], idx) => `<button type="button" class="intensity-option ${form.intensity === v ? 'is-selected' : ''}" data-seg-group="intensity" data-value="${v}"><span>${idx === 0 ? '🌱' : (idx === 1 ? '🍃' : '🔥')}</span><strong>${l}</strong><small>${intensityHints[idx]}</small></button>`).join('');
    return `<div class="page plan-page plan-form-page">
      <header class="page-header"><div><div class="page-title-row"><h1>计划</h1><span class="pill pill-yellow">${hasPlan ? '更新目标' : '一周启动'}</span></div><p class="subtitle">把现实里的口味、外卖、厨房和预算写进来，计划才更容易执行。</p></div>${hasPlan ? `<button type="button" class="icon-btn" data-cancel-plan-edit aria-label="返回计划结果">${ui().icon('close')}</button>` : ''}</header>
      ${status}
      ${hasPlan ? `<div class="helper-banner warm edit-plan-banner">${ui().icon('sparkles')}<span>重新生成成功后，从今天起替换今天及未来 6 天的目标；今天之前的每日目标快照不会改变。</span></div>` : `<div class="helper-banner">${ui().icon('leaf')}<span>计划页是每日可摄入目标的唯一写入方。生成后会同步到日历、趋势、食谱与蛋蛋。</span></div>`}
      <div class="plan-form" id="plan-form">
        <section class="form-group"><div class="form-group-title">${ui().icon('heart')}身体数据与目标信息</div>
          <div class="field"><span class="field-label">生理性别 <small>${easyUi ? '只用于计算最低摄入底线，展示时注明用途' : '只用于计算 1200 / 1500 kcal 底线，展示时注明用途'}</small></span><div class="segmented wide" data-seg-group="sex">${sexButtons}</div></div>
          <div class="form-grid form-row"><label class="field"><span class="field-label">年龄</span><div class="input-group"><input class="input" id="plan-age" type="number" min="12" max="100" inputmode="numeric" value="${form.age}"><span class="input-suffix">岁</span></div></label><label class="field"><span class="field-label">身高</span><div class="input-group"><input class="input" id="plan-height" type="number" min="120" max="220" inputmode="decimal" value="${form.height}"><span class="input-suffix">cm</span></div></label><label class="field"><span class="field-label">体重</span><div class="input-group"><input class="input" id="plan-weight" type="number" min="30" max="250" step="0.1" inputmode="decimal" value="${form.weight}"><span class="input-suffix">kg</span></div></label><label class="field"><span class="field-label">日常活动</span><select class="select" id="plan-activity">${activityOptions}</select></label></div>
          <div class="field form-row"><span class="field-label">计划强度</span><div class="intensity-grid">${intensityButtons}</div><p class="field-hint">如果初步目标低于安全底线，系统会优先保护底线，不宣传减重效果。</p></div>
          <div class="field form-row"><span class="field-label">健康与适用性 <small>选填，用于保护底线</small></span><div class="chip-row">${healthChips}</div><p class="field-hint">勾选孕期/哺乳期、未成年、体重过低、慢性病或进食障碍史时，只生成记录与维持型计划，不设置热量缺口。</p></div>
        </section>
        <section class="form-group preferences-group" id="plan-prefs"><div class="form-group-title">${ui().icon('recipes')}生活习惯与偏好 <small>全部选填，不填也能生成</small></div>
          <div class="field"><span class="field-label">口味偏好 <small>最多选 3 项</small></span><div class="chip-row">${chipButtons('tastes', OPTIONS.tastes, form.tastes)}</div></div>
          <div class="field form-row"><span class="field-label">过敏原 <small>硬排除，餐单、备选和食谱推荐都不会出现</small></span><div class="chip-row">${chipButtons('allergens', OPTIONS.allergens, form.allergens)}</div>${renderCustomInput('allergens', '自定义过敏原', '例如：芒果、芝麻（回车添加）', form.customAllergens)}<p class="field-hint">支持自定义项同义词匹配；系统不承诺完全规避外卖后厨的交叉污染，结果页会提醒自行确认配料。</p></div>
          <div class="field form-row"><span class="field-label">忌口与饮食方式 <small>尽量避开，未避开时会标注并给替换项</small></span><div class="chip-row">${chipButtons('restrictions', OPTIONS.restrictions, form.restrictions)}</div>${renderCustomInput('restrictions', '自定义忌口', '例如：不吃芹菜（回车添加）', customRestrictions)}</div>
          <div class="field form-row"><span class="field-label">外卖频率</span><div class="chip-row">${chipButtons('takeout', OPTIONS.takeout, form.takeoutFreq, true)}</div></div>
          <div class="field form-row"><span class="field-label">厨房条件</span><div class="chip-row">${chipButtons('kitchen', OPTIONS.kitchen, form.kitchen, true)}</div></div>
          <div class="field form-row"><span class="field-label">每日餐饮预算</span><div class="chip-row">${chipButtons('budget', OPTIONS.budget, form.budget, true)}</div></div>
          <div class="field form-row"><span class="field-label">运动条件 <small>只用于活动建议，不因不运动降低计划质量</small></span><div class="chip-row">${chipButtons('exercise', OPTIONS.exercise, form.exercise)}</div></div>
        </section>
        <div class="plan-form-actions"><button type="button" class="btn btn-primary btn-block btn-generate" data-generate-plan>${ui().icon('sparkles')}${hasPlan ? '重新生成并同步目标' : '生成一周启动计划'}</button>${hasPlan ? `<button type="button" class="btn btn-ghost btn-block" data-cancel-plan-edit>先不改，返回结果</button>` : ''}<p class="tiny muted text-center">生成时会先校验四餐齐全、热量与营养偏差、过敏原与忌口，再一次性写入计划与目标快照。</p></div>
      </div>
    </div>`;
  }

  function bindCustomInputs(page) {
    page.querySelectorAll('[data-custom-add]').forEach((btn) => {
      const target = btn.dataset.customAdd; const wrap = btn.closest('[data-custom-wrap]'); const input = wrap.querySelector('[data-custom-input]'); const list = wrap.querySelector('[data-custom-list]');
      const addValues = () => {
        const vals = dom().splitCustom(input.value); if (!vals.length) return;
        vals.forEach((val) => { if (list.children.length >= 8) { ui().toast('自定义项最多先记 8 个'); return; } if (!Array.from(list.querySelectorAll('.custom-tag')).some((el) => el.dataset.customValue === val)) list.insertAdjacentHTML('beforeend', customTag(val)); });
        input.value = '';
      };
      btn.onclick = addValues; input.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ',' || e.key === '，') { e.preventDefault(); addValues(); } };
      list.onclick = (e) => { const rm = e.target.closest('[data-remove-custom]'); if (rm) rm.closest('.custom-tag').remove(); };
    });
  }

  function collectForm(page) {
    const active = (group) => { const btn = page.querySelector(`[data-seg-group="${group}"].is-active, [data-seg-group="${group}"].is-selected, [data-seg-group="${group}"] .is-active`); return btn ? btn.dataset.value : null; };
    const selected = (group) => Array.from(page.querySelectorAll(`[data-chip-group="${group}"].is-selected`)).map((b) => b.dataset.value);
    const single = (group) => { const btn = page.querySelector(`[data-single-group="${group}"].is-selected`); return btn ? btn.dataset.value : null; };
    const custom = (target) => Array.from(page.querySelectorAll(`[data-custom-list="${target}"] .custom-tag`)).map((el) => el.dataset.customValue);
    const healthSel = selected('health').filter((v) => v !== 'none');
    const exerciseSel = selected('exercise').filter((v) => v !== '暂时不运动');
    const tastes = selected('tastes');
    const restrictions = selected('restrictions').concat(custom('restrictions'));
    const sex = active('sex'), activity = page.querySelector('#plan-activity').value, intensity = active('intensity');
    return {
      sex, age: Number(page.querySelector('#plan-age').value), height: Number(page.querySelector('#plan-height').value), weight: Number(page.querySelector('#plan-weight').value),
      activity, intensity, healthFlags: healthSel, tastes: tastes.length ? tastes : ['都可以'], allergens: selected('allergens'), customAllergens: custom('allergens'), restrictions,
      takeoutFreq: single('takeout') || '说不清', kitchen: single('kitchen') || '有完整厨房', budget: single('budget') || '不想设置', exercise: exerciseSel.length ? exerciseSel : ['暂时不运动']
    };
  }

  function bindPlanForm(page) {
    const planStrip = page.querySelector('.status-strip'); if (planStrip) planStrip.onclick = () => app().openTodayOverview();
    page.querySelectorAll('.seg-btn').forEach((btn) => { btn.onclick = () => { const group = btn.dataset.segGroup; page.querySelectorAll(`[data-seg-group="${group}"] .seg-btn`).forEach((b) => { b.classList.toggle('is-active', b === btn); }); }; });
    page.querySelectorAll('.intensity-option').forEach((btn) => { btn.onclick = () => { page.querySelectorAll('.intensity-option').forEach((b) => b.classList.toggle('is-selected', b === btn)); }; });
    page.querySelectorAll('.single-option').forEach((btn) => { btn.onclick = () => { const group = btn.dataset.singleGroup; page.querySelectorAll(`[data-single-group="${group}"]`).forEach((b) => { const on = b === btn; b.classList.toggle('is-selected', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }); }; });
    page.querySelectorAll('.multi-option').forEach((btn) => {
      btn.onclick = () => {
        const group = btn.dataset.chipGroup; const value = btn.dataset.value; const groupBtns = Array.from(page.querySelectorAll(`[data-chip-group="${group}"]`));
        const exclusiveValue = group === 'health' ? 'none' : (group === 'tastes' ? '都可以' : (group === 'exercise' ? '暂时不运动' : null));
        const setOn = (b, on) => { b.classList.toggle('is-selected', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); };
        if (value === exclusiveValue) { groupBtns.forEach((b) => setOn(b, b === btn)); return; }
        if (exclusiveValue) { const ex = groupBtns.find((b) => b.dataset.value === exclusiveValue); if (ex) setOn(ex, false); }
        const willSelect = !btn.classList.contains('is-selected');
        if (group === 'tastes' && willSelect && groupBtns.filter((b) => b.classList.contains('is-selected') && b.dataset.value !== '都可以').length >= 3) { ui().toast('口味偏好最多选 3 项'); return; }
        setOn(btn, willSelect);
        if (group === 'tastes' && !groupBtns.some((b) => b.classList.contains('is-selected'))) { const all = groupBtns.find((b) => b.dataset.value === '都可以'); if (all) setOn(all, true); }
        if (group === 'exercise' && !groupBtns.some((b) => b.classList.contains('is-selected'))) { const none = groupBtns.find((b) => b.dataset.value === '暂时不运动'); if (none) setOn(none, true); }
        if (group === 'health' && !groupBtns.some((b) => b.classList.contains('is-selected'))) { const none = groupBtns.find((b) => b.dataset.value === 'none'); if (none) setOn(none, true); }
      };
    });
    bindCustomInputs(page);
    page.querySelectorAll('[data-generate-plan]').forEach((btn) => btn.onclick = () => {
      const form = collectForm(page);
      if (!Number.isFinite(form.age) || form.age < 12 || form.age > 100) { ui().toast('年龄请填 12 至 100 岁之间'); page.querySelector('#plan-age').focus(); return; }
      if (!Number.isFinite(form.height) || form.height < 120 || form.height > 220) { ui().toast('身高请填 120 至 220 cm 之间'); page.querySelector('#plan-height').focus(); return; }
      if (!Number.isFinite(form.weight) || form.weight < 30 || form.weight > 250) { ui().toast('体重请填 30 至 250 kg 之间'); page.querySelector('#plan-weight').focus(); return; }
      if (!form.sex || !form.intensity) { ui().toast('先把性别与计划强度选好'); return; }
      btn.disabled = true; btn.textContent = '壳壳正在把这一周排稳…';
      setTimeout(() => {
        try {
          const plan = dom().generatePlan(form, form); const checks = plan.mealPlan.map((day) => dom().validatePlanDay(day, plan));
          if (!checks.every((x) => x.ok)) throw new Error('plan validation failed');
          store().activatePlan(plan); app().ui.planEditing = false; app().ui.openPlanPrefs = false; app().ui.planDayIndex = 0; app().refresh({ scrollTop: 0 });
          ui().toast('目标已同步到日历', { duration: 3600 }); ui().announce('一周计划已生成，目标已同步到日历、趋势、食谱和蛋蛋');
        } catch (err) { console.warn(err); btn.disabled = false; btn.innerHTML = `${ui().icon('sparkles')}再试一次生成`; ui().toast('计划没有生成成功，请再试一次'); }
      }, 360);
    });
    page.querySelectorAll('[data-cancel-plan-edit]').forEach((btn) => { btn.onclick = () => { app().ui.planEditing = false; app().ui.openPlanPrefs = false; app().refresh({ scrollTop: 0 }); }; });
  }

  function bindPlanResult(page) {
    const state = store().state; const strip = page.querySelector('.status-strip'); if (strip) strip.onclick = () => app().openTodayOverview();
    page.querySelectorAll('[data-edit-plan]').forEach((btn) => { btn.onclick = () => { app().ui.planEditing = true; app().refresh({ scrollTop: 0 }); }; });
    page.querySelectorAll('[data-resume-plan]').forEach((btn) => { btn.onclick = () => { store().resumePlan(); app().refresh(); ui().toast('计划已恢复，目标已同步到今天及未来 6 天'); }; });
    page.querySelectorAll('[data-pause-plan]').forEach((btn) => { btn.onclick = async () => {
      const ok = await ui().confirm({ title: '暂停当前计划', message: '暂停后今天仍沿用当日目标快照，明天 00:00 起回落到维持估算。', detail: '历史日期的目标快照不会被修改；之后可以随时恢复原计划或重新制定。', confirmText: '暂停计划', cancelText: '继续执行' });
      if (!ok) { app().refresh(); return; }
      store().pausePlan(); app().refresh(); ui().toast('计划已暂停，今天的目标不变，明天起使用维持估算');
    }; });
    page.querySelectorAll('[data-plan-day]').forEach((btn) => { btn.onclick = () => { app().ui.planDayIndex = Number(btn.dataset.planDay); app().refresh(); }; });
    page.querySelectorAll('[data-view-dynamics]').forEach((btn) => { btn.onclick = () => { const el = document.getElementById('plan-dynamics'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }; });
    page.querySelectorAll('[data-undo-adjustment]').forEach((btn) => { btn.onclick = async () => {
      const id = btn.dataset.undoAdjustment; const adj = (state.plan.adjustments || []).find((a) => a.id === id); if (!adj) return;
      const ok = await ui().confirm({ title: '撤销这次调整', message: '撤销后，未来的目标会恢复到调整前，同一组两日窗口不再重复触发。', detail: '已经过去的历史目标快照保持不变；如果调整还没到生效日，会直接撤销未来的新快照。', confirmText: '撤销调整', cancelText: '保留调整' });
      if (!ok) { app().refresh(); return; }
      const done = dom().undoAdjustment(state, id, dom().dateKey()); if (done) { store().save(); app().refresh(); ui().toast('已撤销这次调整，同一组两日窗口不会重复触发'); } else { ui().toast('这次调整已经撤销过了'); }
    }; });
  }

  KD.tabs = KD.tabs || {};
  KD.tabs.plan = {
    render(root) {
      const state = store().state; const uiState = app().ui;
      if (!state.plan) uiState.planEditing = true;
      if (uiState.openPlanPrefs && state.plan) uiState.planEditing = true;
      const showForm = !state.plan || !!uiState.planEditing;
      root.innerHTML = showForm ? renderPlanForm(state) : renderPlanResult(state);
      const page = root.querySelector('.plan-page');
      if (showForm) {
        bindPlanForm(page);
        if (uiState.openPlanPrefs) {
          const prefs = page.querySelector('#plan-prefs');
          setTimeout(() => { if (prefs) prefs.scrollIntoView({ behavior: 'smooth', block: 'start' }); uiState.openPlanPrefs = false; }, 120);
        }
      } else { bindPlanResult(page); }
    }
  };
})();
