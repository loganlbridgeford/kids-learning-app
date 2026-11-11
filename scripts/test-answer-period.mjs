#!/usr/bin/env node
import { answerClosingPeriod } from '../js/quiz-engine.js';

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

function shown(answer) {
  return `The correct answer is ${String(answer).trim()}${answerClosingPeriod(answer)}`;
}

assert(shown('I see the sun.') === 'The correct answer is I see the sun.', 'prek-eng-057 keeps a single period');
assert(shown('What time is it?') === 'The correct answer is What time is it?', 'a question mark stays the ending');
assert(shown('Stop!') === 'The correct answer is Stop!', 'an exclamation stays the ending');
assert(shown('4') === 'The correct answer is 4.', 'a bare answer gets one period');
assert(shown(' sun. ') === 'The correct answer is sun.', 'space around a finished sentence does not add a period');
assert(answerClosingPeriod('') === '.', 'an empty answer still closes the sentence');

console.log('answer period tests ok');
