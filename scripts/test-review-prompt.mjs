#!/usr/bin/env node
import {
  REVIEW_AFTER,
  REVIEW_MESSAGE,
  REVIEW_WRITE_URL,
  markReviewAsked,
  normalizeReviewRecord,
  recordAnsweredQuestion,
  requestStoreReview,
  reviewAtBreak,
} from '../js/review-prompt.js';

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

assert(REVIEW_AFTER === 20, 'the prompt waits for 20 answers');
assert(
  REVIEW_MESSAGE === 'Thank you for playing, hope you are enjoying. Please take some time to review so we can better your experience.',
  'the prompt keeps Logan\'s wording',
);
assert(
  REVIEW_WRITE_URL === 'https://apps.apple.com/app/id6805269586?action=write-review',
  'the store link writes a review for app 6805269586',
);

let record = normalizeReviewRecord(null);
assert(record.answered === 0 && record.asked === false, 'a new device has not asked');

for (let n = 0; n < 19; n += 1) record = recordAnsweredQuestion(record);
assert(record.answered === 19 && record.asked === false, 'nineteen answers stay under the line');
const early = reviewAtBreak(record, false);
assert(early.show === false && early.record.asked === false, 'a break before 20 does not ask');

record = recordAnsweredQuestion(record);
assert(record.answered === 20, 'the twentieth answer is counted');

const blocked = reviewAtBreak(record, true);
assert(blocked.show === false && blocked.record.asked === false, 'a parent check or paywall defers the ask');
assert(blocked.record.answered === 20, 'a deferred ask keeps the count');

const againBlocked = reviewAtBreak(blocked.record, true);
assert(againBlocked.show === false && againBlocked.record.asked === false, 'the gate can defer more than once');

const first = reviewAtBreak(againBlocked.record, false);
assert(first.show === true && first.record.asked === true, 'the first clear break asks once');
assert(first.record.answered === 20, 'asking keeps the count that earned it');

const second = reviewAtBreak(first.record, false);
assert(second.show === false && second.record.asked === true, 'a later clear break does not ask again');

record = recordAnsweredQuestion(first.record);
assert(record.answered === 20 && record.asked === true, 'answers after the ask do not reopen it');

const fromButton = markReviewAsked({ answered: 4, asked: false });
assert(fromButton.asked === true && fromButton.answered === 4, 'either button records that the app already asked');
const buttonAgain = markReviewAsked(fromButton);
assert(buttonAgain.asked === true && buttonAgain.answered === 4, 'tapping again stays asked');

const messy = normalizeReviewRecord({ answered: -3, asked: 'yes' });
assert(messy.answered === 0 && messy.asked === false, 'a broken save starts over');

const nativeCalls = [];
const nativeResult = await requestStoreReview({
  requestReview() {
    nativeCalls.push('native');
  },
  openUrl(url) {
    nativeCalls.push(url);
  },
});
assert(nativeResult === 'native' && nativeCalls.length === 1, 'Leave a review uses the native call when it works');

const storeCalls = [];
const storeResult = await requestStoreReview({
  requestReview() {
    throw new Error('unavailable');
  },
  openUrl(url) {
    storeCalls.push(url);
  },
});
assert(storeResult === 'store' && storeCalls[0] === REVIEW_WRITE_URL, 'a missing native call opens the store page');

const webCalls = [];
const webResult = await requestStoreReview({
  openUrl(url) {
    webCalls.push(url);
  },
});
assert(webResult === 'store' && webCalls[0] === REVIEW_WRITE_URL, 'web and Android open the store page');

const quiet = await requestStoreReview({});
assert(quiet === 'unavailable', 'no bridge does nothing and does not throw');

console.log('review prompt: counting, one ask, and the store fallback passed');
