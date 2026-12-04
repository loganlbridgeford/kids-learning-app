import { mountKnightBar } from "../knight-hp.js";

const COACH = { move: "Drag the stick to move.", strike: "Tap Strike.", shield: "Hold Shield." };
const byId = (id) => document.getElementById(id);

const app = byId("app");
const hud = byId("hud");
const els = {
  story: byId("story"),
  stage: byId("stage"),
  call: byId("call-ui"),
  controls: byId("controls"),
  win: byId("win"),
  lose: byId("lose"),
  coach: byId("coach"),
  toast: byId("toast"),
  hp: byId("hp"),
  health: byId("health-fill"),
  timer: byId("timer"),
  score: byId("score"),
};
const shown = { hp: -1, left: -1, score: -1 };
let toastLife = 0;

export const knightBar = mountKnightBar(hud);

export function showScreen(name) {
  app.dataset.screen = name;
  els.story.hidden = name !== "story";
  els.stage.hidden = name === "story";
  els.call.hidden = name !== "call";
  hud.classList.toggle("away", name === "call");
  els.controls.classList.toggle("away", name !== "fight");
  els.win.hidden = name !== "win";
  els.lose.hidden = name !== "lose";
  if (name !== "fight") showLesson("fight");
}

export function showLesson(name) {
  app.dataset.lesson = name === "fight" ? "" : name;
  els.coach.hidden = name === "fight";
  els.coach.textContent = COACH[name] || "";
}

export function toast(text) {
  toastLife = 0.9;
  els.toast.textContent = text;
  els.toast.style.opacity = "1";
}

export function clearToast() {
  toastLife = 0;
  els.toast.style.opacity = "0";
}

function formatTime(whole) {
  return Math.floor(whole / 60) + ":" + String(whole % 60).padStart(2, "0");
}

// Only touch the DOM when a shown value actually changes.
export function syncHud(daniel, left, score) {
  const hp = Math.max(0, Math.round(daniel.hp));
  if (hp !== shown.hp) {
    shown.hp = hp;
    els.hp.textContent = String(hp);
    els.health.style.width = hp + "%";
    els.health.style.background = hp > 60 ? "#7d9a62" : hp > 30 ? "#c4893a" : "#a33b32";
  }
  const whole = Math.max(0, Math.ceil(left - 0.0001));
  if (whole !== shown.left) {
    shown.left = whole;
    els.timer.textContent = formatTime(whole);
  }
  if (score !== shown.score) {
    shown.score = score;
    els.score.textContent = String(score);
  }
}

export function tickHud(dt) {
  if (toastLife > 0 && (toastLife -= dt) <= 0) els.toast.style.opacity = "0";
}

export function hudBottom(canvas) {
  return Math.max(0, hud.getBoundingClientRect().bottom - canvas.getBoundingClientRect().top);
}
