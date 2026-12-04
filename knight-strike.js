import "./lock-view.js";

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

export function createSwordSwing(group) {
  const restZ = group.rotation.z;
  const dur = 0.32;
  let life = 0;
  return {
    start() {
      life = dur;
    },
    tick(dt) {
      if (life <= 0) {
        group.rotation.z = restZ;
        group.rotation.x = 0;
        return;
      }
      life = Math.max(0, life - dt);
      const u = 1 - life / dur;
      group.rotation.z = restZ + Math.sin(u * Math.PI) * -1.45;
      group.rotation.x = Math.sin(u * Math.PI) * 0.85;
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
