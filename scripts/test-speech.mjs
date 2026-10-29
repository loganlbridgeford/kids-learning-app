#!/usr/bin/env node
/** On-device read-aloud guards — run: node scripts/test-speech.mjs */
import { readFileSync } from 'node:fs';
import { browserSpeechStartMode, textForSpeech, choiceSpeechLabel } from '../js/speech-utils.js';

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

assert(browserSpeechStartMode({}) === 'now', 'idle speak is immediate');
assert(
  browserSpeechStartMode({ speaking: true, unlocked: false }) === 'now',
  'first speak stays in the tap even if the synth looks busy'
);
assert(
  browserSpeechStartMode({ pending: true, unlocked: false }) === 'now',
  'pending before unlock stays in the tap'
);
assert(
  browserSpeechStartMode({ speaking: true, unlocked: true }) === 'after-cancel',
  'interrupt after a tap already unlocked speech'
);
assert(
  browserSpeechStartMode({ pending: true, unlocked: true }) === 'after-cancel',
  'queued speech after unlock is replaced'
);
assert(
  browserSpeechStartMode({ speaking: false, pending: false, unlocked: true }) === 'now',
  'idle after unlock is immediate'
);

assert(textForSpeech('5×4', { mathContext: true }) === '5 times 4', 'times sign');
assert(choiceSpeechLabel(0, 'blue') === 'First choice: blue', 'choice label');

assert(textForSpeech('ch') === 'chuh', 'ch is spoken as a sound');
assert(textForSpeech('th') === 'thuh', 'th is spoken as a sound');
assert(textForSpeech('ou') === 'ouh', 'ou is spoken as a sound');
assert(textForSpeech('st') === 'stuh', 'st is spoken as a sound');
assert(textForSpeech('bl') === 'bluh', 'bl is spoken as a sound');
assert(textForSpeech('sh') === 'shuh', 'sh is spoken as a sound');
assert(textForSpeech('First choice: ch') === 'First choice: chuh', 'choice line keeps the sound');
assert(textForSpeech('church') === 'church', 'church stays a word');
assert(textForSpeech('the') === 'the', 'the stays a word');
assert(textForSpeech('this') === 'this', 'this stays a word');
assert(textForSpeech('stop') === 'stop', 'stop stays a word');
assert(textForSpeech('block') === 'block', 'block stays a word');
assert(textForSpeech('out') === 'out', 'out stays a word');
assert(textForSpeech('sound') === 'sound', 'sound stays a word');

const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');

const speakText = app.slice(
  app.indexOf('async function speakText'),
  app.indexOf('async function withSpeechUi')
);
const device = speakText.slice(
  speakText.indexOf('if (!grokVoiceAllowed())'),
  speakText.indexOf('} else {')
);
assert(!/\bawait\b/.test(device), 'device path must not await before speak()');
assert(device.includes('grokAvailable = false'), 'device path skips the Grok proxy');

for (const [start, end, label] of [
  ['window.readCurrentQuestion', 'window.readAnswerOption', 'Read question'],
  ['window.readAnswerOption', 'window.readAllAnswers', 'Read answer'],
  ['window.readAllAnswers', '// ---------- IN-APP DIALOG', 'Read answers'],
  ['window.readBibleFact', 'function handleAnswer', 'Read fact'],
]) {
  const body = app.slice(app.indexOf(start), app.indexOf(end));
  assert(body.includes('beginSpeechRequest()'), `${label} starts a speech request`);
  assert(!body.includes('stopSpeech()'), `${label} must not cancel the synth in the tap`);
}

const stop = app.slice(app.indexOf('function stopSpeech('), app.indexOf('function beginSpeechRequest'));
assert(stop.includes('synth.speaking || synth.pending'), 'stopSpeech cancels only while speaking');
assert(!/speechSynthesis\.cancel\(\)/.test(stop), 'stopSpeech must not cancel unconditionally');

console.log('speech tests ok');
