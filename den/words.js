export const WORD_LIFE = 0.7;
export const words = Array.from({ length: 6 }, () => ({ life: 0, x: 0, y: 0, rise: 0, text: "" }));
let oldest = 0;

// Short floating labels sit next to the event instead of covering the play area.
export function floatText(x, y, text, rise) {
  const word = words[oldest];
  oldest = (oldest + 1) % words.length;
  word.life = WORD_LIFE;
  word.x = x;
  word.y = y;
  word.rise = rise;
  word.text = text;
}

export function clearWords() {
  for (const word of words) word.life = 0;
}

export function updateWords(dt) {
  for (const word of words) if (word.life > 0) word.life -= dt;
}
