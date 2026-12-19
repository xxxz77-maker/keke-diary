(function () {
  'use strict';
  const KD = (window.KD = window.KD || {});
  const D = KD.DATA;
  const $ = () => KD.domain;
  const STORAGE_KEY = 'keke-diary-state-v1';

  function silhouettePhoto(view, palette) {
    const isSide = view === 'side';
    const body = isSide
      ? '<path d="M150 92c-19 0-31 17-31 39 0 16 8 29 19 34-5 28-20 63-21 109 0 34 11 55 22 72 3 42 0 72-8 102h37c8-26 15-57 19-87 7 30 14 61 22 87h38c-10-30-13-60-10-102 12-17 23-38 23-72 0-46-16-81-22-109 11-5 20-18 20-34 0-22-13-39-32-39-11 0-20 6-28 17-8-11-17-17-28-17Z" transform="translate(80 8) scale(.92)" fill="' + palette + '"/>'
      : '<path d="M200 82c-20 0-34 18-34 42 0 18 9 33 21 38-7 26-28 53-30 100-2 32 6 61 20 83-4 42-8 81-16 112h42c7-27 14-60 19-92 5 32 12 65 19 92h42c-8-31-12-70-16-112 14-22 22-51 20-83-2-47-23-74-30-100 12-5 21-20 21-38 0-24-14-42-34-42-14 0-25 8-32 21-7-13-18-21-32-21Z" transform="translate(0 6) scale(.95)" fill="' + palette + '"/>';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 520"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f8e9e1"/><stop offset="1" stop-color="#ead7c8"/></linearGradient><radialGradient id="floor"><stop offset="0" stop-color="#c8a991" stop-opacity=".38"/><stop offset="1" stop-color="#c8a991" stop-opacity="0"/></radialGradient></defs><rect width="400" height="520" fill="url(#bg)"/><path d="M0 420h400v100H0z" fill="#ead9cc"/><ellipse cx="200" cy="466" rx="120" ry="25" fill="url(#floor)"/><circle cx="318" cy="90" r="46" fill="#fff5e9" opacity=".75"/><g opacity=".86">${body}</g><path d="M44 44h62M44 44v62M356 476h-62M356 476v-62" stroke="#a9826c" stroke-width="4" opacity=".45" stroke-linecap="round"/></svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  function buildRecord(specs, opts) {
    const dom = $();
    const items = (specs || []).map((spec) => {
      const foodId = Array.isArray(spec) ? spec[0] : spec.foodId;
      const grams = Array.isArray(spec) ? spec[1] : spec.grams;
      const estimated = Array.isArray(spec) ? false : !!spec.estimated;
      const food = dom.getFood(foodId);
      if (!food) return null;
      return { foodId: food.id, name: food.name, grams: Math.max(0, Number(grams) || 0), estimated, spread: estimated ? 0.12 : 0, emoji: food.emoji };
    }).filter(Boolean);
    const hasOil = dom.needsOil(items);
    const autoOil = dom.defaultOil(items);
    const oil = opts && opts.oil != null ? Math.max(0, Number(opts.oil) || 0) : (hasOil ? autoOil : 0);
    const seedNum = dom.hashString(`${opts && opts.date || dom.dateKey()}_${opts && opts.meal || 'meal'}_${items[0] && items[0].foodId}`).split('').reduce((s, ch) => s + ch.charCodeAt(0), 0);
    return {
      id: (opts && opts.id) || dom.uid('meal'),
      date: (opts && opts.date) || dom.dateKey(),
      meal: (opts && opts.meal) || 'lunch',
      status: (opts && opts.status) || 'actual',
      items, oil, baseOil: autoOil,
      photo: (opts && opts.photo) || null,
      coverEmoji: (opts && opts.coverEmoji) || (items[0] && items[0].emoji) || '🍽️',
      coverColor: (opts && opts.coverColor) || '#f1c2b2',
      source: (opts && opts.source) || 'search',
      note: (opts && opts.note) || '',
      reminder: !!(opts && opts.reminder),
      createdAt: (opts && opts.createdAt) || new Date().toISOString(),
      confirmedFromPlanned: !!(opts && opts.confirmedFromPlanned),
      sticker: {
        rotation: (opts && opts.rotation != null) ? opts.rotation : ((seedNum % 13) - 6),
        offsetX: 0, offsetY: 0
      }
    };
  }

  function createSeedState() {
    const dom = $();
    const today = dom.dateKey();
    const user = { nickname: '小满', sex: 'female', age: 28, height: 162, weight: 58, activity: 'light', intensity: 'steady', healthFlags: [] };
    const form = {
      sex: 'female', age: 28, height: 162, weight: 58, activity: 'light', intensity: 'steady', healthFlags: [],
      tastes: ['清淡', '咸鲜'], allergens: [], customAllergens: [], restrictions: [],
      takeoutFreq: '每周 1 至 2 次', kitchen: '有完整厨房', budget: '31 至 60 元', exercise: ['居家无器械', '户外场地']
    };
    const plan = dom.generatePlan(form, user);
    plan.createdAt = new Date(dom.addDays(today, -9) + 'T08:00:00').toISOString();
    plan.cycleStart = dom.addDays(today, -9);
    plan.currentCycleStart = today;
    const planMetrics = { target: plan.target, macros: plan.macros, tdee: plan.tdee, deficit: plan.deficit, source: 'plan', planVersion: plan.version, floorApplied: plan.floorApplied };

    const state = {
      version: 1, demo: true, createdAt: new Date().toISOString(), user, settings: {
        easyMode: false, hideWeight: false, reviewNotify: false, weeklyNotify: true, monthlyNotify: true,
        reduceMotion: false, bodyCardCollapsed: false, bodyCloudSync: false, waterGoal: 1800,
        exerciseGoalMin: 30, plannedReminders: false
      },
      plan, targets: {}, records: [], waters: {}, exercises: {}, weights: [], checkins: [], comparisons: [],
      clothes: dom.clone(D.clothes), outfitHistory: [], reviews: {}, reports: {},
      egg: { growth: 72, stage: 4, fish: 12, totalFish: 14, unlockedRooms: ['sunroom', 'bakery'], touches: 3, lastWaterGoalDate: null, lastRecordAt: null },
      health: { hydrationFirstToday: false },
      meta: { installedAt: new Date().toISOString(), lastOpenedAt: new Date().toISOString(), demoSeededAt: new Date().toISOString() }
    };

    // 历史 36 天按“维持估算”旧快照；9 天前计划生效，形成真实的台阶
    const tdeeMaintenance = dom.calcTDEE(user);
    const maintenance = { target: tdeeMaintenance, macros: dom.computeMacros(tdeeMaintenance), tdee: tdeeMaintenance, deficit: 0, source: 'maintenance', planVersion: 0, floorApplied: false, note: '维持估算' };
    for (let ago = 36; ago >= 10; ago -= 1) state.targets[dom.addDays(today, -ago)] = dom.normalizeTarget(Object.assign({}, maintenance, { date: dom.addDays(today, -ago), effectiveAt: dom.addDays(today, -ago) }));
    dom.writeTargetRange(state, dom.addDays(today, -9), 16, planMetrics);

    const mealBase = {
      breakfast: { specs: [['whole_bread', 70], ['egg', 50], ['milk', 180]], oil: 0 },
      lunch: { specs: [['rice', 150], ['chicken_breast', 110], ['broccoli', 150]], oil: 7 },
      dinner: { specs: [['brown_rice', 130], ['tofu', 150], ['bokchoy', 150]], oil: 6 },
      snack: { specs: [['apple', 180], ['yogurt', 120]], oil: 0 }
    };
    const factorMap = { 1: 0.92, 2: 0.84, 3: 0.98, 4: 1.30, 5: 0.88, 6: 0.90, 7: 0.78, 8: 0.97, 9: 0.96, 10: 1.10, 12: 1.52, 13: 0.86, 14: 1.02, 15: 0.94, 16: 1.08, 18: 0.80, 19: 1.0, 20: 1.52, 21: 0.9, 23: 1.05, 24: 0.88, 25: 1.05, 27: 0.95, 28: 1.0, 29: 0.9 };
    Object.keys(factorMap).forEach((agoStr) => {
      const ago = Number(agoStr); const date = dom.addDays(today, -ago); const factor = factorMap[agoStr];
      ['breakfast', 'lunch', 'dinner', 'snack'].forEach((meal, idx) => {
        if (meal === 'snack' && ago % 3 === 0) return;
        const base = mealBase[meal];
        const specs = base.specs.map(([foodId, grams]) => [foodId, Math.max(10, Math.round(grams * factor / 5) * 5)]);
        const rec = buildRecord(specs, { id: `seed_${date}_${meal}`, date, meal, status: 'actual', source: 'quick', oil: base.oil * factor });
        rec.sticker.rotation = ((ago * 5 + idx * 3) % 11) - 5;
        state.records.push(rec);
      });
    });

    // 今天：两枚实际贴纸 + 一枚待确认晚餐
    const todayBreakfast = buildRecord([['whole_bread', 70], ['egg', 50], ['milk', 180]], { id: `seed_${today}_breakfast`, date: today, meal: 'breakfast', oil: 0, source: 'quick', rotation: -3 });
    const todayLunch = buildRecord([['rice', 150], ['chicken_breast', 120], ['broccoli', 150]], { id: `seed_${today}_lunch`, date: today, meal: 'lunch', oil: 6, source: 'quick', rotation: 2 });
    const todayDinnerPlan = buildRecord([['brown_rice', 130], ['tofu', 150], ['bokchoy', 150]], { id: `seed_${today}_dinner_plan`, date: today, meal: 'dinner', status: 'planned', oil: 5, source: 'recipe', rotation: 4 });
    state.records.push(todayBreakfast, todayLunch, todayDinnerPlan);

    // 饮水、运动与体重
    state.waters[today] = 1350;
    for (let ago = 1; ago <= 30; ago += 1) {
      const date = dom.addDays(today, -ago);
      if (ago % 7 !== 0) state.waters[date] = ago % 4 === 0 ? 1900 : (ago % 5 === 0 ? 1600 : 1750 - (ago % 3) * 120);
    }
    const exerciseTypes = [
      ['饭后散步', 30, 105], ['舒缓瑜伽', 25, 78], ['户外快走', 40, 148], ['慢跑', 28, 215], ['居家拉伸', 18, 52]
    ];
    [1, 3, 4, 6, 8, 9, 12, 14, 16, 19, 21, 23, 25, 28].forEach((ago, i) => {
      const date = dom.addDays(today, -ago); const [type, minutes, kcal] = exerciseTypes[i % exerciseTypes.length];
      state.exercises[date] = [{ id: `seed_ex_${date}`, type, minutes, kcal, estimate: true, time: '19:20' }];
    });
    [28, 26, 24, 22, 20, 18, 16, 14, 12, 10, 8, 6, 4, 2, 0].forEach((ago, i) => {
      const date = dom.addDays(today, -ago);
      const kg = dom.round(59.3 - i * 0.065 + (i % 3 === 0 ? 0.08 : -0.03), 1);
      state.weights.push({ id: `seed_w_${date}`, date, kg });
    });
    state.user.weight = 58.4;

    // 体型打卡（本地插画示例，不含任何真实人物）
    const checkinData = [
      { ago: 28, view: 'front', kg: 59.3, waist: 74, hip: 96, note: '第一次记录，站好就可以。' },
      { ago: 18, view: 'front', kg: 59.0, waist: 73, hip: 96, note: '' },
      { ago: 8, view: 'front', kg: 58.6, waist: 72, hip: 95, note: '照着上次的位置拍。' },
      { ago: 2, view: 'side', kg: 58.4, waist: 72, hip: 95, note: '' }
    ];
    checkinData.forEach((c, i) => {
      const date = dom.addDays(today, -c.ago);
      state.checkins.push({
        id: `seed_body_${i + 1}`, date, view: c.view, photo: silhouettePhoto(c.view, i % 2 ? '#d8a28f' : '#d29a84'),
        aligned: true, misaligned: false, weight: c.kg, waist: c.waist, hip: c.hip, note: c.note,
        createdAt: new Date(date + 'T08:20:00').toISOString(), source: 'camera'
      });
    });
    state.outfitHistory.push({ id: 'seed_outfit_1', date: dom.addDays(today, -2), occasion: '通勤', ids: ['c6', 'c2', 'c4', 'c8', 'c7'] });

    // 昨天的复盘作为历史示例
    [dom.addDays(today, -1), dom.addDays(today, -2)].forEach((date) => {
      const review = dom.buildReview(state, date, 0);
      review.version = 1; state.reviews[date] = review;
    });
    return state;
  }

  function createFreshState() {
    const dom = $();
    const today = dom.dateKey();
    const user = { nickname: '新朋友', sex: 'female', age: 28, height: 162, weight: 58, activity: 'light', intensity: 'steady', healthFlags: [] };
    const state = {
      version: 1, demo: false, createdAt: new Date().toISOString(), user,
      settings: { easyMode: false, hideWeight: false, reviewNotify: false, weeklyNotify: true, monthlyNotify: true, reduceMotion: false, bodyCardCollapsed: false, bodyCloudSync: false, waterGoal: 1800, exerciseGoalMin: 30, plannedReminders: false },
      plan: null, targets: {}, records: [], waters: {}, exercises: {}, weights: [{ id: `w_${today}`, date: today, kg: 58 }],
      checkins: [], comparisons: [], clothes: dom.clone(D.clothes), outfitHistory: [], reviews: {}, reports: {},
      egg: { growth: 0, stage: 1, fish: 0, totalFish: 0, unlockedRooms: ['sunroom'], touches: 0, lastWaterGoalDate: null, lastRecordAt: null },
      health: { hydrationFirstToday: false }, meta: { installedAt: new Date().toISOString(), lastOpenedAt: new Date().toISOString() }
    };
    const tdee = dom.calcTDEE(user); const macros = dom.computeMacros(tdee);
    dom.writeTargetRange(state, today, 7, { target: tdee, macros, tdee, deficit: 0, source: 'maintenance', planVersion: 0, floorApplied: false, note: '维持估算，尚未制定计划' });
    return state;
  }

  function normalizeState(state) {
    const defaults = createFreshState().settings;
    state.settings = Object.assign({}, defaults, state.settings || {});
    state.targets = state.targets || {}; state.records = state.records || []; state.waters = state.waters || {};
    state.exercises = state.exercises || {}; state.weights = state.weights || []; state.checkins = state.checkins || [];
    state.comparisons = state.comparisons || []; state.clothes = state.clothes || KD.domain.clone(D.clothes);
    state.outfitHistory = state.outfitHistory || []; state.reviews = state.reviews || {}; state.reports = state.reports || {};
    state.health = Object.assign({ hydrationFirstToday: false }, state.health || {});
    state.egg = Object.assign({ growth: 0, stage: 1, fish: 0, totalFish: 0, unlockedRooms: ['sunroom'], touches: 0, lastWaterGoalDate: null, lastRecordAt: null }, state.egg || {});
    state.meta = Object.assign({ installedAt: new Date().toISOString(), lastOpenedAt: new Date().toISOString() }, state.meta || {});
    if (state.plan) {
      state.plan.adjustments = state.plan.adjustments || []; state.plan.evaluatedWindows = state.plan.evaluatedWindows || [];
      state.plan.blockedWindows = state.plan.blockedWindows || []; state.plan.currentCycleAdjustCount = state.plan.currentCycleAdjustCount || 0;
      state.plan.alternatives = state.plan.alternatives || { lunch: [], dinner: [] };
    }
    return state;
  }

  const store = {
    STORAGE_KEY, state: null, lastSaveError: null, silhouettePhoto, buildRecord,
    init() {
      let loaded = null;
      try {
        const raw = window.localStorage && window.localStorage.getItem(STORAGE_KEY);
        if (raw) loaded = JSON.parse(raw);
      } catch (err) { console.warn('读取本地数据失败，将使用演示数据。', err); }
      if (!loaded || loaded.version !== 1) loaded = createSeedState();
      this.state = normalizeState(loaded);
      this.state.meta.lastOpenedAt = new Date().toISOString();
      this.save(true);
      return this.state;
    },
    save(silent = false) {
      this.lastSaveError = null;
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
        try { window.dispatchEvent(new CustomEvent('keke-store-saved', { detail: { silent: !!silent } })); } catch (_) {}
        return true;
      }
      catch (err) { this.lastSaveError = err; console.warn('本地保存失败', err); if (!silent) { try { window.dispatchEvent(new CustomEvent('keke-save-error', { detail: { name: err && err.name, message: err && err.message } })); } catch (_) {} } return false; }
    },
    getState() { return this.state; },
    /** 用云端合并结果替换当前状态；调用方负责避免触发同步回环。 */
    replaceState(nextState) {
      this.state = normalizeState(nextState);
      return this.save(true);
    },
    resetDemo() { this.state = normalizeState(createSeedState()); this.save(); return this.state; },
    resetFresh() { this.state = normalizeState(createFreshState()); this.save(); return this.state; },

    setSetting(key, value) { this.state.settings[key] = value; this.save(); return value; },
    setEasyMode(value) { this.state.settings.easyMode = !!value; if (!value) this.state.settings.hideWeight = false; this.save(); return this.state.settings.easyMode; },

    activatePlan(plan) {
      const oldVersion = (this.state.plan && this.state.plan.version) || 0;
      plan.version = oldVersion + 1; plan.id = KD.domain.uid('plan'); plan.active = true; plan.createdAt = new Date().toISOString();
      plan.cycleStart = KD.domain.dateKey(); plan.currentCycleStart = plan.cycleStart; plan.currentCycleAdjustCount = 0;
      plan.adjustments = []; plan.evaluatedWindows = []; plan.blockedWindows = []; plan.promotedAlternatives = [];
      this.state.plan = plan;
      this.state.user = Object.assign({}, this.state.user, { sex: plan.form.sex, age: plan.form.age, height: plan.form.height, weight: plan.form.weight, activity: plan.form.activity, intensity: plan.form.intensity, healthFlags: plan.form.healthFlags });
      const source = plan.maintenanceOnly ? 'maintenance-plan' : 'plan';
      KD.domain.writeTargetRange(this.state, KD.domain.dateKey(), 7, {
        target: plan.target, macros: plan.macros, tdee: plan.tdee, deficit: plan.deficit, source,
        planVersion: plan.version, floorApplied: plan.floorApplied,
        note: plan.maintenanceOnly ? '维持型计划，不设置热量缺口' : (plan.floorApplied ? '已启用底线保护' : '')
      });
      this.save();
      return plan;
    },
    pausePlan() {
      if (!this.state.plan) return false;
      this.state.plan.active = false; this.state.plan.pausedAt = new Date().toISOString();
      const start = KD.domain.addDays(KD.domain.dateKey(), 1);
      const temp = Object.assign({}, this.state, { plan: Object.assign({}, this.state.plan, { active: false }) });
      const m = KD.domain.maintenanceSnapshot(temp, start);
      KD.domain.writeTargetRange(this.state, start, 7, { target: m.target, macros: { protein: m.protein, carbs: m.carbs, fat: m.fat }, tdee: m.tdee, deficit: 0, source: 'maintenance', planVersion: this.state.plan.version, floorApplied: m.floorApplied, note: '维持估算，尚未制定计划' });
      this.save(); return true;
    },
    resumePlan() {
      if (!this.state.plan) return false;
      const p = this.state.plan; p.active = true; p.resumedAt = new Date().toISOString();
      KD.domain.writeTargetRange(this.state, KD.domain.dateKey(), 7, { target: p.target, macros: p.macros, tdee: p.tdee, deficit: p.deficit, source: p.maintenanceOnly ? 'maintenance-plan' : 'plan', planVersion: p.version, floorApplied: p.floorApplied, note: p.floorApplied ? '已启用底线保护' : '' });
      this.save(); return true;
    },

    buildRecord(specs, opts) { return buildRecord(specs, opts); },
    addRecord(record) {
      this.state.records.push(record);
      this.state.egg.lastRecordAt = new Date().toISOString();
      if (record.status === 'actual') { this.state.egg.growth = Math.min(100, (Number(this.state.egg.growth) || 0) + 1); this.state.egg.totalFish = (Number(this.state.egg.totalFish) || 0) + 1; this.state.egg.fish = (Number(this.state.egg.fish) || 0) + 1; }
      this.save(); return record;
    },
    updateRecord(id, patch) {
      const rec = this.state.records.find((r) => r.id === id); if (!rec) return null;
      Object.assign(rec, patch, { updatedAt: new Date().toISOString() }); this.save(); return rec;
    },
    deleteRecord(id) {
      const idx = this.state.records.findIndex((r) => r.id === id); if (idx < 0) return null;
      const record = this.state.records.splice(idx, 1)[0]; this.save(); return { record, index: idx };
    },
    restoreRecord(snapshot) {
      if (!snapshot || !snapshot.record) return;
      const idx = Math.max(0, Math.min(snapshot.index, this.state.records.length));
      if (!this.state.records.some((r) => r.id === snapshot.record.id)) this.state.records.splice(idx, 0, snapshot.record);
      this.save();
    },
    confirmRecord(id) {
      const rec = this.state.records.find((r) => r.id === id); if (!rec) return null;
      rec.status = 'actual'; rec.confirmedFromPlanned = true; rec.confirmedAt = new Date().toISOString(); rec.updatedAt = rec.confirmedAt;
      this.save(); return rec;
    },
    createRecipeRecord(recipe, opts) {
      const portions = Number(opts.portions) || 1;
      const specs = recipe.ingredients.map((it) => ({ foodId: it.foodId, grams: Math.round(it.grams * portions) }));
      const record = buildRecord(specs, {
        date: opts.date, meal: opts.meal, status: opts.date > KD.domain.dateKey() ? 'planned' : 'actual',
        source: 'recipe', oil: (recipe.oil || 0) * portions, coverEmoji: recipe.emoji, coverColor: recipe.color, note: recipe.name
      });
      record.recipeId = recipe.id; record.recipeName = recipe.name; record.portions = portions;
      return record;
    },

    addWater(date, delta) {
      const next = Math.max(0, (Number(this.state.waters[date]) || 0) + Number(delta));
      this.state.waters[date] = next; this.save(); return next;
    },
    setWater(date, ml) { this.state.waters[date] = Math.max(0, Number(ml) || 0); this.save(); return this.state.waters[date]; },
    addExercise(date, entry) {
      this.state.exercises[date] = this.state.exercises[date] || [];
      const item = Object.assign({ id: KD.domain.uid('ex'), time: new Date().toTimeString().slice(0, 5), estimate: true }, entry);
      this.state.exercises[date].push(item); this.save(); return item;
    },
    deleteExercise(date, id) {
      this.state.exercises[date] = (this.state.exercises[date] || []).filter((e) => e.id !== id); this.save();
    },
    addWeight(date, kg) {
      const n = Number(kg); if (!Number.isFinite(n) || n <= 0) return null;
      const existing = this.state.weights.find((w) => w.date === date);
      if (existing) existing.kg = n; else this.state.weights.push({ id: KD.domain.uid('w'), date, kg: n });
      this.state.weights.sort((a, b) => a.date.localeCompare(b.date));
      this.state.user.weight = n; this.save(); return n;
    },

    addCheckin(checkin) { this.state.checkins.unshift(checkin); this.state.checkins.sort((a, b) => b.date.localeCompare(a.date)); this.save(); return checkin; },
    updateCheckin(id, patch) { const c = this.state.checkins.find((x) => x.id === id); if (c) { Object.assign(c, patch); this.save(); } return c; },
    deleteCheckin(id, deleteComparisons = false) {
      this.state.checkins = this.state.checkins.filter((c) => c.id !== id);
      if (deleteComparisons) this.state.comparisons = this.state.comparisons.filter((c) => c.fromId !== id && c.toId !== id);
      this.save();
    },
    addComparison(comp) { this.state.comparisons.unshift(comp); this.save(); return comp; },
    deleteComparison(id) { this.state.comparisons = this.state.comparisons.filter((c) => c.id !== id); this.save(); },

    addClothing(item) { this.state.clothes.push(item); this.save(); return item; },
    removeClothing(id) { this.state.clothes = this.state.clothes.filter((c) => c.id !== id); this.save(); },
    recordOutfit(occasion, ids) { this.state.outfitHistory.unshift({ id: KD.domain.uid('outfit'), date: KD.domain.dateKey(), occasion, ids: ids.slice() }); this.save(); }
  };

  KD.store = store;
})();
