import { afterPose, beginSwing, clearTrail, focusSword, poseFromPhase, setHitDelay, tickDefers } from "./strike-feel.js";

const COOLDOWN = 0.2;
const SWING_DUR = 0.42;
const HIT_AT = 0.12;
setHitDelay(HIT_AT);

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
  return poseFromPhase(u);
}

export function createSwordSwing(group) {
  const restX = group.rotation.x;
  const restY = group.rotation.y;
  const restZ = group.rotation.z;
  let life = 0;
  let phase = 0;
  return {
    start() {
      beginSwing(group);
      life = SWING_DUR;
      phase = 0.001;
    },
    tick(dt) {
      focusSword(group);
      tickDefers(dt);
      if (life <= 0) {
        phase = 0;
        group.rotation.x = restX;
        group.rotation.y = restY;
        group.rotation.z = restZ;
        group.userData.swingGlow = 0;
        group.userData.swingPhase = 0;
        group.userData.swingBack = 0;
        group.userData.swingStrike = 0;
        clearTrail(group);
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
      group.userData.swingBack = c.back;
      group.userData.swingStrike = c.strike;
      afterPose(group, dt);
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
    if (button.contains(e.target)) return;
    const r = button.getBoundingClientRect();
    const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    if (!inside) return;
    e.preventDefault();
    button.classList.add("on");
    buffer.press();
  }, true);
}
