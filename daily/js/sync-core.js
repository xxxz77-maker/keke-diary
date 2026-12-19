(function () {
  'use strict';
  const KD = (window.KD = window.KD || {});

  const META_VERSION = 1;
  const COLLECTIONS = [
    'records', 'waters', 'exercises', 'weights', 'checkins', 'comparisons',
    'clothes', 'outfitHistory', 'plan', 'targets', 'reviews', 'reports',
    'egg', 'user', 'preferences'
  ];

  function clone(value) {
    if (value === undefined) return undefined;
    if (value === null || typeof value !== 'object') return value;
    return JSON.parse(JSON.stringify(value));
  }

  function emptyPartial() {
    return {
      user: {},
      plan: null,
      targets: {},
      records: [],
      waters: {},
      exercises: {},
      weights: [],
      checkins: [],
      comparisons: [],
      clothes: [],
      outfitHistory: [],
      reviews: {},
      reports: {},
      egg: {},
      preferences: { bodyCloudSync: false }
    };
  }

  function emptyMeta() {
    return { version: META_VERSION, timestamps: {}, tombstones: {} };
  }

  function normalizeMeta(meta) {
    const source = meta && typeof meta === 'object' ? meta : {};
    const timestamps = {};
    const tombstones = {};
    COLLECTIONS.forEach((collection) => {
      const sourceTimestamps = source.timestamps && source.timestamps[collection];
      if (sourceTimestamps && typeof sourceTimestamps === 'object') {
        timestamps[collection] = clone(sourceTimestamps);
      }
      const sourceTombstones = source.tombstones && source.tombstones[collection];
      if (sourceTombstones && typeof sourceTombstones === 'object') {
        tombstones[collection] = clone(sourceTombstones);
      }
    });
    return { version: META_VERSION, timestamps, tombstones };
  }

  function metaForTransport(meta) {
    return normalizeMeta(meta);
  }

  function pickSyncState(fullState) {
    const state = fullState || {};
    const bodyCloudSync = !!(state.settings && state.settings.bodyCloudSync);
    const partial = {
      user: clone(state.user || {}),
      plan: state.plan ? clone(state.plan) : null,
      targets: clone(state.targets || {}),
      records: clone(state.records || []),
      waters: clone(state.waters || {}),
      exercises: clone(state.exercises || {}),
      weights: clone(state.weights || []),
      checkins: clone(state.checkins || []),
      comparisons: clone(state.comparisons || []),
      clothes: clone(state.clothes || []),
      outfitHistory: clone(state.outfitHistory || []),
      reviews: clone(state.reviews || {}),
      reports: clone(state.reports || {}),
      egg: clone(state.egg || {}),
      preferences: { bodyCloudSync }
    };
    if (!bodyCloudSync) {
      // 关闭“体型照片云同步”时，照片只留在本机；同步的只是打卡/对比的结构化元数据。
      partial.checkins = partial.checkins.map((item) => {
        const next = Object.assign({}, item);
        delete next.photo;
        return next;
      });
      partial.comparisons = partial.comparisons.map((item) => {
        const next = Object.assign({}, item);
        delete next.dataUrl;
        return next;
      });
    }
    return partial;
  }

  function collectUnits(partialState) {
    const state = partialState || emptyPartial();
    const units = {};
    COLLECTIONS.forEach((collection) => {
      units[collection] = {};
    });

    const addArray = (collection, list) => {
      (list || []).forEach((item) => {
        if (item && item.id) units[collection][String(item.id)] = clone(item);
      });
    };
    addArray('records', state.records);
    addArray('weights', state.weights);
    addArray('checkins', state.checkins);
    addArray('comparisons', state.comparisons);
    addArray('clothes', state.clothes);
    addArray('outfitHistory', state.outfitHistory);

    const exercises = state.exercises || {};
    Object.keys(exercises).forEach((date) => {
      (exercises[date] || []).forEach((item) => {
        if (item && item.id) units.exercises[`${date}::${item.id}`] = clone(item);
      });
    });

    ['waters', 'targets', 'reviews', 'reports'].forEach((collection) => {
      const map = state[collection] || {};
      Object.keys(map).forEach((key) => {
        units[collection][key] = clone(map[key]);
      });
    });

    if (state.plan) units.plan.plan = clone(state.plan);
    if (state.egg) units.egg.egg = clone(state.egg);
    if (state.user) units.user.user = clone(state.user);
    const preferences = state.preferences || {};
    if (Object.prototype.hasOwnProperty.call(preferences, 'bodyCloudSync')) {
      units.preferences.bodyCloudSync = !!preferences.bodyCloudSync;
    }
    return units;
  }

  function sortBy(comparator) {
    return (a, b) => comparator(a, b);
  }

  function rebuildSyncState(units, fallback) {
    const base = fallback || emptyPartial();
    const result = emptyPartial();
    const values = (collection) => Object.keys(units[collection] || {}).map((key) => clone(units[collection][key]));

    result.records = values('records').sort(sortBy((a, b) => String(a.date || '').localeCompare(String(b.date || '')) || String(a.createdAt || '').localeCompare(String(b.createdAt || '')) || String(a.id).localeCompare(String(b.id))));
    result.weights = values('weights').sort(sortBy((a, b) => String(a.date || '').localeCompare(String(b.date || '')) || String(a.id).localeCompare(String(b.id))));
    result.checkins = values('checkins').sort(sortBy((a, b) => String(b.date || '').localeCompare(String(a.date || '')) || String(b.createdAt || '').localeCompare(String(a.createdAt || '')) || String(a.id).localeCompare(String(b.id))));
    result.comparisons = values('comparisons').sort(sortBy((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')) || String(a.id).localeCompare(String(b.id))));
    result.clothes = values('clothes').sort(sortBy((a, b) => String(a.id).localeCompare(String(b.id))));
    result.outfitHistory = values('outfitHistory').sort(sortBy((a, b) => String(b.date || '').localeCompare(String(a.date || '')) || String(a.id).localeCompare(String(b.id))));

    const exercises = {};
    Object.keys(units.exercises || {}).forEach((key) => {
      const split = key.indexOf('::');
      const date = split >= 0 ? key.slice(0, split) : key;
      const item = clone(units.exercises[key]);
      if (!exercises[date]) exercises[date] = [];
      exercises[date].push(item);
    });
    Object.keys(exercises).forEach((date) => {
      exercises[date].sort((a, b) => String(a.time || '').localeCompare(String(b.time || '')) || String(a.id).localeCompare(String(b.id)));
    });
    result.exercises = exercises;

    ['waters', 'targets', 'reviews', 'reports'].forEach((collection) => {
      result[collection] = {};
      Object.keys(units[collection] || {}).forEach((key) => {
        result[collection][key] = clone(units[collection][key]);
      });
    });

    result.plan = Object.prototype.hasOwnProperty.call(units.plan || {}, 'plan') ? clone(units.plan.plan) : null;
    result.egg = Object.prototype.hasOwnProperty.call(units.egg || {}, 'egg') ? clone(units.egg.egg) : clone(base.egg || {});
    result.user = Object.prototype.hasOwnProperty.call(units.user || {}, 'user') ? clone(units.user.user) : clone(base.user || {});
    const prefs = Object.prototype.hasOwnProperty.call(units.preferences || {}, 'bodyCloudSync')
      ? !!units.preferences.bodyCloudSync
      : !!(base.preferences && base.preferences.bodyCloudSync);
    result.preferences = { bodyCloudSync: prefs };
    return result;
  }

  function stableStringify(value) {
    if (value === undefined) return 'undefined';
    if (value === null || typeof value !== 'object') return JSON.stringify(value);
    if (Array.isArray(value)) return '[' + value.map(stableStringify).join(',') + ']';
    const keys = Object.keys(value)
      .filter((key) => value[key] !== undefined && typeof value[key] !== 'function')
      .sort();
    return '{' + keys.map((key) => JSON.stringify(key) + ':' + stableStringify(value[key])).join(',') + '}';
  }

  function cyrb53(text, seed = 0) {
    let h1 = 0xdeadbeef ^ seed;
    let h2 = 0x41c6ce57 ^ seed;
    for (let i = 0; i < text.length; i += 1) {
      const ch = text.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16).padStart(14, '0');
  }

  function hashValue(value) {
    return cyrb53(stableStringify(value));
  }

  function tsOf(entry) {
    if (entry && typeof entry === 'object') return Number(entry.t) || 0;
    return Number(entry) || 0;
  }

  function dateMs(value, fallback) {
    if (typeof value === 'number' && Number.isFinite(value)) return value;
    if (typeof value !== 'string' || !value) return fallback;
    let parsed = Date.parse(value);
    if (Number.isFinite(parsed)) return parsed;
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      parsed = Date.parse(`${value}T12:00:00`);
      if (Number.isFinite(parsed)) return parsed;
    }
    return fallback;
  }

  function deriveInitialTimestamp(collection, key, value, fullState) {
    const state = fullState || {};
    const stateCreated = dateMs(state.createdAt, 0);
    const item = value || {};
    switch (collection) {
      case 'records':
        return dateMs(item.updatedAt, dateMs(item.createdAt, dateMs(item.date, stateCreated)));
      case 'waters':
        return dateMs(key, stateCreated);
      case 'exercises': {
        const date = String(key).split('::')[0];
        return dateMs(`${date}T${item.time || '12:00:00'}`, dateMs(date, stateCreated));
      }
      case 'weights':
        return dateMs(item.date, stateCreated);
      case 'checkins':
        return dateMs(item.updatedAt, dateMs(item.createdAt, dateMs(item.date, stateCreated)));
      case 'comparisons':
        return dateMs(item.updatedAt, dateMs(item.createdAt, stateCreated));
      case 'clothes':
        return dateMs(item.updatedAt, dateMs(item.addedAt, stateCreated));
      case 'outfitHistory':
        return dateMs(item.date, stateCreated);
      case 'plan':
        return dateMs(item.updatedAt, dateMs(item.createdAt, dateMs(item.currentCycleStart, stateCreated)));
      case 'targets':
        return dateMs(item.effectiveAt, dateMs(key, dateMs(item.date, stateCreated)));
      case 'reviews':
        return dateMs(item.updatedAt, dateMs(item.generatedAt, dateMs(key, stateCreated)));
      case 'reports':
        return dateMs(item.updatedAt, dateMs(item.createdAt, dateMs(key, stateCreated)));
      case 'egg':
        return dateMs(item.lastRecordAt, stateCreated);
      case 'user':
      case 'preferences':
        return stateCreated;
      default:
        return stateCreated;
    }
  }

  function observeState(fullState, meta, options = {}) {
    const now = Number.isFinite(options.now) ? options.now : Date.now();
    const initial = !!options.initial;
    const partial = pickSyncState(fullState);
    const units = collectUnits(partial);
    const previous = normalizeMeta(meta);
    const nextTimestamps = {};
    const nextTombstones = {};
    let changed = false;

    COLLECTIONS.forEach((collection) => {
      const current = units[collection] || {};
      const oldTimestamps = previous.timestamps[collection] || {};
      const oldTombstones = previous.tombstones[collection] || {};
      const timestamps = {};
      const tombstones = Object.assign({}, oldTombstones);

      Object.keys(current).forEach((key) => {
        const hash = hashValue(current[key]);
        const old = oldTimestamps[key];
        let timestamp;
        if (old && old.h === hash) {
          timestamp = tsOf(old);
        } else if (initial && !old) {
          timestamp = deriveInitialTimestamp(collection, key, current[key], fullState);
        } else {
          timestamp = now;
        }
        timestamps[key] = { t: timestamp, h: hash };
        if (!old || old.h !== hash) changed = true;
        if (tombstones[key] !== undefined && timestamp > Number(tombstones[key] || 0)) {
          delete tombstones[key];
        }
      });

      Object.keys(oldTimestamps).forEach((key) => {
        if (Object.prototype.hasOwnProperty.call(current, key)) return;
        tombstones[key] = Math.max(Number(tombstones[key] || 0), now);
        changed = true;
      });

      nextTimestamps[collection] = timestamps;
      nextTombstones[collection] = tombstones;
    });

    return {
      changed,
      partial,
      units,
      meta: { version: META_VERSION, timestamps: nextTimestamps, tombstones: nextTombstones }
    };
  }

  function mergePartial(localPartial, localMeta, serverPartial, serverMeta) {
    const leftPartial = localPartial || emptyPartial();
    const rightPartial = serverPartial || emptyPartial();
    const leftMeta = normalizeMeta(localMeta);
    const rightMeta = normalizeMeta(serverMeta);
    const leftUnits = collectUnits(leftPartial);
    const rightUnits = collectUnits(rightPartial);
    const mergedUnits = {};
    const mergedTimestamps = {};
    const mergedTombstones = {};

    COLLECTIONS.forEach((collection) => {
      mergedUnits[collection] = {};
      mergedTimestamps[collection] = {};
      mergedTombstones[collection] = {};
      const keys = new Set([
        ...Object.keys(leftUnits[collection] || {}),
        ...Object.keys(rightUnits[collection] || {}),
        ...Object.keys(leftMeta.tombstones[collection] || {}),
        ...Object.keys(rightMeta.tombstones[collection] || {})
      ]);

      keys.forEach((key) => {
        const leftValue = leftUnits[collection][key];
        const rightValue = rightUnits[collection][key];
        const leftTs = leftValue !== undefined ? tsOf(leftMeta.timestamps[collection] && leftMeta.timestamps[collection][key]) : 0;
        const rightTs = rightValue !== undefined ? tsOf(rightMeta.timestamps[collection] && rightMeta.timestamps[collection][key]) : 0;
        const tombstone = Math.max(
          Number((leftMeta.tombstones[collection] || {})[key] || 0),
          Number((rightMeta.tombstones[collection] || {})[key] || 0)
        );
        const bestUnitTs = Math.max(leftValue !== undefined ? leftTs : -Infinity, rightValue !== undefined ? rightTs : -Infinity);

        if (tombstone > 0 && (bestUnitTs === -Infinity || tombstone >= bestUnitTs)) {
          mergedTombstones[collection][key] = tombstone;
          return;
        }

        if (leftValue !== undefined && rightValue !== undefined) {
          let chooseLeft;
          if (leftTs > rightTs) chooseLeft = true;
          else if (rightTs > leftTs) chooseLeft = false;
          else chooseLeft = hashValue(leftValue) >= hashValue(rightValue);
          const chosen = chooseLeft ? leftValue : rightValue;
          const chosenTs = chooseLeft ? leftTs : rightTs;
          mergedUnits[collection][key] = clone(chosen);
          mergedTimestamps[collection][key] = { t: chosenTs, h: hashValue(chosen) };
        } else if (leftValue !== undefined) {
          mergedUnits[collection][key] = clone(leftValue);
          mergedTimestamps[collection][key] = { t: leftTs, h: hashValue(leftValue) };
        } else if (rightValue !== undefined) {
          mergedUnits[collection][key] = clone(rightValue);
          mergedTimestamps[collection][key] = { t: rightTs, h: hashValue(rightValue) };
        }
      });
    });

    return {
      partial: rebuildSyncState(mergedUnits, leftPartial),
      meta: { version: META_VERSION, timestamps: mergedTimestamps, tombstones: mergedTombstones }
    };
  }

  function samePartial(a, b) {
    return stableStringify(a || null) === stableStringify(b || null);
  }

  function sameMeta(a, b) {
    return stableStringify(normalizeMeta(a)) === stableStringify(normalizeMeta(b));
  }

  function isDemo(fullState) {
    return !!(fullState && fullState.demo);
  }

  function isPristine(fullState) {
    const state = fullState || {};
    if (state.demo) return false;
    if ((state.records || []).length) return false;
    if ((state.checkins || []).length) return false;
    if ((state.comparisons || []).length) return false;
    if ((state.outfitHistory || []).length) return false;
    if (state.plan) return false;
    if (Object.keys(state.waters || {}).length) return false;
    if (Object.keys(state.exercises || {}).length) return false;
    if (Object.keys(state.reviews || {}).length) return false;
    if (Object.keys(state.reports || {}).length) return false;
    if ((state.weights || []).length > 1) return false;
    if ((state.weights || []).length === 1 && Number(state.weights[0].kg) !== 58) return false;
    const profile = state.user || {};
    if (
      profile.nickname !== '新朋友' ||
      profile.sex !== 'female' ||
      Number(profile.age) !== 28 ||
      Number(profile.height) !== 162 ||
      Number(profile.weight) !== 58 ||
      profile.activity !== 'light' ||
      profile.intensity !== 'steady'
    ) return false;
    const egg = state.egg || {};
    if (Number(egg.growth) > 0 || Number(egg.fish) > 0 || Number(egg.totalFish) > 0) return false;
    const defaults = (KD.DATA && KD.DATA.clothes) || [];
    const clothes = state.clothes || [];
    if (clothes.length !== defaults.length) return false;
    const defaultIds = new Set(defaults.map((item) => item.id));
    return clothes.every((item) => defaultIds.has(item.id));
  }

  function applyPartial(fullState, partial) {
    const current = clone(fullState || {});
    const incoming = partial || emptyPartial();
    const bodyOn = !!(incoming.preferences && incoming.preferences.bodyCloudSync);

    ['user', 'plan', 'targets', 'records', 'waters', 'exercises', 'weights',
      'clothes', 'outfitHistory', 'reviews', 'reports', 'egg'].forEach((field) => {
      current[field] = clone(incoming[field]);
    });

    current.settings = Object.assign({}, current.settings || {}, { bodyCloudSync: bodyOn });

    const localCheckins = new Map((fullState && fullState.checkins || []).map((item) => [item.id, item]));
    current.checkins = (incoming.checkins || []).map((item) => {
      const next = clone(item);
      const local = localCheckins.get(next.id);
      if (local && local.photo) {
        if (!next.photo || !bodyOn) {
          next.photo = local.photo;
          if (local.photoWidth != null) next.photoWidth = local.photoWidth;
          if (local.photoHeight != null) next.photoHeight = local.photoHeight;
        }
      } else if (!bodyOn) {
        delete next.photo;
      }
      return next;
    });

    const localComparisons = new Map((fullState && fullState.comparisons || []).map((item) => [item.id, item]));
    current.comparisons = (incoming.comparisons || []).map((item) => {
      const next = clone(item);
      const local = localComparisons.get(next.id);
      if (local && local.dataUrl) {
        if (!next.dataUrl || !bodyOn) next.dataUrl = local.dataUrl;
      } else if (!bodyOn) {
        delete next.dataUrl;
      }
      return next;
    });
    return current;
  }

  KD.syncCore = {
    META_VERSION,
    COLLECTIONS,
    clone,
    emptyPartial,
    emptyMeta,
    normalizeMeta,
    metaForTransport,
    pickSyncState,
    collectUnits,
    rebuildSyncState,
    stableStringify,
    hashValue,
    deriveInitialTimestamp,
    observeState,
    mergePartial,
    samePartial,
    sameMeta,
    isDemo,
    isPristine,
    applyPartial
  };
})();
