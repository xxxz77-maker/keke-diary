(function () {
  'use strict';
  const KD = (window.KD = window.KD || {});
  const D = KD.DATA;
  const dom = () => KD.domain;
  const ui = () => KD.ui;
  const store = () => KD.store;
  const app = () => KD.app;
  const esc = (v) => KD.domain.escapeHTML(v);
  const mealOrder = { breakfast: 0, lunch: 1, snack: 2, dinner: 3 };

  function sortedRecords(records) { return records.slice().sort((a, b) => (mealOrder[a.meal] ?? 9) - (mealOrder[b.meal] ?? 9) || String(a.createdAt || '').localeCompare(String(b.createdAt || ''))); }
  function greeting() { const h = new Date().getHours(); return h < 11 ? '早上好' : (h < 18 ? '下午好' : '晚上好'); }
  function setCalendarMonthFromDate(date) { app().ui.calendarMonth = date.slice(0, 7); }

  function renderTodayCard(state, today, easy) {
    const s = dom().daySummary(state, today); const name = state.user.nickname || '朋友';
    const isEstimateSource = s.target.source === 'maintenance';
    const mainValue = easy ? `已贴 ${s.actualCount} 枚` : `${s.remaining >= 0 ? '还剩' : '超出'} ${Math.abs(s.remaining)}`;
    const mainUnit = easy ? '贴纸' : 'kcal';
    const sub = easy ? '数值先收起来，贴纸和记录都还在' : `已摄入 ${s.actualKcal} / 目标 ${s.target.target} kcal${s.hasEstimate ? ' · 含估算' : ''}`;
    const easyStats = `<div class="easy-stats"><span><strong>${s.actualCount}</strong>贴纸</span><span><strong>${s.plannedCount}</strong>待确认预记</span><span><strong>${s.water}</strong>ml 饮水</span><span><strong>${s.exerciseMin}</strong>分钟运动</span></div>`;
    const normalMacros = `<div class="macro-row today-macros"><div class="macro-item protein"><span class="macro-label">蛋白质</span><strong class="macro-value">${s.actualP} / ${s.target.protein}g</strong></div><div class="macro-item carb"><span class="macro-label">碳水</span><strong class="macro-value">${s.actualC} / ${s.target.carbs}g</strong></div><div class="macro-item fat"><span class="macro-label">脂肪</span><strong class="macro-value">${s.actualF} / ${s.target.fat}g</strong></div></div>`;
    return `<section class="today-card card ${easy ? 'is-easy' : ''}">
      <div class="today-card-top">
        <div><span class="eyebrow">${esc(dom().formatDate(today, 'full'))}</span><h2>${greeting()}，${esc(name)}</h2><p>${s.actualCount === 0 ? '今天还没有贴纸，壳壳给你留了一张空白的。' : (s.actualCount >= 3 ? '今天的贴纸排得整整齐齐，壳壳都看见啦。' : `已经留下 ${s.actualCount} 枚贴纸，慢慢来就好。`)}</p></div>
        <button type="button" class="easy-mode-pill ${easy ? 'is-on' : ''}" data-toggle-easy aria-pressed="${easy ? 'true' : 'false'}" aria-label="轻松模式"><span></span>轻松模式</button>
      </div>
      <div class="today-card-main">
        <div class="today-main-number"><span>${easy ? '今天已贴' : '今天'}</span><strong>${mainValue}</strong><small>${mainUnit}</small></div>
        <div class="today-main-copy"><p>${sub}</p>${easy ? '' : `<div class="progress ${s.ratio > 1 ? 'over' : ''}"><span style="width:${dom().clamp(s.ratio * 100, 0, 100)}%"></span></div>`}</div>
      </div>
      ${easy ? easyStats : normalMacros}
      ${isEstimateSource ? `<div class="maintenance-note"><span>${ui().icon('leaf')}维持估算，尚未制定计划</span><button type="button" class="link-btn" data-go-plan>去制定一周计划${ui().icon('arrowRight')}</button></div>` : ''}
      ${s.plannedCount > 0 ? `<button type="button" class="pending-strip" data-open-day="${today}"><span>${ui().icon('clock')}今天有 ${s.plannedCount} 枚待确认预记</span><strong>去确认 ${ui().icon('chevronRight')}</strong></button>` : ''}
      <div class="today-card-actions"><button type="button" class="btn btn-primary" data-add-today>${ui().icon('plus')}记一餐</button><button type="button" class="btn btn-soft" data-open-overview>今日速览</button></div>
    </section>`;
  }

  function cellStickerHtml(record, easy, compactFactor = 1) {
    const n = dom().calcRecord(record); const size = dom().stickerSize(n.kcal); const factorMap = { S: 0.42, M: 0.52, L: 0.64, XL: 0.78 }; const factor = factorMap[size] * compactFactor;
    const dx = Number(record.sticker && record.sticker.offsetX) || 0, dy = Number(record.sticker && record.sticker.offsetY) || 0; const domType = dom().dominantType(n);
    const aria = easy ? `${dom().formatDate(record.date, 'short')} ${D.mealMeta[record.meal].label}，${domType.label}，${record.status === 'planned' ? '待确认预记' : '已记录'}` : `${dom().formatDate(record.date, 'short')} ${D.mealMeta[record.meal].label}，约 ${Math.round(n.kcal)} 千卡，${domType.label}，${record.status === 'planned' ? '待确认预记' : '已记录'}`;
    return `<span class="cal-sticker" data-cal-sticker data-sticker-id="${esc(record.id)}" data-date="${esc(record.date)}" style="--factor:${factor.toFixed(2)};transform:translate(${dx}px,${dy}px)" role="button" tabindex="0" aria-label="${esc(aria)}">${ui().stickerMarkup(record, { className: 'cell-food-sticker', attrs: `data-sticker-id="${esc(record.id)}"` })}</span>`;
  }

  function renderCalendarGrid(state, year, month, today, selectedDate, easy) {
    const first = new Date(year, month - 1, 1); const offset = (first.getDay() + 6) % 7; const daysInMonth = new Date(year, month, 0).getDate();
    const cells = [];
    for (let i = 0; i < 42; i += 1) {
      const dayNum = i - offset + 1;
      if (dayNum < 1 || dayNum > daysInMonth) { cells.push('<div class="cal-cell is-empty" aria-hidden="true"></div>'); continue; }
      const date = `${year}-${dom().pad(month)}-${dom().pad(dayNum)}`; const records = sortedRecords(dom().recordsForDate(state, date)); const display = records.slice(0, 3); const isFuture = date > today; const editing = app().ui.stickerEdit && app().ui.stickerEdit.date === date;
      let stickersHtml = '';
      if (records.length > 3) {
        const compact = display.length > 1 ? 0.82 : 1;
        stickersHtml = display.slice(0, 2).map((r) => cellStickerHtml(r, easy, compact)).join('') + `<button type="button" class="cal-overflow" data-cal-overflow="${date}" aria-label="查看${dom().formatDate(date, 'short')}全部${records.length}枚贴纸">+${records.length - 2}</button>`;
      } else {
        const compact = display.length > 1 ? 0.82 : 1;
        stickersHtml = display.map((r) => cellStickerHtml(r, easy, compact)).join('');
      }
      cells.push(`<div class="cal-cell ${date === today ? 'is-today' : ''} ${date === selectedDate ? 'is-selected' : ''} ${isFuture ? 'is-future' : ''} ${records.length ? 'has-records' : ''} ${editing ? 'is-editing' : ''}" data-cal-day="${date}" role="button" tabindex="0" aria-label="${esc(dom().formatDate(date, 'short'))}${records.length ? `，${records.length} 枚贴纸` : ''}">
        <span class="cal-day-num">${dayNum}</span>
        <button type="button" class="cal-add" data-cal-add="${date}" aria-label="${isFuture ? '预记' : '补记'}一餐到${esc(dom().formatDate(date, 'short'))}">${ui().icon('plus')}</button>
        <div class="cell-stickers">${stickersHtml}</div>
      </div>`);
    }
    return `<div class="calendar-block">
      <div class="calendar-monthbar"><button type="button" class="icon-btn small plain" data-month-prev aria-label="上个月">${ui().icon('chevronLeft')}</button><div class="month-title"><h2>${year} 年 ${month} 月</h2><span>${first.getMonth() === new Date().getMonth() && first.getFullYear() === new Date().getFullYear() ? '这个月的手账' : '回看这一页'}</span></div><button type="button" class="icon-btn small plain" data-month-next aria-label="下个月">${ui().icon('chevronRight')}</button><button type="button" class="month-poster-btn" data-month-poster>${ui().icon('sparkles')}本月手账</button></div>
      <div class="calendar-weekdays" aria-hidden="true">${['一','二','三','四','五','六','日'].map((w) => `<span>${w}</span>`).join('')}</div>
      <div class="calendar-grid">${cells.join('')}</div>
      ${app().ui.stickerEdit ? `<p class="calendar-edit-tip">${ui().icon('sparkles')}拖动贴纸调整格内位置，使用下方滑块微调旋转</p>` : ''}
    </div>`;
  }

﻿  function renderSelectedPanel(state, selectedDate, today, easy) {
    const s = dom().daySummary(state, selectedDate); const records = sortedRecords(s.records);
    const isToday = selectedDate === today; const isFuture = selectedDate > today; const past = selectedDate < today;
    const title = isToday ? '今天的手账' : `${dom().formatDate(selectedDate, 'short')}的手账`;
    const targetLine = easy ? (s.target.source === 'maintenance' ? '维持估算中' : '轻松记录中') : `${s.target.source === 'maintenance' ? '维持估算' : '当日目标'} ${s.target.target} kcal`;
    const rows = records.length ? records.map((r) => {
      const n = dom().calcRecord(r); const domType = dom().dominantType(n); const planned = r.status === 'planned';
      return `<button type="button" class="meal-row-card ${planned ? 'is-planned' : ''}" data-open-day="${selectedDate}">
        <span class="meal-row-sticker">${ui().stickerArt(r)}</span>
        <span class="meal-row-main"><span class="meal-row-head"><strong>${D.mealMeta[r.meal].label}</strong><em class="pill ${planned ? 'pill-yellow' : 'pill-coral'}">${planned ? '待确认预记' : '已吃'}</em>${r.source === 'recipe' ? '<em class="pill pill-green">来自食谱</em>' : ''}</span><span class="meal-row-items">${esc(r.items.map((it) => `${it.name} ${Math.round(Number(it.grams) || 0)}g`).join(' · '))}</span><span class="meal-row-meta">${easy ? `${esc(domType.label)} · 营养数值已收起` : `${planned ? '约 ' : ''}${n.hasEstimate ? `${n.low}–${n.high}` : Math.round(n.kcal)} kcal · ${esc(domType.label)}`}</span></span>
        <span class="meal-row-arrow">${ui().icon('chevronRight')}</span>
      </button>`;
    }).join('') : `<div class="selected-empty"><span class="empty-sticker-stack">${ui().icon('camera')}</span><div><strong>${isFuture ? '这一天还没有预记' : '这一天还没有贴纸'}</strong><p>${isFuture ? '把下一餐提前贴好，到日期后再确认。' : '拍一张照片，或者从食物库里搜一搜。'}</p></div></div>`;
    const addLabel = past ? '补记一餐' : (isFuture ? '预记一餐' : '记一餐');
    const futureActions = isFuture ? '' : `<button type="button" class="quick-action" data-water-manager><span>${ui().icon('drop')}</span><strong>喝水</strong><small>${s.water} / ${s.waterGoal} ml</small></button><button type="button" class="quick-action" data-exercise-manager><span>${ui().icon('shoe')}</span><strong>运动</strong><small>${s.exerciseMin} 分钟${easy ? '' : ` · 约 ${s.exerciseKcal} kcal`}</small></button>`;
    const dailyTools = isFuture
      ? `<div class="future-day-note">${ui().icon('clock')}<div><strong>未来日期先做预记</strong><p>饮水、运动和体重到当天再记录；预记在确认前不计入已摄入，也不参与状态判断。</p></div></div>`
      : `<div class="inline-water-exercise">
        <div class="mini-tool-card water-mini"><div><span class="eyebrow">饮水</span><strong>${s.water} <small>/ ${s.waterGoal} ml</small></strong><div class="progress teal"><span style="width:${dom().clamp(s.water / s.waterGoal * 100, 0, 100)}%"></span></div></div><div class="mini-tool-actions"><button type="button" class="btn btn-tiny btn-soft" data-water-quick="250">+250</button><button type="button" class="btn btn-tiny btn-soft" data-water-quick="500">+500</button><button type="button" class="btn btn-tiny btn-ghost" data-water-manager>自定义</button></div></div>
        <div class="mini-tool-card exercise-mini"><div><span class="eyebrow">运动</span><strong>${s.exerciseMin} <small>分钟</small></strong><p class="tiny muted">${s.exercises.length ? `${s.exercises.length} 条记录 · ${s.exercises.map((e) => esc(e.type)).join('、')}` : '还没有运动记录'}</p></div><button type="button" class="btn btn-tiny btn-soft" data-exercise-manager>${ui().icon('plus')}记一次</button></div>
      </div>`;
    return `<section class="selected-day-panel card">
      <div class="section-head"><div><h2>${esc(title)}</h2><p>${esc(targetLine)}${isToday ? ' · 今日概览卡在上方' : ''}</p></div><button type="button" class="link-btn" data-open-day="${selectedDate}">查看全部${ui().icon('chevronRight')}</button></div>
      <div class="selected-records">${rows}</div>
      <div class="selected-quick-actions ${isFuture ? 'is-future' : ''}"><button type="button" class="quick-action primary" data-selected-add><span>${ui().icon('plus')}</span><strong>${addLabel}</strong><small>${isFuture ? '未来 7 天内' : '拍照或搜索'}</small></button>${futureActions}<button type="button" class="quick-action" data-food-search><span>${ui().icon('search')}</span><strong>食物搜索</strong><small>${isFuture ? '搜索并预记' : '份数快捷选'}</small></button></div>
      ${dailyTools}
      <div class="fasting-card"><div class="fasting-icon">${ui().icon('clock')}</div><div class="fasting-copy"><strong>断食模式</strong><p>${state.fasting && state.fasting.enabled ? `进行中 · 从 ${esc(state.fasting.startedAt ? new Date(state.fasting.startedAt).toTimeString().slice(0, 5) : '现在')} 开始` : '记录时间窗口，不改变饮食目标与餐食数据'}</p></div>${ui().settingSwitch(!!(state.fasting && state.fasting.enabled), 'data-toggle-fasting', '断食模式')}</div>
    </section>`;
  }

  function enterStickerEdit(date, stickerId) {
    const state = store().state; const recs = sortedRecords(dom().recordsForDate(state, date)); if (!recs.length) return;
    const chosen = recs.find((r) => r.id === stickerId) || recs[0];
    app().ui.selectedDate = date; setCalendarMonthFromDate(date); app().ui.stickerEdit = { date, id: chosen.id };
    if (app().refresh) app().refresh();
  }
  function exitStickerEdit(silent = false) {
    if (!app().ui.stickerEdit) return; app().ui.stickerEdit = null; store().save();
    if (app().refresh) app().refresh(); if (!silent) ui().toast('贴纸布局已经保存');
  }

  function syncEditBar() {
    const old = document.getElementById('sticker-edit-bar'); if (old) old.remove();
    const edit = app().ui.stickerEdit; if (!edit) return;
    const state = store().state; const rec = state.records.find((r) => r.id === edit.id); if (!rec) { app().ui.stickerEdit = null; return; }
    const rotation = Math.round(Number(rec.sticker && rec.sticker.rotation) || 0);
    const bar = document.createElement('div'); bar.id = 'sticker-edit-bar'; bar.className = 'sticker-edit-bar'; bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', '贴纸布局编辑');
    bar.innerHTML = `<div class="edit-bar-copy"><strong>${ui().icon('sparkles')}调整贴纸</strong><span>拖动位置 ±15% · 旋转 ${rotation}°</span></div><div class="edit-rotation"><span>−12°</span><input type="range" min="-12" max="12" step="1" value="${rotation}" aria-label="贴纸旋转角度"><span>+12°</span></div><button type="button" class="btn btn-primary btn-small" data-finish-sticker-edit>完成</button>`;
    document.getElementById('app').appendChild(bar);
    const slider = bar.querySelector('input'); const label = bar.querySelector('.edit-bar-copy span');
    slider.oninput = () => { rec.sticker = rec.sticker || {}; rec.sticker.rotation = Number(slider.value); label.textContent = `拖动位置 ±15% · 旋转 ${slider.value}°`; const el = document.querySelector(`.cal-sticker[data-sticker-id="${CSS.escape(rec.id)}"] .food-sticker`); if (el) el.style.setProperty('--rot', `${slider.value}deg`); };
    slider.onchange = () => { store().save(); ui().announce(`贴纸旋转已调整为${slider.value}度`); };
    bar.querySelector('[data-finish-sticker-edit]').onclick = () => exitStickerEdit();
  }

  function bindStickerGestures(page) {
    const state = store().state; const edit = app().ui.stickerEdit;
    page.querySelectorAll('[data-cal-sticker]').forEach((wrap) => {
      const stickerId = wrap.dataset.stickerId; const date = wrap.dataset.date; const rec = state.records.find((r) => r.id === stickerId); if (!rec) return;
      const cell = wrap.closest('.cal-cell');
      let pressTimer = null, startX = 0, startY = 0, moved = false, dragging = false, dragStart = null;
      const clearPress = () => { if (pressTimer) { clearTimeout(pressTimer); pressTimer = null; } };
      wrap.addEventListener('contextmenu', (e) => { e.preventDefault(); enterStickerEdit(date, stickerId); });
      wrap.addEventListener('pointerdown', (e) => {
        if (e.button != null && e.button !== 0) return;
        startX = e.clientX; startY = e.clientY; moved = false; clearPress();
        const isEditingThis = edit && edit.date === date;
        if (isEditingThis) {
          dragging = true; dragStart = { x: e.clientX, y: e.clientY, ox: Number(rec.sticker && rec.sticker.offsetX) || 0, oy: Number(rec.sticker && rec.sticker.offsetY) || 0, w: cell.getBoundingClientRect().width };
          try { wrap.setPointerCapture(e.pointerId); } catch (_) {}
          app().ui.stickerEdit.id = stickerId; syncEditBar();
          e.preventDefault();
        } else {
          pressTimer = setTimeout(() => {
            pressTimer = null;
            if (!moved) { enterStickerEdit(date, stickerId); ui().toast('进入贴纸编辑，可以拖动位置和调整旋转'); }
          }, 520);
        }
      });
      wrap.addEventListener('pointermove', (e) => {
        const dx0 = e.clientX - startX, dy0 = e.clientY - startY;
        if (!dragging) { if (Math.abs(dx0) > 7 || Math.abs(dy0) > 7) { moved = true; clearPress(); } return; }
        e.preventDefault(); moved = true;
        const maxOffset = dragStart.w * 0.15; const dx = dom().clamp(dragStart.ox + (e.clientX - dragStart.x), -maxOffset, maxOffset); const dy = dom().clamp(dragStart.oy + (e.clientY - dragStart.y), -maxOffset, maxOffset);
        wrap.style.transform = `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px)`; wrap.dataset.dragX = dx; wrap.dataset.dragY = dy;
      });
      const endDrag = (e) => {
        clearPress();
        if (dragging) {
          dragging = false;
          rec.sticker = rec.sticker || {};
          if (wrap.dataset.dragX != null) rec.sticker.offsetX = Math.round(Number(wrap.dataset.dragX) * 10) / 10;
          if (wrap.dataset.dragY != null) rec.sticker.offsetY = Math.round(Number(wrap.dataset.dragY) * 10) / 10;
          store().save(); delete wrap.dataset.dragX; delete wrap.dataset.dragY;
          if (moved) { ui().announce('贴纸位置已保存'); e.preventDefault(); }
          return;
        }
        if (moved) return;
        if (edit && edit.date === date) { app().ui.stickerEdit.id = stickerId; syncEditBar(); }
        else { KD.meal.openDayDetail(date); }
      };
      wrap.addEventListener('pointerup', endDrag);
      wrap.addEventListener('pointercancel', () => { clearPress(); dragging = false; });
      wrap.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (edit && edit.date === date) { app().ui.stickerEdit.id = stickerId; syncEditBar(); } else { KD.meal.openDayDetail(date); } } });
    });
  }

  function shiftMonth(delta) {
    const [y, m] = app().ui.calendarMonth.split('-').map(Number); const d = new Date(y, m - 1 + delta, 1); app().ui.calendarMonth = `${d.getFullYear()}-${dom().pad(d.getMonth() + 1)}`; app().refresh();
  }

  const calendar = {
    render(root) {
      const state = store().state; const today = dom().dateKey(); const easy = !!state.settings.easyMode; const uiState = app().ui;
      if (!uiState.selectedDate) uiState.selectedDate = today;
      if (!uiState.calendarMonth) uiState.calendarMonth = today.slice(0, 7);
      const [year, month] = uiState.calendarMonth.split('-').map(Number);
      const selectedDate = uiState.selectedDate;
      root.innerHTML = `<div class="page calendar-page">
        <header class="page-header calendar-header"><div><div class="page-title-row"><h1>日历</h1><span class="pill pill-coral">手账舞台</span></div><p class="subtitle">${esc(dom().formatDate(today, 'full'))}</p></div><div class="header-actions"><button type="button" class="account-chip" data-account-chip data-auth-action="open-account" aria-label="账号">${KD.account ? KD.account.chipInner() : ''}</button><button type="button" class="icon-btn" data-open-settings aria-label="打开设置">${ui().icon('settings')}</button></div></header>
        ${renderTodayCard(state, today, easy)}
        ${renderCalendarGrid(state, year, month, today, selectedDate, easy)}
        ${renderSelectedPanel(state, selectedDate, today, easy)}
        <section class="monthly-banner card-yellow"><div class="monthly-banner-icon">${ui().icon('sparkles')}</div><div><strong>把这一页收进本月手账</strong><p>本地模板生成贴纸拼贴海报，默认不含体重与体型照片。</p></div><button type="button" class="btn btn-soft btn-small" data-month-poster>做海报</button></section>
      </div>`;

      const page = root.querySelector('.calendar-page');
      const toggleEasy = page.querySelector('[data-toggle-easy]'); toggleEasy.onclick = () => { const next = !store().state.settings.easyMode; store().setEasyMode(next); app().refresh(); ui().toast(next ? '数值先收起来，贴纸和记录都还在。' : '数值恢复显示，记录和目标都没有改变。'); };
      page.querySelector('[data-add-today]').onclick = () => KD.meal.openAddMealModal({ date: today, planned: false });
      page.querySelector('[data-open-overview]').onclick = () => app().openTodayOverview();
      const goPlan = page.querySelector('[data-go-plan]'); if (goPlan) goPlan.onclick = () => app().switchTab('plan');
      page.querySelectorAll('[data-open-day]').forEach((btn) => { btn.onclick = () => KD.meal.openDayDetail(btn.dataset.openDay); });
      page.querySelector('[data-open-settings]').onclick = () => app().openSettings();
      page.querySelector('[data-month-prev]').onclick = () => shiftMonth(-1);
      page.querySelector('[data-month-next]').onclick = () => shiftMonth(1);
      page.querySelectorAll('[data-month-poster]').forEach((btn) => { btn.onclick = () => KD.meal.openMonthlyPoster(year, month); });
      page.querySelectorAll('[data-cal-add]').forEach((btn) => { btn.onclick = (e) => { e.stopPropagation(); const date = btn.dataset.calAdd; KD.meal.openAddMealModal({ date, planned: date > today, meal: dom().suggestMealByHour(new Date().getHours()) }); }; });
      page.querySelectorAll('.cal-cell[data-cal-day]').forEach((cell) => {
        cell.onclick = (e) => { if (e.target.closest('.cal-sticker') || e.target.closest('.cal-add') || e.target.closest('.cal-overflow')) return; app().ui.selectedDate = cell.dataset.calDay; app().refresh(); };
        cell.onkeydown = (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target === cell) { e.preventDefault(); app().ui.selectedDate = cell.dataset.calDay; app().refresh(); } };
      });
      page.querySelectorAll('[data-cal-overflow]').forEach((btn) => { btn.onclick = (e) => { e.stopPropagation(); KD.meal.openDayDetail(btn.dataset.calOverflow); }; });
      bindStickerGestures(page);
      page.querySelector('[data-selected-add]').onclick = () => KD.meal.openAddMealModal({ date: selectedDate, planned: selectedDate > today, meal: dom().suggestMealByHour(new Date().getHours()) });
      page.querySelectorAll('[data-water-manager]').forEach((btn) => { btn.onclick = () => KD.meal.openWaterModal(selectedDate); });
      page.querySelectorAll('[data-exercise-manager]').forEach((btn) => { btn.onclick = () => KD.meal.openExerciseModal(selectedDate); });
      page.querySelector('[data-food-search]').onclick = () => KD.meal.openFoodSearch(selectedDate);
      page.querySelectorAll('[data-water-quick]').forEach((btn) => { btn.onclick = () => KD.meal.quickAddWater(selectedDate, Number(btn.dataset.waterQuick)); });
      page.querySelector('[data-toggle-fasting]').onclick = () => {
        const cur = !!(store().state.fasting && store().state.fasting.enabled); store().state.fasting = cur ? { enabled: false } : { enabled: true, startedAt: new Date().toISOString() }; store().save(); app().refresh();
        ui().toast(cur ? '断食模式已关闭' : '断食模式已开启，只记录时间窗口，不会改变餐食与目标');
      };
      syncEditBar();
    },
    unmount() { const bar = document.getElementById('sticker-edit-bar'); if (bar) bar.remove(); },
    enterStickerEdit, exitStickerEdit
  };

  KD.tabs = KD.tabs || {}; KD.tabs.calendar = calendar;
})();
