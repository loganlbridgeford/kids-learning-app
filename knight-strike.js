const COOLDOWN = 0.2;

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
  if (u < 0.42) {
    const t = u / 0.42;
    return { back: t * t, strike: 0 };
  }
  if (u < 0.62) {
    const t = (u - 0.42) / 0.2;
    const e = t * t * (3 - 2 * t);
    return { back: 1 - e, strike: e };
  }
  const t = (u - 0.62) / 0.38;
  return { back: 0, strike: (1 - t * t) * 0.55 };
}

export function createSwordSwing(group) {
  const restZ = group.rotation.z;
  const restX = group.rotation.x;
  const dur = 0.46;
  let life = 0;
  return {
    start() {
      life = dur;
    },
    tick(dt) {
      if (life <= 0) {
        group.rotation.z = restZ;
        group.rotation.x = restX;
        return;
      }
      life = Math.max(0, life - dt);
      const u = 1 - life / dur;
      const curve = swingShape(u);
      group.rotation.z = restZ + curve.back * 0.55 + curve.strike * -1.65;
      group.rotation.x = restX + curve.back * 1.05 + curve.strike * -0.4;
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
