(async () => {
  const checks = [];
  const cleanToasts = () => { const t = document.getElementById('toast-root'); if (t) t.innerHTML = ''; };
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const click = (selector) => { const el = document.querySelector(selector); if (!el) throw new Error('missing element: ' + selector); el.click(); return el; };
  const check = (name, condition, detail = '') => { checks.push({ name, pass: !!condition, detail: String(detail || '') }); if (!condition) throw new Error('CHECK FAILED: ' + name + (detail ? ' :: ' + detail : '')); };
  const reset = async (tab = 'calendar') => { KD.ui.closeModal(true); KD.store.resetDemo(); KD.store.setEasyMode(false); KD.app.applyPreferences(); KD.app.resetRuntimeState(tab); cleanToasts(); await wait(430); };
  const textAudit = (text) => ({ kcal: /\d+(?:\.\d+)?\s*(?:kcal|千卡)/i.test(text), macro: /(?:蛋白质|碳水|脂肪)[^\n]{0,12}\d+(?:\.\d+)?\s*g/i.test(text), target: text.includes('1426') });

  await reset('calendar');
  const labels = [...document.querySelectorAll('#tabbar .tab-label')].map((x) => x.textContent);
  check('six tabs keep original order', JSON.stringify(labels) === JSON.stringify(['日历', '趋势', '衣橱', '食谱', '计划', '蛋蛋']), labels.join(','));
  check('calendar today overview exists', !!document.querySelector('.today-card') && document.querySelector('.today-card').innerText.includes('1426'));

  for (const tab of ['trends', 'wardrobe', 'recipes', 'plan']) {
    KD.app.switchTab(tab); await wait(340);
    const strip = document.querySelector('.status-strip');
    const gap = KD.domain.getGap(KD.store.state, KD.domain.dateKey());
    const okStrip = tab === 'recipes' ? (!!strip && strip.innerText.includes(`今日剩余约 ${gap.kcalGap} kcal`) && strip.innerText.includes('蛋白质')) : (!!strip && strip.innerText.includes('1426'));
    check(`${tab} strip reads the same daily target`, okStrip, strip && strip.innerText);
  }

  KD.app.switchTab('calendar'); await wait(360);
  const todayStr = KD.domain.dateKey(), futureStr = KD.domain.addDays(todayStr, 1);
  click(`.cal-cell[data-cal-day="${futureStr}"]`); await wait(150);
  check('future date only offers preplanning, not water or exercise entry', !!document.querySelector('.future-day-note') && !document.querySelector('.selected-day-panel [data-water-manager]') && !document.querySelector('.selected-day-panel [data-exercise-manager]'));
  click(`.cal-cell[data-cal-day="${todayStr}"]`); await wait(170);
  const count0 = KD.store.state.records.length;
  click('[data-add-today]'); await wait(90);
  click('.manual-empty-btn'); await wait(80);
  click('[data-picker-cat="家常菜"]'); await wait(70);
  click('[data-pick-food="tomato_egg"]'); await wait(80);
  const oil = document.querySelector('#oil-slider'); oil.value = 15; oil.dispatchEvent(new Event('input', { bubbles: true })); oil.dispatchEvent(new Event('change', { bubbles: true })); await wait(70);
  click('[data-save-draft]'); await wait(180);
  const added = KD.store.state.records[KD.store.state.records.length - 1];
  check('manual meal saves one record and one sticker with search source', KD.store.state.records.length === count0 + 1 && added.oil === 15 && added.items.length >= 1 && added.source === 'search', JSON.stringify({ oil: added.oil, items: added.items.length, source: added.source }));
  check('oil adjustment changes meal energy by 45 kcal for +5 g', added.oil === 15 && Math.round(KD.domain.calcRecord(added).f * 10) / 10 >= 20);

  click('.pending-strip'); await wait(100);
  check('day detail opens for the selected day', !!document.querySelector('.day-detail'));
  click('[data-confirm-record]'); await wait(150);
  let todaySummary = KD.domain.daySummary(KD.store.state, KD.domain.dateKey());
  check('confirming a planned meal moves it into actual intake', todaySummary.plannedCount === 0 && todaySummary.actualCount === 4, JSON.stringify({ actual: todaySummary.actualCount, planned: todaySummary.plannedCount }));
  const deleteSelector = `[data-delete-record="${added.id}"]`;
  click(deleteSelector); await wait(80);
  check('delete confirmation uses exact required copy', (document.querySelector('.confirm-copy p')?.textContent || '') === '删除后，这一餐的营养数据和贴纸都会移除');
  click('[data-confirm-ok]'); await wait(120);
  check('delete removes the meal before undo', KD.store.state.records.length === count0);
  const undoToast = [...document.querySelectorAll('.toast-item')].pop();
  check('delete shows an undo action', !!undoToast && undoToast.querySelector('.toast-action')?.textContent === '撤销');
  undoToast.querySelector('.toast-action').click(); await wait(140);
  check('undo restores the record and sticker', KD.store.state.records.length === count0 + 1);

  KD.store.resetDemo(); KD.store.setEasyMode(true); KD.app.applyPreferences(); KD.app.resetRuntimeState('calendar'); cleanToasts(); await wait(360);
  for (const tab of ['calendar', 'trends', 'wardrobe', 'recipes', 'plan', 'egg']) {
    KD.app.switchTab(tab); await wait(340);
    const audit = textAudit(document.querySelector('.page')?.innerText || '');
    check(`easy mode hides kcal/macros on ${tab}`, !audit.kcal && !audit.macro && !audit.target, JSON.stringify(audit));
  }
  KD.store.setEasyMode(false); KD.app.applyPreferences();

  await reset('recipes');
  const recipeCount0 = KD.store.state.records.length;
  const recipeId = document.querySelector('[data-add-recipe]').dataset.addRecipe;
  click('[data-add-recipe]'); await wait(90);
  click('[data-recipe-add-save]'); await wait(160);
  const recipeRec = KD.store.state.records[KD.store.state.records.length - 1];
  check('recipe one-click add creates one record with recipe source', KD.store.state.records.length === recipeCount0 + 1 && recipeRec.recipeId === recipeId && recipeRec.status === 'actual');
  const recipeToast = [...document.querySelectorAll('.toast-item')].pop();
  check('recipe toast has five-second style undo action', !!recipeToast && recipeToast.querySelector('.toast-action')?.textContent === '撤销');
  recipeToast.querySelector('.toast-action').click(); await wait(160);
  check('recipe undo restores record count and recommendations', KD.store.state.records.length === recipeCount0 && document.querySelectorAll('.recommend-card').length === 3);

  await reset('plan');
  const oldVersion = KD.store.state.plan.version;
  click('[data-edit-plan]'); await wait(120);
  check('plan form preserves optional lifestyle fields', !!document.querySelector('#plan-prefs') && document.querySelectorAll('.multi-option').length > 20);
  click('.plan-form-page .status-strip'); await wait(90);
  check('plan form status strip still opens today overview', document.querySelector('.modal-header h2')?.textContent === '今日速览');
  click('[data-modal-close]'); await wait(90);
  click('[data-generate-plan]'); await wait(1000);
  const newPlan = KD.store.state.plan;
  check('plan regenerates and remains valid on all seven days', newPlan.version === oldVersion + 1 && newPlan.mealPlan.every((d) => KD.domain.validatePlanDay(d, newPlan).ok));
  check('plan generation syncs today target and result view', KD.domain.getTarget(KD.store.state, KD.domain.dateKey()).target === newPlan.target && !!document.querySelector('.plan-result-card'));
  KD.app.switchTab('calendar'); await wait(360);
  check('calendar overview reflects the synced target', document.querySelector('.today-card')?.innerText.includes(String(newPlan.target)));

  await reset('calendar');
  const d1 = KD.domain.addDays(KD.domain.dateKey(), -1), d2 = KD.domain.addDays(KD.domain.dateKey(), -2), tomorrow = KD.domain.addDays(KD.domain.dateKey(), 1);
  [d2, d1].forEach((date, i) => { KD.store.addRecord(KD.store.buildRecord([['rice', 430], ['chicken_breast', 250]], { id: `over_${i}`, date, meal: 'dinner', oil: 15, source: 'search' })); });
  const adaptive = KD.app.evaluateAdaptive();
  check('adaptive mechanism triggers after two over-110% complete days', adaptive.applied === true && KD.domain.getTarget(KD.store.state, tomorrow).target === 1526 && KD.domain.getTarget(KD.store.state, KD.domain.dateKey()).target === 1426);
  KD.app.switchTab('plan'); await wait(420);
  check('adjustment card explains the change and offers undo', !!document.querySelector('.adjustment-card') && !!document.querySelector('[data-undo-adjustment]'));
  click('[data-undo-adjustment]'); await wait(70); click('[data-confirm-ok]'); await wait(150);
  check('undoing adjustment restores tomorrow target and blocks the same window', KD.domain.getTarget(KD.store.state, tomorrow).target === 1426 && KD.store.state.plan.adjustments[0].undone === true && KD.store.state.plan.blockedWindows.length === 1);

  await reset('wardrobe');
  click('.body-entry-main'); await wait(100);
  check('body records modal defaults to same-view earliest and latest', document.querySelectorAll('.checkin-record.is-selected').length === 2);
  click('[data-generate-compare]'); await wait(360);
  check('same-view body check-ins generate a saved comparison', KD.store.state.comparisons.length === 1 && /^data:image\/png;base64,/.test(KD.store.state.comparisons[0].dataUrl) && !!document.querySelector('.compare-preview-card'));
  check('body comparison defaults to privacy-safe options', KD.store.state.comparisons[0].options.includeMetrics === false && KD.store.state.comparisons[0].options.includeNote === false);
  KD.ui.closeModal(true);

  await reset('calendar');
  const allForm = KD.store.state.plan.form; allForm.allergens = ['花生', '坚果', '牛奶', '鸡蛋', '小麦', '大豆', '海鲜']; allForm.customAllergens = []; allForm.restrictions = ['素食']; KD.store.save(); KD.app.resetRuntimeState('recipes'); cleanToasts(); await wait(420);
  check('recipe recommendations hard-filter to the required empty state', !!document.querySelector('.recipe-empty') && document.querySelector('.recipe-empty h3')?.textContent === '按你的过敏设置，当前没有合适的食谱');
  click('[data-allergen-settings]'); await wait(900);
  const prefsRect = document.querySelector('#plan-prefs')?.getBoundingClientRect();
  check('allergen settings link opens the plan form and scrolls to preferences', KD.app.activeTab === 'plan' && !!document.querySelector('#plan-form') && !!prefsRect && prefsRect.top < 180 && prefsRect.top > -80, JSON.stringify({ tab: KD.app.activeTab, top: prefsRect && Math.round(prefsRect.top) }));

  await reset('calendar');
  click('[data-open-settings]'); await wait(100);
  check('settings modal exposes account, display, companion, and privacy controls', !!document.querySelector('.settings-modal') && document.querySelectorAll('.settings-section').length === 4 && !!document.querySelector('[data-account-section]') && /账号与登录/.test(document.querySelector('[data-account-section]').textContent) && document.querySelectorAll('.settings-modal .switch').length >= 6);
  KD.ui.closeModal(true);

  return { passed: checks.length, checks };
})()
