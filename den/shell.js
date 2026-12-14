import { bindStrikePress } from "../knight-strike.js";
import { createInput } from "./input.js";
import { createSession } from "./session.js";

const byId = (id) => document.getElementById(id);

// The game shell: controls, screens, rules and the frame loop. A renderer plugs in through
// `layout(screen)`, `actors.step(world, dt)` and `frame(screen, dt, now)`.
export function startShell({ world, actors, layout, frame }) {
  let session = null;
  const input = createInput({
    stick: byId("stick"), knob: byId("stick-knob"), strikeButton: byId("strike"), shieldButton: byId("shield"),
    live: () => session.session.screen === "fight",
    pressStrike: () => session.strikeBuffer.press(),
  });
  session = createSession(world, input, layout, actors);
  bindStrikePress(byId("strike"), session.strikeBuffer, () => session.session.screen === "fight");

  const startButton = byId("continue-story");
  startButton.addEventListener("click", () => session.setScreen("call"));
  byId("continue-call").addEventListener("click", session.beginRise);
  byId("call-ui").addEventListener("click", session.beginRise);
  byId("retry").addEventListener("click", () => session.setScreen("fight"));
  byId("replay-win").addEventListener("click", session.replay);
  byId("replay-lose").addEventListener("click", session.replay);
  window.addEventListener("resize", () => layout(session.session.screen));
  document.addEventListener("touchmove", (e) => {
    if (session.session.screen === "fight") e.preventDefault();
  }, { passive: false });

  if (new URLSearchParams(location.search).get("skip") === "1") {
    session.session.taught = true;
    session.setScreen("fight");
  } else session.setScreen("story");
  startButton.disabled = false;
  window.den = { world, session: session.session };

  let last = performance.now();
  function tick(now) {
    const dt = Math.max(0, Math.min((now - last) / 1000, 1 / 20));
    last = now;
    session.update(dt);
    frame(session.session.screen, dt, now);
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}
