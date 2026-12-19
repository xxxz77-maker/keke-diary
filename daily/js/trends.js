(function () {
  'use strict';
  const KD = (window.KD = window.KD || {});
  const dom = () => KD.domain;
  const ui = () => KD.ui;
  const store = () => KD.store;
  const app = () => KD.app;
  const esc = (v) => KD.domain.escapeHTML(v);

  function rangeDates(days, today) { const dates = []; for (let i = days - 1; i >= 0; i -= 1) dates.push(dom().addDays(today, -i)); return dates; }
  function hasWater(state, date) { return Object.prototype.hasOwnProperty.call(state.waters || {}, date); }
  function recordDaysCount(state, dates) { return dates.filter((d) => dom().daySummary(state, d).actualCount > 0).length; }
  function avg(arr) { const nums = arr.filter((v) => v != null && Number.isFinite(Number(v))).map(Number); return nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : 0; }

  function buildTrendData(state, dates) {
    const today = dom().dateKey(); const easy = !!state.settings.easyMode;
    const summaries = dates.map((d) => dom().daySummary(state, d));
    const records = summaries.filter((s) => s.actualCount > 0);
    const intake = dates.map((d, i) => summaries[i].actualCount > 0 ? summaries[i].actualKcal : null);
    const target = summaries.map((s) => s.target.target);
    const weightMap = new Map((state.weights || []).map((w) => [w.date, Number(w.kg)]));
    const weight = dates.map((d) => weightMap.has(d) ? weightMap.get(d) : null);
    const water = dates.map((d) => hasWater(state, d) ? Number(state.waters[d]) : null);
    const waterTargets = summaries.map((s) => s.waterGoal);
    const exKcal = dates.map((d, i) => summaries[i].exercises.length ? summaries[i].exerciseKcal : null);
    const exMin = dates.map((d, i) => summaries[i].exercises.length ? summaries[i].exerciseMin : null);
    const exRecordedKcal = exKcal.filter((v) => v != null); const exAvg = exRecordedKcal.length ? Math.round(exRecordedKcal.reduce((a, b) => a + b, 0) / exRecordedKcal.length) : 0;
    const p = records.reduce((s, x) => s + x.actualP, 0), c = records.reduce((s, x) => s + x.actualC, 0), f = records.reduce((s, x) => s + x.actualF, 0);
    const pe = p * 4, ce = c * 4, fe = f * 9; const totalE = pe + ce + fe;
    const macroData = totalE > 0 ? [
      { key: 'carb', label: '碳水', value: ce, color: '#e5c35c', sub: `日均 ${records.length ? Math.round(c / records.length * 10) / 10 : 0}g` },
      { key: 'protein', label: '蛋白质', value: pe, color: '#78b3a7', sub: `日均 ${records.length ? Math.round(p / records.length * 10) / 10 : 0}g` },
      { key: 'fat', label: '脂肪', value: fe, color: '#df8f7f', sub: `日均 ${records.length ? Math.round(f / records.length * 10) / 10 : 0}g` }
    ] : [];
    const anyData = summaries.some((s) => s.actualCount > 0 || s.exercises.length > 0 || hasWater(state, s.date));
    return { summaries, recordCount: records.length, intake, target, weight, water, waterTargets, exKcal, exMin, exAvg, macroData, anyData, easy };
  }

  function targetStepValues(state, dates) { return dates.map((d) => dom().getTarget(state, d).target); }

  function renderWeightCard(state, data, dates) {
    if (state.settings.hideWeight) return `<section class="card chart-card"><div class="chart-card-head"><div><span class="eyebrow">体重与身体观察</span><h2>体重趋势</h2></div><span class="pill pill-teal">${ui().icon('lock')}已隐藏</span></div><div class="easy-chart-note">${ui().icon('heart')}<div><strong>体重数值已按你的设置收起</strong><p>可以在轻松模式设置中随时恢复显示，其他记录不受影响。</p></div></div></section>`;
    const chart = ui().lineChart({ dates, series: [{ name: '体重', unit: 'kg', values: data.weight, color: '#78b3a7', width: 2.5 }], height: 166, pointStep: 33, emptyText: '这段时间还没有体重记录，想起时记一笔就好', ariaLabel: '体重趋势折线图' });
    return `<section class="card chart-card chart-interactive" data-metric="weight"><div class="chart-card-head"><div><span class="eyebrow">体重与摄入</span><h2>体重趋势</h2></div><span class="pill pill-teal">单位 kg</span></div>${chart}<p class="chart-footnote">体重会上下浮动，我们更关注两周以上的变化。</p></section>`;
  }

  function renderIntakeCard(state, data, dates, rangeLabel) {
    if (data.easy) return `<section class="card chart-card"><div class="chart-card-head"><div><span class="eyebrow">${esc(rangeLabel)} · 摄入与目标</span><h2>摄入目标趋势</h2></div></div><div class="easy-chart-note">${ui().icon('trends')}<div><strong>轻松模式中，热量与营养数值已收起</strong><p>贴纸、餐次、饮水、运动时长与记录天数都还在；关闭轻松模式后，这些图表会立即恢复。</p></div></div></section>`;
    const chart = ui().lineChart({ dates, series: [
      { name: '实际摄入', unit: 'kcal', values: data.intake, color: '#df8f7f', width: 2.8 },
      { name: '每日可摄入目标（快照）', unit: 'kcal', values: data.target, color: '#78b3a7', width: 2, dash: '6 5', dot: false }
    ], height: 188, pointStep: 33, legend: true, emptyText: '这段时间还没有餐食记录，贴一张今天的贴纸也可以', ariaLabel: '摄入与每日目标快照折线图' });
    return `<section class="card chart-card chart-interactive" data-metric="intake"><div class="chart-card-head"><div><span class="eyebrow">体重与摄入</span><h2>摄入与目标快照</h2></div><span class="pill pill-outline">未记录留白</span></div>${chart}<p class="chart-footnote">目标线读取每天生效的快照；计划调整只影响生效日及以后，不会改写历史。</p></section>`;
  }

  function renderMacroCard(state, data) {
    if (data.easy) return '';
    const content = ui().donutChart(data.macroData, `记录 ${data.recordCount} 天`, '供能占比', { note: data.recordCount < 2 ? '记录较少，仅供参考。' : '按 4 / 4 / 9 kcal 换算，统计周期内所有有记录日期的合计。' });
    return `<section class="card chart-card chart-interactive" data-metric="macro"><div class="chart-card-head"><div><span class="eyebrow">三大营养素占比</span><h2>供能结构</h2></div><span class="pill pill-yellow">4 / 4 / 9</span></div>${content}</section>`;
  }

  function renderWaterCard(state, data, dates) {
    const legend = `<span><i style="background:#d6a08e"></i>每日饮水</span><span><i class="dashed"></i>每日目标</span>`;
    const chart = ui().barChart({ dates, values: data.water, targetValues: data.waterTargets, color: '#d6a08e', targetColor: '#78b3a7', height: 174, barStep: 28, unit: 'ml', legend, axisFormat: (v) => `${Math.round(v / 1000 * 10) / 10}L`, formatValue: (v) => `${Math.round(v)}ml`, emptyText: '这段时间还没有饮水记录，喝一口也可以记一笔', ariaLabel: '饮水趋势柱状图' });
    return `<section class="card chart-card chart-interactive" data-metric="water"><div class="chart-card-head"><div><span class="eyebrow">饮水趋势</span><h2>今天喝水了吗</h2></div><span class="pill pill-teal">${ui().icon('drop')}目标线</span></div>${chart}<p class="chart-footnote">未记录显示为空心点，不按 0 处理。点击柱子查看当天饮水与目标。</p></section>`;
  }

  function renderExerciseCard(state, data, dates) {
    const easy = data.easy;
    if (easy) {
      const avgMin = data.exMin.filter((v) => v != null).length ? Math.round(data.exMin.filter((v) => v != null).reduce((a, b) => a + b, 0) / data.exMin.filter((v) => v != null).length) : 0;
      const chart = ui().barChart({ dates, values: data.exMin, targetValues: dates.map(() => avgMin || null), color: '#78b3a7', targetColor: '#c99a77', height: 174, barStep: 28, unit: '分钟', legend: '<span><i style="background:#78b3a7"></i>运动时长</span><span><i class="dashed"></i>有记录日均</span>', axisFormat: (v) => `${Math.round(v)}分`, formatValue: (v) => `${Math.round(v)} 分钟`, emptyText: '这段时间还没有运动记录，动一动之后再记也可以', ariaLabel: '轻松模式下的运动时长趋势柱状图' });
      return `<section class="card chart-card chart-interactive" data-metric="exerciseMin"><div class="chart-card-head"><div><span class="eyebrow">运动时长（数值隐藏模式）</span><h2>动过的那些时刻</h2></div><span class="pill pill-teal">保留时长</span></div>${chart}<p class="chart-footnote">轻松模式中隐藏运动消耗 kcal，运动时长图继续保留；关闭后恢复消耗估算图。</p></section>`;
    }
    const chart = ui().barChart({ dates, values: data.exKcal, targetValues: data.exAvg ? dates.map(() => data.exAvg) : null, color: '#d9b477', targetColor: '#78b3a7', height: 174, barStep: 28, unit: 'kcal', legend: '<span><i style="background:#d9b477"></i>运动消耗估算</span><span><i class="dashed"></i>有记录日均</span>', formatValue: (v) => `${Math.round(v)} kcal`, emptyText: '这段时间还没有运动记录，动一动之后再记也可以', ariaLabel: '运动消耗趋势柱状图' });
    return `<section class="card chart-card chart-interactive" data-metric="exerciseKcal"><div class="chart-card-head"><div><span class="eyebrow">运动消耗趋势</span><h2>动过的那些时刻</h2></div><span class="pill pill-yellow">估算</span></div>${chart}<p class="chart-footnote">运动消耗为估算，单独统计，不抵扣已摄入，也不改变每日目标。未记录日期留白。</p></section>`;
  }

  function openPointSheet(state, date, kind, sourceIndex) {
    const s = dom().daySummary(state, date); const easy = !!state.settings.easyMode;
    let label = '', value = '', targetText = '', note = '';
    if (kind === 'weight') { const w = (state.weights || []).find((x) => x.date === date); label = '体重记录'; value = w ? `${w.kg} kg` : '未记录'; note = '体重只是长期变化的一种参照，单日波动很常见。'; }
    else if (kind === 'intake') { label = '当日摄入'; value = s.actualCount ? `${s.actualKcal} kcal` : '未记录'; targetText = `当日目标快照 ${s.target.target} kcal`; note = s.actualCount ? '包含实际已吃的餐食；未确认预记不计入。' : '没有记录时显示为空白，不按 0 处理。'; }
    else if (kind === 'water') { label = '当日饮水'; value = hasWater(state, date) ? `${s.water} ml` : '未记录'; targetText = `饮水目标 ${s.waterGoal} ml`; note = '饮水目标不取热量目标，也不会抵扣摄入。'; }
    else if (kind === 'exerciseKcal') { label = '运动消耗估算'; value = s.exercises.length ? `${s.exerciseKcal} kcal` : '未记录'; targetText = s.exercises.length ? `${s.exercises.length} 条运动 · ${s.exerciseMin} 分钟` : ''; note = '运动消耗为估算，不抵扣摄入；没有记录时显示为空白。'; }
    else if (kind === 'exerciseMin') { label = '运动时长'; value = s.exercises.length ? `${s.exerciseMin} 分钟` : '未记录'; targetText = s.exercises.length ? s.exercises.map((e) => e.type).join('、') : ''; note = '轻松模式中保留运动时长，热量估算已收起。'; }
    else if (kind === 'macro') { label = '三大营养素供能占比'; value = s.actualCount ? dom().dominantType(s) .label : '未记录'; targetText = s.actualCount ? '详情见周期环形图与图例' : ''; note = '周期图按有记录日期的三大营养素克数合并计算。'; }
    const content = `<div class="point-sheet">
      <div class="point-sheet-main"><span class="eyebrow">${esc(dom().formatDate(date, 'full'))}</span><h3>${esc(label)}</h3><strong>${esc(value)}</strong>${targetText ? `<p>${esc(targetText)}</p>` : ''}</div>
      <p class="point-note">${esc(note)}</p>
      <div class="modal-actions"><button type="button" class="btn btn-soft" data-point-close>关闭</button><button type="button" class="btn btn-primary" data-point-go>查看当天贴纸${ui().icon('arrowRight')}</button></div>
    </div>`;
    ui().openModal({ title: '数据点详情', eyebrow: '趋势 · 日指标', className: 'modal-dialog', content, onMount: (panel) => {
      panel.querySelector('[data-point-close]').onclick = () => ui().closeModal();
      panel.querySelector('[data-point-go]').onclick = () => { ui().closeModal(true); app().goToDate(date, true); };
    }});
  }

  function roundRect(ctx, x, y, w, h, r) { const rr = Math.min(r, w / 2, h / 2); ctx.beginPath(); ctx.moveTo(x + rr, y); ctx.arcTo(x + w, y, x + w, y + h, rr); ctx.arcTo(x + w, y + h, x, y + h, rr); ctx.arcTo(x, y + h, x, y, rr); ctx.arcTo(x, y, x + w, y, rr); ctx.closePath(); }
  function buildWeeklyPoster(state, report, includeWeight = false) {
    const W = 900, H = 1160; const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H; const ctx = canvas.getContext('2d');
    const bg = ctx.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#fff9f2'); bg.addColorStop(1, '#f7dfd4'); ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(255,255,255,.4)'; for (let y = 26; y < H; y += 28) for (let x = 20 + (Math.floor(y / 28) % 2) * 14; x < W; x += 28) { ctx.beginPath(); ctx.arc(x, y, 1.5, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#c66f61'; ctx.font = '700 20px "Microsoft YaHei", sans-serif'; ctx.fillText('SHELL DIARY · 周报卡', 68, 78);
    ctx.fillStyle = '#493327'; ctx.font = '800 56px "YouYuan", "Microsoft YaHei", sans-serif'; ctx.fillText('这一周的小手账', 66, 150);
    ctx.fillStyle = '#8f7466'; ctx.font = '500 22px "Microsoft YaHei", sans-serif'; ctx.fillText(`${dom().formatDate(report.start, 'short')} – ${dom().formatDate(report.end, 'short')}`, 68, 190);
    const cards = [['记录天数', `${report.recordDays} / 7`, '天'], ['贴纸总数', `${report.stickers}`, '枚'], ['饮水达标', `${report.waterGoalDays}`, '天'], ['运动记录', `${report.exerciseCount}`, '次']];
    cards.forEach(([label, val, unit], i) => { const x = 68 + (i % 2) * 390, y = 244 + Math.floor(i / 2) * 168; roundRect(ctx, x, y, 366, 142, 28); ctx.fillStyle = 'rgba(255,250,244,.86)'; ctx.fill(); ctx.strokeStyle = '#ead3c5'; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = '#8f7466'; ctx.font = '600 20px "Microsoft YaHei", sans-serif'; ctx.fillText(label, x + 26, y + 42); ctx.fillStyle = '#493327'; ctx.font = '800 50px "YouYuan", "Microsoft YaHei", sans-serif'; ctx.fillText(val, x + 26, y + 102); ctx.fillStyle = '#8f7466'; ctx.font = '500 19px "Microsoft YaHei", sans-serif'; ctx.fillText(unit, x + 126, y + 100); });
    let y = 604; roundRect(ctx, 68, y, 764, 176, 28); ctx.fillStyle = 'rgba(255,250,244,.9)'; ctx.fill(); ctx.strokeStyle = '#ebd0c2'; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = '#c66f61'; ctx.font = '700 18px "Microsoft YaHei", sans-serif'; ctx.fillText('壳壳的观察', 98, y + 44); ctx.fillStyle = '#5d4336'; ctx.font = '700 27px "YouYuan", "Microsoft YaHei", sans-serif'; ctx.fillText(report.observation, 98, y + 94); if (includeWeight && report.weightTrend != null) { ctx.fillStyle = '#8f7466'; ctx.font = '500 20px "Microsoft YaHei", sans-serif'; ctx.fillText(`体重趋势：${report.weightTrend > 0 ? '+' : ''}${report.weightTrend} kg（仅本次主动勾选）`, 98, y + 140); } else { ctx.fillStyle = '#a38a7c'; ctx.font = '500 18px "Microsoft YaHei", sans-serif'; ctx.fillText('默认不展示体重；如需要可在分享前主动勾选。', 98, y + 140); }
    // mascot
    ctx.beginPath(); ctx.ellipse(674, 884, 110, 126, 0, 0, Math.PI * 2); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.strokeStyle = '#7f5b4a'; ctx.lineWidth = 5; ctx.stroke(); ctx.fillStyle = '#64483a'; ctx.beginPath(); ctx.arc(638, 866, 7, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.arc(712, 866, 7, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#64483a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(675, 892, 26, .15, Math.PI - .15); ctx.stroke(); ctx.fillStyle = '#f3a9a0'; ctx.globalAlpha = .65; ctx.beginPath(); ctx.ellipse(624, 894, 18, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.ellipse(726, 894, 18, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
    ctx.fillStyle = '#5d4336'; ctx.font = '700 25px "YouYuan", "Microsoft YaHei", sans-serif'; ctx.fillText('每一枚贴纸都算数。', 70, 838);
    ctx.fillStyle = '#9b8172'; ctx.font = '500 18px "Microsoft YaHei", sans-serif'; ctx.fillText('记录变化，不定义美丑。', 70, 1086); ctx.textAlign = 'right'; ctx.fillStyle = '#c66f61'; ctx.font = '800 21px "YouYuan", "Microsoft YaHei", sans-serif'; ctx.fillText('壳壳日记', 832, 1086); ctx.textAlign = 'left';
    return canvas.toDataURL('image/png');
  }
  function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines) { const chars = Array.from(String(text || '')); let line = '', lines = []; chars.forEach((ch) => { if (ctx.measureText(line + ch).width > maxWidth && line) { lines.push(line); line = ch; } else line += ch; }); if (line) lines.push(line); lines.slice(0, maxLines).forEach((ln, i) => ctx.fillText(ln, x, y + i * lineHeight)); }

  function openWeeklyReport() {
    const state = store().state; const report = dom().buildWeeklyReport(state); const easy = !!state.settings.easyMode;
    if (!report.canDisplay) {
      const content = `<div class="state-empty weekly-empty">${ui().icon('calendar')}<h3>本周周报将在下周一生成</h3><p>${esc(dom().formatDate(report.start, 'short'))} 至 ${esc(dom().formatDate(report.end, 'short'))} 还没有足够的记录。先贴一张今天的贴纸，周报会自动把这一周收好。</p></div>`;
      ui().openModal({ title: '最近一份周报', eyebrow: '每周一 08:00 自动生成', className: 'modal-dialog', content }); return;
    }
    let posterUrl = buildWeeklyPoster(state, report, false);
    const content = `<div class="weekly-modal">
      <div class="weekly-summary-head"><div><span class="eyebrow">${esc(dom().formatDate(report.start, 'short'))} – ${esc(dom().formatDate(report.end, 'short'))}</span><h3>这一周的小手账</h3><p>${esc(report.observation)}</p></div><div class="weekly-egg"><img class="pet-mini" src="assets/pet.png" alt=""></div></div>
      <div class="stat-grid weekly-stat-grid"><div class="stat-box"><div class="stat-value">${report.recordDays}/7</div><div class="stat-label">记录天数</div></div><div class="stat-box"><div class="stat-value">${report.stickers}</div><div class="stat-label">贴纸总数</div></div><div class="stat-box"><div class="stat-value">${report.waterGoalDays}</div><div class="stat-label">饮水达标天</div></div></div>
      <div class="weekly-poster-preview"><img id="weekly-poster-img" src="${posterUrl}" alt="上周周报卡预览"></div>
      <label class="check-row weekly-weight-check"><input type="checkbox" id="weekly-include-weight" ${state.settings.hideWeight ? 'disabled' : ''}><span><strong>分享前包含体重趋势</strong><small>${state.settings.hideWeight ? '你在轻松模式中隐藏了体重，无法勾选。' : '默认不包含；只有主动勾选后，生成的分享图才会出现体重变化。'}</small></span></label>
      <div class="poster-actions"><button type="button" class="btn btn-soft" id="weekly-save">${ui().icon('download')}保存周报</button><button type="button" class="btn btn-primary" id="weekly-share">${ui().icon('share')}主动分享</button></div>
      <p class="tiny muted text-center">自动生成不等于自动发布。分享前会再次确认，不会上传到任何公开广场。</p>
    </div>`;
    ui().openModal({ title: '最近一份周报', eyebrow: '每周一 08:00 生成上周周报', className: 'modal-tall modal-weekly', content, onMount: (panel) => {
      const include = panel.querySelector('#weekly-include-weight'); const img = panel.querySelector('#weekly-poster-img');
      include.onchange = () => { posterUrl = buildWeeklyPoster(state, report, include.checked); img.src = posterUrl; };
      panel.querySelector('#weekly-save').onclick = () => { ui().downloadDataUrl(posterUrl, `壳壳日记_周报_${report.start}_${report.end}.png`); ui().toast('周报卡已保存到本地'); };
      panel.querySelector('#weekly-share').onclick = async () => {
        const ok = await ui().confirm({ title: '确认分享这张周报', message: include.checked ? '将包含贴纸统计、饮水/运动摘要与体重趋势。' : '将包含贴纸统计、饮水/运动摘要与壳壳观察，不包含体重与围度。', detail: '只有你点击确认后才会调用系统分享；不会自动发布到外部平台。', confirmText: '确认并分享', cancelText: '先不分享' });
        if (!ok) { openWeeklyReport(); return; }
        try {
          const blob = await (await fetch(posterUrl)).blob(); const file = new File([blob], `壳壳日记_周报_${report.start}_${report.end}.png`, { type: 'image/png' });
          if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file], title: '壳壳日记 · 周报卡' });
          else { ui().downloadDataUrl(posterUrl, file.name); ui().toast('已保存周报卡，可手动分享', { duration: 4200 }); }
        } catch (err) { if (!err || err.name !== 'AbortError') ui().toast('分享没有完成，周报仍保存在本地'); }
      };
    }});
  }

  KD.tabs = KD.tabs || {};
  KD.tabs.trends = {
    render(root) {
      const state = store().state; const today = dom().dateKey(); const api = app().ui; const days = api.trendRange === 30 ? 30 : 7; const dates = rangeDates(days, today); const rangeLabel = days === 30 ? '近 30 天' : '近 7 天'; const data = buildTrendData(state, dates);
      const report = dom().buildWeeklyReport(state, today); const status = app().statusStrip('trends');
      const weeklyEntry = `<button type="button" class="weekly-entry" data-open-weekly><span class="weekly-entry-icon">${ui().icon('calendar')}</span><span class="weekly-entry-copy"><strong>上周周报${report.canDisplay ? '已经准备好啦' : '将在下周一生成'}</strong><small>${report.canDisplay ? `记录 ${report.recordDays}/7 天 · ${report.stickers} 枚贴纸 · 随时可查看` : '先记录几天，壳壳会帮你把这一周收好'}</small></span>${ui().icon('chevronRight')}</button>`;
      let body = '';
      if (!data.anyData) {
        body = `<section class="card empty-trend-card">${ui().emptyState('trends', '这段时间还没有记录', '贴一张今天的贴纸，过几天再回来看。')}</section>`;
      } else {
        body = renderWeightCard(state, data, dates) + renderIntakeCard(state, data, dates, rangeLabel) + renderMacroCard(state, data) + renderWaterCard(state, data, dates) + renderExerciseCard(state, data, dates);
      }
      root.innerHTML = `<div class="page trends-page">
        <header class="page-header"><div><div class="page-title-row"><h1>趋势</h1><span class="pill pill-teal">看见变化</span></div><p class="subtitle">把记录变成可读的变化，未记录的日子如实留白。</p></div><button type="button" class="icon-btn" data-open-weekly aria-label="查看最近一份周报">${ui().icon('calendar')}</button></header>
        ${status}
        <div class="trends-toolbar"><div class="segmented" role="tablist" aria-label="趋势时间范围"><button type="button" class="${days === 7 ? 'is-active' : ''}" data-trend-range="7" role="tab" aria-selected="${days === 7}">近 7 天</button><button type="button" class="${days === 30 ? 'is-active' : ''}" data-trend-range="30" role="tab" aria-selected="${days === 30}">近 30 天</button></div><span class="trends-range-caption">${esc(dom().formatDate(dates[0], 'short'))} – ${esc(dom().formatDate(today, 'short'))}</span></div>
        ${weeklyEntry}
        <div class="charts-stack">${body}</div>
      </div>`;
      const page = root.querySelector('.trends-page');
      const strip = page.querySelector('.status-strip'); if (strip) strip.onclick = () => app().openTodayOverview();
      page.querySelectorAll('[data-trend-range]').forEach((btn) => { btn.onclick = () => { api.trendRange = Number(btn.dataset.trendRange) === 30 ? 30 : 7; app().refresh(); }; });
      page.querySelectorAll('[data-open-weekly]').forEach((btn) => { btn.onclick = () => openWeeklyReport(); });
      page.querySelectorAll('.chart-interactive').forEach((card) => {
        const kind = card.dataset.metric;
        card.addEventListener('click', (e) => {
          const point = e.target.closest('[data-index]'); const bar = e.target.closest('[data-bar-index]');
          if (point) { const idx = Number(point.dataset.index); if (dates[idx]) openPointSheet(state, dates[idx], kind, idx); return; }
          if (bar) { const idx = Number(bar.dataset.barIndex); if (dates[idx]) openPointSheet(state, dates[idx], kind, idx); return; }
          const svg = e.target.closest('.chart-svg'); if (!svg || !dates.length) return;
          const rect = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal; if (!rect.width || !vb || !vb.width) return;
          const x = (e.clientX - rect.left) * (vb.width / rect.width); if (x < 34 || x > vb.width - 12) return;
          const isBar = ['water', 'exerciseKcal', 'exerciseMin'].includes(kind); let idx;
          if (isBar) { const slot = (vb.width - 34 - 12) / dates.length; idx = Math.floor((x - 34) / slot); }
          else idx = Math.round((x - 34) / (vb.width - 34 - 12) * (dates.length - 1));
          idx = dom().clamp(idx, 0, dates.length - 1); openPointSheet(state, dates[idx], kind, idx);
        });
        card.addEventListener('keydown', (e) => { if (e.key !== 'Enter' && e.key !== ' ') return; const point = e.target.closest('[data-index]'); const bar = e.target.closest('[data-bar-index]'); if (point) { e.preventDefault(); openPointSheet(state, dates[Number(point.dataset.index)], kind); } else if (bar) { e.preventDefault(); openPointSheet(state, dates[Number(bar.dataset.barIndex)], kind); } });
      });
    }
  };
  KD.tabs.trends.openWeeklyReport = openWeeklyReport;
})();
