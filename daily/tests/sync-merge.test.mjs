import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..', 'js');
global.window = global;
global.localStorage = {
  data: {},
  getItem(key) { return Object.prototype.hasOwnProperty.call(this.data, key) ? this.data[key] : null; },
  setItem(key, value) { this.data[key] = String(value); },
  removeItem(key) { delete this.data[key]; },
};
for (const file of ['data.js', 'domain.js', 'store.js', 'sync-core.js']) {
  vm.runInThisContext(fs.readFileSync(path.join(root, file), 'utf8'), { filename: file });
}

const core = KD.syncCore;
KD.store.init();
let passed = 0;

function test(name, fn) {
  try {
    fn();
    passed += 1;
    console.log(`PASS ${name}`);
  } catch (error) {
    console.error(`FAIL ${name}`);
    throw error;
  }
}

function partial(overrides = {}) {
  return Object.assign(core.emptyPartial(), overrides);
}

function meta(timestamps = {}, tombstones = {}) {
  return { version: 1, timestamps, tombstones };
}

test('pickSyncState keeps local-only settings out and strips body photos when disabled', () => {
  const full = core.clone(KD.store.state);
  full.settings.bodyCloudSync = false;
  full.checkins = [{ id: 'c1', date: '2026-12-17', photo: 'data:image/png;base64,LOCAL' }];
  full.comparisons = [{ id: 'p1', createdAt: '2026-12-17T10:00:00.000Z', dataUrl: 'data:image/png;base64,COMP' }];
  full.weights = [{ id: 'w1', date: '2026-12-17', kg: 58 }];
  const off = core.pickSyncState(full);
  assert.equal(off.settings, undefined);
  assert.equal(off.checkins[0].photo, undefined);
  assert.equal(off.comparisons[0].dataUrl, undefined);
  assert.equal(off.preferences.bodyCloudSync, false);
  assert.equal(off.weights[0].kg, 58);

  full.settings.bodyCloudSync = true;
  const on = core.pickSyncState(full);
  assert.equal(on.checkins[0].photo, 'data:image/png;base64,LOCAL');
  assert.equal(on.comparisons[0].dataUrl, 'data:image/png;base64,COMP');
  assert.equal(on.preferences.bodyCloudSync, true);
});

test('observeState derives initial timestamps, detects edits and records deletions', () => {
  const state = core.clone(KD.store.state);
  state.records = [{ id: 'r1', date: '2026-12-17', createdAt: '2026-12-17T08:00:00.000Z', name: '饭' }];
  state.settings.bodyCloudSync = false;
  const first = core.observeState(state, core.emptyMeta(), { now: 1000, initial: true });
  assert.equal(first.changed, true);
  assert.ok(first.meta.timestamps.records.r1);
  assert.equal(first.meta.timestamps.records.r1.t, Date.parse('2026-12-17T08:00:00.000Z'));

  const again = core.observeState(state, first.meta, { now: 2000, initial: false });
  assert.equal(again.changed, false);
  assert.equal(again.meta.timestamps.records.r1.t, first.meta.timestamps.records.r1.t);

  state.records[0].name = '改名';
  const edited = core.observeState(state, first.meta, { now: 3000, initial: false });
  assert.equal(edited.changed, true);
  assert.equal(edited.meta.timestamps.records.r1.t, 3000);

  state.records = [];
  const deleted = core.observeState(state, edited.meta, { now: 4000, initial: false });
  assert.equal(deleted.changed, true);
  assert.equal(deleted.meta.timestamps.records.r1, undefined);
  assert.equal(deleted.meta.tombstones.records.r1, 4000);
});

test('mergePartial chooses newer entities and merges maps and exercises', () => {
  const left = partial({
    records: [{ id: 'r1', name: 'local', date: '2026-12-17' }],
    waters: { '2026-12-16': 1000 },
    exercises: { '2026-12-16': [{ id: 'e1', time: '08:00' }] },
    preferences: { bodyCloudSync: false },
  });
  const right = partial({
    records: [{ id: 'r1', name: 'server', date: '2026-12-17' }],
    waters: { '2026-12-16': 2000 },
    exercises: { '2026-12-16': [{ id: 'e2', time: '09:00' }] },
    preferences: { bodyCloudSync: true },
  });
  const merged = core.mergePartial(
    left,
    meta({
      records: { r1: { t: 200, h: 'l' } },
      waters: { '2026-12-16': { t: 100, h: 'l' } },
      exercises: { '2026-12-16::e1': { t: 100, h: 'l' } },
      preferences: { bodyCloudSync: { t: 200, h: 'l' } },
    }),
    right,
    meta({
      records: { r1: { t: 100, h: 'r' } },
      waters: { '2026-12-16': { t: 200, h: 'r' } },
      exercises: { '2026-12-16::e2': { t: 100, h: 'r' } },
      preferences: { bodyCloudSync: { t: 300, h: 'r' } },
    }),
  );
  assert.equal(merged.partial.records.find((r) => r.id === 'r1').name, 'local');
  assert.equal(merged.partial.waters['2026-12-16'], 2000);
  assert.deepEqual(merged.partial.exercises['2026-12-16'].map((e) => e.id), ['e1', 'e2']);
  assert.equal(merged.partial.preferences.bodyCloudSync, true);
});

test('tombstones delete older entities but a newer entity can resurrect', () => {
  const deleted = core.mergePartial(
    partial({ records: [] }),
    meta({}, { records: { r1: 300 } }),
    partial({ records: [{ id: 'r1', name: 'old' }] }),
    meta({ records: { r1: { t: 200, h: 'r' } } }),
  );
  assert.equal(deleted.partial.records.length, 0);
  assert.equal(deleted.meta.tombstones.records.r1, 300);

  const resurrected = core.mergePartial(
    partial({ records: [{ id: 'r1', name: 'new' }] }),
    meta({ records: { r1: { t: 400, h: 'l' } } }),
    partial({ records: [] }),
    meta({}, { records: { r1: 300 } }),
  );
  assert.equal(resurrected.partial.records[0].name, 'new');
  assert.equal(resurrected.meta.tombstones.records.r1, undefined);

  const tie = core.mergePartial(
    partial({ records: [] }),
    meta({}, { records: { r1: 200 } }),
    partial({ records: [{ id: 'r1', name: 'tie' }] }),
    meta({ records: { r1: { t: 200, h: 'r' } } }),
  );
  assert.equal(tie.partial.records.length, 0);
});

test('merge is commutative and idempotent', () => {
  const a = partial({
    records: [{ id: 'a', date: '2026-12-17', name: 'A' }],
    waters: { '2026-12-16': 500 },
    weights: [{ id: 'wa', date: '2026-12-16', kg: 58.1 }],
    preferences: { bodyCloudSync: false },
  });
  const b = partial({
    records: [{ id: 'a', date: '2026-12-17', name: 'B' }, { id: 'b', date: '2026-12-17', name: 'B2' }],
    waters: { '2026-12-16': 800, '2026-12-17': 600 },
    weights: [{ id: 'wb', date: '2026-12-17', kg: 57.9 }],
    preferences: { bodyCloudSync: true },
  });
  const ma = meta(
    {
      records: { a: { t: 100, h: 'a' } },
      waters: { '2026-12-16': { t: 100, h: 'a' } },
      weights: { wa: { t: 100, h: 'a' } },
      preferences: { bodyCloudSync: { t: 100, h: 'a' } },
    },
    { records: { removed: 150 } },
  );
  const mb = meta(
    {
      records: { a: { t: 100, h: 'b' }, b: { t: 200, h: 'b' } },
      waters: { '2026-12-16': { t: 200, h: 'b' }, '2026-12-17': { t: 200, h: 'b' } },
      weights: { wb: { t: 200, h: 'b' } },
      preferences: { bodyCloudSync: { t: 200, h: 'b' } },
    },
    {},
  );
  const ab = core.mergePartial(a, ma, b, mb);
  const ba = core.mergePartial(b, mb, a, ma);
  assert.equal(core.stableStringify(ab.partial), core.stableStringify(ba.partial));
  assert.equal(core.stableStringify(ab.meta), core.stableStringify(ba.meta));
  const again = core.mergePartial(ab.partial, ab.meta, ab.partial, ab.meta);
  assert.equal(core.stableStringify(again.partial), core.stableStringify(ab.partial));
  assert.equal(core.stableStringify(again.meta), core.stableStringify(ab.meta));
});

test('applyPartial preserves local body photos when cloud sync is off', () => {
  const full = core.clone(KD.store.state);
  full.settings.bodyCloudSync = false;
  full.checkins = [{ id: 'c1', date: '2026-12-17', photo: 'data:image/png;base64,LOCAL' }];
  full.comparisons = [{ id: 'p1', dataUrl: 'data:image/png;base64,LOCAL' }];
  const incoming = partial({
    checkins: [{ id: 'c1', date: '2026-12-17' }, { id: 'c2', date: '2026-12-16', photo: 'data:image/png;base64,REMOTE' }],
    comparisons: [{ id: 'p1' }, { id: 'p2', dataUrl: 'data:image/png;base64,REMOTE' }],
    preferences: { bodyCloudSync: false },
  });
  const applied = core.applyPartial(full, incoming);
  assert.equal(applied.checkins.find((c) => c.id === 'c1').photo, 'data:image/png;base64,LOCAL');
  assert.equal(applied.checkins.find((c) => c.id === 'c2').photo, undefined);
  assert.equal(applied.comparisons.find((c) => c.id === 'p1').dataUrl, 'data:image/png;base64,LOCAL');
  assert.equal(applied.comparisons.find((c) => c.id === 'p2').dataUrl, undefined);
  assert.equal(applied.settings.bodyCloudSync, false);
});

test('applyPartial imports remote body photos when cloud sync is on', () => {
  const full = core.clone(KD.store.state);
  full.settings.bodyCloudSync = true;
  full.checkins = [{ id: 'c1', date: '2026-12-17', photo: 'data:image/png;base64,LOCAL' }];
  const incoming = partial({
    checkins: [{ id: 'c1', date: '2026-12-17', photo: 'data:image/png;base64,REMOTE' }],
    preferences: { bodyCloudSync: true },
  });
  const applied = core.applyPartial(full, incoming);
  assert.equal(applied.checkins[0].photo, 'data:image/png;base64,REMOTE');
  assert.equal(applied.settings.bodyCloudSync, true);
});

test('pristine and demo states are classified separately', () => {
  KD.store.resetFresh();
  assert.equal(core.isPristine(KD.store.state), true);
  assert.equal(core.isDemo(KD.store.state), false);
  KD.store.resetDemo();
  assert.equal(core.isDemo(KD.store.state), true);
  assert.equal(core.isPristine(KD.store.state), false);
});

console.log(`\n${passed} sync-core tests passed.`);
