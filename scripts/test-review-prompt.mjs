#!/usr/bin/env node
import {
  REVIEW_AFTER,
  normalizeReviewRecord,
  recordAnsweredQuestion,
  requestNativeReview,
  reviewAtBreak,
} from '../js/review-prompt.js';

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

assert(REVIEW_AFTER === 20, 'the review waits for 20 answers');

let record = normalizeReviewRecord(null);
assert(record.answered === 0 && record.asked === false, 'a new device has not asked');

for (let n = 0; n < 19; n += 1) record = recordAnsweredQuestion(record);
assert(record.answered === 19 && record.asked === false, 'nineteen answers stay under the line');
const early = reviewAtBreak(record, false);
assert(early.ask === false && early.record.asked === false, 'a break before 20 does not ask');

record = recordAnsweredQuestion(record);
assert(record.answered === 20, 'the twentieth answer is counted');

const blocked = reviewAtBreak(record, true);
assert(blocked.ask === false && blocked.record.asked === false, 'a parent check or paywall defers the ask');
assert(blocked.record.answered === 20, 'a deferred ask keeps the count');

const againBlocked = reviewAtBreak(blocked.record, true);
assert(againBlocked.ask === false && againBlocked.record.asked === false, 'the gate can defer more than once');

const first = reviewAtBreak(againBlocked.record, false);
assert(first.ask === true && first.record.asked === true, 'the first clear break asks once');
assert(first.record.answered === 20, 'asking keeps the count that earned it');

const second = reviewAtBreak(first.record, false);
assert(second.ask === false && second.record.asked === true, 'a later clear break does not ask again');

record = recordAnsweredQuestion(first.record);
assert(record.answered === 20 && record.asked === true, 'answers after the ask do not reopen it');

const messy = normalizeReviewRecord({ answered: -3, asked: 'yes' });
assert(messy.answered === 0 && messy.asked === false, 'a broken save starts over');

const nativeCalls = [];
const nativeResult = await requestNativeReview(() => {
  nativeCalls.push('native');
});
assert(nativeResult === 'native' && nativeCalls.length === 1, 'a clear break calls the native review once');

const failedCalls = [];
const failedResult = await requestNativeReview(() => {
  failedCalls.push('native');
  throw new Error('unavailable');
});
assert(failedResult === 'skipped' && failedCalls.length === 1, 'a failed native call does nothing and does not throw');

const missing = await requestNativeReview(null);
assert(missing === 'skipped', 'a missing native call does nothing and does not throw');

console.log('review prompt: counting, one native ask, and a quiet failure passed');
