let styled = false;

export function mountProtectBar(parent, options = {}) {
  if (!styled) {
    styled = true;
    const style = document.createElement("style");
    style.textContent = [
      ".protect-bar { margin-top: 8px; }",
      ".protect-top { display: flex; justify-content: space-between; font: 700 14px system-ui, sans-serif; color: #fff; text-shadow: 0 1px 2px rgba(0, 0, 0, 0.75); }",
      ".protect-track { margin-top: 4px; height: 12px; border-radius: 8px; overflow: hidden; background: #241e18; border: 2px solid #e4d3b4; }",
      ".protect-fill { height: 100%; width: 0%; background: #c4893a; }"
    ].join("");
    document.head.appendChild(style);
  }
  const root = document.createElement("div");
  root.className = "protect-bar";
  const top = document.createElement("div");
  top.className = "protect-top";
  const name = document.createElement("span");
  name.textContent = options.label || "Protected";
  const num = document.createElement("span");
  const track = document.createElement("div");
  track.className = "protect-track";
  const fill = document.createElement("div");
  fill.className = "protect-fill";
  top.append(name, num);
  track.append(fill);
  root.append(top, track);
  parent.append(root);
  if (options.color) fill.style.background = options.color;
  function set(percent) {
    const p = Math.max(0, Math.min(100, Math.round(Number(percent) || 0)));
    fill.style.width = p + "%";
    num.textContent = p + "%";
  }
  set(options.value ?? 0);
  return { root, set };
}
