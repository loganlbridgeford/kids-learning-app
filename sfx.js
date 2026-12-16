let ctx = null;
let noise = null;

function allowed() {
  if (typeof window === "undefined") return false;
  if (window.__klqSound === false) return false;
  try {
    if (localStorage.getItem("sound") === "off") return false;
    if (localStorage.getItem("mute") === "1") return false;
  } catch {
    return true;
  }
  return true;
}

function audio() {
  if (!allowed()) return null;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = ctx || new AC();
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function burst() {
  const ac = audio();
  if (!ac) return null;
  if (!noise) {
    const n = Math.floor(ac.sampleRate * 0.25);
    noise = ac.createBuffer(1, n, ac.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < n; i++) data[i] = Math.random() * 2 - 1;
  }
  const src = ac.createBufferSource();
  src.buffer = noise;
  return { ac, src, now: ac.currentTime };
}

function env(ac, node, now, peak, attack, length) {
  const gain = ac.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(peak, now + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + length);
  node.connect(gain);
  gain.connect(ac.destination);
  return gain;
}

export function whoosh() {
  const play = burst();
  if (!play) return;
  const { ac, src, now } = play;
  const filter = ac.createBiquadFilter();
  filter.type = "bandpass";
  filter.Q.value = 0.7;
  filter.frequency.setValueAtTime(1680, now);
  filter.frequency.exponentialRampToValueAtTime(240, now + 0.16);
  src.connect(filter);
  env(ac, filter, now, 0.09, 0.012, 0.17);
  const tone = ac.createOscillator();
  tone.type = "triangle";
  tone.frequency.setValueAtTime(240, now);
  tone.frequency.exponentialRampToValueAtTime(78, now + 0.15);
  env(ac, tone, now, 0.035, 0.01, 0.15);
  src.start(now);
  src.stop(now + 0.18);
  tone.start(now);
  tone.stop(now + 0.16);
}

export function hitSound() {
  const play = burst();
  if (!play) return;
  const { ac, src, now } = play;
  const click = ac.createBiquadFilter();
  click.type = "highpass";
  click.frequency.value = 1400;
  src.connect(click);
  env(ac, click, now, 0.11, 0.004, 0.05);
  const thud = ac.createOscillator();
  thud.type = "sine";
  thud.frequency.setValueAtTime(168, now);
  thud.frequency.exponentialRampToValueAtTime(62, now + 0.09);
  env(ac, thud, now, 0.16, 0.006, 0.1);
  src.start(now);
  src.stop(now + 0.06);
  thud.start(now);
  thud.stop(now + 0.11);
}
