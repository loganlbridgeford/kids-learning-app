const COOLDOWN = 0.2;
const SWING_DUR = 0.42;

export function createStrikeBuffer(onSwing) {
  let lock = 0;
  let queued = false;
  return {
    press() {
      if (lock <= 0) {
        lock = COOLDOWN;
        queued = false;
        onSwing();
        return;
      }
      queued = true;
    },
    tick(dt) {
      if (lock > 0) lock = Math.max(0, lock - dt);
      if (queued && lock <= 0) {
        queued = false;
        lock = COOLDOWN;
        onSwing();
      }
    }
  };
}

function swingShape(u) {
  if (u < 0.26) {
    const t = u / 0.26;
    const e = 1 - (1 - t) * (1 - t);
    return { back: e, strike: 0, glow: e * 0.45 };
  }
  if (u < 0.56) {
    const t = (u - 0.26) / 0.3;
    const e = t * t * (3 - 2 * t);
    return { back: 1 - e, strike: e, glow: 0.45 + Math.sin(t * Math.PI) * 0.55 };
  }
  const t = (u - 0.56) / 0.44;
  const settle = (1 - t) * (1 - t) * Math.cos(t * Math.PI * 0.65);
  return { back: 0, strike: Math.max(0, settle), glow: (1 - t) * 0.35 };
}

export function createSwordSwing(group) {
  const restX = group.rotation.x;
  const restY = group.rotation.y;
  const restZ = group.rotation.z;
  let life = 0;
  let phase = 0;
  return {
    start() {
      life = SWING_DUR;
      phase = 0.001;
    },
    tick(dt) {
      if (life <= 0) {
        phase = 0;
        group.rotation.x = restX;
        group.rotation.y = restY;
        group.rotation.z = restZ;
        group.userData.swingGlow = 0;
        group.userData.swingPhase = 0;
        return;
      }
      life = Math.max(0, life - dt);
      phase = 1 - life / SWING_DUR;
      const c = swingShape(phase);
      group.rotation.x = restX - c.back * 1.15 - c.strike * 0.85;
      group.rotation.y = restY - c.back * 0.45 + c.strike * 1.35;
      group.rotation.z = restZ + c.back * 0.65 - c.strike * 1.55;
      group.userData.swingGlow = c.glow;
      group.userData.swingPhase = phase;
    },
    get active() {
      return life > 0;
    },
    get phase() {
      return phase;
    }
  };
}

export function bindStrikePress(button, buffer, live) {
  window.addEventListener("pointerdown", (e) => {
    if (!live() || (e.button != null && e.button > 0)) return;
    if (e.target === button) return;
    const r = button.getBoundingClientRect();
    const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    if (!inside) return;
    e.preventDefault();
    button.classList.add("on");
    buffer.press();
  }, true);
}
