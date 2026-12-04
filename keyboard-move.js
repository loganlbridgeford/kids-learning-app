const ARROWS = new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"]);

export function bindArrowKeys(stick, isLive) {
  const held = new Set();
  let keyboardDriving = false;

  function sync() {
    if (stick.id != null) return;

    let screenRight = 0;
    let screenUp = 0;
    if (held.has("ArrowRight")) screenRight += 1;
    if (held.has("ArrowLeft")) screenRight -= 1;
    if (held.has("ArrowUp")) screenUp += 1;
    if (held.has("ArrowDown")) screenUp -= 1;

    const len = Math.hypot(screenRight, screenUp);
    if (!isLive() || len === 0) {
      if (keyboardDriving) {
        stick.thrust = 0;
        keyboardDriving = false;
      }
      return;
    }

    screenRight /= len;
    screenUp /= len;
    stick.ang = Math.atan2(-screenUp, screenRight);
    stick.thrust = 1;
    keyboardDriving = true;
  }

  window.addEventListener("keydown", (e) => {
    if (!ARROWS.has(e.key)) return;
    if (isLive()) e.preventDefault();
    if (e.repeat) return;
    held.add(e.key);
    sync();
  });

  window.addEventListener("keyup", (e) => {
    if (!ARROWS.has(e.key)) return;
    if (isLive()) e.preventDefault();
    held.delete(e.key);
    sync();
  });

  window.addEventListener("blur", () => {
    held.clear();
    sync();
  });

  return { sync };
}
