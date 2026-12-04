import { bindStrikePress } from "../knight-strike.js";
import { loadArt, createSheetRig, stepRig } from "./art.js";
import { createInput } from "./input.js";
import { createSession } from "./session.js";
import { createStage } from "./stage.js";
import { createView, fitView } from "./view.js";
import { hudBottom } from "./hud.js";
import { drawWorld } from "./scene.js";
import { createWorld, setDepth } from "./world.js";

const byId = (id) => document.getElementById(id);
const canvas = byId("view");
const storyCanvas = byId("story-art");
const ctx = canvas.getContext("2d", { alpha: false });
const storyCtx = storyCanvas.getContext("2d", { alpha: false });
const play = { view: createView(), stage: createStage(), fit: "" };
const story = { view: createView(), stage: createStage(), fit: "", world: null };

function fitCanvas(target, canvasEl, top) {
  const box = canvasEl.getBoundingClientRect();
  const key = box.width + "x" + box.height + "@" + top + "/" + window.devicePixelRatio;
  if (box.width < 2 || box.height < 2 || key === target.fit) return false;
  target.fit = key;
  fitView(target.view, canvasEl, top);
  target.stage.rebuild(target.view);
  return true;
}

function makeStoryWorld(art, view) {
  const lion = (sheet, x, flip, shadow) => ({ type: "lion", x, y: view.depth * 0.62, flip, shadow, rig: createSheetRig(sheet) });
  return {
    knight: null,
    daniel: { type: "daniel", x: 0, y: view.depth * 0.5, rise: 0, flinch: 0 },
    lions: [lion(art.sheets.lion, -1.55, false, 0.75), lion(art.sheets.lioness, 1.6, true, 0.62)],
    spirits: [], wisps: [], archer: null, arrow: null, drawList: [],
  };
}

async function boot() {
  const art = await loadArt();
  const world = createWorld(art);
  const startButton = byId("continue-story");
  let session = null;

  const layout = (screen) => {
    if (screen === "story") {
      if (fitCanvas(story, storyCanvas, 0) || !story.world) story.world = makeStoryWorld(art, story.view);
    } else if (fitCanvas(play, canvas, hudBottom(canvas))) setDepth(world, play.view.depth);
  };

  const input = createInput({
    stick: byId("stick"), knob: byId("stick-knob"), strikeButton: byId("strike"), shieldButton: byId("shield"),
    live: () => session.session.screen === "fight",
    pressStrike: () => session.strikeBuffer.press(),
  });
  session = createSession(world, input, layout);
  bindStrikePress(byId("strike"), session.strikeBuffer, () => session.session.screen === "fight");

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

  const params = new URLSearchParams(location.search);
  if (params.get("skip") === "1") {
    session.session.taught = true;
    session.setScreen("fight");
  } else session.setScreen("story");
  startButton.disabled = false;
  window.den = { world, view: play.view, session: session.session };

  let last = performance.now();
  function frame(now) {
    const dt = Math.max(0, Math.min((now - last) / 1000, 1 / 20));
    last = now;
    if (session.session.screen === "story") {
      for (const lion of story.world.lions) stepRig(lion.rig, lion.x, lion.y, dt, false, false);
      drawWorld(storyCtx, story.view, story.stage, art, story.world, now);
    } else {
      session.update(dt);
      drawWorld(ctx, play.view, play.stage, art, world, now);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

boot();
