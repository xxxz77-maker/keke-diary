(function () {
  'use strict';
  const KD = (window.KD = window.KD || {});
  const D = KD.DATA;
  const foodMap = new Map(D.foods.map((f) => [f.id, f]));
  const recipeMap = new Map(D.recipes.map((r) => [r.id, r]));
  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
  const round = (n, digits = 0) => { const p = Math.pow(10, digits); return Math.round(n * p) / p; };
  const pad = (n) => String(n).padStart(2, '0');

  function dateFromKey(key) {
    const [y, m, d] = String(key).split('-').map(Number);
    return new Date(y, m - 1, d, 12, 0, 0, 0);
  }
  function dateKey(date = new Date()) { return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`; }
  function addDays(key, amount) { const d = dateFromKey(key); d.setDate(d.getDate() + amount); return dateKey(d); }
  function diffDays(a, b) { return Math.round((dateFromKey(b) - dateFromKey(a)) / 86400000); }
  function monthKey(key) { return String(key).slice(0, 7); }
  function weekdayShort(key) { return ['日', '一', '二', '三', '四', '五', '六'][dateFromKey(key).getDay()]; }
  function formatDate(key, style = 'long') {
    const d = dateFromKey(key);
    if (style === 'short') return `${d.getMonth() + 1}月${d.getDate()}日`;
    if (style === 'md') return `${pad(d.getMonth() + 1)}.${pad(d.getDate())}`;
    if (style === 'week') return `周${weekdayShort(key)}`;
    if (style === 'full') return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日 · 周${weekdayShort(key)}`;
    return `${d.getMonth() + 1}月${d.getDate()}日 周${weekdayShort(key)}`;
  }
  function uid(prefix = 'id') { return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`; }
  function clone(obj) { return JSON.parse(JSON.stringify(obj)); }
  function hashString(str) { let h = 2166136261; for (let i = 0; i < str.length; i += 1) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); }
  function escapeHTML(value) {
    return String(value == null ? '' : value).replace(/[&<>'"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[ch]));
  }
  function splitCustom(value) { return String(value || '').split(/[，,、;；\n]/).map((s) => s.trim()).filter(Boolean); }

  function getFood(id) { return foodMap.get(id) || null; }
  function getRecipe(id) { return recipeMap.get(id) || null; }

  function foodNutrition(food, grams) {
    const g = Math.max(0, Number(grams) || 0);
    return { kcal: food.kcal * g / 100, p: food.p * g / 100, c: food.c * g / 100, f: food.f * g / 100 };
  }
  function itemNutrition(item) {
    const food = item.foodId ? getFood(item.foodId) : null;
    const g = Math.max(0, Number(item.grams) || 0);
    if (food) return foodNutrition(food, g);
    if (item.per100) return { kcal: item.per100.kcal * g / 100, p: item.per100.p * g / 100, c: item.per100.c * g / 100, f: item.per100.f * g / 100 };
    return { kcal: Number(item.kcal) || 0, p: Number(item.p) || 0, c: Number(item.c) || 0, f: Number(item.f) || 0 };
  }

  function calcRecord(record) {
    let kcal = 0, p = 0, c = 0, f = 0;
    let low = 0, high = 0, pLow = 0, pHigh = 0, cLow = 0, cHigh = 0, fLow = 0, fHigh = 0;
    let hasEstimate = false;
    (record.items || []).forEach((item) => {
      const n = itemNutrition(item);
      kcal += n.kcal; p += n.p; c += n.c; f += n.f;
      const spread = item.estimated ? (Number(item.spread) || 0.12) : 0;
      if (spread) hasEstimate = true;
      low += n.kcal * (1 - spread); high += n.kcal * (1 + spread);
      pLow += n.p * (1 - spread); pHigh += n.p * (1 + spread);
      cLow += n.c * (1 - spread); cHigh += n.c * (1 + spread);
      fLow += n.f * (1 - spread); fHigh += n.f * (1 + spread);
    });
    const oil = Math.max(0, Number(record.oil) || 0);
    kcal += oil * 9; f += oil;
    low += oil * 9; high += oil * 9; fLow += oil; fHigh += oil;
    return {
      kcal: round(kcal), p: round(p, 1), c: round(c, 1), f: round(f, 1),
      low: round(low), high: round(high), pLow: round(pLow, 1), pHigh: round(pHigh, 1),
      cLow: round(cLow, 1), cHigh: round(cHigh, 1), fLow: round(fLow, 1), fHigh: round(fHigh, 1),
      hasEstimate
    };
  }

  function needsOil(items) {
    return (items || []).some((item) => {
      const food = item.foodId ? getFood(item.foodId) : null;
      return food && (!food.noOil || food.baseOil > 0) && food.id !== 'olive_oil';
    });
  }
  function defaultOil(items) {
    return (items || []).reduce((sum, item) => {
      const food = item.foodId ? getFood(item.foodId) : null;
      return sum + (food && !food.noOil ? Number(food.baseOil) || 0 : 0);
    }, 0);
  }
  function dominantType(recordOrTotals) {
    const t = recordOrTotals && recordOrTotals.kcal != null ? recordOrTotals : calcRecord(recordOrTotals || {});
    const pe = t.p * 4, ce = t.c * 4, fe = t.f * 9;
    const total = pe + ce + fe;
    if (total <= 0) return { type: 'balanced', label: '均衡型', char: '衡', color: '#c6ae86', text: '均衡型' };
    const arr = [
      { type: 'protein', val: pe, label: '蛋白质倾向', char: '蛋', color: '#79b7aa', text: '蛋白质倾向' },
      { type: 'carb', val: ce, label: '碳水倾向', char: '碳', color: '#e5c35c', text: '碳水倾向' },
      { type: 'fat', val: fe, label: '脂肪倾向', char: '脂', color: '#e99a8c', text: '脂肪倾向' }
    ].sort((a, b) => b.val - a.val);
    return arr[0].val / total >= 0.5 ? arr[0] : { type: 'balanced', label: '均衡型', char: '衡', color: '#c6ae86', text: '均衡型' };
  }
  function stickerSize(kcal) {
    if (kcal <= 250) return 'S';
    if (kcal <= 500) return 'M';
    if (kcal <= 750) return 'L';
    return 'XL';
  }

  function calcTDEE(profile) {
    const weight = Number(profile.weight) || 58;
    const height = Number(profile.height) || 162;
    const age = Number(profile.age) || 28;
    const sex = profile.sex || 'unknown';
    let bmr = 10 * weight + 6.25 * height - 5 * age;
    if (sex === 'male') bmr += 5;
    else if (sex === 'female') bmr -= 161;
    else bmr -= 78;
    const factors = { sedentary: 1.2, light: 1.375, moderate: 1.55, active: 1.725, very_active: 1.9 };
    return Math.round(bmr * (factors[profile.activity] || 1.375));
  }
  function energyFloor(sex) { return sex === 'female' ? 1200 : 1500; }
  function computeMacros(target) {
    const p = Math.round(target * 0.25 / 4);
    const f = Math.round(target * 0.30 / 9);
    let c = Math.round((target - p * 4 - f * 9) / 4);
    if (c < 0) c = 0;
    return { protein: p, carbs: c, fat: f };
  }
  function macroKcal(m) { return m.protein * 4 + m.carbs * 4 + m.fat * 9; }
  function computePlanMetrics(form, profile) {
    const merged = Object.assign({}, profile || {}, form || {});
    const tdee = calcTDEE(merged);
    const floor = energyFloor(merged.sex);
    const bmi = merged.height ? merged.weight / Math.pow(merged.height / 100, 2) : null;
    const flags = Array.isArray(merged.healthFlags) ? merged.healthFlags : [];
    const unsafe = Number(merged.age) < 18 || bmi < 18.5 || flags.some((f) => ['pregnant', 'breastfeeding', 'minor', 'underweight', 'eating_disorder', 'chronic'].includes(f));
    const deficitWanted = { gentle: 200, steady: 350, focused: 500 }[merged.intensity] || 350;
    let target, deficit, floorApplied = false, maintenanceOnly = false;
    if (unsafe) {
      maintenanceOnly = true;
      target = Math.max(floor, Math.round(tdee / 10) * 10);
      deficit = Math.max(0, tdee - target);
      floorApplied = target > tdee;
    } else {
      const rawTarget = tdee - deficitWanted;
      if (tdee <= floor) { target = floor; deficit = 0; floorApplied = true; }
      else { target = Math.max(floor, rawTarget); floorApplied = rawTarget < floor; deficit = tdee - target; }
    }
    const macros = computeMacros(target);
    return { tdee, floor, target, deficit, floorApplied, maintenanceOnly, unsafe, bmi: bmi ? round(bmi, 1) : null, macros, rawDeficit: deficitWanted };
  }

  function normalizeText(s) { return String(s || '').trim().toLowerCase(); }
  function nutritionText(food) { return normalizeText([food.name, ...(food.aliases || []), ...(food.tags || [])].join(' ')); }
﻿  const ALLERGEN_GROUPS = [
    { canonical: '花生', terms: ['花生', 'peanut', '花生过敏'] },
    { canonical: '坚果', terms: ['坚果', '杏仁', '巴旦木', '核桃', '腰果', '榛子', '开心果', '夏威夷果', '碧根果', '坚果过敏'] },
    { canonical: '牛奶', terms: ['牛奶', '乳制品', '奶制品', '乳糖', '奶', '乳', '牛奶过敏'] },
    { canonical: '鸡蛋', terms: ['鸡蛋', '蛋类', '蛋', '鸡蛋过敏'] },
    { canonical: '小麦', terms: ['小麦', '麸质', '面筋', '面包', '面条', '燕麦', '小麦过敏'] },
    { canonical: '大豆', terms: ['大豆', '豆制品', '豆腐', '豆浆', '毛豆', '酱油', '大豆过敏'] },
    { canonical: '海鲜', terms: ['海鲜', '鱼类', '鱼', '虾', '蟹', '贝', '水产', '海鲜过敏'] }
  ];
  function allergenMatches(food, token) {
    const raw = normalizeText(token);
    if (!raw || raw === '其他') return false;
    const group = ALLERGEN_GROUPS.find((g) => g.terms.some((term) => raw.includes(term) || term.includes(raw)));
    const synonyms = group ? Array.from(new Set([group.canonical, ...group.terms])) : [raw];
    if ((food.allergens || []).some((a) => normalizeText(a) === raw || synonyms.includes(normalizeText(a)) || (group && normalizeText(a) === group.canonical))) return true;
    const text = nutritionText(food);
    return synonyms.some((s) => s.length >= 2 || s === '蛋' || s === '奶' || s === '乳' ? text.includes(s) : (text.includes(s) || (food.allergens || []).includes(s)));
  }
  function restrictionMatches(food, token) {
    const raw = normalizeText(token);
    if (!raw) return false;
    if (['素食', '吃素', '纯素'].includes(raw)) return !(food.vegetarian || ['主食', '蔬菜', '水果'].includes(food.category));
    let t = raw.replace(/^(不吃|不要|忌口|忌|避免|不能吃|不吃|对)/, '').replace(/过敏$/, '').trim();
    if (t === '辣' || raw === '不吃辣') return !!food.spicy;
    if (t === '香菜') return !!food.cilantro;
    if (t === '动物内脏' || t === '内脏') return !!food.organ || /肝|肚|肠|心|肾/.test(food.name);
    return nutritionText(food).includes(t || raw);
  }
  function allergenAllowed(food, form) {
    const list = [...(form.allergens || []), ...(form.customAllergens || [])];
    return !list.some((a) => allergenMatches(food, a));
  }
  function restrictionAllowed(food, form) {
    return !(form.restrictions || []).some((r) => restrictionMatches(food, r));
  }
  function foodAllowed(food, form, opts = {}) {
    if (!food) return false;
    if (!allergenAllowed(food, form)) return false;
    if (!opts.ignoreRestrictions && !restrictionAllowed(food, form)) return false;
    return true;
  }
  function recipeAllowed(recipe, form) {
    const list = [...(form.allergens || []), ...(form.customAllergens || [])];
    if ((recipe.allergens || []).some((a) => list.some((x) => normalizeText(a) === normalizeText(x) || allergenMatches({ name: a, aliases: [], allergens: [a], tags: [] }, x)))) return false;
    if ((form.restrictions || []).includes('素食') && !recipe.vegetarian) return false;
    if ((form.restrictions || []).includes('不吃辣') && (recipe.spicy || (recipe.ingredients || []).some((it) => { const f = getFood(it.foodId); return f && f.spicy; }))) return false;
    if ((form.restrictions || []).some((r) => r && r !== '素食' && r !== '不吃辣' && r !== '不吃香菜' && r !== '不吃动物内脏')) {
      if ((recipe.ingredients || []).some((it) => restrictionMatches(getFood(it.foodId) || {}, r))) return false;
    }
    return recipe.ingredients.every((it) => { const f = getFood(it.foodId); return f && allergenAllowed(f, form); });
  }

  function recipeNutrition(recipe, portions = 1) {
    let kcal = 0, p = 0, c = 0, f = 0;
    recipe.ingredients.forEach((it) => {
      const food = getFood(it.foodId); if (!food) return;
      const n = foodNutrition(food, it.grams * portions);
      kcal += n.kcal; p += n.p; c += n.c; f += n.f;
    });
    const oil = (recipe.oil || 0) * portions;
    kcal += oil * 9; f += oil;
    return { kcal: round(kcal), p: round(p, 1), c: round(c, 1), f: round(f, 1), oil: round(oil, 1) };
  }

  // ------- Targets and day summaries -------
  function maintenanceSnapshot(state, date) {
    const profile = Object.assign({}, state.user, (state.plan && state.plan.form) || {});
    const tdee = calcTDEE(profile), floor = energyFloor(profile.sex);
    const target = Math.max(floor, tdee);
    const macros = computeMacros(target);
    return { date, target, kcal: target, protein: macros.protein, carbs: macros.carbs, fat: macros.fat, proteinTarget: macros.protein, carbsTarget: macros.carbs, fatTarget: macros.fat, tdee, deficit: 0, source: 'maintenance', planVersion: 0, floorApplied: target > tdee, note: '维持估算，尚未制定计划', effectiveAt: date };
  }
  function normalizeTarget(t) {
    if (!t) return null;
    const macros = t.macros || { protein: t.protein ?? t.proteinTarget ?? 0, carbs: t.carbs ?? t.carbsTarget ?? 0, fat: t.fat ?? t.fatTarget ?? 0 };
    return Object.assign({}, t, {
      target: Number(t.target ?? t.kcal), kcal: Number(t.target ?? t.kcal),
      protein: Number(macros.protein), carbs: Number(macros.carbs), fat: Number(macros.fat),
      proteinTarget: Number(macros.protein), carbsTarget: Number(macros.carbs), fatTarget: Number(macros.fat)
    });
  }
  function getTarget(state, date) {
    if (state.targets && state.targets[date]) return normalizeTarget(state.targets[date]);
    let prev = null;
    Object.keys(state.targets || {}).filter((k) => k <= date).sort().forEach((k) => { prev = state.targets[k]; });
    if (prev) return normalizeTarget(Object.assign({}, prev, { date, fallback: true }));
    if (state.plan && state.plan.active) {
      return normalizeTarget({ date, target: state.plan.target, macros: state.plan.macros, tdee: state.plan.tdee, deficit: state.plan.deficit, source: 'plan', planVersion: state.plan.version, floorApplied: state.plan.floorApplied, effectiveAt: date });
    }
    return normalizeTarget(maintenanceSnapshot(state, date));
  }
  function writeTargetRange(state, startDate, days, targetData) {
    state.targets = state.targets || {};
    for (let i = 0; i < days; i += 1) {
      const date = addDays(startDate, i);
      state.targets[date] = normalizeTarget(Object.assign({}, targetData, { date, effectiveAt: date }));
    }
  }
  function recordsForDate(state, date) { return (state.records || []).filter((r) => r.date === date); }
  function exercisesForDate(state, date) { return (state.exercises && state.exercises[date]) || []; }
  function waterForDate(state, date) { return Number((state.waters && state.waters[date]) || 0); }
  function daySummary(state, date) {
    const target = getTarget(state, date);
    const records = recordsForDate(state, date);
    const actual = records.filter((r) => r.status === 'actual');
    const planned = records.filter((r) => r.status === 'planned');
    const sumRecords = (list) => list.reduce((acc, r) => {
      const n = calcRecord(r); acc.kcal += n.kcal; acc.p += n.p; acc.c += n.c; acc.f += n.f; acc.low += n.low; acc.high += n.high; acc.hasEstimate = acc.hasEstimate || n.hasEstimate; return acc;
    }, { kcal: 0, p: 0, c: 0, f: 0, low: 0, high: 0, hasEstimate: false });
    const a = sumRecords(actual), pl = sumRecords(planned);
    const ex = exercisesForDate(state, date);
    const exerciseKcal = ex.reduce((s, e) => s + (Number(e.kcal) || 0), 0);
    const exerciseMin = ex.reduce((s, e) => s + (Number(e.minutes) || 0), 0);
    const water = waterForDate(state, date);
    return {
      date, target, actualRecords: actual, plannedRecords: planned, records,
      actualKcal: round(a.kcal), actualP: round(a.p, 1), actualC: round(a.c, 1), actualF: round(a.f, 1),
      low: round(a.low), high: round(a.high), hasEstimate: a.hasEstimate,
      plannedKcal: round(pl.kcal), plannedP: round(pl.p, 1), plannedC: round(pl.c, 1), plannedF: round(pl.f, 1),
      remaining: round(target.target - a.kcal), preRemaining: round(target.target - a.kcal - pl.kcal),
      ratio: target.target ? a.kcal / target.target : 0,
      over110: actual.length > 0 && a.kcal > target.target * 1.1,
      actualCount: actual.length, plannedCount: planned.length, stickerCount: records.length,
      water, waterGoal: Number(state.settings.waterGoal) || 1800,
      exerciseKcal: round(exerciseKcal), exerciseMin: round(exerciseMin), exercises: ex
    };
  }
  function getGap(state, date) {
    const s = daySummary(state, date);
    const t = s.target;
    const nextMeal = suggestMealByHour(new Date().getHours());
    return {
      summary: s, nextMeal,
      kcalGap: Math.round(t.target - s.actualKcal - s.plannedKcal),
      pGap: round(Math.max(0, t.protein - s.actualP - s.plannedP), 1),
      cGap: round(Math.max(0, t.carbs - s.actualC - s.plannedC), 1),
      fGap: round(Math.max(0, t.fat - s.actualF - s.plannedF), 1)
    };
  }
  function suggestMealByHour(hour) {
    if (hour >= 5 && hour < 10.5) return 'breakfast';
    if (hour >= 10.5 && hour < 15) return 'lunch';
    if (hour >= 15 && hour < 17.5) return 'snack';
    if (hour >= 17.5 && hour < 22) return 'dinner';
    return 'snack';
  }

  // ------- Plan generation -------
  const defaultPreferences = {
    tastes: ['都可以'], allergens: [], customAllergens: [], restrictions: [], takeoutFreq: '说不清',
    kitchen: '有完整厨房', budget: '不想设置', exercise: ['暂时不运动']
  };
  function normalizeForm(form) {
    const out = Object.assign({}, defaultPreferences, form || {});
    out.age = Number(out.age) || 28; out.height = Number(out.height) || 162; out.weight = Number(out.weight) || 58;
    out.sex = out.sex || 'female'; out.activity = out.activity || 'light'; out.intensity = out.intensity || 'steady';
    out.healthFlags = Array.isArray(out.healthFlags) ? out.healthFlags : [];
    out.tastes = Array.isArray(out.tastes) && out.tastes.length ? out.tastes.slice(0, 3) : ['都可以'];
    if (out.tastes.includes('都可以')) out.tastes = ['都可以'];
    out.allergens = Array.from(new Set(Array.isArray(out.allergens) ? out.allergens : []));
    out.customAllergens = Array.isArray(out.customAllergens) ? out.customAllergens : splitCustom(out.customAllergens);
    out.restrictions = Array.from(new Set(Array.isArray(out.restrictions) ? out.restrictions : []));
    return out;
  }
  function pickFiltered(pool, form, dayIndex, offset, used) {
    const allowed = pool.map(getFood).filter((f) => f && foodAllowed(f, form));
    if (!allowed.length) return getFood('rice') || D.foods[0];
    const available = allowed.filter((f) => !used || !used.has(f.id));
    const src = available.length ? available : allowed;
    const picked = src[(dayIndex * 3 + offset) % src.length];
    if (used) used.add(picked.id);
    return picked;
  }
  function makeItem(food, grams) {
    const g = Math.max(0, Math.round(grams));
    const p = round(food.p * g / 100, 1), c = round(food.c * g / 100, 1), f = round(food.f * g / 100, 1);
    return { foodId: food.id, name: food.name, grams: g, kcal: Math.round(p * 4 + c * 4 + f * 9), p, c, f, emoji: food.emoji };
  }
  function mealTotals(items) {
    return items.reduce((a, it) => { a.kcal += it.kcal; a.p += it.p; a.c += it.c; a.f += it.f; return a; }, { kcal: 0, p: 0, c: 0, f: 0 });
  }

  function generatePlanMealPlan(form, metrics) {
    const targetP = metrics.macros.protein, targetC = metrics.macros.carbs, targetF = metrics.macros.fat;
    const noCook = ['无厨房只能加热', '完全不做饭'].includes(form.kitchen);
    const vegOnly = (form.restrictions || []).includes('素食');
    const cheap = ['30 元以内', '31 至 60 元'].includes(form.budget);
    const pickFoods = (ids, needNoCook) => ids.filter((id) => {
      const f = getFood(id);
      return f && foodAllowed(f, form) && (!needNoCook || f.noCook || ['rice', 'mantou', 'sweet_potato'].includes(id)) && (!cheap || f.priceTier <= 3);
    });
    const proteinBreakfast = pickFoods(['egg', 'soy_milk', 'milk', 'yogurt', 'tea_egg', 'tofu', 'ready_chicken', 'edamame', 'chickpea'], noCook);
    const proteinMain = pickFoods(['chicken_breast', 'lean_beef', 'tofu', 'tofu_dried', 'shrimp', 'chicken_thigh', 'salmon', 'ready_chicken', 'egg', 'edamame', 'chickpea'], noCook);
    const proteinSnack = pickFoods(['yogurt', 'milk', 'soy_milk', 'tea_egg', 'edamame', 'ready_chicken', 'silken_tofu', 'chickpea'], noCook);
    const carbPool = pickFoods(['rice', 'brown_rice', 'whole_bread', 'sweet_potato', 'corn', 'potato', 'quinoa', 'oats', 'mantou'], noCook);
    const vegPool = pickFoods(['broccoli', 'spinach', 'tomato', 'cucumber', 'lettuce', 'bokchoy', 'bell_pepper', 'mushroom', 'cherry_tomato', 'seaweed'], noCook);
    const fruitPool = pickFoods(['apple', 'banana', 'blueberry', 'orange', 'cherry_tomato'], false);
    const nutPool = pickFoods(['almonds', 'peanut'], false);
    const mainPool = proteinMain.length ? proteinMain : ['tofu', 'egg', 'ready_chicken', 'chicken_breast'].filter((id) => foodAllowed(getFood(id), form));
    const snackPool = proteinSnack.length ? proteinSnack : mainPool;
    const safeCarb = carbPool.length ? carbPool : ['rice'];
    const safeVeg = vegPool.length ? vegPool : ['broccoli'];
    const safeFruit = fruitPool.length ? fruitPool : ['apple'];
    const days = [];

    for (let dayIndex = 0; dayIndex < 7; dayIndex += 1) {
      const usedMain = new Set();
      let pFoods = [
        pickFiltered(proteinBreakfast.length ? proteinBreakfast : mainPool, form, dayIndex, 0, null),
        pickFiltered(mainPool, form, dayIndex, 1, usedMain),
        pickFiltered(snackPool, form, dayIndex, 2, null),
        pickFiltered(mainPool, form, dayIndex, 3, usedMain)
      ];
      pFoods = pFoods.map((f) => f || getFood('tofu') || D.foods[0]);
      const cFoods = [
        pickFiltered(safeCarb, form, dayIndex, 0, null),
        pickFiltered(safeCarb, form, dayIndex, 1, new Set()),
        pickFiltered(safeCarb, form, dayIndex, 2, new Set())
      ];
      if (cFoods[0].id === cFoods[1].id) {
        const alt = safeCarb.map(getFood).find((f) => f && f.id !== cFoods[0].id && foodAllowed(f, form));
        if (alt) cFoods[1] = alt;
      }
      if (cFoods[1].id === cFoods[2].id) {
        const alt = safeCarb.map(getFood).find((f) => f && f.id !== cFoods[1].id && foodAllowed(f, form));
        if (alt) cFoods[2] = alt;
      }
      const fruitA = getFood(safeFruit[dayIndex % safeFruit.length]);
      const fruitB = getFood(safeFruit[(dayIndex + 1) % safeFruit.length]);
      const vegA = getFood(safeVeg[dayIndex % safeVeg.length]);
      const vegB = getFood(safeVeg[(dayIndex + 1) % safeVeg.length]);
      const fixedItems = [makeItem(fruitA, 100), makeItem(vegA, 150), makeItem(vegB, 160), makeItem(fruitB, 100)];
﻿      const fixedTotals = mealTotals(fixedItems);
      const nutFood = nutPool.length ? getFood(nutPool[dayIndex % nutPool.length]) : null;
      const nutItem = nutFood ? makeItem(nutFood, 8) : null;
      const proteinItems = pFoods.map((f, i) => makeItem(f, clamp(f.servingGrams || (i === 2 ? 80 : 100), 40, 180)));
      const carbItems = cFoods.map((f, i) => makeItem(f, [60, 100, 80][i]));
      const built = [
        { key: 'breakfast', items: [proteinItems[0], carbItems[0], fixedItems[0]] },
        { key: 'lunch', items: [carbItems[1], proteinItems[1], fixedItems[1]] },
        { key: 'snack', items: [proteinItems[2], fixedItems[3]].concat(nutItem ? [nutItem] : []) },
        { key: 'dinner', items: [carbItems[2], proteinItems[3], fixedItems[2]] }
      ];
      const oils = { breakfast: 0, lunch: 6, snack: 0, dinner: 6 };
      const totalMacros = () => built.reduce((acc, m) => {
        const t = mealTotals(m.items); const oil = oils[m.key] || 0;
        acc.p += t.p; acc.c += t.c; acc.f += t.f + oil; acc.kcal += t.kcal + oil * 9; return acc;
      }, { kcal: 0, p: 0, c: 0, f: 0 });
      let totals = totalMacros();
      const adjustItem = (item, food, delta, minG, maxG) => {
        const oldG = item.grams; const newG = clamp(oldG + delta, minG, maxG); if (newG === oldG) return;
        Object.assign(item, makeItem(food, newG));
      };
      // Coordinate descent: flexibly fit protein foods, staple carbs, nuts and cooking oil to macro targets.
      for (let pass = 0; pass < 120; pass += 1) {
        const variables = [];
        proteinItems.forEach((it, idx) => variables.push({ item: it, food: pFoods[idx], min: 5, max: 360 }));
        carbItems.forEach((it, idx) => variables.push({ item: it, food: cFoods[idx], min: 0, max: 420 }));
        if (nutItem) variables.push({ item: nutItem, food: nutFood, min: 0, max: 20 });
        variables.forEach((v) => {
          const rp = targetP - totals.p, rc = targetC - totals.c, rf = targetF - totals.f;
          const vp = v.food.p / 100, vc = v.food.c / 100, vf = v.food.f / 100; const norm = vp * vp + vc * vc + vf * vf;
          if (norm <= 1e-8) return;
          const delta = 0.72 * (rp * vp + rc * vc + rf * vf) / norm;
          const old = mealTotals([v.item]); adjustItem(v.item, v.food, delta, v.min, v.max); const now = mealTotals([v.item]);
          totals.p += now.p - old.p; totals.c += now.c - old.c; totals.f += now.f - old.f; totals.kcal += now.kcal - old.kcal;
        });
        ['lunch', 'dinner'].forEach((key) => {
          const oldOil = oils[key]; const newOil = clamp(oldOil + 0.72 * (targetF - totals.f), 0, 30);
          oils[key] = newOil; totals.f += newOil - oldOil; totals.kcal += (newOil - oldOil) * 9;
        });
        totals = totalMacros();
        if (Math.abs(targetP - totals.p) < 0.35 && Math.abs(targetC - totals.c) < 0.35 && Math.abs(targetF - totals.f) < 0.35) break;
      }
      oils.lunch = Math.round(oils.lunch); oils.dinner = Math.round(oils.dinner);
      // A short final pass after integer oil rounding keeps item grams on whole units.
      for (let pass = 0; pass < 40; pass += 1) {
        const variables = proteinItems.map((it, idx) => ({ item: it, food: pFoods[idx], min: 5, max: 360 })).concat(carbItems.map((it, idx) => ({ item: it, food: cFoods[idx], min: 0, max: 420 })));
        if (nutItem) variables.push({ item: nutItem, food: nutFood, min: 0, max: 20 });
        variables.forEach((v) => {
          const rp = targetP - totals.p, rc = targetC - totals.c, rf = targetF - totals.f;
          const vp = v.food.p / 100, vc = v.food.c / 100, vf = v.food.f / 100; const norm = vp * vp + vc * vc + vf * vf; if (norm <= 1e-8) return;
          const delta = 0.72 * (rp * vp + rc * vc + rf * vf) / norm; const old = mealTotals([v.item]);
          adjustItem(v.item, v.food, delta, v.min, v.max); const now = mealTotals([v.item]);
          totals = totalMacros();
        });
        if (Math.abs(targetP - totals.p) < 0.8 && Math.abs(targetC - totals.c) < 0.8 && Math.abs(targetF - totals.f) < 0.8) break;
      }
      const usedFoods = pFoods.concat(cFoods);
      const cookware = noCook ? ['免开火'] : Array.from(new Set(usedFoods.flatMap((f) => f.cookware || []).concat(['小锅'])));
      const day = { dayIndex, dateOffset: dayIndex, meals: {} };
      built.forEach((m) => {
        const t = mealTotals(m.items); const oil = oils[m.key] || 0;
        t.kcal += oil * 9; t.f += oil;
        const meta = D.mealMeta[m.key];
        day.meals[m.key] = {
          key: m.key, label: meta.label, optional: m.key === 'snack', items: m.items, oil,
          totals: { kcal: Math.round(t.kcal), p: round(t.p, 1), c: round(t.c, 1), f: round(t.f, 1) },
          cookware: m.key === 'snack' ? ['免开火'] : cookware,
          minutes: noCook ? 5 : (m.key === 'snack' ? 3 : (m.key === 'breakfast' ? 12 : 20)),
          title: `${m.items[0].name}${m.items[1] ? '配' + m.items[1].name : ''}`
        };
      });
      const order = ['breakfast', 'lunch', 'snack', 'dinner'];
      day.totals = order.reduce((acc, k) => { const t = day.meals[k].totals; acc.kcal += t.kcal; acc.p += t.p; acc.c += t.c; acc.f += t.f; return acc; }, { kcal: 0, p: 0, c: 0, f: 0 });
      day.totals = { kcal: Math.round(day.totals.kcal), p: round(day.totals.p, 1), c: round(day.totals.c, 1), f: round(day.totals.f, 1) };
      days.push(day);
    }
    return days;
  }

  function buildAlternatives(form) {
    const highFreq = ['每周 3 至 5 次', '几乎每天'].includes(form.takeoutFreq);
    const count = highFreq ? 2 : 1;
    const result = { lunch: [], dinner: [] };
    ['lunch', 'dinner'].forEach((meal) => {
      const allowed = D.takeoutOptions[meal].filter((o) => {
        if ((o.allergens || []).some((a) => [...(form.allergens || []), ...(form.customAllergens || [])].some((x) => normalizeText(x) === normalizeText(a) || x.includes(a) || a.includes(x)))) return false;
        if ((form.restrictions || []).includes('不吃辣') && o.spicy) return false;
        return true;
      });
      const fallback = meal === 'lunch'
        ? { id: 'to_rice_generic', name: '盖饭', kind: '外卖', proteinRange: [20, 30], kcalRange: [460, 620], tip: '米饭减半，加一份青菜，酱汁另放', allergens: [], restrictions: [], spicy: false }
        : { id: 'to_store_generic', name: '便利店组合', kind: '便利店', proteinRange: [20, 30], kcalRange: [420, 560], tip: '选饭团或玉米，加一份即食鸡胸肉和无糖茶', allergens: [], restrictions: [], spicy: false };
      const pool = allowed.length ? allowed : [fallback];
      result[meal] = pool.slice(0, Math.min(count, pool.length)).map((o) => Object.assign({}, o, { estimateLabel: '外食估算，仅供参考' }));
    });
    return result;
  }

  function generatePlan(formInput, profileInput) {
    const form = normalizeForm(Object.assign({}, profileInput || {}, formInput || {}));
    const metrics = computePlanMetrics(form, profileInput || form);
    const mealPlan = generatePlanMealPlan(form, metrics);
    const alternatives = buildAlternatives(form);
    return {
      id: uid('plan'), version: 1, active: true, createdAt: new Date().toISOString(), cycleStart: dateKey(), currentCycleStart: dateKey(),
      form, tdee: metrics.tdee, deficit: metrics.deficit, target: metrics.target, floorApplied: metrics.floorApplied,
      maintenanceOnly: metrics.maintenanceOnly, floor: metrics.floor, macros: metrics.macros, rawDeficit: metrics.rawDeficit,
      mealPlan, alternatives, adjustments: [], evaluatedWindows: [], blockedWindows: [], currentCycleAdjustCount: 0,
      promotedAlternatives: [],
      safetyNote: '本计划是日常饮食参考，不替代医疗或营养门诊建议。孕期、哺乳期、未成年人、慢性病患者或有进食障碍史的用户，请先与专业人士沟通。'
    };
  }
  function validatePlanDay(day, plan) {
    const kcalDiff = Math.abs(day.totals.kcal - plan.target);
    const pDiff = day.totals.p / Math.max(plan.macros.protein, 1) - 1;
    const cDiff = day.totals.c / Math.max(plan.macros.carbs, 1) - 1;
    const fDiff = day.totals.f / Math.max(plan.macros.fat, 1) - 1;
    return { kcalDiff, pDiff, cDiff, fDiff, ok: kcalDiff <= 10 && [pDiff, cDiff, fDiff].every((x) => Math.abs(x) <= 0.05) };
  }

  // ------- Adaptive mechanism -------
  function checkAdaptive(state, today = dateKey()) {
    const plan = state.plan;
    if (!plan || !plan.active || !state.plan.mealPlan) return { applied: false };
    const d1 = addDays(today, -1), d2 = addDays(today, -2);
    const windowKey = `${d2}_${d1}`;
    plan.evaluatedWindows = plan.evaluatedWindows || [];
    plan.blockedWindows = plan.blockedWindows || [];
    plan.adjustments = plan.adjustments || [];
    if (plan.blockedWindows.includes(windowKey) || plan.adjustments.some((a) => a.windowKey === windowKey && !a.undone)) return { applied: false, reason: 'window_done' };
    if (plan.currentCycleStart && diffDays(plan.currentCycleStart, today) >= 7) { plan.currentCycleStart = today; plan.currentCycleAdjustCount = 0; }
    const s2 = daySummary(state, d2), s1 = daySummary(state, d1);
    const triggers = s2.actualCount > 0 && s1.actualCount > 0 && s2.actualKcal > s2.target.target * 1.1 && s1.actualKcal > s1.target.target * 1.1;
    if (!triggers) return { applied: false, reason: 'not_triggered' };
    if (plan.evaluatedWindows.includes(windowKey)) return { applied: false, reason: 'already_evaluated' };
    plan.evaluatedWindows.push(windowKey);
    if ((plan.currentCycleAdjustCount || 0) >= 2) return { applied: false, reason: 'cycle_cap' };
    const from = { target: plan.target, macros: clone(plan.macros) };
    const newTarget = plan.target < plan.tdee ? Math.min(plan.tdee, plan.target + 100) : plan.target;
    const newMacros = newTarget !== plan.target ? computeMacros(newTarget) : clone(plan.macros);
    const effectiveDate = addDays(today, 1);
    const adjustment = {
      id: uid('adj'), evaluatedOn: today, windowKey, effectiveDate, createdAt: new Date().toISOString(),
      from, to: { target: newTarget, macros: newMacros }, increase: newTarget - plan.target,
      undone: false, applied: true, message: newTarget > plan.target
        ? '这两天按原计划有点紧，壳壳把每天的目标调松了一点，也加了一份便利店备选。我们先把节奏走稳。'
        : '这两天按原计划有点紧，壳壳把餐单换得更方便了一点，我们先把节奏走稳。'
    };
    plan.target = newTarget; plan.macros = newMacros; plan.deficit = Math.max(0, plan.tdee - newTarget);
    plan.currentCycleStart = plan.currentCycleStart || today; plan.currentCycleAdjustCount = (plan.currentCycleAdjustCount || 0) + 1;
    plan.adjustments.push(adjustment);
    plan.promotedAlternatives = plan.promotedAlternatives || [];
    if (!plan.promotedAlternatives.includes(effectiveDate)) plan.promotedAlternatives.push(effectiveDate);
    writeTargetRange(state, effectiveDate, 7, {
      target: newTarget, macros: newMacros, tdee: plan.tdee, deficit: plan.deficit,
      source: 'plan-adjustment', planVersion: plan.version, floorApplied: plan.floorApplied, adjustmentId: adjustment.id
    });
    return { applied: true, adjustment };
  }
  function undoAdjustment(state, adjustmentId, today = dateKey()) {
    const plan = state.plan; if (!plan) return false;
    const adj = (plan.adjustments || []).find((a) => a.id === adjustmentId && !a.undone); if (!adj) return false;
    adj.undone = true; adj.undoneAt = new Date().toISOString();
    if (!plan.blockedWindows.includes(adj.windowKey)) plan.blockedWindows.push(adj.windowKey);
    plan.currentCycleAdjustCount = Math.max(0, (plan.currentCycleAdjustCount || 1) - 1);
    plan.target = adj.from.target; plan.macros = clone(adj.from.macros); plan.deficit = Math.max(0, plan.tdee - plan.target);
    const start = adj.effectiveDate <= today ? today : adj.effectiveDate;
    writeTargetRange(state, start, 7, { target: plan.target, macros: plan.macros, tdee: plan.tdee, deficit: plan.deficit, source: 'plan', planVersion: plan.version, floorApplied: plan.floorApplied, revertedAdjustmentId: adj.id });
    plan.promotedAlternatives = (plan.promotedAlternatives || []).filter((d) => d !== adj.effectiveDate);
    return true;
  }

  // ------- Review and reports -------
  function reviewHash(state, date) {
    const s = daySummary(state, date);
    return hashString(JSON.stringify({
      templateVersion: 2, mealIds: s.records.map((r) => [r.id, r.status, r.meal]), actualKcal: s.actualKcal, water: s.water,
      exercise: s.exerciseMin, easy: !!state.settings.easyMode, target: s.target.target
    }));
  }
﻿  function buildReview(state, date, rewriteIndex = 0) {
    const s = daySummary(state, date);
    const easy = !!state.settings.easyMode;
    const idx = ((Number(rewriteIndex) || 0) % 2 + 2) % 2;
    const order = ['breakfast', 'lunch', 'dinner', 'snack'];
    const mealTotals = {};
    s.actualRecords.forEach((r) => { mealTotals[r.meal] = (mealTotals[r.meal] || 0) + calcRecord(r).kcal; });
    const actualMeals = order.filter((k) => s.actualRecords.some((r) => r.meal === k));
    const labels = actualMeals.map((k) => D.mealMeta[k].label);
    const missing = order.filter((k) => k !== 'snack' && !actualMeals.includes(k)).map((k) => D.mealMeta[k].label);
    const labelText = labels.length > 1 ? `${labels.slice(0, -1).join('、')}和${labels[labels.length - 1]}` : (labels[0] || '');
    const biggestMeal = actualMeals.slice().sort((a, b) => (mealTotals[b] || 0) - (mealTotals[a] || 0))[0];
    const biggestLabel = biggestMeal ? D.mealMeta[biggestMeal].label : '';
    let bucket, summary, discovery, advice;
    if (s.actualCount === 0) {
      bucket = 'noMeals';
      const v = D.reviewTemplates.noMeals[idx];
      summary = v.summary; discovery = v.discovery; advice = v.advice;
    } else if (!easy && s.over110) {
      bucket = 'over';
      summary = idx === 0 ? '今天吃得饱饱的，身体会记得这份满足。' : '今天的食物贴纸很热闹，壳壳陪你慢慢消化。';
      discovery = idx === 0
        ? `今天${biggestLabel}的记录最丰盛，其余餐次也都留下了贴纸，整体节奏比较集中在${biggestMeal === 'breakfast' ? '上午' : (biggestMeal === 'lunch' ? '中午' : '后半段')}。`
        : `${labelText}都有记录，其中${biggestLabel}分量最足，壳壳已按区间中值理解，不会据此评判你。`;
      advice = idx === 0 ? '明天照常吃三餐，下午加一份水果，看看能不能把加餐提前一点。' : '明天先把午餐吃踏实，晚餐按饿不饿来准备就好。';
    } else if (s.actualCount >= 3) {
      bucket = easy ? 'easyFull' : 'fullMeals';
      summary = idx === 0 ? '今天已经贴好了三枚以上的贴纸，手账满满当当。' : '今天的贴纸排得热热闹闹，壳壳都好好收着啦。';
      discovery = `今天记录了${labelText}，餐食里有主食、蔬菜和蛋白质来源，${missing.length ? `暂时还看不出${missing.join('、')}的习惯` : '全天的饮食节奏比较完整'}。`;
      advice = idx === 0 ? '明天可以照着今天的节奏来，不用算得太紧，觉得舒服就很好。' : '明天可以试着在午餐加一份蛋白质，其他照旧就好。';
    } else if (s.actualCount === 2) {
      bucket = 'twoMeals';
      summary = idx === 0 ? `今天留下了两枚贴纸，壳壳已经看到你的${labelText}。` : `今天有${labelText}两餐陪着手账，已经很好啦。`;
      discovery = `暂时还看不出${missing.join('或') || '其他餐次'}的习惯，${labelText}的记录已经贴好，全天的饮食节奏还没完整展开。`;
      advice = missing.includes('早餐') ? '明天如果方便，早餐加一杯牛奶或一个鸡蛋，不用改变其他餐。' : (missing.includes('晚餐') ? '明天如果方便，晚餐加一份蔬菜或蛋白质，其他照旧。' : '明天如果方便，补上一杯牛奶或一个水果就很好。');
    } else {
      bucket = 'oneMeal';
      summary = idx === 0 ? `今天留下了一枚贴纸，壳壳知道你有好好吃${labelText}。` : `今天${labelText}的贴纸安静地待在日历里，壳壳看到啦。`;
      discovery = `暂时只有${labelText}的记录，还看不出全天饮食节奏，其他餐次先留白。`;
      advice = '明天如果方便，再多贴一餐就很好，一杯牛奶或一个水果也算。';
    }
    if (s.water >= s.waterGoal && !easy && discovery.length < 58) discovery = discovery.replace(/。$/, '，今天的饮水也达标了。');
    if (s.exerciseMin > 0 && discovery.length < 64) discovery += '今天也动过一会儿。';
    if (discovery.length > 80) discovery = discovery.slice(0, 78) + '…';
    return { date, summary, discovery, advice, bucket, rewriteIndex: idx, dataHash: reviewHash(state, date), generatedAt: new Date().toISOString(), version: idx + 1, containsEstimated: s.hasEstimate };
  }
  function getOrCreateReview(state, date = dateKey(), now = new Date()) {
    const isToday = date === dateKey(now);
    const allowed = !isToday || now.getHours() >= 21;
    if (!allowed) return null;
    const hash = reviewHash(state, date);
    const existing = state.reviews && state.reviews[date];
    if (existing && existing.dataHash === hash && !existing.needsRefresh) return existing;
    const idx = existing ? (existing.rewriteIndex || 0) : 0;
    const review = buildReview(state, date, idx);
    review.version = existing ? (existing.version || 1) + 1 : 1;
    state.reviews = state.reviews || {};
    state.reviews[date] = review;
    return review;
  }
  function getPreviousNaturalWeek(today = dateKey()) {
    const d = dateFromKey(today); const dow = d.getDay();
    const mondayOffset = dow === 0 ? -6 : 1 - dow;
    const thisMonday = addDays(today, mondayOffset);
    const start = addDays(thisMonday, -7); const end = addDays(thisMonday, -1);
    return { start, end, key: `${start}_${end}` };
  }
  function buildWeeklyReport(state, today = dateKey()) {
    const range = getPreviousNaturalWeek(today);
    const days = []; for (let i = 0; i < 7; i += 1) days.push(addDays(range.start, i));
    const summaries = days.map((d) => daySummary(state, d));
    const recordDays = summaries.filter((s) => s.actualCount > 0).length;
    const stickers = summaries.reduce((n, s) => n + s.actualCount, 0);
    const waterDays = summaries.filter((s) => s.water >= s.waterGoal && s.water > 0).length;
    const exerciseCount = summaries.reduce((n, s) => n + s.exercises.length, 0);
    const exerciseMin = summaries.reduce((n, s) => n + s.exerciseMin, 0);
    const weightEntries = (state.weights || []).filter((w) => w.date >= range.start && w.date <= range.end && Number.isFinite(Number(w.kg))).sort((a, b) => a.date.localeCompare(b.date));
    const weightTrend = weightEntries.length >= 2 ? round(weightEntries[weightEntries.length - 1].kg - weightEntries[0].kg, 1) : null;
    let observation = recordDays === 0 ? '上周还没有留下贴纸，这一周随时回来贴一张就好。' : recordDays < 3 ? '上周贴纸不多，但每一枚都算数，壳壳都好好收着。' : recordDays < 6 ? '上周有几天留下了贴纸，节奏正在慢慢成形。' : '上周的手账很连贯，壳壳翻到每一页都很开心。';
    return {
      type: 'weekly', key: range.key, start: range.start, end: range.end, generatedAt: new Date().toISOString(),
      canDisplay: recordDays > 0 || summaries.some((s) => s.water > 0 || s.exerciseMin > 0),
      recordDays, stickers, waterGoalDays: waterDays, exerciseCount, exerciseMinutes: exerciseMin, weightTrend, observation,
      days: summaries.map((s) => ({ date: s.date, actualCount: s.actualCount, water: s.water, exerciseMin: s.exerciseMin }))
    };
  }
  function buildMonthlyReport(state, year, month) {
    const prefix = `${year}-${pad(month)}`; const today = dateKey();
    const daysInMonth = new Date(year, month, 0).getDate();
    const summaries = [];
    for (let day = 1; day <= daysInMonth; day += 1) { const key = `${prefix}-${pad(day)}`; if (key <= today) summaries.push({ date: key, summary: daySummary(state, key) }); }
    const recordDays = summaries.filter((x) => x.summary.actualCount > 0).length;
    const stickers = summaries.reduce((n, x) => n + x.summary.actualCount, 0);
    const waterDays = summaries.filter((x) => x.summary.water >= x.summary.waterGoal && x.summary.water > 0).length;
    const exerciseMin = summaries.reduce((n, x) => n + x.summary.exerciseMin, 0);
    const records = summaries.flatMap((x) => x.summary.actualRecords.map((r) => ({ record: r, date: x.date })));
    const monthName = `${year} 年 ${month} 月`;
    const sentence = stickers === 0 ? '这个月还没有贴纸，下一个月也慢慢来。' : stickers < 6 ? `这个月贴了 ${stickers} 枚贴纸，每一枚都算数。` : `这个月贴了 ${stickers} 枚贴纸，日历被认真生活的小证据填满啦。`;
    return { type: 'monthly', year, month, monthName, prefix, recordDays, stickers, waterDays, exerciseMinutes: exerciseMin, sentence, summaries, records };
  }

  function bestOutfit(state, occasion = '通勤') {
    const clothes = state.clothes || [];
    const pick = (category) => clothes.filter((c) => c.category === category).sort((a, b) => {
      const ao = (a.occasion || []).includes(occasion) ? 1 : 0, bo = (b.occasion || []).includes(occasion) ? 1 : 0;
      return bo - ao || Number(b.favorite) - Number(a.favorite);
    })[0];
    return ['外套', '上衣', '下装', '鞋履', '配饰'].map(pick).filter(Boolean);
  }

  KD.domain = {
    clamp, round, pad, dateFromKey, dateKey, addDays, diffDays, monthKey, weekdayShort, formatDate, uid, clone, hashString, escapeHTML, splitCustom,
    getFood, getRecipe, foodNutrition, itemNutrition, calcRecord, needsOil, defaultOil, dominantType, stickerSize,
    calcTDEE, energyFloor, computeMacros, macroKcal, computePlanMetrics, normalizeForm,
    allergenMatches, restrictionMatches, allergenAllowed, restrictionAllowed, foodAllowed, recipeAllowed,
    recipeNutrition, maintenanceSnapshot, normalizeTarget, getTarget, writeTargetRange, recordsForDate, exercisesForDate, waterForDate,
    daySummary, getGap, suggestMealByHour, generatePlan, generatePlanMealPlan, buildAlternatives, validatePlanDay,
    checkAdaptive, undoAdjustment, reviewHash, buildReview, getOrCreateReview, getPreviousNaturalWeek, buildWeeklyReport, buildMonthlyReport, bestOutfit
  };
})();
