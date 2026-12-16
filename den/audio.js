const VOICES = {
  strike: [520, 0.07, "square"],
  tap: [660, 0.05, "sine"],
  open: [392, 0.14, "sine"],
  shield: [170, 0.1, "triangle"],
  hit: [120, 0.16, "sawtooth"],
  win: [523, 0.32, "sine", 784, 0.24],
  lose: [98, 0.34, "triangle", 64, 0.28],
};

let context = null;

export function tone(name) {
  const Audio = window.AudioContext || window.webkitAudioContext;
  const voice = VOICES[name];
  if (!Audio || !voice) return;
  context = context || new Audio();
  if (context.state === "suspended") context.resume();
  const [pitch, length, wave, glide, glideTime] = voice;
  const now = context.currentTime;
  const osc = context.createOscillator();
  const gain = context.createGain();
  osc.type = wave;
  osc.frequency.setValueAtTime(pitch, now);
  if (glide) osc.frequency.linearRampToValueAtTime(glide, now + glideTime);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.07, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + length);
  osc.connect(gain);
  gain.connect(context.destination);
  osc.start(now);
  osc.stop(now + length + 0.02);
}
