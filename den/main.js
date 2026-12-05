import { loadArt } from "./art.js";
import { createSheetRig, attachRigs, sheetActors, stepRig } from "./sheet.js";
import { startShell } from "./shell.js";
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
  const lion = (x, flip, shadow, scale, phase) => ({ type: "lion", x, y: view.depth * 0.62, flip, shadow, scale, phase, rig: createSheetRig(art.sheets.lion, phase) });
  return {
    knight: null,
    daniel: { type: "daniel", x: 0, y: view.depth * 0.5, rise: 0, flinch: 0 },
    lions: [lion(-1.55, false, 0.75, 1, 0), lion(1.6, true, 0.62, 0.9, 2.1)],
    spirits: [], wisps: [], archer: null, arrow: null,
  };
}

async function boot() {
  const art = await loadArt();
  const world = createWorld();
  attachRigs(world, art);

  const layout = (screen) => {
    if (screen === "story") {
      if (fitCanvas(story, storyCanvas, 0) || !story.world) story.world = makeStoryWorld(art, story.view);
    } else if (fitCanvas(play, canvas, hudBottom(canvas))) setDepth(world, play.view.depth);
  };

  startShell({
    world,
    actors: sheetActors,
    layout,
    frame(screen, dt, now) {
      if (screen === "story") {
        for (const lion of story.world.lions) stepRig(lion.rig, lion.x, lion.y, dt, false, false);
        drawWorld(storyCtx, story.view, story.stage, art, story.world, now);
      } else drawWorld(ctx, play.view, play.stage, art, world, now);
    },
  });
  window.den.view = play.view;
}

boot();
