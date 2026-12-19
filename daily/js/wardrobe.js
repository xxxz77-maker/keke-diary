(function () {
  'use strict';
  const KD = (window.KD = window.KD || {});
  const dom = () => KD.domain;
  const ui = () => KD.ui;
  const store = () => KD.store;
  const app = () => KD.app;
  const esc = (v) => KD.domain.escapeHTML(v);
  const occasions = ['通勤', '休闲', '约会', '出行'];
  const categories = ['上衣', '下装', '外套', '鞋履', '配饰'];
  const emojiOptions = ['👕', '👔', '👗', '👖', '🧥', '🧶', '👟', '👞', '👜', '🧢', '🧣', '🧤'];

  function bodyEntryCard(state) {
    const checkins = state.checkins || []; const collapsed = !!state.settings.bodyCardCollapsed; const last = checkins[0]; const count = checkins.length;
    const dateText = last ? `上次打卡 ${dom().formatDate(last.date, 'short')} · 已坚持 ${count} 次` : '拍一张固定角度的照片，过段时间回看';
    return `<section class="body-entry-card ${collapsed ? 'is-collapsed' : ''}">
      <button type="button" class="body-entry-main" data-body-records aria-label="查看体型打卡与周期对比"><span class="body-entry-icon">${ui().icon('camera')}</span><span class="body-entry-copy"><span class="eyebrow">体型打卡 · 隐私保护</span><strong>${dateText}</strong>${collapsed ? '' : `<small>${last ? `最近一次：${last.view === 'front' ? '正面' : '侧面'}${last.misaligned ? ' · 未按基准角度' : ''} · 只记录，不评分` : '正面与侧面固定角度，可选填体重与围度，不评价身材'}</small>`}</span></button>
      <div class="body-entry-actions"><button type="button" class="icon-btn small plain body-collapse-btn" data-toggle-body-card aria-label="${collapsed ? '展开体型打卡卡片' : '折叠体型打卡卡片'}" aria-expanded="${!collapsed}">${ui().icon(collapsed ? 'chevronRight' : 'chevronLeft')}</button><button type="button" class="btn btn-primary btn-small" data-body-checkin>去打卡</button></div>
    </section>`;
  }
  function outfitCard(state, occasion) {
    const outfit = dom().bestOutfit(state, occasion); const latest = (state.outfitHistory || []).find((x) => x.date === dom().dateKey() && x.occasion === occasion);
    return `<section class="outfit-card card"><div class="section-head"><div><span class="eyebrow">今天穿什么</span><h2>今日穿搭</h2><p>从你的衣橱按类别与场合挑一套，不要求先打卡</p></div><button type="button" class="link-btn" data-outfit-records>已记 ${state.outfitHistory.length} 套</button></div>
      <div class="segmented wide outfit-occasions">${occasions.map((o) => `<button type="button" class="${occasion === o ? 'is-active' : ''}" data-occasion="${esc(o)}">${esc(o)}</button>`).join('')}</div>
      <div class="outfit-board">${outfit.length ? outfit.map((c) => `<button type="button" class="outfit-item" data-clothing-detail="${esc(c.id)}" style="--item-color:${c.color}"><span class="outfit-item-emoji">${esc(c.emoji)}</span><strong>${esc(c.name)}</strong><small>${esc(c.category)}</small></button>`).join('') : `<div class="state-empty small-empty">${ui().icon('wardrobe')}<p>衣橱里还没有衣物，先添加几件常穿的吧。</p></div>`}</div>
      <div class="outfit-footer"><p>${latest ? `今天就这套已经记过啦 · ${esc(occasion)}` : `按“${esc(occasion)}”挑出的一套，可以随时换场合看看`}</p><button type="button" class="btn btn-primary btn-small" data-wear-outfit ${!outfit.length ? 'disabled' : ''}>${ui().icon('check')}${latest ? '再记一次' : '就这套'}</button></div>
    </section>`;
  }
  function clothingCard(item) { return `<article class="clothing-card card-soft" style="--item-color:${item.color}"><button type="button" class="clothing-main" data-clothing-detail="${esc(item.id)}"><span class="clothing-emoji">${esc(item.emoji)}</span><strong>${esc(item.name)}</strong><small>${esc(item.category)} · ${esc((item.occasion || []).slice(0, 2).join(' / '))}</small></button><button type="button" class="icon-btn small plain clothing-remove" data-remove-clothing="${esc(item.id)}" aria-label="删除${esc(item.name)}">${ui().icon('close')}</button></article>`; }

  function openAddClothingModal() {
    const draft = { name: '', emoji: '👕', color: '#d9b99e', category: '上衣', occasion: ['通勤', '休闲'], favorite: true };
    const paint = (panel) => {
      panel.querySelector('.modal-body').innerHTML = `<div class="clothing-form">
        <div class="clothing-preview" style="--item-color:${draft.color}"><span>${esc(draft.emoji)}</span><div><strong>${esc(draft.name || '新衣物预览')}</strong><small>${esc(draft.category)} · ${esc(draft.occasion.join(' / ') || '还没选场合')}</small></div></div>
        <label class="field"><span class="field-label">衣物名称</span><input class="input" id="clothing-name" maxlength="20" placeholder="例如：奶油白衬衫" value="${esc(draft.name)}"></label>
        <div class="field form-row"><span class="field-label">图标</span><div class="chip-row emoji-picker">${emojiOptions.map((e) => `<button type="button" class="emoji-choice ${draft.emoji === e ? 'is-selected' : ''}" data-clothing-emoji="${e}" aria-label="选择图标${e}">${e}</button>`).join('')}</div></div>
        <div class="form-grid form-row"><label class="field"><span class="field-label">类别</span><select class="select" id="clothing-category">${categories.map((c) => `<option ${draft.category === c ? 'selected' : ''}>${c}</option>`).join('')}</select></label><label class="field"><span class="field-label">颜色</span><div class="color-input"><input id="clothing-color" type="color" value="${draft.color}" aria-label="衣物颜色"><span>${esc(draft.color)}</span></div></label></div>
        <div class="field form-row"><span class="field-label">适合场合</span><div class="chip-row">${occasions.map((o) => `<button type="button" class="chip tiny-chip multi-cloth-occasion ${draft.occasion.includes(o) ? 'is-selected' : ''}" data-cloth-occasion="${esc(o)}">${esc(o)}</button>`).join('')}</div></div>
        <label class="check-row form-row"><input type="checkbox" id="clothing-fav" ${draft.favorite ? 'checked' : ''}><span><strong>设为常穿</strong><small>推荐今日穿搭时会优先考虑</small></span></label>
        <div class="modal-actions"><button type="button" class="btn btn-ghost" data-clothing-cancel>先不添加</button><button type="button" class="btn btn-primary" data-clothing-save>${ui().icon('check')}放进衣橱</button></div>
      </div>`;
      panel.querySelector('#clothing-name').oninput = (e) => { draft.name = e.target.value; panel.querySelector('.clothing-preview strong').textContent = draft.name || '新衣物预览'; };
      panel.querySelectorAll('[data-clothing-emoji]').forEach((btn) => { btn.onclick = () => { draft.emoji = btn.dataset.clothingEmoji; paint(panel); }; });
      panel.querySelector('#clothing-category').onchange = (e) => { draft.category = e.target.value; paint(panel); };
      panel.querySelector('#clothing-color').oninput = (e) => { draft.color = e.target.value; const pv = panel.querySelector('.clothing-preview'); pv.style.setProperty('--item-color', draft.color); pv.querySelector('div small').textContent = draft.color; };
      panel.querySelectorAll('[data-cloth-occasion]').forEach((btn) => { btn.onclick = () => { const o = btn.dataset.clothOccasion; const idx = draft.occasion.indexOf(o); if (idx >= 0) draft.occasion.splice(idx, 1); else draft.occasion.push(o); paint(panel); }; });
      panel.querySelector('#clothing-fav').onchange = (e) => { draft.favorite = e.target.checked; };
      panel.querySelector('[data-clothing-cancel]').onclick = () => ui().closeModal();
      panel.querySelector('[data-clothing-save]').onclick = () => { const name = draft.name.trim(); if (!name) { ui().toast('先给这件衣物起个名字'); panel.querySelector('#clothing-name').focus(); return; } if (!draft.occasion.length) { ui().toast('至少选一个适合的场合'); return; } store().addClothing({ id: dom().uid('cloth'), name, emoji: draft.emoji, color: draft.color, category: draft.category, occasion: draft.occasion.slice(), warmth: '四季', favorite: draft.favorite }); ui().closeModal(true); app().refresh(); ui().toast('新衣物已经放进衣橱'); };
    };
    ui().openModal({ title: '添加衣物', eyebrow: '我的衣橱', className: 'modal-tall', content: '<div class="clothing-form"></div>', onMount: paint });
  }
  function openClothingDetail(id) {
    const state = store().state; const item = state.clothes.find((c) => c.id === id); if (!item) return;
    const content = `<div class="clothing-detail"><div class="clothing-detail-visual" style="--item-color:${item.color}"><span>${esc(item.emoji)}</span></div><h3>${esc(item.name)}</h3><div class="chip-row centered"><span class="pill pill-coral">${esc(item.category)}</span>${(item.occasion || []).map((o) => `<span class="pill pill-soft">${esc(o)}</span>`).join('')}${item.favorite ? '<span class="pill pill-yellow">常穿</span>' : ''}</div><p class="small muted text-center">${item.warmth || '四季'} · 颜色 ${esc(item.color)}</p><div class="modal-actions"><button type="button" class="btn btn-ghost" data-cloth-detail-close>关闭</button><button type="button" class="btn btn-danger-soft" data-cloth-detail-delete>从衣橱移除</button></div></div>`;
    ui().openModal({ title: item.name, eyebrow: '衣物详情', className: 'modal-dialog', content, onMount: (panel) => {
      panel.querySelector('[data-cloth-detail-close]').onclick = () => ui().closeModal();
      panel.querySelector('[data-cloth-detail-delete]').onclick = async () => { const ok = await ui().confirm({ title: '从衣橱移除', message: `要把“${item.name}”从衣橱里移除吗？`, confirmText: '移除', cancelText: '先留着', danger: true }); if (ok) { store().removeClothing(item.id); ui().closeModal(true); app().refresh(); ui().toast('已经把这件衣物从衣橱移除'); } else { openClothingDetail(item.id); } };
    }});
  }
  function openOutfitHistoryModal() {
    const state = store().state; const hist = state.outfitHistory || [];
    const content = hist.length ? `<div class="outfit-history-list">${hist.map((h) => { const items = (h.ids || []).map((id) => state.clothes.find((c) => c.id === id)).filter(Boolean); return `<div class="outfit-history-row"><div class="outfit-history-date"><strong>${esc(dom().formatDate(h.date, 'short'))}</strong><span>${esc(h.occasion)}</span></div><div class="outfit-history-items">${items.map((c) => `<span class="mini-cloth" style="--item-color:${c.color}">${esc(c.emoji)}<small>${esc(c.name)}</small></span>`).join('')}</div></div>`; }).join('')}</div>` : ui().emptyState('wardrobe', '还没有“就这套”记录', '遇到满意的一套，点一下“就这套”就收进这里。');
    ui().openModal({ title: '穿搭记录', eyebrow: '我的衣橱', className: 'modal-tall', content });
  }

  function previousForView(state, view, excludeId) {
    return (state.checkins || []).filter((c) => c.view === view && c.id !== excludeId).slice().sort((a, b) => b.date.localeCompare(a.date) || String(b.createdAt).localeCompare(String(a.createdAt)))[0] || null;
  }
  function bodySilhouetteSvg() {
    return `<svg class="body-guide-svg" viewBox="0 0 240 430" aria-hidden="true"><path d="M120 24c-17 0-29 14-29 34 0 14 7 27 16 33-6 20-24 42-27 85-2 28 7 56 19 73-5 38-7 72-12 120h29c6-30 9-60 13-91 4 31 7 61 13 91h29c-5-48-7-82-12-120 12-17 21-45 19-73-3-43-21-65-27-85 9-6 16-19 16-33 0-20-12-34-29-34-11 0-20 7-27 19-7-12-16-19-27-19Z" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="7 6"/></svg>`;
  }

  function openBodyCheckinModal() {
    const state = store().state; const today = dom().dateKey();
    const draft = { date: today, view: 'front', photo: null, photoWidth: 0, photoHeight: 0, source: 'camera', misaligned: false, overlayOpacity: 25, weight: '', waist: '', hip: '', note: '' };
    const finishClose = () => ui().closeModal(true);
    const paint = (panel) => {
      const previous = previousForView(state, draft.view, null); const rootEl = panel.querySelector('.body-checkin-full');
      rootEl.innerHTML = `<div class="full-topbar"><button type="button" class="icon-btn" data-checkin-close aria-label="关闭体型打卡">${ui().icon('close')}</button><div><span class="eyebrow">体型打卡 · 固定角度</span><h2>${previous ? '照着上次的位置再拍一张' : '先拍一张这个视角的基准照片'}</h2></div><span class="pill pill-teal">${ui().icon('lock')}${state.settings.bodyCloudSync ? '账号同步' : '仅本机'}</span></div>
        <div class="body-checkin-scroll">
          <section class="checkin-stage"><div class="checkin-viewfinder ${draft.photo ? 'has-photo' : ''}">
            ${draft.photo ? `<img class="checkin-current-photo" src="${esc(draft.photo)}" alt="本次打卡照片预览">` : `<div class="checkin-placeholder"><span>${ui().icon('camera')}</span><strong>手机竖直，高度与胸口齐平</strong><small>把肩、腰、胯放进参考线内，距离以能看见全身为准</small></div>`}
            ${previous ? `<img class="checkin-overlay-photo" src="${esc(previous.photo)}" alt="上一张同视角照片参考" style="opacity:${draft.photo ? draft.overlayOpacity / 100 : Math.min(.2, draft.overlayOpacity / 100)}">` : ''}
            ${bodySilhouetteSvg()}
            ${previous ? `<span class="viewfinder-badge left">${ui().icon('sparkles')}叠加上一张${draft.view === 'front' ? '正面' : '侧面'} · ${draft.overlayOpacity}%</span>` : '<span class="viewfinder-badge left">基准角度参考线</span>'}
            ${draft.misaligned ? '<span class="viewfinder-badge right warn">未按基准角度</span>' : ''}
            <span class="viewfinder-corner tl"></span><span class="viewfinder-corner tr"></span><span class="viewfinder-corner bl"></span><span class="viewfinder-corner br"></span>
          </div>
          <div class="checkin-photo-actions"><label class="btn btn-primary btn-small photo-label">${ui().icon('camera')}拍照<input type="file" accept="image/*" capture="environment" data-body-photo="camera" hidden></label><label class="btn btn-soft btn-small photo-label">从相册选择<input type="file" accept="image/*" data-body-photo="album" hidden></label><p>${draft.photo ? (draft.source === 'album' ? '来自相册的照片会标注“未按基准角度”，仍可保存并用于“仅供参考”的对比。' : '现场拍照会叠加同视角上一张照片，方便对齐肩、腰、胯。') : '相机权限不方便时，可以直接从相册选择。'}</p></div>
          </section>
          <section class="checkin-form card">
            <div class="form-group-title">${ui().icon('camera')}本次记录</div>
            <div class="field"><span class="field-label">视角</span><div class="segmented wide">${[['front', '正面'], ['side', '侧面']].map(([v, l]) => `<button type="button" class="${draft.view === v ? 'is-active' : ''}" data-checkin-view="${v}">${l}</button>`).join('')}</div></div>
            ${previous ? `<div class="field form-row checkin-opacity"><div class="field-label-row"><span class="field-label">叠加透明度</span><strong><span id="body-opacity-value">${draft.overlayOpacity}</span>%</strong></div><input id="body-opacity" type="range" min="10" max="40" step="1" value="${draft.overlayOpacity}" aria-label="上一张照片叠加透明度"><p class="field-hint">范围 10% 至 40%，只影响取景时的视觉参考。</p></div>` : `<div class="helper-banner">${ui().icon('sparkles')}<span>保存后这张照片会成为“${draft.view === 'front' ? '正面' : '侧面'}”的基准照片；下次同视角打卡会自动叠加它。</span></div>`}
            <div class="form-grid form-row"><label class="field"><span class="field-label">日期</span><input class="input" id="checkin-date" type="date" value="${draft.date}" max="${today}"></label><div class="field"><span class="field-label">视角确认</span><div class="readonly-field">${draft.view === 'front' ? '正面' : '侧面'} · ${draft.source === 'album' ? '相册图' : '现场拍照'}</div></div></div>
            <details class="optional-details" ${draft.optionalOpen ? 'open' : ''}><summary>选填：体重、腰围、臀围、备注</summary><p class="field-hint">不填也能保存；未填写的数据不会推算，也不会显示。</p><div class="form-grid"><label class="field"><span class="field-label">体重</span><div class="input-group"><input class="input" id="body-weight" type="number" min="20" max="300" step="0.1" value="${esc(draft.weight)}" placeholder="可不填"><span class="input-suffix">kg</span></div></label><label class="field"><span class="field-label">腰围</span><div class="input-group"><input class="input" id="body-waist" type="number" min="30" max="250" step="0.1" value="${esc(draft.waist)}" placeholder="可不填"><span class="input-suffix">cm</span></div></label><label class="field"><span class="field-label">臀围</span><div class="input-group"><input class="input" id="body-hip" type="number" min="30" max="250" step="0.1" value="${esc(draft.hip)}" placeholder="可不填"><span class="input-suffix">cm</span></div></label><label class="field"><span class="field-label">备注</span><input class="input" id="body-note" maxlength="60" value="${esc(draft.note)}" placeholder="比如：早上拍的"></label></div></details>
            <div class="helper-banner"><span>${ui().icon('heart')}</span><span>壳壳不识别身体部位、不估算体脂，不对照片做美化或瘦身，也不给“胖了 / 瘦了”的判断。这里只做记录。</span></div>
          </section>
        </div>
        <div class="full-footer"><button type="button" class="btn btn-ghost" data-checkin-cancel>先不保存</button><button type="button" class="btn btn-primary" data-checkin-save ${draft.photo ? '' : 'disabled'}>${ui().icon('check')}保存这次打卡</button></div>`;
      rootEl.querySelector('[data-checkin-close]').onclick = finishClose; rootEl.querySelector('[data-checkin-cancel]').onclick = finishClose;
      rootEl.querySelectorAll('[data-body-photo]').forEach((input) => { input.onchange = () => {
        const file = input.files && input.files[0]; if (!file) return; const source = input.dataset.bodyPhoto;
        ui().compressImage(file, 680, 0.72).then((img) => {
          draft.photo = img.dataUrl; draft.photoWidth = img.width || 0; draft.photoHeight = img.height || 0; draft.source = source;
          let misaligned = source === 'album'; const prev = previousForView(state, draft.view, null);
          if (prev && img.width && img.height && prev.photoWidth && prev.photoHeight) { const ratio = img.width / img.height; const prevRatio = prev.photoWidth / prev.photoHeight; if (Math.abs(ratio - prevRatio) / prevRatio > 0.12) misaligned = true; }
          draft.misaligned = misaligned; paint(panel);
        }).catch(() => ui().toast('这张照片没有读出来，可以换一张再试'));
      }; });
      rootEl.querySelectorAll('[data-checkin-view]').forEach((btn) => { btn.onclick = () => { draft.view = btn.dataset.checkinView; draft.misaligned = draft.photo ? draft.source === 'album' : false; draft.optionalOpen = !!rootEl.querySelector('.optional-details[open]'); paint(panel); }; });
      const opacity = rootEl.querySelector('#body-opacity'); if (opacity) opacity.oninput = () => { draft.overlayOpacity = Number(opacity.value); const val = rootEl.querySelector('#body-opacity-value'); if (val) val.textContent = draft.overlayOpacity; const ov = rootEl.querySelector('.checkin-overlay-photo'); if (ov) ov.style.opacity = draft.photo ? draft.overlayOpacity / 100 : Math.min(.2, draft.overlayOpacity / 100); };
      const dateInput = rootEl.querySelector('#checkin-date'); if (dateInput) dateInput.onchange = () => { draft.date = dateInput.value || today; };
      const details = rootEl.querySelector('.optional-details'); if (details) details.ontoggle = () => { draft.optionalOpen = details.open; };
      const weight = rootEl.querySelector('#body-weight'); if (weight) weight.oninput = () => { draft.weight = weight.value; };
      const waist = rootEl.querySelector('#body-waist'); if (waist) waist.oninput = () => { draft.waist = waist.value; };
      const hip = rootEl.querySelector('#body-hip'); if (hip) hip.oninput = () => { draft.hip = hip.value; };
      const note = rootEl.querySelector('#body-note'); if (note) note.oninput = () => { draft.note = note.value; };
      rootEl.querySelector('[data-checkin-save]').onclick = () => {
        if (!draft.photo) { ui().toast('先拍一张照片或从相册选一张'); return; }
        const prev = previousForView(state, draft.view, null); const num = (v) => v === '' || v == null || !Number.isFinite(Number(v)) ? null : Number(v);
        const checkin = { id: dom().uid('body'), date: draft.date || today, view: draft.view, photo: draft.photo, photoWidth: draft.photoWidth, photoHeight: draft.photoHeight, aligned: !draft.misaligned, misaligned: !!draft.misaligned, weight: num(draft.weight), waist: num(draft.waist), hip: num(draft.hip), note: String(draft.note || '').slice(0, 60), overlayUsed: !!prev, source: draft.source, createdAt: new Date().toISOString() };
        store().addCheckin(checkin); ui().closeModal(true); if (app().refresh) app().refresh(); const cloudOn = !!state.settings.bodyCloudSync; ui().toast(prev ? (cloudOn ? '这次打卡已经收好，照片会随账号同步' : '这次打卡已经收好，照片只保存在本机') : (cloudOn ? '第一张基准照片已经保存，照片会随账号同步' : '第一张基准照片已经保存，下次可以叠着它对齐')); ui().announce(cloudOn ? '体型打卡已保存，照片会随账号同步' : '体型打卡已保存，仅本机可见');
      };
    };
    ui().openModal({ hideHeader: true, immersive: true, className: 'modal-full modal-body-checkin', content: '<div class="body-checkin-full"></div>', onMount: paint });
  }

  function openDeleteCheckinDialog(id) {
    const state = store().state; const item = state.checkins.find((c) => c.id === id); if (!item) return;
    const content = `<div class="confirm-copy"><p>删除后不可恢复，已生成的对比图不会自动删除</p><p class="confirm-detail">${esc(dom().formatDate(item.date, 'short'))} · ${item.view === 'front' ? '正面' : '侧面'}。如果希望一并移除由它生成或参与的对比图，请在下面勾选。</p></div><label class="check-row"><input type="checkbox" id="delete-related-comps"><span><strong>同时删除相关对比图</strong><small>不勾选时，已生成的对比图仍保留在本地记录里。</small></span></label><div class="modal-actions"><button type="button" class="btn btn-ghost" data-del-checkin-cancel>先留着</button><button type="button" class="btn btn-danger-soft" data-del-checkin-ok>删除这次打卡</button></div>`;
    ui().openModal({ title: '删除这次打卡', className: 'modal-dialog', content, onMount: (panel) => {
      panel.querySelector('[data-del-checkin-cancel]').onclick = () => openBodyRecordsModal();
      panel.querySelector('[data-del-checkin-ok]').onclick = () => { const also = panel.querySelector('#delete-related-comps').checked; store().deleteCheckin(id, also); ui().closeModal(true); if (app().refresh) app().refresh(); ui().toast('这次打卡已删除'); openBodyRecordsModal(); };
    }});
  }

  function openBodyRecordsModal() {
    const state = store().state; const all = (state.checkins || []).slice().sort((a, b) => b.date.localeCompare(a.date) || String(b.createdAt).localeCompare(String(a.createdAt)));
    const front = all.filter((c) => c.view === 'front'); const seedView = front.length >= 2 ? 'front' : (all[0] ? all[0].view : 'front'); const sameView = all.filter((c) => c.view === seedView).slice().sort((a, b) => a.date.localeCompare(b.date));
    let selected = sameView.length >= 2 ? [sameView[0].id, sameView[sameView.length - 1].id] : (sameView[0] ? [sameView[0].id] : []);
    const paint = (panel) => {
      const easy = !!state.settings.easyMode; const rows = all.map((c) => `<article class="checkin-record ${selected.includes(c.id) ? 'is-selected' : ''}"><button type="button" class="checkin-select ${selected.includes(c.id) ? 'is-selected' : ''}" data-select-checkin="${esc(c.id)}" aria-label="选择${esc(dom().formatDate(c.date, 'short'))}打卡" aria-pressed="${selected.includes(c.id)}">${ui().icon('check')}</button><div class="checkin-thumb"><img src="${esc(c.photo)}" alt="${esc(dom().formatDate(c.date, 'short'))}${c.view === 'front' ? '正面' : '侧面'}打卡照片"></div><div class="checkin-info"><div><strong>${esc(dom().formatDate(c.date, 'short'))}</strong><span class="pill pill-soft">${c.view === 'front' ? '正面' : '侧面'}</span>${c.misaligned ? '<span class="pill pill-yellow">未按基准角度</span>' : ''}</div><p>${[c.weight != null ? `体重 ${c.weight}kg` : '', c.waist != null ? `腰围 ${c.waist}cm` : '', c.hip != null ? `臀围 ${c.hip}cm` : ''].filter(Boolean).join(' · ') || '未填可选项'}</p>${c.note ? `<small>${esc(c.note)}</small>` : ''}</div><button type="button" class="icon-btn small plain" data-delete-checkin="${esc(c.id)}" aria-label="删除${esc(dom().formatDate(c.date, 'short'))}打卡">${ui().icon('trash')}</button></article>`).join('');
      panel.querySelector('.modal-body').innerHTML = `<div class="body-records-modal">
        <div class="body-privacy-panel"><div>${ui().icon('lock')}<div><strong>体型照片默认仅本机可见</strong><p>不进入餐食 AI 识别链路，不用于模型训练；开启云端同步后会随账号上传，可随时关闭并从云端删除副本；不开放公开分享广场。</p></div></div><div class="privacy-switch"><span>云端同步</span>${ui().settingSwitch(!!state.settings.bodyCloudSync, 'data-body-cloud-sync', '体型照片云端同步')}</div></div>
        ${rows || ui().emptyState('camera', '还没有体型打卡', '第一次先拍正面或侧面的基准照片，不需要一次做很多。')}
        ${all.length ? `<div class="compare-help">${ui().icon('sparkles')}<p>勾选任意两次<strong>同一视角</strong>的打卡，点击下方生成周期对比图。默认已选中当前周期较早与最近一次。</p></div>` : ''}
        <div class="compare-action-bar"><span>已选择 <strong>${selected.length}</strong> / 2 次</span><button type="button" class="btn btn-primary" data-generate-compare ${all.length < 2 ? 'disabled' : ''}>${ui().icon('sparkles')}生成对比图</button></div>
      </div>`;
      panel.querySelectorAll('[data-select-checkin]').forEach((btn) => { btn.onclick = () => { const id = btn.dataset.selectCheckin; const idx = selected.indexOf(id); if (idx >= 0) selected.splice(idx, 1); else { selected.push(id); if (selected.length > 2) selected.shift(); } paint(panel); }; });
      panel.querySelectorAll('[data-delete-checkin]').forEach((btn) => { btn.onclick = () => openDeleteCheckinDialog(btn.dataset.deleteCheckin); });
      const syncSwitch = panel.querySelector('[data-body-cloud-sync]'); if (syncSwitch) syncSwitch.onclick = async () => {
        if (!state.settings.bodyCloudSync) { const ok = await ui().confirm({ title: '开启体型照片云同步', message: '开启后，登录账号时体型打卡与对比照片会随账号同步到云端；你可以随时关闭并删除云端副本。', detail: '未登录时只保存同步偏好，不会上传；登录后照片会进入账号的同步数据。', confirmText: '确认开启', cancelText: '保持仅本机' }); if (!ok) { openBodyRecordsModal(); return; } store().setSetting('bodyCloudSync', true); ui().toast('已开启体型照片云同步'); openBodyRecordsModal(); }
        else { store().setSetting('bodyCloudSync', false); ui().toast('已关闭云同步，云端照片副本会在下次同步时移除，本机照片保留'); paint(panel); }
      };
      const gen = panel.querySelector('[data-generate-compare]'); if (gen) gen.onclick = () => { if (selected.length !== 2) { ui().toast('请选择两次打卡来生成对比图'); return; } const pair = selected.map((id) => all.find((c) => c.id === id)).filter(Boolean).sort((a, b) => a.date.localeCompare(b.date)); if (pair.length !== 2) return; if (pair[0].view !== pair[1].view) { ui().toast('请选择同一视角的两张照片'); ui().announce('不同视角不能生成并排对比，请选择同一视角的两张照片'); return; } openBodyCompareModal(pair[0].id, pair[1].id); };
    };
    ui().openModal({ title: '体型打卡与周期对比', eyebrow: '隐私保护 · 不评分', className: 'modal-tall modal-body-records', content: '<div class="body-records-modal"></div>', onMount: paint });
  }

  function commonChanges(from, to) {
    const list = [];
    const add = (key, label, unit) => { if (from[key] != null && to[key] != null && Number.isFinite(Number(from[key])) && Number.isFinite(Number(to[key]))) { const delta = Math.round((Number(to[key]) - Number(from[key])) * 10) / 10; list.push({ key, label, unit, from: Number(from[key]), to: Number(to[key]), delta, text: `${label} ${from[key]} → ${to[key]} ${unit}（${delta > 0 ? '+' : ''}${delta}）` }); } };
    add('weight', '体重', 'kg'); add('waist', '腰围', 'cm'); add('hip', '臀围', 'cm'); return list;
  }
  function loadCanvasImage(src) { return new Promise((resolve, reject) => { const img = new Image(); img.onload = () => resolve(img); img.onerror = () => reject(new Error('image load failed')); img.src = src; }); }
  function roundedClip(ctx, x, y, w, h, r) { const rr = Math.min(r, w / 2, h / 2); ctx.beginPath(); ctx.moveTo(x + rr, y); ctx.arcTo(x + w, y, x + w, y + h, rr); ctx.arcTo(x + w, y + h, x, y + h, rr); ctx.arcTo(x, y + h, x, y, rr); ctx.arcTo(x, y, x + w, y, rr); ctx.closePath(); }
  function drawImageCover(ctx, img, x, y, w, h) { const iw = img.naturalWidth || img.width || 1, ih = img.naturalHeight || img.height || 1; const scale = Math.max(w / iw, h / ih); const sw = w / scale, sh = h / scale; const sx = (iw - sw) / 2, sy = (ih - sh) / 2; ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h); }
  function fitCanvasText(ctx, text, x, y, maxWidth) { let t = String(text || ''); if (ctx.measureText(t).width <= maxWidth) return t; while (t.length > 1 && ctx.measureText(t + '…').width > maxWidth) t = t.slice(0, -1); return t + '…'; }

  async function buildComparisonCanvas(from, to, options = {}) {
    const opts = Object.assign({ style: 'side', includeMetrics: false, includeDate: true, includeNote: false }, options || {});
    const [imgFrom, imgTo] = await Promise.all([loadCanvasImage(from.photo), loadCanvasImage(to.photo)]);
    const W = 1200, H = 980; const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H; const ctx = canvas.getContext('2d');
    const bg = ctx.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#fff9f2'); bg.addColorStop(1, '#f6ddd2'); ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(255,255,255,.42)'; for (let y = 22; y < H; y += 28) for (let x = 20 + (Math.floor(y / 28) % 2) * 14; x < W; x += 28) { ctx.beginPath(); ctx.arc(x, y, 1.5, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#c66f61'; ctx.font = '700 20px "Microsoft YaHei", sans-serif'; ctx.fillText('SHELL DIARY · 体型打卡', 68, 68);
    ctx.fillStyle = '#493327'; ctx.font = '800 46px "YouYuan", "Microsoft YaHei", sans-serif'; ctx.fillText('同视角 · 记录变化', 66, 124);
    if (from.misaligned || to.misaligned) { ctx.textAlign = 'right'; ctx.fillStyle = '#8a6722'; ctx.font = '600 18px "Microsoft YaHei", sans-serif'; ctx.fillText('角度可能不同，变化仅供参考', 1130, 116); ctx.textAlign = 'left'; }
    const drawLabel = (label, item, x, align) => { ctx.textAlign = align; ctx.fillStyle = '#5d4336'; ctx.font = '800 25px "YouYuan", "Microsoft YaHei", sans-serif'; ctx.fillText(label, x, 184); if (opts.includeDate) { ctx.fillStyle = '#8f7466'; ctx.font = '500 19px "Microsoft YaHei", sans-serif'; ctx.fillText(dom().formatDate(item.date, 'short') + ' · ' + (item.view === 'front' ? '正面' : '侧面'), x, 212); } ctx.textAlign = 'left'; };
    if (opts.style === 'slider') {
      const x = 70, y = 232, w = 1060, h = 520;
      ctx.save(); roundedClip(ctx, x, y, w, h, 30); ctx.clip(); drawImageCover(ctx, imgFrom, x, y, w, h); ctx.restore();
      ctx.save(); roundedClip(ctx, x, y, w, h, 30); ctx.clip(); ctx.beginPath(); ctx.rect(x + w * 0.5, y, w * 0.5, h); ctx.clip(); drawImageCover(ctx, imgTo, x, y, w, h); ctx.restore();
      const midX = x + w * 0.5; ctx.strokeStyle = '#fffaf4'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(midX, y + 8); ctx.lineTo(midX, y + h - 8); ctx.stroke(); ctx.beginPath(); ctx.arc(midX, y + h / 2, 26, 0, Math.PI * 2); ctx.fillStyle = '#fffaf4'; ctx.fill(); ctx.fillStyle = '#c66f61'; ctx.font = '700 24px "Microsoft YaHei", sans-serif'; ctx.textAlign = 'center'; ctx.fillText('↔', midX, y + h / 2 + 9); ctx.textAlign = 'left';
      drawLabel('较早一次', from, x + 26, 'left'); drawLabel('最近一次', to, x + w - 26, 'right');
    } else {
      const y = 232, h = 520, w = 500; const boxes = [[70, imgFrom, from, '较早一次'], [630, imgTo, to, '最近一次']];
      boxes.forEach(([x, img, item, label]) => { ctx.save(); roundedClip(ctx, x, y, w, h, 30); ctx.clip(); drawImageCover(ctx, img, x, y, w, h); ctx.restore(); ctx.strokeStyle = 'rgba(255,250,244,.9)'; ctx.lineWidth = 7; roundedClip(ctx, x, y, w, h, 30); ctx.stroke(); drawLabel(label, item, x + 8, 'left'); });
    }
    let bottomY = 806; ctx.fillStyle = '#5d4336'; ctx.font = '600 20px "Microsoft YaHei", sans-serif';
    if (opts.includeMetrics) { const changes = commonChanges(from, to); if (changes.length) { ctx.fillStyle = '#8f7466'; ctx.font = '600 17px "Microsoft YaHei", sans-serif'; ctx.fillText('可选变化记录（仅在主动勾选后展示）', 70, bottomY); bottomY += 32; ctx.fillStyle = '#5d4336'; ctx.font = '600 20px "Microsoft YaHei", sans-serif'; ctx.fillText(fitCanvasText(ctx, changes.map((c) => c.text).join('　·　'), 70, bottomY, 980), 70, bottomY); bottomY += 32; } }
    if (opts.includeNote) { const notes = [from.note, to.note].filter(Boolean); if (notes.length) { ctx.fillStyle = '#8f7466'; ctx.font = '500 18px "Microsoft YaHei", sans-serif'; ctx.fillText(fitCanvasText(ctx, `备注：${notes.join(' / ')}`, 70, bottomY, 1020), 70, bottomY); bottomY += 32; } }
    ctx.fillStyle = '#9b8172'; ctx.font = '500 19px "Microsoft YaHei", sans-serif'; ctx.fillText('记录变化，不定义美丑。', 70, 925); ctx.textAlign = 'right'; ctx.fillStyle = '#c66f61'; ctx.font = '800 21px "YouYuan", "Microsoft YaHei", sans-serif'; ctx.fillText('壳壳日记', 1130, 925); ctx.textAlign = 'left';
    return canvas.toDataURL('image/png');
  }

  function openBodyShareChecklist(from, to, comp, mode) {
    const changes = commonChanges(from, to);
    const content = `<div class="share-checklist">
      <div class="helper-banner warm">${ui().icon('lock')}<span>分享前请确认内容。默认只包含照片与日期，不包含体重、围度与备注；取消则不会保存到相册，也不会上传。</span></div>
      ${(from.misaligned || to.misaligned) ? `<div class="helper-banner warm">${ui().icon('sparkles')}<span>两张照片角度可能不同，变化仅供参考。</span></div>` : ''}
      <div class="checklist-items"><label class="check-row"><input type="checkbox" id="share-include-date" checked><span><strong>包含日期</strong><small>照片下方显示拍摄日期与视角</small></span></label><label class="check-row"><input type="checkbox" id="share-include-metrics" ${changes.length ? '' : 'disabled'}><span><strong>包含体重与围度</strong><small>${changes.length ? '仅在主动勾选后显示双方都填过的变化值' : '两次打卡没有可同时比较的体重或围度，因此不会显示'}</small></span></label><label class="check-row"><input type="checkbox" id="share-include-note"><span><strong>包含备注</strong><small>${from.note || to.note ? '会把两次打卡的备注写进图片' : '两次打卡都没有备注'}</small></span></label></div>
      <p class="tiny muted">不会使用暗示身材焦虑的对比文案；图片底部固定为“记录变化，不定义美丑”。</p>
      <div class="modal-actions"><button type="button" class="btn btn-ghost" data-share-checklist-cancel>先不${mode === 'share' ? '分享' : '保存'}</button><button type="button" class="btn btn-primary" data-share-checklist-ok>${ui().icon('share')}${mode === 'share' ? '确认并分享' : '生成并保存'}</button></div>
    </div>`;
    ui().openModal({ title: mode === 'share' ? '确认分享内容' : '确认保存到相册', eyebrow: '体型照片隐私确认', className: 'modal-dialog', content, onMount: (panel) => {
      panel.querySelector('[data-share-checklist-cancel]').onclick = () => openBodyCompareModal(from.id, to.id, comp.id);
      panel.querySelector('[data-share-checklist-ok]').onclick = async () => {
        const options = { style: comp.style || 'side', includeMetrics: panel.querySelector('#share-include-metrics').checked, includeDate: panel.querySelector('#share-include-date').checked, includeNote: panel.querySelector('#share-include-note').checked };
        const okBtn = panel.querySelector('[data-share-checklist-ok]'); okBtn.disabled = true; okBtn.textContent = '正在生成…';
        try {
          const dataUrl = await buildComparisonCanvas(from, to, options); comp.options = options; comp.dataUrl = dataUrl; comp.updatedAt = new Date().toISOString(); store().save();
          if (mode === 'save') { ui().downloadDataUrl(dataUrl, `壳壳日记_周期对比_${from.date}_${to.date}.png`); ui().closeModal(true); ui().toast('对比图已保存到本地打卡记录，并已导出图片'); }
          else {
            const blob = await (await fetch(dataUrl)).blob(); const file = new File([blob], `壳壳日记_周期对比_${from.date}_${to.date}.png`, { type: 'image/png' });
            if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file], title: '壳壳日记 · 周期对比' }); else { ui().downloadDataUrl(dataUrl, file.name); ui().toast('当前浏览器不支持系统分享，已保存图片供你手动分享', { duration: 4400 }); }
            ui().closeModal(true);
          }
          if (app().refresh) app().refresh();
        } catch (err) { if (err && err.name === 'AbortError') { openBodyCompareModal(from.id, to.id, comp.id); return; } okBtn.disabled = false; okBtn.textContent = '再试一次'; ui().toast('对比图没有生成成功，原始打卡仍保存在本地'); }
      };
    }});
  }

  async function openBodyCompareModal(fromId, toId, existingCompId) {
    const state = store().state; const from = state.checkins.find((c) => c.id === fromId); const to = state.checkins.find((c) => c.id === toId); if (!from || !to) return;
    if (from.view !== to.view) { ui().toast('请选择同一视角的两张照片'); return; }
    let comp = existingCompId ? (state.comparisons || []).find((c) => c.id === existingCompId) : null;
    const defaultOptions = { style: 'side', includeMetrics: false, includeDate: true, includeNote: false };
    if (!comp) {
      let dataUrl = ''; try { dataUrl = await buildComparisonCanvas(from, to, defaultOptions); } catch (err) { console.warn('compare canvas failed', err); }
      comp = { id: dom().uid('comp'), createdAt: new Date().toISOString(), fromId: from.id, toId: to.id, view: from.view, style: 'side', options: defaultOptions, dataUrl };
      store().addComparison(comp);
    }
    const paint = (panel) => {
      const changes = commonChanges(from, to); const misaligned = from.misaligned || to.misaligned; const style = comp.style || 'side';
      const sidePreview = `<div class="compare-side-preview"><figure><img src="${esc(from.photo)}" alt="较早一次打卡照片"><figcaption><strong>较早一次</strong><span>${esc(dom().formatDate(from.date, 'short'))} · ${from.view === 'front' ? '正面' : '侧面'}</span></figcaption></figure><figure><img src="${esc(to.photo)}" alt="最近一次打卡照片"><figcaption><strong>最近一次</strong><span>${esc(dom().formatDate(to.date, 'short'))} · ${to.view === 'front' ? '正面' : '侧面'}</span></figcaption></figure></div>`;
      const sliderPreview = `<div class="compare-slider-preview"><img src="${esc(from.photo)}" alt="较早一次打卡照片"><img class="compare-slider-to" id="compare-slider-to" src="${esc(to.photo)}" alt="最近一次打卡照片" style="clip-path:inset(0 0 0 50%)"><div class="compare-slider-handle" id="compare-slider-handle" style="left:50%">↔</div><span class="compare-slider-label left">较早一次</span><span class="compare-slider-label right">最近一次</span></div><input type="range" id="compare-slider-range" class="compare-slider-range" min="5" max="95" value="50" aria-label="拖动分割线对比两张照片">`;
      panel.querySelector('.modal-body').innerHTML = `<div class="body-compare-modal">
        ${misaligned ? `<div class="helper-banner warm">${ui().icon('sparkles')}<span>两张照片角度可能不同，变化仅供参考</span></div>` : ''}
        <div class="compare-style-row"><div><strong>对比样式</strong><span>左右并排，或拖动分割线</span></div><div class="segmented"><button type="button" class="${style === 'side' ? 'is-active' : ''}" data-compare-style="side">左右并排</button><button type="button" class="${style === 'slider' ? 'is-active' : ''}" data-compare-style="slider">拖动分割</button></div></div>
        <div class="compare-preview-card">${style === 'slider' ? sliderPreview : sidePreview}</div>
        ${changes.length ? `<label class="check-row compare-metrics-toggle"><input type="checkbox" id="compare-show-metrics" ${comp.options && comp.options.includeMetrics ? 'checked' : ''}><span><strong>在对比图显示变化值</strong><small>${comp.options && comp.options.includeMetrics ? changes.map((c) => c.text).join(' · ') : '默认不显示；分享前还会再次确认，默认仍不包含体重与围度。'}</small></span></label>` : ''}
        <p class="compare-created-note">${ui().icon('check')}对比图已自动保存到本地打卡记录，原始照片未做美化、拉伸或瘦身处理。</p>
        <div class="poster-actions"><button type="button" class="btn btn-soft" data-compare-save>${ui().icon('download')}保存到相册</button><button type="button" class="btn btn-primary" data-compare-share>${ui().icon('share')}分享</button></div>
      </div>`;
      panel.querySelectorAll('[data-compare-style]').forEach((btn) => { btn.onclick = async () => { comp.style = btn.dataset.compareStyle; try { comp.dataUrl = await buildComparisonCanvas(from, to, Object.assign({}, comp.options, { style: comp.style })); store().save(); } catch (_) {} paint(panel); }; });
      const metricsToggle = panel.querySelector('#compare-show-metrics'); if (metricsToggle) metricsToggle.onchange = async () => { comp.options = Object.assign({}, comp.options, { includeMetrics: metricsToggle.checked }); try { comp.dataUrl = await buildComparisonCanvas(from, to, comp.options); store().save(); } catch (_) {} paint(panel); };
      const range = panel.querySelector('#compare-slider-range'); if (range) range.oninput = () => { const v = Number(range.value); const toImg = panel.querySelector('#compare-slider-to'); const handle = panel.querySelector('#compare-slider-handle'); if (toImg) toImg.style.clipPath = `inset(0 0 0 ${v}%)`; if (handle) handle.style.left = `${v}%`; };
      panel.querySelector('[data-compare-save]').onclick = () => openBodyShareChecklist(from, to, comp, 'save');
      panel.querySelector('[data-compare-share]').onclick = () => openBodyShareChecklist(from, to, comp, 'share');
    };
    ui().openModal({ title: '周期对比图', eyebrow: `${from.view === 'front' ? '正面' : '侧面'} · ${dom().formatDate(from.date, 'short')} → ${dom().formatDate(to.date, 'short')}`, className: 'modal-tall modal-body-compare', content: '<div class="body-compare-modal"></div>', onMount: paint });
  }

  KD.tabs = KD.tabs || {};
  KD.tabs.wardrobe = {
    render(root) {
      const state = store().state; const occasion = app().ui.wardrobeOccasion || '通勤'; const filter = app().ui.wardrobeFilter || '全部'; const status = app().statusStrip('wardrobe');
      const clothes = state.clothes.filter((c) => filter === '全部' || c.category === filter);
      root.innerHTML = `<div class="page wardrobe-page">
        <header class="page-header"><div><div class="page-title-row"><h1>衣橱</h1><span class="pill pill-coral">线条的变化</span></div><p class="subtitle">穿搭与体型打卡都在这里，不打卡也能照常搭配。</p></div><button type="button" class="icon-btn" data-add-clothing aria-label="添加衣物">${ui().icon('plus')}</button></header>
        ${status}
        ${outfitCard(state, occasion)}
        ${bodyEntryCard(state)}
        <section class="wardrobe-section"><div class="section-head"><div><h2>我的衣橱</h2><p>${state.clothes.length} 件衣物 · 可录入、打标与按场合推荐</p></div><button type="button" class="link-btn" data-add-clothing>${ui().icon('plus')}添加衣物</button></div>
          <div class="chip-row wardrobe-filters">${['全部', ...categories].map((c) => `<button type="button" class="chip tiny-chip ${filter === c ? 'is-selected' : ''}" data-clothing-filter="${esc(c)}">${esc(c)}</button>`).join('')}</div>
          <div class="clothing-grid">${clothes.length ? clothes.map(clothingCard).join('') : `<div class="state-empty small-empty">${ui().icon('wardrobe')}<h3>这个分类还没有衣物</h3><p>点“添加衣物”放进你的第一件。</p></div>`}</div>
        </section>
        <section class="wardrobe-privacy-note card-paper"><span>${ui().icon('lock')}</span><p>体型照片默认仅存储在本机，可在体型打卡中主动开启云同步；不进入餐食照片的 AI 识别链路，不用于模型训练；分享与保存到相册都由你主动发起。</p></section>
      </div>`;
      const page = root.querySelector('.wardrobe-page'); const strip = page.querySelector('.status-strip'); if (strip) strip.onclick = () => app().openTodayOverview();
      page.querySelectorAll('[data-occasion]').forEach((btn) => { btn.onclick = () => { app().ui.wardrobeOccasion = btn.dataset.occasion; app().refresh(); }; });
      const wear = page.querySelector('[data-wear-outfit]'); if (wear) wear.onclick = () => { const outfit = dom().bestOutfit(state, occasion); if (!outfit.length) return; store().recordOutfit(occasion, outfit.map((c) => c.id)); app().refresh(); ui().toast('就把这套记进今天啦'); };
      page.querySelector('[data-outfit-records]').onclick = () => openOutfitHistoryModal();
      page.querySelector('[data-toggle-body-card]').onclick = () => { store().setSetting('bodyCardCollapsed', !state.settings.bodyCardCollapsed); app().refresh(); };
      page.querySelector('[data-body-records]').onclick = () => openBodyRecordsModal();
      page.querySelector('[data-body-checkin]').onclick = () => openBodyCheckinModal();
      page.querySelectorAll('[data-add-clothing]').forEach((btn) => { btn.onclick = () => openAddClothingModal(); });
      page.querySelectorAll('[data-clothing-filter]').forEach((btn) => { btn.onclick = () => { app().ui.wardrobeFilter = btn.dataset.clothingFilter; app().refresh(); }; });
      page.querySelectorAll('[data-clothing-detail]').forEach((btn) => { btn.onclick = () => openClothingDetail(btn.dataset.clothingDetail); });
      page.querySelectorAll('[data-remove-clothing]').forEach((btn) => { btn.onclick = (e) => { e.stopPropagation(); const item = state.clothes.find((c) => c.id === btn.dataset.removeClothing); if (!item) return; ui().confirm({ title: '从衣橱移除', message: `要把“${item.name}”从衣橱里移除吗？`, confirmText: '移除', cancelText: '先留着', danger: true }).then((ok) => { if (ok) { store().removeClothing(item.id); app().refresh(); ui().toast('已经把这件衣物从衣橱移除'); } }); }; });
    }
  };
  KD.tabs.wardrobe.openBodyCheckinModal = openBodyCheckinModal;
  KD.tabs.wardrobe.openBodyRecordsModal = openBodyRecordsModal;
})();
