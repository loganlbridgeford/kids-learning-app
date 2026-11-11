#!/usr/bin/env node
/** On-device read-aloud guards — run: node scripts/test-speech.mjs */
import { readFileSync } from 'node:fs';
import {
  browserSpeechStartMode,
  textForSpeech,
  choiceSpeechLabel,
  speechRoute,
  nativeSpeechSpeaker,
} from '../js/speech-utils.js';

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

assert(speechRoute({}) === 'browser', 'a normal browser uses the browser voice');
assert(speechRoute({ grok: true }) === 'grok', 'the home computer uses Grok when the proxy is ready');
assert(speechRoute({ grok: true, native: true }) === 'grok', 'a ready Grok proxy wins');
assert(speechRoute({ native: true }) === 'native', 'the iPhone app uses the native speaker');
assert(nativeSpeechSpeaker(undefined) === null, 'no Capacitor means no native speaker');
assert(
  nativeSpeechSpeaker({ isNativePlatform: () => false, registerPlugin() { return {}; } }) === null,
  'the browser does not register the native speaker'
);

const heard = [];
const speaker = nativeSpeechSpeaker({
  isNativePlatform: () => true,
  registerPlugin(name) {
    heard.push(name);
    return {
      speak(options) {
        heard.push(options);
        return Promise.resolve();
      },
      stop() {
        heard.push('stop');
        return Promise.resolve();
      },
    };
  },
});
assert(speaker, 'a native app gets a speaker');
await speaker.speak('Which shape looks most like a ball?');
await speaker.stop();
assert(heard[0] === 'TextToSpeech', 'native speech uses the TextToSpeech plugin');
assert(heard[1].text === 'Which shape looks most like a ball?', 'native speech speaks the question');
assert(heard[1].lang === 'en-US', 'native speech is English');
assert(heard[1].category === 'playback', 'native speech plays with the silent switch on');
assert(heard[1].rate === 0.88, 'native speech keeps the kid pace');
assert(heard[2] === 'stop', 'native speech can stop');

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

const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
assert(
  pkg.dependencies['@capacitor-community/text-to-speech'],
  'the iOS app depends on the Capacitor text-to-speech plugin'
);
const spm = readFileSync(new URL('../ios/App/CapApp-SPM/Package.swift', import.meta.url), 'utf8');
assert(
  spm.includes('CapacitorCommunityTextToSpeech'),
  'the iOS package links CapacitorCommunityTextToSpeech'
);

const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');

const speakText = app.slice(
  app.indexOf('async function speakText'),
  app.indexOf('async function withSpeechUi')
);
assert(speakText.includes('speechRoute('), 'read-aloud picks a speaker');
assert(speakText.includes('nativeSpeechSpeaker('), 'the iPhone path asks for the native speaker');
assert(speakText.includes('speakWithBrowserVoice'), 'the browser path still speaks');
assert(speakText.includes("case 'native'"), 'a native route speaks through the plugin');
assert(speakText.includes("case 'browser'"), 'a browser route keeps Web Speech');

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
assert(stop.includes('nativeSpeechSpeaker('), 'stopSpeech stops the native speaker too');

console.log('speech tests ok');
