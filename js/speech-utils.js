// Learning Quest – speech text normalizer for young-reader TTS

/**
 * Convert written math/symbols to kid-friendly spoken text.
 * Does not replace "x" inside words like "example" or "fox".
 */
export function textForSpeech(rawText, { mathContext = false } = {}) {
  if (rawText == null) return '';
  let t = String(rawText).trim();
  if (!t) return '';

  // Equals
  t = t.replace(/\s*=\s*/g, ' equals ');

  // Multiplication: 5×4, 5x4, 5 x 4 (digit-bound only)
  t = t.replace(/(\d+)\s*[×xX]\s*(\d+)/g, '$1 times $2');

  // Division symbols
  t = t.replace(/(\d+)\s*÷\s*(\d+)/g, '$1 divided by $2');

  // Slash division in math context or "What is" questions
  if (mathContext || /\bwhat is\b/i.test(t) || /\d+\s*\/\s*\d+/.test(t)) {
    t = t.replace(/(\d+)\s*\/\s*(\d+)/g, '$1 divided by $2');
  }

  // Minus (unicode minus, en-dash, hyphen between numbers)
  t = t.replace(/(\d+)\s*[−\-–]\s*(\d+)/g, '$1 minus $2');

  // Plus between numbers
  t = t.replace(/(\d+)\s*\+\s*(\d+)/g, '$1 plus $2');

  // Collapse whitespace
  t = t.replace(/\s+/g, ' ').trim();
  return t;
}

/** Ordinal labels for reading answer lists aloud */
export const CHOICE_LABELS = ['First choice', 'Second choice', 'Third choice', 'Fourth choice'];

export function choiceSpeechLabel(index, text) {
  const label = CHOICE_LABELS[index] || `Choice ${index + 1}`;
  return `${label}: ${text}`;
}
