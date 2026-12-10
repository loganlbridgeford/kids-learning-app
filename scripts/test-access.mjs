#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createAccess, bridgeForWindow } from '../js/access.js';
import {
  bannerText,
  createChargeSessionId,
  decide,
  familyPresentation,
  grandfatherUnlocks,
  isOpen,
  isPreFreeTierBlob,
  PAID_GRACE_MS,
  projectAccess,
  quizPresentation,
} from '../js/access-rules.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const bannerSentence = '20 free questions a day in every subject. Bible Trivia always free.';
const today = '2026-10-13';
const locked = { entitled: false, originalAppVersion: null };

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

assert(grandfatherUnlocks('6') === true, 'build 6 unlocks');
assert(grandfatherUnlocks('7') === false, 'build 7 stays locked');
assert(grandfatherUnlocks('8') === false, 'build 8 stays locked');
assert(isOpen({ entitled: false, grandfathered: false, originalAppVersion: '8' }) === false, 'build 8 is not open');
assert(grandfatherUnlocks('1.0') === false, 'sandbox 1.0 stays locked');
assert(grandfatherUnlocks('06') === true, 'build 06 unlocks');
assert(grandfatherUnlocks(null) === false, 'null version stays locked');

const bibleQuiz = quizPresentation('bible', 'quiz:3:0');
assert(bibleQuiz.lane === 'unlimited', 'bible quiz is unlimited');
assert(bibleQuiz.chargeKey === 'quiz:3:0', 'bible quiz keeps its charge key');

const grade2Quiz = quizPresentation('grade2', 'quiz:3:0');
assert(grade2Quiz.lane === 'school', 'grade 2 quiz is school');
assert(grade2Quiz.chargeKey === 'quiz:3:0', 'grade 2 quiz keeps its charge key');

const missingFamily = familyPresentation(undefined, 'family:n:0:1');
assert(missingFamily.lane === 'school', 'missing family kind is school');
assert(missingFamily.chargeKey === 'family:n:0:1', 'missing family kind keeps its charge key');

const bibleFamily = familyPresentation('bible', 'family:n:0:1');
assert(bibleFamily.lane === 'unlimited', 'parents vs kids is unlimited');
assert(bibleFamily.chargeKey === 'family:n:0:1', 'parents vs kids keeps its charge key');

const clock = Date.UTC(2026, 11, 10, 12);
const clearNo = {
  entitled: false,
  verifiedOriginalAppVersion: '9',
  displayPrice: '$4.99',
  originalVersionUncertain: false,
  entitlementUncertain: false,
};
const clearYes = { ...clearNo, entitled: true };
const unreachable = {
  entitled: false,
  verifiedOriginalAppVersion: null,
  displayPrice: null,
  originalVersionUncertain: true,
  entitlementUncertain: true,
};
const paidCache = { entitled: true, paidAt: clock - 60_000, grandfathered: false, originalAppVersion: '9', priorInstall: false };
const freshCache = { entitled: false, paidAt: null, grandfathered: false, originalAppVersion: null, priorInstall: false };

const refunded = projectAccess(paidCache, clearNo, clock);
assert(isOpen(refunded) === false, 'a cached paid flag and a clear no locks');
assert(refunded.entitled === false && refunded.paidAt === null, 'a clear no clears the cached paid flag');

const graceStart = projectAccess(paidCache, unreachable, clock);
assert(isOpen(graceStart) === true, 'a paid user stays open when Apple is unreachable');
assert(graceStart.paidAt === paidCache.paidAt, 'an unreachable answer does not extend the grace window');
assert(isOpen(projectAccess(paidCache, unreachable, paidCache.paidAt + PAID_GRACE_MS - 1)) === true, 'open on the last grace millisecond');
const graceOver = projectAccess(paidCache, unreachable, paidCache.paidAt + PAID_GRACE_MS);
assert(isOpen(graceOver) === false && graceOver.paidAt === null, 'locked once the grace window ends');
const chained = [1, 2, 3, 4, 5, 6, 7, 8].reduce(
  (cache, day) => projectAccess(cache, unreachable, paidCache.paidAt + day * 24 * 60 * 60 * 1000),
  paidCache,
);
assert(isOpen(chained) === false, 'daily unreachable answers cannot stretch the grace window');
assert(isOpen(projectAccess(freshCache, unreachable, clock)) === false, 'an unreachable answer never opens an unpaid install');

const bought = projectAccess(freshCache, clearYes, clock);
assert(isOpen(bought) === true && bought.paidAt === clock, 'entitled true unlocks and stamps the answer time');
assert(isOpen(projectAccess(graceOver, clearYes, clock)) === true, 'entitled true unlocks after the grace window');

for (const cache of [
  { ...freshCache, grandfathered: true },
  { ...freshCache, originalAppVersion: '6' },
  { ...paidCache, grandfathered: true },
]) {
  for (const snapshot of [clearNo, clearYes, unreachable, { ...clearNo, verifiedOriginalAppVersion: '1.0' }]) {
    for (const at of [clock, clock + 10 * PAID_GRACE_MS]) {
      assert(isOpen(projectAccess(cache, snapshot, at)) === true, 'grandfathered stays open in every case');
    }
  }
}

const tampered = { ...freshCache, entitled: true, paidAt: clock };
assert(isOpen(projectAccess(tampered, clearNo, clock)) === false, 'a tampered paid flag and a clear no locks');
const future = { ...freshCache, entitled: true, paidAt: clock + PAID_GRACE_MS };
assert(isOpen(projectAccess(future, unreachable, clock)) === false, 'a future paid stamp earns no grace');

const kept = projectAccess(
  { entitled: true, paidAt: clock, grandfathered: false, originalAppVersion: '6', priorInstall: false },
  { entitled: false, verifiedOriginalAppVersion: null, displayPrice: null, originalVersionUncertain: false },
  clock,
);
assert(kept.entitled === false, 'a clear no clears the paid flag');
assert(isOpen(kept) === true, 'build 6 stays open after a clear no');
assert(kept.grandfathered === true, 'build 6 is stored as grandfathered');
assert(kept.originalAppVersion === '6', 'null version keeps the cached string');
const laterBuild = projectAccess(
  kept,
  { entitled: false, verifiedOriginalAppVersion: '7', displayPrice: null, originalVersionUncertain: false },
);
assert(laterBuild.grandfathered === true, 'a later build does not clear a granted unlock');
assert(isOpen(laterBuild) === true, 'a granted unlock stays open');
const uncertainPrior = projectAccess(
  { entitled: false, grandfathered: false, originalAppVersion: null, priorInstall: true },
  { entitled: false, verifiedOriginalAppVersion: null, displayPrice: null, originalVersionUncertain: true },
);
assert(uncertainPrior.grandfathered === true, 'an unreadable receipt unlocks a pre-5.2 install');
const afterSandbox = projectAccess(
  uncertainPrior,
  { entitled: false, verifiedOriginalAppVersion: '1.0', displayPrice: null, originalVersionUncertain: false },
);
assert(afterSandbox.grandfathered === true, 'a later sandbox version does not lock a granted install');
const uncertainFresh = projectAccess(
  { entitled: false, grandfathered: false, originalAppVersion: null, priorInstall: false },
  { entitled: false, verifiedOriginalAppVersion: null, displayPrice: null, originalVersionUncertain: true },
);
assert(uncertainFresh.grandfathered === false, 'an unreadable receipt stays locked without pre-5.2 data');
assert(isOpen(uncertainFresh) === false, 'a fresh uncertain install stays locked');
const sandboxPrior = projectAccess(
  { entitled: false, grandfathered: false, originalAppVersion: null, priorInstall: true },
  { entitled: false, verifiedOriginalAppVersion: '1.0', displayPrice: null, originalVersionUncertain: false },
);
assert(sandboxPrior.grandfathered === false, 'sandbox 1.0 does not unlock a pre-5.2 install');
assert(isPreFreeTierBlob(JSON.stringify({ profiles: [{ name: 'Ada' }] })) === true, 'a blob with no version is pre-5.2');
assert(isPreFreeTierBlob(JSON.stringify({ profiles: [], appVersion: '5.1.0' })) === true, '5.1.0 is pre-5.2');
assert(isPreFreeTierBlob(JSON.stringify({ profiles: [], appVersion: '5.2.0' })) === false, '5.2.0 is not pre-5.2');
assert(isPreFreeTierBlob('{') === false, 'a broken blob is not pre-5.2 data');
assert(isPreFreeTierBlob('') === false, 'an empty blob is not pre-5.2 data');

const sandbox = projectAccess(
  { entitled: false, originalAppVersion: null },
  { entitled: false, verifiedOriginalAppVersion: '1.0', displayPrice: null },
);
assert(sandbox.originalAppVersion === '1.0', 'string version is stored');
assert(sandbox.entitled === false, 'sandbox snapshot stays unentitled');
assert(isOpen({ entitled: false, originalAppVersion: '1.0' }) === false, 'version 1.0 is not open');

const twenty = Array.from({ length: 20 }, (_, index) => `quiz:s:${index}`);
const fullLedger = { day: today, chargedKeys: twenty };
const paywalled = decide({
  access: locked,
  quota: fullLedger,
  today,
  presentation: { lane: 'school', chargeKey: 'quiz:s:20' },
});
assert(paywalled.outcome === 'paywall', '21st school key is a paywall');
assert(paywalled.quota === fullLedger, 'paywall returns the same ledger');
assert(JSON.stringify(paywalled.quota.chargedKeys) === JSON.stringify(twenty), 'paywall keeps the same 20 keys');

const unlimitedFull = decide({
  access: locked,
  quota: fullLedger,
  today,
  presentation: { lane: 'unlimited', chargeKey: 'quiz:bible:0' },
});
assert(unlimitedFull.outcome === 'show', 'unlimited lane shows on a full day');
assert(unlimitedFull.quota === fullLedger, 'unlimited lane keeps the same ledger');

const emptyLedger = { day: today, chargedKeys: [] };
const first = decide({
  access: locked,
  quota: emptyLedger,
  today,
  presentation: { lane: 'school', chargeKey: 'quiz:1:0' },
});
assert(first.outcome === 'show', 'first school key shows');
assert(JSON.stringify(first.quota.chargedKeys) === JSON.stringify(['quiz:1:0']), 'first school key is stored');

const reloaded = decide({
  access: locked,
  quota: first.quota,
  today,
  presentation: { lane: 'school', chargeKey: 'quiz:another-session:0' },
});
assert(reloaded.outcome === 'show', 'question 0 of a new quiz still shows');
assert(reloaded.quota.chargedKeys.length === 2, 'a new quiz charges question 0 again');
const sameQuestion = decide({
  access: locked,
  quota: reloaded.quota,
  today,
  presentation: { lane: 'school', chargeKey: 'quiz:another-session:0' },
});
assert(sameQuestion.quota.chargedKeys.length === 2, 'the same question is not charged twice');

const sessionIds = new Set(Array.from({ length: 30 }, () => createChargeSessionId()));
assert(sessionIds.size === 30, 'each quiz and family night gets its own charge id');

const entitledFull = decide({
  access: { entitled: true, originalAppVersion: null },
  quota: fullLedger,
  today,
  presentation: { lane: 'school', chargeKey: 'quiz:s:20' },
});
assert(entitledFull.outcome === 'show', 'entitled access shows');
assert(entitledFull.quota === fullLedger, 'entitled access does not append');

const lockedBanner = bannerText(locked);
assert(lockedBanner === bannerSentence, 'locked banner sentence');
assert(bannerText({ entitled: false, originalAppVersion: '6' }) === null, 'build 6 hides the banner');
assert(lockedBanner.includes('—') === false, 'banner has no em dash');
assert(lockedBanner.includes(' - ') === false, 'banner has no spaced hyphen');

const jsDir = path.join(root, 'js');
for (const name of fs.readdirSync(jsDir)) {
  if (!name.endsWith('.js')) continue;
  if (name === 'access.js' || name === 'access-rules.js') continue;
  const text = fs.readFileSync(path.join(jsDir, name), 'utf8');
  assert(text.includes('access-rules.js') === false, `${name} does not import the rules module`);
  assert(text.includes('decide(') === false, `${name} does not call decide`);
  assert(text.includes('grandfatherUnlocks') === false, `${name} does not name grandfatherUnlocks`);
  assert(text.includes('chargedKeys') === false, `${name} does not name chargedKeys`);
  assert(text.includes('verifiedOriginalAppVersion') === false, `${name} does not name verifiedOriginalAppVersion`);
}

const appText = fs.readFileSync(path.join(jsDir, 'app.js'), 'utf8');
assert(appText.includes('@capacitor/core') === false, 'app.js does not import Capacitor core');

function memoryStorage(seed = {}) {
  const data = new Map(Object.entries(seed));
  return {
    getItem(key) {
      return data.has(key) ? data.get(key) : null;
    },
    setItem(key, value) {
      data.set(key, String(value));
    },
  };
}

function quietBridge() {
  const snapshot = {
    entitled: false,
    verifiedOriginalAppVersion: null,
    displayPrice: null,
  };
  return {
    async snapshot() {
      return { ...snapshot };
    },
    async purchase() {
      return { status: 'failed', snapshot: { ...snapshot } };
    },
    async restore() {
      return { status: 'failed', snapshot: { ...snapshot } };
    },
    listen() {
      return { remove() {} };
    },
  };
}

const schoolPaints = [];
const schoolWalls = [];
const schoolStorage = memoryStorage();
const school = createAccess({
  storage: schoolStorage,
  today: () => today,
  bridge: quietBridge(),
  onPaywall() {
    schoolWalls.push('paywall');
  },
});

school.presentQuestion(quizPresentation('grade2', 'quiz:1:0'), () => schoolPaints.push('quiz:1:0'));
assert(JSON.stringify(schoolPaints) === JSON.stringify(['quiz:1:0']), 'first school question paints');
assert(
  JSON.stringify(JSON.parse(schoolStorage.getItem('learningQuest_quota_v1')).chargedKeys) === JSON.stringify(['quiz:1:0']),
  'first school question is the only ledger key',
);

school.presentQuestion(quizPresentation('grade2', 'quiz:1:0'), () => schoolPaints.push('quiz:1:0 again'));
assert(JSON.stringify(schoolPaints) === JSON.stringify(['quiz:1:0', 'quiz:1:0 again']), 'repeat school question paints');
assert(
  JSON.stringify(JSON.parse(schoolStorage.getItem('learningQuest_quota_v1')).chargedKeys) === JSON.stringify(['quiz:1:0']),
  'repeat school question does not grow the ledger',
);

school.presentQuestion(quizPresentation('bible', 'quiz:b:0'), () => schoolPaints.push('bible'));
school.presentQuestion(familyPresentation('bible', 'family:night:0:0'), () => schoolPaints.push('parents'));
assert(
  JSON.stringify(schoolPaints) === JSON.stringify(['quiz:1:0', 'quiz:1:0 again', 'bible', 'parents']),
  'bible and parents vs kids paint',
);
assert(
  JSON.stringify(JSON.parse(schoolStorage.getItem('learningQuest_quota_v1')).chargedKeys) === JSON.stringify(['quiz:1:0']),
  'bible and parents vs kids do not grow the ledger',
);

for (let index = 1; index < 20; index += 1) {
  const key = `quiz:1:${index}`;
  school.presentQuestion(quizPresentation('grade2', key), () => schoolPaints.push(key));
}
const paintedAtCap = schoolPaints.slice();
school.presentQuestion(quizPresentation('grade2', 'quiz:1:20'), () => schoolPaints.push('quiz:1:20'));
assert(JSON.stringify(schoolPaints) === JSON.stringify(paintedAtCap), '21st school question does not paint');
assert(JSON.stringify(schoolWalls) === JSON.stringify(['paywall']), '21st school question opens the paywall');
assert(
  JSON.stringify(JSON.parse(schoolStorage.getItem('learningQuest_quota_v1')).chargedKeys) === JSON.stringify(
    Array.from({ length: 20 }, (_, index) => `quiz:1:${index}`),
  ),
  '21st school question leaves the original 20 keys',
);

const throwStorage = memoryStorage();
const throwing = createAccess({
  storage: throwStorage,
  today: () => today,
  bridge: quietBridge(),
  onPaywall() {},
});
let paintError = '';
try {
  throwing.presentQuestion(quizPresentation('grade2', 'quiz:throw:0'), () => {
    throw new Error('paint failed');
  });
} catch (err) {
  paintError = err.message;
}
assert(paintError === 'paint failed', 'paint error escapes');
assert(throwStorage.getItem('learningQuest_quota_v1') === null, 'failed paint does not write the key');

const grandfatherStorage = memoryStorage({
  learningQuest_access_v1: JSON.stringify({ entitled: false, originalAppVersion: '6' }),
});
const grandfathered = createAccess({
  storage: grandfatherStorage,
  today: () => today,
  bridge: quietBridge(),
  onPaywall() {},
});
assert(grandfathered.bannerModel() === null, 'banner hidden when originalAppVersion is 6');
assert(
  JSON.stringify(school.bannerModel()) === JSON.stringify({ text: bannerSentence }),
  'locked banner model uses the banner sentence',
);

const heldPaints = [];
const heldWalls = [];
let purchaseResult = {
  status: 'cancelled',
  snapshot: { entitled: false, verifiedOriginalAppVersion: null, displayPrice: null },
};
const holdStorage = memoryStorage({
  learningQuest_quota_v1: JSON.stringify({
    day: today,
    chargedKeys: Array.from({ length: 20 }, (_, index) => `held:${index}`),
  }),
});
const held = createAccess({
  storage: holdStorage,
  today: () => today,
  now: () => clock,
  bridge: {
    async snapshot() {
      return { entitled: false, verifiedOriginalAppVersion: null, displayPrice: null };
    },
    async purchase() {
      return purchaseResult;
    },
    async restore() {
      throw new Error('store down');
    },
    listen() {
      return { remove() {} };
    },
  },
  onPaywall() {
    heldWalls.push('paywall');
  },
});
held.presentQuestion(quizPresentation('grade2', 'held:extra'), () => heldPaints.push('held:extra'));
assert(JSON.stringify(heldPaints) === JSON.stringify([]), 'refused question does not paint');
assert(JSON.stringify(heldWalls) === JSON.stringify(['paywall']), 'refused question keeps the paywall callback');
const cancelled = await held.purchase();
assert(cancelled.kind === 'cancelled', 'cancelled purchase stays on the paywall');
held.finishPending(false);
assert(JSON.stringify(heldPaints) === JSON.stringify([]), 'closing while locked does not paint');

held.presentQuestion(quizPresentation('grade2', 'held:extra'), () => heldPaints.push('held:extra'));
purchaseResult = {
  status: 'cancelled',
  snapshot: { entitled: true, verifiedOriginalAppVersion: null, displayPrice: null },
};
const opened = await held.purchase();
assert(opened.kind === 'open', 'open access wins over a cancelled status');
held.finishPending(true);
assert(JSON.stringify(heldPaints) === JSON.stringify(['held:extra']), 'open runs the stored paint');
assert(
  JSON.stringify(JSON.parse(holdStorage.getItem('learningQuest_access_v1'))) === JSON.stringify({
    entitled: true,
    paidAt: clock,
    grandfathered: false,
    originalAppVersion: null,
    priorInstall: false,
  }),
  'open purchase stores entitlement',
);

const pendingStorage = memoryStorage();
const pendingAccess = createAccess({
  storage: pendingStorage,
  today: () => today,
  bridge: {
    async snapshot() {
      return { entitled: false, verifiedOriginalAppVersion: null, displayPrice: '4.99' };
    },
    async purchase() {
      return {
        status: 'pending',
        snapshot: { entitled: false, verifiedOriginalAppVersion: null, displayPrice: '4.99' },
      };
    },
    async restore() {
      throw new Error('store down');
    },
    listen() {
      return { remove() {} };
    },
  },
  onPaywall() {},
});
const pending = await pendingAccess.purchase();
assert(pending.kind === 'pending', 'pending purchase stays pending');
const priced = await pendingAccess.paywallModel();
assert(priced.displayPrice === '4.99', 'paywall shows the store price');
assert(priced.tomorrowMessage === 'Come back tomorrow for 20 more free questions.', 'tomorrow sentence');
assert(priced.unavailableNote === null, 'a priced paywall has no unavailable note');

const offlineStorage = memoryStorage({
  learningQuest_quota_v1: JSON.stringify({ day: today, chargedKeys: ['quiz:1:0'] }),
});
const offlineBeforeQuota = offlineStorage.getItem('learningQuest_quota_v1');
const offline = createAccess({
  storage: offlineStorage,
  today: () => today,
  bridge: {
    async snapshot() {
      throw new Error('offline');
    },
    async purchase() {
      throw new Error('offline');
    },
    async restore() {
      throw new Error('offline');
    },
    listen() {
      return { remove() {} };
    },
  },
  onPaywall() {},
});
const unavailable = await offline.restore();
assert(unavailable.kind === 'unavailable', 'a thrown restore is unavailable');
await offline.refresh();
assert(offline.bannerModel() !== null, 'a fresh offline install stays locked');
assert(offlineStorage.getItem('learningQuest_quota_v1') === offlineBeforeQuota, 'failed refresh keeps the ledger');
const unpriced = await offline.paywallModel();
assert(unpriced.displayPrice === null, 'offline paywall has no price');
assert(unpriced.unavailableNote === 'Purchases are available in the iPhone and iPad app.', 'offline paywall note');

const priorStorage = memoryStorage({
  learningQuest_v2: JSON.stringify({ profiles: [{ id: 'p_ada', name: 'Ada' }] }),
});
const prior = createAccess({
  storage: priorStorage,
  today: () => today,
  bridge: {
    async snapshot() {
      throw new Error('offline');
    },
    async purchase() {
      throw new Error('offline');
    },
    async restore() {
      throw new Error('offline');
    },
    listen() {
      return { remove() {} };
    },
  },
  onPaywall() {},
});
assert(prior.bannerModel() !== null, 'pre-5.2 data stays locked until the receipt fails');
await prior.refresh();
assert(prior.bannerModel() === null, 'a failed receipt opens a pre-5.2 install');
const priorRestore = await prior.restore();
assert(priorRestore.kind === 'open', 'a thrown restore stays open for a pre-5.2 install');
const priorRecord = JSON.parse(priorStorage.getItem('learningQuest_access_v1'));
assert(priorRecord.grandfathered === true, 'the pre-5.2 grant is stored');
assert(priorRecord.priorInstall === true, 'the pre-5.2 mark is stored');
priorStorage.setItem('learningQuest_v2', JSON.stringify({ profiles: [], appVersion: '5.2.0' }));
const priorAgain = createAccess({
  storage: priorStorage,
  today: () => today,
  bridge: {
    async snapshot() {
      return {
        entitled: false,
        verifiedOriginalAppVersion: '7',
        displayPrice: null,
        originalVersionUncertain: false,
      };
    },
    async purchase() {
      throw new Error('offline');
    },
    async restore() {
      throw new Error('offline');
    },
    listen() {
      return { remove() {} };
    },
  },
  onPaywall() {},
});
await priorAgain.refresh();
assert(priorAgain.bannerModel() === null, 'a stored grant stays open after a build 7 receipt');

function scriptedBridge(answer) {
  const listeners = [];
  const run = async () => {
    const next = answer();
    if (next instanceof Error) throw next;
    return next;
  };
  return {
    async snapshot() {
      return run();
    },
    async purchase() {
      return { status: 'purchased', snapshot: await run() };
    },
    async restore() {
      return { status: 'purchased', snapshot: await run() };
    },
    listen(onSnapshot) {
      listeners.push(onSnapshot);
      return { remove() {} };
    },
    emit(snapshot) {
      listeners.forEach((onSnapshot) => onSnapshot(snapshot));
    },
  };
}

function storedAccess(storage) {
  return JSON.parse(storage.getItem('learningQuest_access_v1'));
}

const tamperStorage = memoryStorage({ learningQuest_access_v1: JSON.stringify({ entitled: true, paidAt: clock }) });
const tamper = createAccess({ storage: tamperStorage, today: () => today, now: () => clock, bridge: scriptedBridge(() => clearNo), onPaywall() {} });
await tamper.refresh();
assert(tamper.bannerModel() !== null, 'an edited paid flag locks after a clear no');
assert(storedAccess(tamperStorage).entitled === false && storedAccess(tamperStorage).paidAt === null, 'a clear no stores not paid');
assert((await tamper.restore()).kind === 'unchanged', 'an empty restore stays locked');

const refundStorage = memoryStorage();
const refundBridge = scriptedBridge(() => clearYes);
const refundWalls = [];
const refundBanners = [];
const refund = createAccess({
  storage: refundStorage,
  today: () => today,
  now: () => clock,
  bridge: refundBridge,
  onPaywall() {
    refundWalls.push('paywall');
  },
  onChange() {
    refundBanners.push(refund.bannerModel() !== null);
  },
});
assert((await refund.purchase()).kind === 'open', 'a purchase unlocks instantly');
for (let index = 0; index < 25; index += 1) refund.presentQuestion(quizPresentation('grade2', `quiz:r:${index}`), () => {});
assert(refundWalls.length === 0, 'a paid device has no daily limit');
refundBridge.emit(clearNo);
assert(refund.bannerModel() !== null, 'a refund from Transaction.updates locks without a relaunch');
assert(JSON.stringify(refundBanners) === JSON.stringify([true]), 'a refund repaints the banner');
for (let index = 0; index < 21; index += 1) refund.presentQuestion(quizPresentation('grade2', `quiz:r2:${index}`), () => {});
assert(JSON.stringify(refundWalls) === JSON.stringify(['paywall']), 'a refunded device is back to the free daily limit');

const offlinePaidStorage = memoryStorage({
  learningQuest_access_v1: JSON.stringify({ entitled: true, paidAt: clock - 60_000 }),
});
let offlineClock = clock;
const offlinePaid = createAccess({
  storage: offlinePaidStorage,
  today: () => today,
  now: () => offlineClock,
  bridge: scriptedBridge(() => new Error('offline')),
  onPaywall() {},
});
await offlinePaid.refresh();
assert(offlinePaid.bannerModel() === null, 'a paid device stays open offline');
assert((await offlinePaid.restore()).kind === 'open', 'a failed restore keeps a paid device open in the grace window');
offlineClock = clock + PAID_GRACE_MS;
await offlinePaid.refresh();
assert(offlinePaid.bannerModel() !== null, 'a paid device locks after the grace window with no clear answer');

const legacyStorage = memoryStorage({ learningQuest_access_v1: JSON.stringify({ entitled: true }) });
const legacy = createAccess({
  storage: legacyStorage,
  today: () => today,
  now: () => clock,
  bridge: scriptedBridge(() => new Error('offline')),
  onPaywall() {},
});
assert(legacy.bannerModel() === null, 'an upgraded paid install opens before its first answer');
await legacy.refresh();
assert(legacy.bannerModel() === null && storedAccess(legacyStorage).paidAt === clock, 'an upgraded paid install starts its grace window');

const browser = bridgeForWindow({ location: { search: '?unlockPrice=9.99' } });
const browserSnap = await browser.snapshot();
assert(browserSnap.entitled === false, 'browser bridge is locked');
assert(browserSnap.verifiedOriginalAppVersion === null, 'browser bridge has no version');
assert(browserSnap.displayPrice === null, 'browser bridge ignores unlockPrice');
const browserBuy = await browser.purchase();
assert(browserBuy.status === 'failed', 'browser purchase fails');
assert(browserBuy.snapshot.displayPrice === null, 'browser purchase snapshot has no price');

const native = bridgeForWindow({
  Capacitor: {
    isNativePlatform() {
      return true;
    },
    registerPlugin(name) {
      assert(name === 'Unlock', 'native bridge registers Unlock');
      return {
        async snapshot() {
          return { entitled: true, verifiedOriginalAppVersion: '6', displayPrice: '4.99' };
        },
        async purchase() {
          return { status: 'purchased', entitled: true, verifiedOriginalAppVersion: '6', displayPrice: '4.99' };
        },
        async restore() {
          return { status: 'purchased', entitled: true, displayPrice: '4.99' };
        },
        addListener() {
          return Promise.resolve({ remove() {} });
        },
      };
    },
  },
});
const nativeBuy = await native.purchase();
assert(nativeBuy.status === 'purchased', 'native purchase status');
assert(nativeBuy.snapshot.entitled === true, 'native purchase entitlement');
assert(nativeBuy.snapshot.verifiedOriginalAppVersion === '6', 'native purchase version');
assert(nativeBuy.snapshot.displayPrice === '4.99', 'native purchase price');

const productId = 'com.bridgeford.learningquest.unlockall';
const swiftPath = path.join(root, 'packages/unlock/ios/Sources/LearningQuestUnlockPlugin/UnlockPlugin.swift');
const storekitPath = path.join(root, 'ios/App/Products.storekit');
const swiftText = fs.readFileSync(swiftPath, 'utf8');
const storekitText = fs.readFileSync(storekitPath, 'utf8');
assert(swiftText.split(productId).length - 1 === 1, 'swift product id appears once');
assert(storekitText.split(productId).length - 1 === 1, 'storekit product id appears once');
assert(swiftText.includes('GRANDFATHER_MAX_BUILD') === false, 'swift does not name the grandfather build');
assert(swiftText.includes('originalVersionUncertain') === true, 'swift reports an unreadable receipt');
assert(swiftText.includes('#available(iOS 16') === false, 'swift always reads AppTransaction');
assert(swiftText.includes('"entitlementUncertain"') === true, 'swift reports an uncertain entitlement');
assert(swiftText.includes('revocationDate == nil') === true, 'swift drops revoked purchases');
assert(swiftText.includes('Transaction.updates') === true, 'swift listens for refunds');
assert(storekitText.includes('Unlock All') === true, 'storekit display name is Unlock All');
assert(storekitText.includes('4.99') === true, 'storekit reference price is 4.99');
const projectText = fs.readFileSync(path.join(root, 'ios/App/App.xcodeproj/project.pbxproj'), 'utf8');
assert(projectText.includes('IPHONEOS_DEPLOYMENT_TARGET = 16.0;') === true, 'the app target is iOS 16');
assert(projectText.includes('IPHONEOS_DEPLOYMENT_TARGET = 15.0;') === false, 'the app target is not iOS 15');
const pluginPackage = fs.readFileSync(path.join(root, 'packages/unlock/Package.swift'), 'utf8');
assert(pluginPackage.includes('.iOS(.v16)') === true, 'the unlock package requires iOS 16');

const cssText = fs.readFileSync(path.join(root, 'css/styles.css'), 'utf8');
const htmlText = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const dialogZ = cssText.match(/#app-dialog\s*\{[^}]*z-index:\s*(\d+)/);
const paywallAt = htmlText.indexOf('id="unlock-paywall-modal"');
const paywallZ = htmlText.slice(paywallAt, paywallAt + 180).match(/z-\[(\d+)\]/);
assert(dialogZ && paywallZ && Number(dialogZ[1]) > Number(paywallZ[1]), 'an unlock alert stacks above the paywall');
assert(/#unlock-restore\s*\{[^}]*min-height:\s*44px/.test(cssText), 'restore stays a 44px tap target');

console.log('access rules ok');
