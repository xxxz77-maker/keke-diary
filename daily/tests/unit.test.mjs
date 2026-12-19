import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..', 'js');
global.window = global;
global.localStorage = { data: {}, getItem(k) { return Object.prototype.hasOwnProperty.call(this.data, k) ? this.data[k] : null; }, setItem(k, v) { this.data[k] = String(v); }, removeItem(k) { delete this.data[k]; } };
for (const file of ['data.js', 'domain.js', 'store.js']) vm.runInThisContext(fs.readFileSync(path.join(root, file), 'utf8'), { filename: file });
const D = KD.domain;
const state = KD.store.init();
const today = D.dateKey();
let passed = 0;
function test(name, fn) { try { fn(); passed += 1; console.log(`PASS ${name}`); } catch (err) { console.error(`FAIL ${name}`); throw err; } }

test('seed data is active, valid, and internally consistent', () => {
  const s = KD.domain.daySummary(state, today);
  assert.equal(state.plan.active, true);
  assert.equal(s.actualCount, 2);
  assert.equal(s.plannedCount, 1);
  assert.equal(s.target.target, 1426);
  assert.equal(state.plan.mealPlan.every((day) => D.validatePlanDay(day, state.plan).ok), true);
  assert.equal(D.macroKcal(state.plan.macros) <= state.plan.target + 10 && D.macroKcal(state.plan.macros) >= state.plan.target - 10, true);
});

test('calorie floor protects female 1200, male 1500, unknown 1500', () => {
  const female = D.computePlanMetrics({ sex: 'female', age: 60, height: 155, weight: 45, activity: 'sedentary', intensity: 'focused' }, {});
  assert.equal(female.target, 1200); assert.equal(female.floorApplied, true); assert.equal(female.deficit, 0);
  const male = D.computePlanMetrics({ sex: 'male', age: 60, height: 170, weight: 62, activity: 'sedentary', intensity: 'focused' }, {});
  assert.equal(male.target, 1500); assert.equal(male.floorApplied, true);
  const unknown = D.computePlanMetrics({ sex: 'unknown', age: 60, height: 155, weight: 45, activity: 'sedentary', intensity: 'focused' }, {});
  assert.equal(unknown.target, 1500);
});

test('unsafe flags switch to maintenance plan without a deficit', () => {
  const p = D.generatePlan({ sex: 'female', age: 28, height: 162, weight: 58, activity: 'light', intensity: 'focused', healthFlags: ['pregnant'] }, {});
  assert.equal(p.maintenanceOnly, true); assert.equal(p.deficit, 0);
  assert.equal(p.mealPlan.every((day) => D.validatePlanDay(day, p).ok), true);
});

test('plan generator validates all days across preferences and hard allergies', () => {
  const forms = [
    { sex: 'female', age: 28, height: 162, weight: 58, activity: 'light', intensity: 'steady' },
    { sex: 'male', age: 35, height: 178, weight: 85, activity: 'moderate', intensity: 'focused' },
    { sex: 'female', age: 29, height: 162, weight: 58, activity: 'light', intensity: 'steady', allergens: ['花生'], customAllergens: ['芝麻'], restrictions: ['素食'], takeoutFreq: '每周 3 至 5 次', kitchen: '有完整厨房', budget: '31 至 60 元' },
    { sex: 'female', age: 28, height: 162, weight: 58, activity: 'light', intensity: 'steady', restrictions: ['素食'], kitchen: '无厨房只能加热', budget: '30 元以内', takeoutFreq: '几乎每天' },
    { sex: 'female', age: 28, height: 162, weight: 58, activity: 'light', intensity: 'steady', allergens: ['花生', '坚果', '牛奶', '鸡蛋', '小麦', '大豆', '海鲜'] }
  ];
  for (const form of forms) {
    const p = D.generatePlan(form, form);
    assert.equal(p.mealPlan.length, 7);
    for (const day of p.mealPlan) {
      assert.equal(D.validatePlanDay(day, p).ok, true, `invalid day for ${JSON.stringify(form)}`);
      for (const key of ['breakfast', 'lunch', 'snack', 'dinner']) assert.ok(day.meals[key] && day.meals[key].items.length > 0, `${key} missing`);
      for (const meal of Object.values(day.meals)) for (const item of meal.items) { const food = D.getFood(item.foodId); assert.ok(food, `unknown food ${item.foodId}`); assert.equal(D.foodAllowed(food, p.form), true, `filtered food ${food.name}`); }
    }
    assert.ok(p.alternatives.lunch.length >= 1 && p.alternatives.dinner.length >= 1);
    for (const alt of [...p.alternatives.lunch, ...p.alternatives.dinner]) assert.equal((alt.allergens || []).some((a) => p.form.allergens.includes(a)), false);
  }
  const highFreq = D.generatePlan({ takeoutFreq: '几乎每天' }, {});
  assert.equal(highFreq.alternatives.lunch.length, 2);
  assert.equal(highFreq.alternatives.dinner.length, 2);
});

test('oil adjustment adds 9 kcal and 1 g fat per gram without double counting', () => {
  const base = KD.store.buildRecord([['tomato_egg', 100]], { date: today, meal: 'lunch', oil: 10, source: 'search' });
  const more = KD.store.buildRecord([['tomato_egg', 100]], { date: today, meal: 'lunch', oil: 15, source: 'search' });
  const a = D.calcRecord(base), b = D.calcRecord(more);
  assert.equal(Math.round((b.kcal - a.kcal) * 10) / 10, 45);
  assert.equal(Math.round((b.f - a.f) * 10) / 10, 5);
});

test('sticker size and dominant nutrient rules follow 4/4/9 thresholds', () => {
  assert.equal(D.stickerSize(250), 'S'); assert.equal(D.stickerSize(500), 'M'); assert.equal(D.stickerSize(750), 'L'); assert.equal(D.stickerSize(751), 'XL');
  assert.equal(D.dominantType({ kcal: 400, p: 10, c: 60, f: 10 }).type, 'carb');
  assert.equal(D.dominantType({ kcal: 400, p: 55, c: 20, f: 15 }).type, 'protein');
  assert.equal(D.dominantType({ kcal: 400, p: 20, c: 20, f: 45 }).type, 'fat');
  assert.equal(D.dominantType({ kcal: 400, p: 25, c: 45, f: 25 }).type, 'balanced');
});

test('planned meals do not count as intake until confirmed', () => {
  KD.store.resetDemo();
  const tomorrow = D.addDays(today, 1);
  const rec = KD.store.buildRecord([['rice', 150], ['egg', 50]], { date: tomorrow, meal: 'breakfast', status: 'planned', oil: 0, source: 'search' });
  KD.store.addRecord(rec);
  const before = D.daySummary(KD.store.state, tomorrow);
  assert.equal(before.actualCount, 0); assert.equal(before.plannedCount, 1); assert.equal(before.actualKcal, 0);
  KD.store.confirmRecord(rec.id);
  const after = D.daySummary(KD.store.state, tomorrow);
  assert.equal(after.actualCount, 1); assert.equal(after.plannedCount, 0); assert.ok(after.actualKcal > 0);
});

test('plan updates preserve historical target snapshots', () => {
  KD.store.resetDemo();
  const yesterday = D.addDays(today, -1); const historic = D.addDays(today, -20);
  const oldY = JSON.stringify(D.getTarget(KD.store.state, yesterday)); const oldH = JSON.stringify(KD.store.state.targets[historic]);
  const form = Object.assign({}, KD.store.state.plan.form, { age: 29 });
  KD.store.activatePlan(D.generatePlan(form, form));
  assert.equal(JSON.stringify(D.getTarget(KD.store.state, yesterday)), oldY);
  assert.equal(JSON.stringify(KD.store.state.targets[historic]), oldH);
  assert.equal(D.getTarget(KD.store.state, today).target, 1419);
  assert.equal(D.getTarget(KD.store.state, D.addDays(today, 6)).target, 1419);
});

test('adaptive mechanism triggers only for two complete over-110% days, then can be undone', () => {
  KD.store.resetDemo(); const tomorrow = D.addDays(today, 1); const d1 = D.addDays(today, -1), d2 = D.addDays(today, -2);
  const high = (date, id, status = 'actual') => KD.store.buildRecord([['rice', 420], ['chicken_breast', 240]], { id, date, meal: 'dinner', status, oil: 15, source: 'search' });
  KD.store.addRecord(high(d1, 'only_one'));
  assert.equal(D.checkAdaptive(KD.store.state, today).applied, false);
  KD.store.addRecord(high(d2, 'planned_two', 'planned'));
  assert.equal(D.checkAdaptive(KD.store.state, today).applied, false);
  KD.store.addRecord(high(d2, 'actual_two'));
  const applied = D.checkAdaptive(KD.store.state, today);
  assert.equal(applied.applied, true); assert.equal(D.getTarget(KD.store.state, today).target, 1426); assert.equal(D.getTarget(KD.store.state, tomorrow).target, 1526);
  assert.equal(applied.adjustment.effectiveDate, tomorrow);
  assert.equal(D.undoAdjustment(KD.store.state, applied.adjustment.id, today), true);
  assert.equal(D.getTarget(KD.store.state, tomorrow).target, 1426);
  assert.equal(KD.store.state.plan.blockedWindows.includes(applied.adjustment.windowKey), true);
});

test('daily review uses factual meal names and avoids numerical body metrics in easy mode', () => {
  KD.store.resetDemo(); KD.store.setEasyMode(false);
  const todayReview = D.buildReview(KD.store.state, today, 0);
  assert.match(todayReview.summary, /早餐/); assert.match(todayReview.summary, /午餐/); assert.doesNotMatch(todayReview.summary, /晚餐/);
  KD.store.setEasyMode(true);
  const easyReview = D.buildReview(KD.store.state, today, 0);
  const text = [easyReview.summary, easyReview.discovery, easyReview.advice].join(' ');
  assert.doesNotMatch(text, /kcal|千卡|\d+(?:\.\d+)?\s*g|%/i);
  const noMealDate = D.addDays(today, 30);
  const emptyReview = D.buildReview(KD.store.state, noMealDate, 0);
  assert.match(emptyReview.summary, /没有食物贴纸|还没有餐食贴纸/); assert.match(emptyReview.discovery, /暂时.*记录|看不出/);
});

test('recipe matching hard-filters allergens and vegan restrictions', () => {
  const nutForm = { allergens: ['坚果'], customAllergens: [], restrictions: [] };
  assert.equal(D.recipeAllowed(D.getRecipe('r_apple_yogurt'), nutForm), false);
  assert.equal(D.recipeAllowed(D.getRecipe('r_tofu_greens'), nutForm), true);
  const veganForm = { allergens: [], customAllergens: [], restrictions: ['素食'] };
  assert.equal(D.recipeAllowed(D.getRecipe('r_chicken_quinoa'), veganForm), false);
  assert.equal(D.recipeAllowed(D.getRecipe('r_tofu_greens'), veganForm), true);
});

test('weekly and monthly reports are generated from local records', () => {
  KD.store.resetDemo();
  const weekly = D.buildWeeklyReport(KD.store.state, today);
  assert.ok(weekly.recordDays > 0 && weekly.recordDays <= 7, 'seed data should populate the previous natural week'); assert.ok(weekly.stickers > 0); assert.ok(weekly.waterGoalDays >= 0);
  const monthly = D.buildMonthlyReport(KD.store.state, Number(today.slice(0, 4)), Number(today.slice(5, 7)));
  assert.ok(monthly.stickers > 0); assert.ok(monthly.sentence.length > 0); assert.equal(monthly.records.every((x) => x.record.status === 'actual'), true);
});

test('custom allergen synonyms and restriction wording are matched', () => {
  assert.equal(D.allergenAllowed(D.getFood('milk'), { allergens: [], customAllergens: ['奶制品'] }), false);
  assert.equal(D.allergenAllowed(D.getFood('peanut'), { allergens: [], customAllergens: ['花生过敏'] }), false);
  assert.equal(D.restrictionAllowed(D.getFood('coriander_beef'), { restrictions: ['忌香菜'] }), false);
  assert.equal(D.restrictionAllowed(D.getFood('kungpao_chicken'), { restrictions: ['忌辣'] }), false);
  assert.equal(D.restrictionAllowed(D.getFood('tofu'), { restrictions: ['不吃豆腐'] }), false);
  assert.equal(D.allergenAllowed(D.getFood('rice'), { allergens: [], customAllergens: ['奶制品'] }), true);
});

test('storage failure is reported without throwing or corrupting memory state', () => {
  KD.store.resetDemo();
  const original = localStorage.setItem, originalWarn = console.warn; localStorage.setItem = () => { throw new Error('quota'); }; console.warn = () => {};
  try {
    assert.equal(KD.store.save(), false);
    assert.ok(KD.store.lastSaveError);
    assert.equal(KD.store.state.plan.active, true);
  } finally { localStorage.setItem = original; console.warn = originalWarn; }
  assert.equal(KD.store.save(), true);
});

console.log(`\n${passed} unit tests passed.`);
