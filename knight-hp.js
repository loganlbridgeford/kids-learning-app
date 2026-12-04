let styled = false;

function ensureStyle() {
  if (styled) return;
  styled = true;
  const style = document.createElement("style");
  style.textContent = [
    "#hud { background: rgba(16, 12, 10, 0.74); border-radius: 0 0 16px 16px; padding-bottom: 12px; box-shadow: 0 12px 24px rgba(0, 0, 0, 0.22); }",
    "#hud, #level-tag, .knight-top, .protect-top, .hp-top, #role, #score-line { color: #fff; text-shadow: 0 1px 2px rgba(0, 0, 0, 0.75); }",
    ".knight-bar { margin-top: 8px; }",
    ".knight-top { display: flex; justify-content: space-between; font: 700 14px system-ui, sans-serif; color: #fff; text-shadow: 0 1px 2px rgba(0, 0, 0, 0.75); }",
    ".knight-track { margin-top: 4px; height: 12px; border-radius: 8px; overflow: hidden; background: #241e18; border: 2px solid #d5dde6; }",
    ".knight-fill { height: 100%; width: 100%; background: #7f97ad; }"
  ].join("");
  document.head.appendChild(style);
}

export function mountKnightBar(parent) {
  ensureStyle();
  const root = document.createElement("div");
  root.className = "knight-bar";
  const top = document.createElement("div");
  top.className = "knight-top";
  const name = document.createElement("span");
  name.textContent = "Knight";
  const num = document.createElement("span");
  const track = document.createElement("div");
  track.className = "knight-track";
  const fill = document.createElement("div");
  fill.className = "knight-fill";
  top.append(name, num);
  track.append(fill);
  root.append(top, track);
  parent.append(root);
  function set(percent) {
    const p = Math.max(0, Math.min(100, Math.round(Number(percent) || 0)));
    fill.style.width = p + "%";
    num.textContent = p + "%";
  }
  set(100);
  return { root, set };
}

export function createKnightVitals(bar, level) {
  const max = level.knightMaxHp;
  const invulnSec = level.knightInvulnSec;
  let hp = max;
  let invuln = 0;
  let flash = 0;
  const veil = document.createElement("div");
  veil.setAttribute("aria-hidden", "true");
  veil.style.cssText = "position:fixed;inset:0;z-index:4;pointer-events:none;background:rgba(160,32,24,0);";
  document.body.appendChild(veil);
  function paint() {
    bar.set((hp / max) * 100);
    const alpha = flash > 0 ? (flash / 0.22) * 0.32 : 0;
    veil.style.background = "rgba(160,32,24," + alpha + ")";
  }
  return {
    reset() {
      hp = max;
      invuln = 0;
      flash = 0;
      paint();
    },
    tick(dt) {
      if (invuln > 0) invuln = Math.max(0, invuln - dt);
      if (flash > 0) {
        flash = Math.max(0, flash - dt);
        paint();
      }
    },
    wound(amount) {
      if (hp <= 0) return true;
      if (invuln > 0) return false;
      hp = Math.max(0, hp - amount);
      invuln = invulnSec;
      flash = 0.22;
      paint();
      return hp <= 0;
    },
    get hp() {
      return hp;
    },
    get hurt() {
      return flash;
    }
  };
}
