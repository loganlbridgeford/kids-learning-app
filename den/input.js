const STICK_AIM = 6;
const STICK_DEAD = 16;
const STICK_FULL = 36;
const KEY_VECTORS = {
  ArrowUp: [0, -1], w: [0, -1], W: [0, -1],
  ArrowDown: [0, 1], s: [0, 1], S: [0, 1],
  ArrowLeft: [-1, 0], a: [-1, 0], A: [-1, 0],
  ArrowRight: [1, 0], d: [1, 0], D: [1, 0],
};

export function createInput({ stick, knob, strikeButton, shieldButton, live, pressStrike }) {
  const input = { x: 0, y: 0, active: false, aiming: false, aimX: 0, aimY: 0, shield: false };
  const stickPointers = new Map();
  const shieldPointers = new Set();
  const keys = new Set();
  let shieldKey = false;

  function applyKeys() {
    let x = 0;
    let y = 0;
    for (const key of keys) {
      x += KEY_VECTORS[key][0];
      y += KEY_VECTORS[key][1];
    }
    const length = Math.hypot(x, y);
    input.active = length > 0;
    input.aiming = false;
    input.aimX = 0;
    input.aimY = 0;
    input.x = length ? x / length : 0;
    input.y = length ? y / length : 0;
  }

  function steer(clientX, clientY) {
    const box = stick.getBoundingClientRect();
    const dx = clientX - (box.left + box.width / 2);
    const dy = clientY - (box.top + box.height / 2);
    const length = Math.hypot(dx, dy);
    const shown = length > STICK_FULL ? STICK_FULL / length : 1;
    knob.style.transform = "translate(" + dx * shown + "px, " + dy * shown + "px)";
    const power = Math.max(0, Math.min(1, (length - STICK_DEAD) / (STICK_FULL - STICK_DEAD)));
    input.aiming = length >= STICK_AIM;
    input.aimX = input.aiming ? dx / length : 0;
    input.aimY = input.aiming ? dy / length : 0;
    input.active = power > 0;
    input.x = power ? (dx / length) * power : 0;
    input.y = power ? (dy / length) * power : 0;
  }

  function releaseStick() {
    knob.style.transform = "translate(0px, 0px)";
    applyKeys();
  }

  function syncShield() {
    input.shield = shieldPointers.size > 0 || shieldKey;
    shieldButton.classList.toggle("up", input.shield);
  }

  const grab = (el, e) => {
    if (e.isTrusted) el.setPointerCapture(e.pointerId);
  };

  stick.addEventListener("pointerdown", (e) => {
    if (!live()) return;
    e.preventDefault();
    grab(stick, e);
    stickPointers.set(e.pointerId, true);
    steer(e.clientX, e.clientY);
  });
  stick.addEventListener("pointermove", (e) => {
    if (!stickPointers.has(e.pointerId)) return;
    e.preventDefault();
    steer(e.clientX, e.clientY);
  });
  const stickUp = (e) => {
    if (stickPointers.delete(e.pointerId) && stickPointers.size === 0) releaseStick();
  };
  stick.addEventListener("pointerup", stickUp);
  stick.addEventListener("pointercancel", stickUp);

  strikeButton.addEventListener("pointerdown", (e) => {
    if (!live()) return;
    e.preventDefault();
    grab(strikeButton, e);
    pressStrike();
  });
  const strikeUp = () => strikeButton.classList.remove("on");
  strikeButton.addEventListener("pointerup", strikeUp);
  strikeButton.addEventListener("pointercancel", strikeUp);

  shieldButton.addEventListener("pointerdown", (e) => {
    if (!live()) return;
    e.preventDefault();
    grab(shieldButton, e);
    shieldPointers.add(e.pointerId);
    syncShield();
  });
  const shieldUp = (e) => {
    shieldPointers.delete(e.pointerId);
    syncShield();
  };
  shieldButton.addEventListener("pointerup", shieldUp);
  shieldButton.addEventListener("pointercancel", shieldUp);

  window.addEventListener("keydown", (e) => {
    if (!live() || e.repeat) return;
    if (e.key === "j" || e.key === "J") {
      e.preventDefault();
      pressStrike();
    } else if (e.key === "k" || e.key === "K") {
      e.preventDefault();
      shieldKey = true;
      syncShield();
    } else if (KEY_VECTORS[e.key]) {
      e.preventDefault();
      keys.add(e.key);
      if (!stickPointers.size) applyKeys();
    }
  });
  window.addEventListener("keyup", (e) => {
    if (e.key === "k" || e.key === "K") shieldKey = false;
    keys.delete(e.key);
    if (!stickPointers.size) applyKeys();
    syncShield();
    if (e.key === "j" || e.key === "J") strikeUp();
  });
  window.addEventListener("blur", () => {
    keys.clear();
    shieldKey = false;
    if (!stickPointers.size) applyKeys();
    syncShield();
  });

  input.reset = () => {
    stickPointers.clear();
    shieldPointers.clear();
    keys.clear();
    shieldKey = false;
    releaseStick();
    syncShield();
  };
  return input;
}
