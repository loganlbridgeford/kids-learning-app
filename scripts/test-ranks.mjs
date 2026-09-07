#!/usr/bin/env node
/** Rank event + prestige tests — run: node scripts/test-ranks.mjs */
import {
  getCrestRank,
  getNextCrest,
  applyStarGain,
  getRankEventsForGain,
  getRankEventsForClimbChange,
  PRESTIGE_THRESHOLD,
  streakBoostPerCorrect,
  highestUnlockedFightStage,
} from '../js/ranks.js';

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

function eventsInclude(events, ev) {
  return events.includes(ev);
}

assert(PRESTIGE_THRESHOLD === 1000, 'PRESTIGE_THRESHOLD is 1000');
assert(getCrestRank(0).id === 'explorer', '0 → Explorer');
assert(getCrestRank(50).id === 'spark', '50 → Spark');
assert(getNextCrest(49).id === 'spark', 'next from 49 is Spark');

// Bug A — climb crossings, not highestStarsEver only
let ev = getRankEventsForGain(49, 5);
assert(eventsInclude(ev, 'rank_up:spark'), '49+5 → spark');

ev = getRankEventsForGain(50, 0);
assert(ev.length === 0, '50+0 → no events');

ev = getRankEventsForGain(99, 5);
assert(eventsInclude(ev, 'rank_up:rising_scholar'), '99+5 → rising_scholar');

ev = getRankEventsForGain(990, 20);
assert(eventsInclude(ev, 'prestige'), '990+20 → prestige');
assert(!eventsInclude(ev, 'rank_up:spark'), '990+20 no spark');

// After prestige, re-cross 50
ev = getRankEventsForGain(45, 10);
assert(eventsInclude(ev, 'rank_up:spark'), '45+10 after prestige cycle → spark again');

let p = { totalStars: 49, prestigeCount: 2, highestStarsEver: 1000 };
({ events: ev } = applyStarGain(p, 5));
assert(eventsInclude(ev, 'rank_up:spark'), 'applyStarGain 49→54 with high highestStarsEver still sparks');
assert(p.totalStars === 54, 'climb is 54');

p = { totalStars: 999, prestigeCount: 0, highestStarsEver: 0 };
applyStarGain(p, 1);
assert(p.prestigeCount === 1, '999+1 prestige');
assert(p.totalStars === 0, 'prestige remainder 0');

p = { totalStars: 990, prestigeCount: 0, highestStarsEver: 990 };
applyStarGain(p, 20);
assert(p.prestigeCount === 1, '990+20 prestige once');
assert(p.totalStars === 10, 'remainder 10');

ev = getRankEventsForClimbChange(49, 55);
assert(eventsInclude(ev, 'rank_up:spark'), 'lab jump 49→55');

assert(streakBoostPerCorrect(0) === 0, '0-day streak → 0');
assert(streakBoostPerCorrect(9) === 0, '9-day streak → 0');
assert(streakBoostPerCorrect(10) === 1, '10-day streak → +1');
assert(streakBoostPerCorrect(19) === 1, '19-day streak → +1');
assert(streakBoostPerCorrect(20) === 2, '20-day streak → +2');
assert(streakBoostPerCorrect(30) === 3, '30-day streak → +3');
assert(streakBoostPerCorrect(99) === 3, '99-day streak still capped at +3');
assert(highestUnlockedFightStage({ highestStarsEver: 49 }) === 0, '49 peak → no fight');
assert(highestUnlockedFightStage({ highestStarsEver: 50 }) === 1, '50 → stage 1');
assert(highestUnlockedFightStage({ highestStarsEver: 1000 }) === 9, '1000 → stage 9');

console.log('ranks.js climb-event tests PASSED');
