import {
  TOMORROW_MESSAGE,
  bannerText,
  decide,
  familyChargeKey,
  familyPresentation,
  grandfatherUnlocks,
  isOpen,
  isPreFreeTierBlob,
  paidWithinGrace,
  projectAccess,
  quizChargeKey,
  quizPresentation,
  createChargeSessionId,
} from './access-rules.js';

export { familyChargeKey, familyPresentation, quizChargeKey, quizPresentation, createChargeSessionId };

const ACCESS_KEY = 'learningQuest_access_v1';
const QUOTA_KEY = 'learningQuest_quota_v1';
const PROFILE_KEY = 'learningQuest_v2';
const PURCHASES_NOTE = 'Purchases are available in the iPhone and iPad app.';

export function bridgeForWindow(windowObject) {
  const cap = windowObject && windowObject.Capacitor;
  const native = !!(cap && typeof cap.isNativePlatform === 'function' && cap.isNativePlatform() === true);
  if (!native) return browserBridge();
  const plugin = typeof cap.registerPlugin === 'function'
    ? cap.registerPlugin('Unlock')
    : cap.Plugins && cap.Plugins.Unlock;
  if (!plugin) return browserBridge();
  return nativeBridge(plugin);
}

export function createAccess(env) {
  const storage = env.storage;
  const now = env.now || Date.now;
  let cache = readAccess(storage, now());
  let pending = null;

  env.bridge.listen((snapshot) => {
    applySnapshot(snapshot);
    if (env.onChange) env.onChange();
  });

  function applySnapshot(snapshot) {
    remember(projectAccess(cache, snapshot, now()));
  }

  function keepPaidOnUncertainty() {
    applySnapshot({
      entitled: false,
      verifiedOriginalAppVersion: null,
      displayPrice: null,
      originalVersionUncertain: true,
      entitlementUncertain: true,
    });
  }

  function remember(next) {
    writeAccess(storage, next);
    cache = next;
  }

  function presentQuestion(presentation, paint) {
    const quota = readQuota(storage);
    const admission = decide({
      access: cache,
      quota,
      today: env.today(),
      presentation,
    });
    if (admission.outcome === 'paywall') {
      pending = { presentation, paint };
      env.onPaywall();
      return;
    }
    paint();
    if (admission.quota !== quota) writeQuota(storage, admission.quota);
  }

  function finishPending(open) {
    const held = pending;
    pending = null;
    if (open && held) presentQuestion(held.presentation, held.paint);
  }

  function bannerModel() {
    const text = bannerText(cache);
    if (text == null) return null;
    return { text };
  }

  async function paywallModel() {
    let displayPrice = null;
    try {
      const snapshot = await env.bridge.snapshot();
      applySnapshot(snapshot);
      displayPrice = snapshot.displayPrice;
    } catch {
      keepPaidOnUncertainty();
      displayPrice = null;
    }
    if (typeof displayPrice !== 'string' || displayPrice === '') displayPrice = null;
    return {
      displayPrice,
      tomorrowMessage: TOMORROW_MESSAGE,
      unavailableNote: displayPrice == null ? PURCHASES_NOTE : null,
    };
  }

  async function purchase() {
    return settle(() => env.bridge.purchase());
  }

  async function restore() {
    return settle(() => env.bridge.restore());
  }

  async function refresh() {
    try {
      applySnapshot(await env.bridge.snapshot());
    } catch {
      keepPaidOnUncertainty();
    }
  }

  async function settle(run) {
    let result;
    try {
      result = await run();
      if (!result || !result.snapshot) throw new Error('bad unlock result');
    } catch {
      keepPaidOnUncertainty();
      if (isOpen(cache)) return { kind: 'open' };
      return { kind: 'unavailable' };
    }
    applySnapshot(result.snapshot);
    if (isOpen(cache)) return { kind: 'open' };
    if (result.status === 'pending') return { kind: 'pending' };
    if (result.status === 'cancelled') return { kind: 'cancelled' };
    return { kind: 'unchanged' };
  }

  return {
    presentQuestion,
    finishPending,
    bannerModel,
    paywallModel,
    purchase,
    restore,
    refresh,
  };
}

function browserBridge() {
  return {
    async snapshot() {
      return emptySnapshot();
    },
    async purchase() {
      return { status: 'failed', snapshot: emptySnapshot() };
    },
    async restore() {
      return { status: 'failed', snapshot: emptySnapshot() };
    },
    listen() {
      return { remove() {} };
    },
  };
}

function nativeBridge(plugin) {
  return {
    async snapshot() {
      return parseSnapshot(await plugin.snapshot());
    },
    async purchase() {
      const raw = await plugin.purchase();
      return { status: parseStatus(raw), snapshot: parseSnapshot(raw) };
    },
    async restore() {
      const raw = await plugin.restore();
      return { status: parseStatus(raw), snapshot: parseSnapshot(raw) };
    },
    listen(onSnapshot) {
      if (!plugin || typeof plugin.addListener !== 'function') return { remove() {} };
      let handle = null;
      let removed = false;
      Promise.resolve(plugin.addListener('accessChanged', (data) => {
        try {
          onSnapshot(parseSnapshot(data));
        } catch {
          return;
        }
      })).then((next) => {
        handle = next;
        if (removed && handle && typeof handle.remove === 'function') handle.remove();
      }).catch(() => {});
      return {
        remove() {
          removed = true;
          if (handle && typeof handle.remove === 'function') handle.remove();
        },
      };
    },
  };
}

function emptySnapshot() {
  return {
    entitled: false,
    verifiedOriginalAppVersion: null,
    displayPrice: null,
    originalVersionUncertain: false,
    entitlementUncertain: false,
  };
}

function parseStatus(raw) {
  const status = raw && raw.status;
  if (status === 'purchased' || status === 'cancelled' || status === 'pending' || status === 'failed') {
    return status;
  }
  throw new Error('bad status');
}

function parseSnapshot(raw) {
  if (!raw || typeof raw !== 'object') throw new Error('bad snapshot');
  const source = raw.snapshot && typeof raw.snapshot === 'object' ? raw.snapshot : raw;
  if (typeof source.entitled !== 'boolean') throw new Error('bad snapshot');
  const version = source.verifiedOriginalAppVersion;
  if (version != null && typeof version !== 'string') throw new Error('bad snapshot');
  const price = source.displayPrice;
  if (price != null && typeof price !== 'string') throw new Error('bad snapshot');
  for (const flag of ['originalVersionUncertain', 'entitlementUncertain']) {
    if (source[flag] != null && typeof source[flag] !== 'boolean') throw new Error('bad snapshot');
  }
  return {
    entitled: source.entitled,
    verifiedOriginalAppVersion: version == null ? null : version,
    displayPrice: price == null || price === '' ? null : price,
    originalVersionUncertain: source.originalVersionUncertain === true,
    entitlementUncertain: source.entitlementUncertain === true,
  };
}

function readAccess(storage, now) {
  let parsed = null;
  try {
    const raw = storage.getItem(ACCESS_KEY);
    parsed = raw ? JSON.parse(raw) : null;
  } catch {
    parsed = null;
  }
  if (!parsed || typeof parsed !== 'object') parsed = {};
  const originalAppVersion = typeof parsed.originalAppVersion === 'string' ? parsed.originalAppVersion : null;
  const storedPaidAt = Number.isFinite(parsed.paidAt) ? parsed.paidAt : null;
  const legacyPaidAt = parsed.entitled === true && storedPaidAt === null ? now : storedPaidAt;
  const paidAt = paidWithinGrace(legacyPaidAt, now) ? legacyPaidAt : null;
  const access = {
    entitled: paidAt !== null,
    paidAt,
    grandfathered: parsed.grandfathered === true || grandfatherUnlocks(originalAppVersion),
    originalAppVersion,
    priorInstall: parsed.priorInstall === true || isPreFreeTierBlob(storage.getItem(PROFILE_KEY)),
  };
  const storedGrandfathered = parsed.grandfathered === true;
  const storedPrior = parsed.priorInstall === true;
  if (access.paidAt !== storedPaidAt || access.grandfathered !== storedGrandfathered || access.priorInstall !== storedPrior) {
    writeAccess(storage, access);
  }
  return access;
}

function readQuota(storage) {
  try {
    const raw = storage.getItem(QUOTA_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.chargedKeys)) {
      return { day: '', chargedKeys: [] };
    }
    return {
      day: typeof parsed.day === 'string' ? parsed.day : '',
      chargedKeys: parsed.chargedKeys.filter((key) => typeof key === 'string'),
    };
  } catch {
    return { day: '', chargedKeys: [] };
  }
}

function writeAccess(storage, access) {
  storage.setItem(ACCESS_KEY, JSON.stringify({
    entitled: access.entitled === true,
    paidAt: access.paidAt,
    grandfathered: access.grandfathered === true,
    originalAppVersion: access.originalAppVersion == null ? null : access.originalAppVersion,
    priorInstall: access.priorInstall === true,
  }));
}

function writeQuota(storage, quota) {
  storage.setItem(QUOTA_KEY, JSON.stringify({
    day: quota.day,
    chargedKeys: quota.chargedKeys,
  }));
}
