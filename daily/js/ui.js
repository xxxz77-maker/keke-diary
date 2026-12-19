(function () {
  'use strict';
  const KD = (window.KD = window.KD || {});
  const ICONS = {
    calendar: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5.5" width="17" height="15" rx="3.5"/><path d="M7.5 3.5v4M16.5 3.5v4M3.5 10h17"/><path class="icon-fill" d="M8 13.5h2M14 13.5h2M8 17h2M14 17h2"/></svg>',
    trends: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19V5M4 19h16"/><path class="icon-fill" d="M7 15l3.5-4 3 2 3.5-5"/><circle cx="17" cy="8" r="1.6"/></svg>',
    wardrobe: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5.2c0-1.2.8-2 1.8-2 1.1 0 2 .8 2 1.9 0 1.4-1.7 1.9-1.8 3.2"/><path d="M12 8.3L3.8 14c-.9.7-.5 2.1.6 2.1h15.2c1.1 0 1.5-1.4.6-2.1L12 8.3Z"/></svg>',
    recipes: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16a8 8 0 0 1-16 0Z"/><path d="M8 20h8M8.5 8.5c0-2 1.8-2 1.8-4M13 8.5c0-2 1.8-2 1.8-4"/></svg>',
    plan: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="4" width="14" height="17" rx="3"/><path d="M9 4.5h6v3H9zM8.5 11h7M8.5 15h3.5M15 15l1.3 1.3 2.2-2.4"/></svg>',
    egg: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.3C7.4 3.3 4.2 10.6 4.2 15.1c0 3.6 3 5.7 7.8 5.7s7.8-2.1 7.8-5.7C19.8 10.6 16.6 3.3 12 3.3Z"/><path class="icon-fill" d="M9.6 13.4h.1M14.3 13.4h.1M10.3 16.2c1.1.9 2.3.9 3.4 0"/></svg>',
    plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    chevronLeft: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 6l-6 6 6 6"/></svg>',
    chevronRight: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 6l6 6-6 6"/></svg>',
    camera: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8.5h3l1.4-2h7.2L17 8.5h3a1.5 1.5 0 0 1 1.5 1.5v8a1.5 1.5 0 0 1-1.5 1.5H4A1.5 1.5 0 0 1 2.5 18v-8A1.5 1.5 0 0 1 4 8.5Z"/><circle cx="12" cy="13.5" r="3.2"/></svg>',
    search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6"/><path d="M15.2 15.2L20 20"/></svg>',
    drop: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5S6.5 10 6.5 14.4a5.5 5.5 0 0 0 11 0C17.5 10 12 3.5 12 3.5Z"/></svg>',
    shoe: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 15.5c1-4.8 2.2-7 4.7-7 1.4 0 2.1.9 3.6 1.7 1.9 1 4.2.8 6.2 2.2 1 .7 1.6 2 1.5 3.6H4Z"/><path d="M7.2 12.8l2 1.4M9.7 10.9l2 1.4M4.2 18.5h15"/></svg>',
    clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
    trash: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M9 7V4.5h6V7M7 7l.8 12h8.4L17 7M10 10.5v5M14 10.5v5"/></svg>',
    edit: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l4.2-.8L19 8.4 15.6 5 4.8 15.8 4 20Z"/><path d="M13.8 6.8l3.4 3.4"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.4 4.3L19 6.8"/></svg>',
    sparkles: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5L12 3ZM18.5 14l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2Z"/></svg>',
    share: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="12" r="2.2"/><circle cx="18" cy="5.5" r="2.2"/><circle cx="18" cy="18.5" r="2.2"/><path d="M8 11l8-4.5M8 13l8 4.5"/></svg>',
    download: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7.5 11l4.5 4.5 4.5-4.5M4.5 20h15"/></svg>',
    arrowRight: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M14 7l5 5-5 5"/></svg>',
    lock: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10" width="14" height="10" rx="3"/><path d="M8 10V7.5a4 4 0 0 1 8 0V10"/></svg>',
    leaf: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.5 4.5C12 4.5 6 8 6 14.2c0 2 .9 3.7 2.3 4.8C14 19.5 19.5 13.2 19.5 4.5Z"/><path d="M4.5 20c2.5-4.8 6-8 11-10.5"/></svg>',
    heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.2S4 15.4 4 9.7A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 8 2.4c0 5.7-8 10.5-8 10.5Z"/></svg>',
    settings: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M12 3.5v2M12 18.5v2M3.5 12h2M18.5 12h2M6 6l1.4 1.4M16.6 16.6L18 18M18 6l-1.4 1.4M7.4 16.6L6 18"/><circle cx="12" cy="12" r="7"/></svg>',
    user: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.4"/><path d="M5.2 20c.7-4 3.2-6.2 6.8-6.2s6.1 2.2 6.8 6.2"/></svg>'
  };
  const ICON_FILL_NAMES = new Set(['calendar', 'trends', 'egg']);
  const esc = (s) => KD.domain.escapeHTML(s);
  function icon(name, cls = '') { return `<span class="ui-icon ${cls}" aria-hidden="true">${ICONS[name] || ''}</span>`; }
  function iconButton(name, label, attrs = '', cls = '') { return `<button class="icon-btn ${cls}" type="button" aria-label="${esc(label)}" ${attrs}>${icon(name)}</button>`; }
  function pill(text, cls = '') { return `<span class="pill ${cls}">${esc(text)}</span>`; }
  function clampText(text, max) { const s = String(text || ''); return s.length > max ? s.slice(0, max - 1) + '…' : s; }
  function kcalText(value, easy, approx = false) { return easy ? '轻松记录中' : `${approx ? '约 ' : ''}${Math.round(Number(value) || 0)} kcal`; }
  function numText(value, unit = '', easy = false, fallback = '') { return easy ? fallback : `${Number(value) || 0}${unit}`; }

  let lastFocus = null;
  let modalCloseHandler = null;
  let modalDismissible = true;

  function openModal(opts) {
    const root = document.getElementById('modal-root');
    const app = document.getElementById('app');
    lastFocus = document.activeElement;
    const className = opts.className || 'modal-sheet';
    const dismissible = opts.dismissible !== false;
    modalDismissible = dismissible; modalCloseHandler = opts.onClose || null;
    root.innerHTML = `<div class="modal-backdrop ${opts.immersive ? 'is-immersive' : ''}" data-modal-backdrop>
      <section class="modal-panel ${className}" role="dialog" aria-modal="true" aria-label="${esc(opts.title || '对话框')}" tabindex="-1">
        ${opts.hideHeader ? '' : `<header class="modal-header"><div><p class="modal-eyebrow">${esc(opts.eyebrow || '壳壳日记')}</p><h2>${esc(opts.title || '')}</h2></div>${dismissible ? `<button type="button" class="icon-btn modal-close" data-modal-close aria-label="关闭">${icon('close')}</button>` : ''}</header>`}
        <div class="modal-body">${opts.content || ''}</div>
        ${opts.footer ? `<footer class="modal-footer">${opts.footer}</footer>` : ''}
      </section>
    </div>`;
    app.classList.add('modal-open');
    const backdrop = root.querySelector('[data-modal-backdrop]');
    if (dismissible) backdrop.addEventListener('click', (e) => { if (e.target === backdrop) closeModal(); });
    root.querySelectorAll('[data-modal-close]').forEach((btn) => btn.addEventListener('click', closeModal));
    const panel = root.querySelector('.modal-panel');
    if (typeof opts.onMount === 'function') opts.onMount(panel);
    requestAnimationFrame(() => { if (panel.classList.contains('modal-full')) panel.focus(); });
    return panel;
  }
  function closeModal(force = false) {
    if (!force && !modalDismissible) return;
    const root = document.getElementById('modal-root'); if (!root) return;
    root.innerHTML = ''; const app = document.getElementById('app'); if (app) app.classList.remove('modal-open');
    const handler = modalCloseHandler; modalCloseHandler = null; modalDismissible = true;
    if (handler) { try { handler(); } catch (err) { console.warn(err); } }
    if (lastFocus && document.contains(lastFocus)) { try { lastFocus.focus({ preventScroll: true }); } catch (_) {} }
    try { window.dispatchEvent(new CustomEvent('keke-modal-closed')); } catch (_) {}
  }
  function isModalOpen() { return !!(document.getElementById('modal-root') && document.getElementById('modal-root').children.length); }
  function confirm(opts) {
    return new Promise((resolve) => {
      let settled = false;
      const done = (val) => { if (!settled) { settled = true; resolve(val); } };
      const content = `<div class="confirm-copy"><p>${esc(opts.message || '')}</p>${opts.detail ? `<p class="confirm-detail">${esc(opts.detail)}</p>` : ''}</div>
        <div class="modal-actions"><button class="btn btn-ghost" type="button" data-confirm-cancel>${esc(opts.cancelText || '先不')}</button><button class="btn ${opts.danger ? 'btn-danger-soft' : 'btn-primary'}" type="button" data-confirm-ok>${esc(opts.confirmText || '好的')}</button></div>`;
      openModal({ title: opts.title || '想和你确认一下', className: 'modal-dialog', content, onClose: () => done(false) });
      const root = document.getElementById('modal-root');
      root.querySelector('[data-confirm-cancel]').onclick = () => { done(false); closeModal(true); };
      root.querySelector('[data-confirm-ok]').onclick = () => { done(true); closeModal(true); };
    });
  }
  function toast(message, opts = {}) {
    const root = document.getElementById('toast-root'); if (!root) return null;
    const el = document.createElement('div'); el.className = `toast-item ${opts.tone || ''}`;
    el.setAttribute('role', 'status');
    el.innerHTML = `<span class="toast-message">${esc(message)}</span>${opts.actionText ? `<button type="button" class="toast-action">${esc(opts.actionText)}</button>` : ''}`;
    root.appendChild(el);
    while (root.children.length > 3) root.removeChild(root.firstElementChild);
    requestAnimationFrame(() => el.classList.add('is-visible'));
    const remove = () => { el.classList.remove('is-visible'); setTimeout(() => el.remove(), 260); };
    let timer = null;
    if (opts.duration !== 0) timer = setTimeout(remove, opts.duration || 3200);
    if (opts.actionText) el.querySelector('.toast-action').onclick = () => { if (timer) clearTimeout(timer); if (opts.onAction) opts.onAction(); remove(); };
    return { remove, el };
  }
  function announce(text) { const el = document.getElementById('sr-announcer'); if (el) { el.textContent = ''; setTimeout(() => { el.textContent = text; }, 20); } }
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && isModalOpen()) closeModal(); });

  // -------- Charts --------
  function chartFrame(wrapper, caption = '') { return `<div class="chart-wrap">${caption ? `<div class="chart-caption">${esc(caption)}</div>` : ''}${wrapper}</div>`; }
  function lineChart(opts) {
    const dates = opts.dates || [];
    const series = (opts.series || []).filter((s) => s && s.values && s.values.some((v) => v != null));
    const W = Math.max(opts.minWidth || 290, dates.length * (opts.pointStep || 34) + 44);
    const H = opts.height || 182; const pad = { l: 34, r: 12, t: 18, b: 30 };
    const all = series.flatMap((s) => s.values.filter((v) => v != null).map(Number));
    if (!all.length) return chartFrame(`<div class="chart-empty state-empty">${icon('trends')}<p>${esc(opts.emptyText || '这段时间还没有记录，贴一张今天的贴纸也可以')}</p></div>`);
    let min = opts.min != null ? opts.min : Math.min(...all), max = opts.max != null ? opts.max : Math.max(...all);
    if (max === min) { max += 1; min = Math.max(0, min - 1); }
    const spread = max - min; min = opts.min != null ? min : Math.max(0, min - spread * 0.12); max += spread * 0.12;
    const x = (i) => pad.l + (dates.length <= 1 ? (W - pad.l - pad.r) / 2 : i * (W - pad.l - pad.r) / (dates.length - 1));
    const y = (v) => pad.t + (max - v) / (max - min) * (H - pad.t - pad.b);
    let grid = '';
    for (let i = 0; i < 4; i += 1) {
      const val = max - (max - min) * i / 3; const yy = y(val);
      grid += `<line x1="${pad.l}" y1="${yy}" x2="${W - pad.r}" y2="${yy}" class="chart-grid"/><text x="${pad.l - 6}" y="${yy + 4}" text-anchor="end" class="chart-axis">${(max - min) < 5 ? (Math.round(val * 10) / 10).toFixed(1) : Math.round(val)}</text>`;
    }
    let labelStep = dates.length > 16 ? 5 : (dates.length > 8 ? 2 : 1); let xLabels = '';
    dates.forEach((d, i) => { if (i % labelStep === 0 || i === dates.length - 1) xLabels += `<text x="${x(i)}" y="${H - 7}" text-anchor="middle" class="chart-axis">${esc(KD.domain.formatDate(d, 'md'))}</text>`; });
    let paths = '', dots = '';
    series.forEach((s, si) => {
      let seg = [];
      const flush = () => { if (seg.length > 1) paths += `<path d="${seg.map((p, idx) => (idx ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ')}" fill="none" stroke="${s.color}" stroke-width="${s.width || 2.5}" stroke-linecap="round" stroke-linejoin="round" ${s.dash ? `stroke-dasharray="${s.dash}"` : ''}/>`; seg = []; };
      s.values.forEach((v, i) => {
        if (v == null) { flush(); return; }
        const pt = [x(i), y(Number(v))]; seg.push(pt);
        const showDot = s.dot !== false && dates.length <= 14;
        dots += `<circle cx="${pt[0].toFixed(1)}" cy="${pt[1].toFixed(1)}" r="${showDot ? 3.6 : 2.6}" fill="${s.color}" class="chart-dot" data-series="${si}" data-index="${i}" tabindex="0" role="button" aria-label="${esc(s.name || '')} ${esc(KD.domain.formatDate(dates[i], 'short'))} ${Math.round(Number(v))}"><title>${esc(KD.domain.formatDate(dates[i], 'short'))} · ${Math.round(Number(v))}${esc(s.unit || '')}</title></circle>`;
      });
      flush();
    });
    let legend = '';
    if (series.length > 1 || opts.legend) legend = `<div class="chart-legend">${series.map((s) => `<span><i style="background:${s.color}"></i>${esc(s.name || '')}</span>`).join('')}</div>`;
    const svg = `<div class="chart-scroll"><svg class="chart-svg" viewBox="0 0 ${W} ${H}" style="min-width:${W}px;height:${H}px" role="img" aria-label="${esc(opts.ariaLabel || '趋势图')}">${grid}${xLabels}${paths}${dots}</svg></div>`;
    return chartFrame(svg + legend);
  }
  function barChart(opts) {
    const dates = opts.dates || []; const values = opts.values || []; const hasAny = values.some((v) => v != null && Number(v) > 0);
    if (!hasAny) return chartFrame(`<div class="chart-empty state-empty">${icon(opts.icon || 'trends')}<p>${esc(opts.emptyText || '这段时间还没有记录，贴一张今天的贴纸也可以')}</p></div>`);
    const W = Math.max(opts.minWidth || 290, dates.length * (opts.barStep || 28) + 42); const H = opts.height || 176; const pad = { l: 34, r: 12, t: 18, b: 30 };
    const nums = values.filter((v) => v != null).map(Number); let max = Math.max(...nums, ...(opts.targetValues || []).filter((v) => v != null).map(Number)); if (!max) max = 1; max *= 1.15;
    const slot = dates.length <= 1 ? (W - pad.l - pad.r) : (W - pad.l - pad.r) / dates.length; const bw = Math.min(18, slot * (opts.barRatio || 0.52));
    const y = (v) => pad.t + (1 - v / max) * (H - pad.t - pad.b);
    let grid = ''; for (let i = 0; i < 4; i += 1) { const val = max * (1 - i / 3); const yy = y(val); grid += `<line x1="${pad.l}" y1="${yy}" x2="${W - pad.r}" y2="${yy}" class="chart-grid"/><text x="${pad.l - 6}" y="${yy + 4}" text-anchor="end" class="chart-axis">${opts.axisFormat ? opts.axisFormat(val) : Math.round(val)}</text>`; }
    let bars = '', xl = ''; let labelStep = dates.length > 16 ? 5 : (dates.length > 8 ? 2 : 1);
    dates.forEach((d, i) => {
      const cx = pad.l + slot * (i + 0.5); const v = values[i];
      if (i % labelStep === 0 || i === dates.length - 1) xl += `<text x="${cx}" y="${H - 7}" text-anchor="middle" class="chart-axis">${esc(KD.domain.formatDate(d, 'md'))}</text>`;
      if (v == null || v === 0) bars += `<circle cx="${cx}" cy="${y(0) - 3}" r="2.5" fill="none" stroke="#d7c3b7" class="chart-missing" data-bar-index="${i}"/>`;
      else { const top = y(Number(v)); const h = Math.max(2, y(0) - top); bars += `<rect x="${cx - bw / 2}" y="${top}" width="${bw}" height="${h}" rx="${Math.min(5, bw / 2)}" fill="${opts.color || '#d6a08e'}" class="chart-bar" data-bar-index="${i}" tabindex="0" role="button" aria-label="${esc(KD.domain.formatDate(d, 'short'))} ${Math.round(Number(v))}${esc(opts.unit || '')}"><title>${esc(KD.domain.formatDate(d, 'short'))} · ${opts.formatValue ? esc(opts.formatValue(v)) : Math.round(v)}</title></rect>`; }
    });
    let line = '';
    if (opts.targetValues && opts.targetValues.length) {
      let seg = []; const drawSeg = () => { if (seg.length > 1) line += `<path d="${seg.map((p, idx) => (idx ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ')}" fill="none" stroke="${opts.targetColor || '#7cae9f'}" stroke-width="1.8" stroke-dasharray="5 5"/>`; seg = []; };
      opts.targetValues.forEach((v, i) => { if (v == null) { drawSeg(); return; } const cx = pad.l + slot * (i + 0.5); seg.push([cx, y(Number(v))]); }); drawSeg();
    }
    const svg = `<div class="chart-scroll"><svg class="chart-svg" viewBox="0 0 ${W} ${H}" style="min-width:${W}px;height:${H}px" role="img" aria-label="${esc(opts.ariaLabel || '柱状图')}">${grid}${xl}${bars}${line}</svg></div>`;
    const legend = opts.legend ? `<div class="chart-legend">${opts.legend}</div>` : '';
    return chartFrame(svg + legend);
  }
  function donutChart(data, centerTop, centerBottom, opts = {}) {
    const total = data.reduce((s, d) => s + Number(d.value || 0), 0);
    if (!total) return chartFrame(`<div class="chart-empty state-empty">${icon('recipes')}<p>${esc(opts.emptyText || '这段时间还没有记录，贴一张今天的贴纸也可以')}</p></div>`);
    const r = 48, c = 2 * Math.PI * r; let offset = 0;
    const circles = data.map((d) => { const len = c * Number(d.value || 0) / total; const el = `<circle cx="70" cy="70" r="${r}" fill="none" stroke="${d.color}" stroke-width="18" stroke-dasharray="${len.toFixed(1)} ${(c - len).toFixed(1)}" stroke-dashoffset="${-offset.toFixed(1)}" transform="rotate(-90 70 70)" stroke-linecap="butt"/>`; offset += len; return el; }).join('');
    const svg = `<svg class="donut-svg" viewBox="0 0 140 140" role="img" aria-label="${esc(opts.ariaLabel || '三大营养素供能占比')}"><circle cx="70" cy="70" r="${r}" fill="none" stroke="#f3e6dc" stroke-width="18"/>${circles}<text x="70" y="66" text-anchor="middle" class="donut-top">${esc(centerTop || '')}</text><text x="70" y="84" text-anchor="middle" class="donut-bottom">${esc(centerBottom || '')}</text></svg>`;
    const legend = `<div class="donut-legend">${data.map((d) => `<div class="donut-legend-row"><span class="donut-swatch" style="background:${d.color}"></span><span class="donut-name">${esc(d.label)}</span><strong>${Math.round(Number(d.value || 0) / total * 100)}%</strong><span class="donut-sub">${d.sub || ''}</span></div>`).join('')}</div>`;
    return `<div class="donut-layout">${svg}${legend}</div>${opts.note ? `<p class="chart-note">${esc(opts.note)}</p>` : ''}`;
  }

  function stickerMarkup(record, opts = {}) {
    const n = KD.domain.calcRecord(record); const dom = KD.domain.dominantType(n); const size = KD.domain.stickerSize(n.kcal);
    const rotation = Number(record.sticker && record.sticker.rotation) || 0; const planned = record.status === 'planned';
    const style = `--edge:${dom.color};--rot:${rotation}deg;--sticker-bg:${record.coverColor || '#f2c8ba'};`;
    const visual = record.photo ? `<img src="${esc(record.photo)}" alt="" class="sticker-photo">` : `<span class="sticker-emoji" aria-hidden="true">${esc(record.coverEmoji || (record.items[0] && record.items[0].emoji) || '🍽️')}</span>`;
    return `<div class="food-sticker ${planned ? 'is-planned' : ''} ${opts.className || ''} size-${size.toLowerCase()}" style="${style}" ${opts.attrs || ''} title="${esc(dom.label)}">
      <span class="sticker-inner">${visual}<span class="sticker-glyph">${esc(dom.char)}</span>${planned ? `<span class="sticker-clock" aria-label="待确认预记">${icon('clock')}</span>` : ''}</span>
    </div>`;
  }
  function stickerArt(record, opts = {}) {
    return stickerMarkup(record, Object.assign({ className: 'sticker-art' }, opts));
  }
  function settingSwitch(checked, attrs = '', label = '') { return `<button type="button" class="switch ${checked ? 'is-on' : ''}" role="switch" aria-checked="${checked ? 'true' : 'false'}" aria-label="${esc(label || '开关')}" ${attrs}><span></span></button>`; }
  function emptyState(iconName, title, text = '') { return `<div class="state-empty">${icon(iconName)}<h3>${esc(title)}</h3>${text ? `<p>${esc(text)}</p>` : ''}</div>`; }
  function fileToDataUrl(file) { return new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(reader.result); reader.onerror = reject; reader.readAsDataURL(file); }); }
  function compressImage(file, maxSize = 900, quality = 0.78) {
    return fileToDataUrl(file).then((dataUrl) => new Promise((resolve) => {
      const img = new Image(); img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height)); const w = Math.round(img.width * scale), h = Math.round(img.height * scale);
        const canvas = document.createElement('canvas'); canvas.width = w; canvas.height = h; const ctx = canvas.getContext('2d'); ctx.drawImage(img, 0, 0, w, h);
        try { resolve({ dataUrl: canvas.toDataURL('image/jpeg', quality), width: w, height: h }); } catch (_) { resolve({ dataUrl, width: img.width, height: img.height }); }
      }; img.onerror = () => resolve({ dataUrl, width: 0, height: 0 }); img.src = dataUrl;
    }));
  }
  function downloadDataUrl(dataUrl, filename) { const a = document.createElement('a'); a.href = dataUrl; a.download = filename; document.body.appendChild(a); a.click(); a.remove(); }

  KD.ui = { ICONS, icon, iconButton, pill, esc, clampText, kcalText, numText, openModal, closeModal, isModalOpen, confirm, toast, announce, lineChart, barChart, donutChart, stickerMarkup, stickerArt, settingSwitch, emptyState, fileToDataUrl, compressImage, downloadDataUrl };
})();
