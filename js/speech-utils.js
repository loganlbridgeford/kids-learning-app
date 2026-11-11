// Learning Quest – speech text normalizer for young-reader TTS

/**
 * Convert written math/symbols to kid-friendly spoken text.
 * Does not replace "x" inside words like "example" or "fox".
 */
/** Spoken forms for Bible names the device voice usually mangles. */
const BIBLE_SAY_PAIRS = [
  ['Nebuchadnezzar', 'Neb yuh kud nez er'],
  ['Nebuchadrezzar', 'Neb yuh kud nez er'],
  ['Melchizedek', 'Mel kiz uh deck'],
  ['Mephibosheth', 'Meh fib oh sheth'],
  ['Ecclesiastes', 'Uh klee zee as teez'],
  ['Thessalonians', 'Thess uh loh nee unz'],
  ['Deuteronomy', 'Dew ter on uh mee'],
  ['Corinthians', 'Kuh rin thee unz'],
  ['Philippians', 'Fuh lip ee unz'],
  ['Colossians', 'Kuh losh unz'],
  ['Capernaum', 'Kuh per nee um'],
  ['Gethsemane', 'Geth sem uh nee'],
  ['Bartimaeus', 'Bar tih mee us'],
  ['Nicodemus', 'Nick oh dee mus'],
  ['Zephaniah', 'Zef uh nye uh'],
  ['Zechariah', 'Zek uh rye uh'],
  ['Habakkuk', 'Huh bak uk'],
  ['Jerusalem', 'Jeh roo suh lem'],
  ['Bethlehem', 'Beth luh hem'],
  ['Golgotha', 'Gol goth uh'],
  ['Zacchaeus', 'Za kee us'],
  ['Sadducees', 'Sad yoo sees'],
  ['Pharisees', 'Fair uh sees'],
  ['Abednego', 'Uh bed nee go'],
  ['Leviticus', 'Leh vit ih kus'],
  ['Chronicles', 'Kron ih kulz'],
  ['Ephesians', 'Ee fee zhunz'],
  ['Galatians', 'Guh lay shunz'],
  ['Revelation', 'Rev uh lay shun'],
  ['Nazareth', 'Naz uh reth'],
  ['Obadiah', 'Oh buh dye uh'],
  ['Jeremiah', 'Jair uh my uh'],
  ['Ezekiel', 'Ee zeek ee ul'],
  ['Sadducee', 'Sad yoo see'],
  ['Pharisee', 'Fair uh see'],
  ['Isaiah', 'Eye zay uh'],
  ['Pharaoh', 'Fair oh'],
  ['Exodus', 'Ex uh dus'],
  ['Genesis', 'Jen uh sis'],
  ['Psalms', 'Salmz'],
  ['Psalm', 'Salm'],
];

const BIBLE_SAY_MAP = new Map(BIBLE_SAY_PAIRS.map(([word, say]) => [word.toLowerCase(), say]));
const BIBLE_SAY_RE = new RegExp(
  [...BIBLE_SAY_MAP.keys()].sort((a, b) => b.length - a.length).join('|'),
  'gi'
);

function applyBibleSpeech(text) {
  return text.replace(BIBLE_SAY_RE, (match) => BIBLE_SAY_MAP.get(match.toLowerCase()) || match);
}

/**
 * Isolated phonics spellings. A device voice says "ch" as the letter names C and H.
 * The extra vowel makes the same voice say the sound. Whole words such as "church" stay put.
 */
const PHONICS_SOUND_SAY = new Map([
  ['bl', 'bluh'],
  ['ch', 'chuh'],
  ['ou', 'ouh'],
  ['sh', 'shuh'],
  ['st', 'stuh'],
  ['th', 'thuh'],
]);

function speakPhonicsSounds(text) {
  const phonicsSoundRe = /(^|[^A-Za-z])(bl|ch|ou|sh|st|th)(?![A-Za-z])/gi;
  return text.replace(phonicsSoundRe, (full, lead, sound) => {
    const say = PHONICS_SOUND_SAY.get(sound.toLowerCase());
    return say ? `${lead}${say}` : full;
  });
}

export function textForSpeech(rawText, { mathContext = false, bibleContext = false } = {}) {
  if (rawText == null) return '';
  let t = String(rawText).trim();
  if (!t) return '';

  // Equals
  t = t.replace(/\s*=\s*/g, ' equals ');

  // Explicit math symbols are unambiguous in any subject.
  t = t.replace(/(\d+)\s*×\s*(\d+)/g, '$1 times $2');
  t = t.replace(/(\d+)\s*÷\s*(\d+)/g, '$1 divided by $2');

  // Hyphen, slash, and the letter x are arithmetic only in math.
  // History keeps "1861-1865" and "3/5 Compromise".
  if (mathContext) {
    t = t.replace(/(\d+)\s*[xX]\s*(\d+)/g, '$1 times $2');
    t = t.replace(/(\d+)\s*\/\s*(\d+)/g, '$1 divided by $2');
    t = t.replace(/(\d+)\s*[−\-–]\s*(\d+)/g, '$1 minus $2');
    t = t.replace(/(\d+)\s*\+\s*(\d+)/g, '$1 plus $2');
  }

  if (bibleContext) t = applyBibleSpeech(t);

  t = speakPhonicsSounds(t);

  // Collapse whitespace
  t = t.replace(/\s+/g, ' ').trim();
  return t;
}

/**
 * "Genesis 6:14-22" → "Genesis chapter 6, verses 14 to 22. ESV."
 * Chapter ranges ("Genesis 6-9") and semicolon-separated refs are spoken too.
 */
export function speakBibleReference(ref) {
  if (!ref) return '';
  const parts = String(ref).split(/\s*;\s*/).map(speakOneBibleRef).filter(Boolean);
  if (!parts.length) return '';
  return `${parts.join('. ')}. ESV.`;
}

function speakOneBibleRef(raw) {
  const text = String(raw).trim().replace(/\s+/g, ' ');
  if (!text) return '';
  const m = text.match(/^(.+?)\s+(\d+)(?::(\d+))?(?:\s*[–-]\s*(?:(\d+):)?(\d+))?$/);
  if (!m) return textForSpeech(text, { bibleContext: true });
  let book = m[1]
    .replace(/^1\s+/, 'First ')
    .replace(/^2\s+/, 'Second ')
    .replace(/^3\s+/, 'Third ');
  const bookSpoken = textForSpeech(book, { bibleContext: true });
  const chapter = m[2];
  const verse = m[3];
  const endChapter = m[4];
  const end = m[5];
  if (!verse && end) return `${bookSpoken} chapters ${chapter} to ${end}`;
  if (!verse) return `${bookSpoken} chapter ${chapter}`;
  if (endChapter) {
    return `${bookSpoken} chapter ${chapter} verse ${verse} through chapter ${endChapter} verse ${end}`;
  }
  if (end) return `${bookSpoken} chapter ${chapter}, verses ${verse} to ${end}`;
  return `${bookSpoken} chapter ${chapter}, verse ${verse}`;
}

/** Ordinal labels for reading answer lists aloud */
export const CHOICE_LABELS = ['First choice', 'Second choice', 'Third choice', 'Fourth choice'];

export function choiceSpeechLabel(index, text) {
  const label = CHOICE_LABELS[index] || `Choice ${index + 1}`;
  return `${label}: ${text}`;
}

/**
 * How to start the next on-device utterance.
 * iOS WKWebView ignores speechSynthesis.speak() unless it runs in the tap's
 * call stack, and cancel() in that same turn drops the utterance that follows.
 * Delay only when speech is already running (a tap already unlocked the session).
 * @returns {'now' | 'after-cancel'}
 */
export function browserSpeechStartMode({ speaking = false, pending = false, unlocked = false } = {}) {
  if ((speaking || pending) && unlocked) return 'after-cancel';
  return 'now';
}

export function speechRoute({ grok = false, native = false } = {}) {
  if (grok) return 'grok';
  if (native) return 'native';
  return 'browser';
}

export function nativeSpeechSpeaker(cap) {
  const native = !!(cap && typeof cap.isNativePlatform === 'function' && cap.isNativePlatform() === true);
  if (!native || typeof cap.registerPlugin !== 'function') return null;
  const plugin = cap.registerPlugin('TextToSpeech');
  if (!plugin || typeof plugin.speak !== 'function') return null;
  return {
    speak(text) {
      return plugin.speak({
        text,
        lang: 'en-US',
        rate: 0.88,
        pitch: 1.05,
        volume: 1,
        category: 'playback',
      });
    },
    stop() {
      if (typeof plugin.stop !== 'function') return Promise.resolve();
      return Promise.resolve(plugin.stop()).catch(() => {});
    },
  };
}
