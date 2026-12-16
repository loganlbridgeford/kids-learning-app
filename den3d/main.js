import { ARCHERS, SHADOW_WISP_ROSTER } from "../den/config.js";
import { startShell } from "../den/shell.js";
import { createWorld, setDepth } from "../den/world.js";
import { ROOM_DEPTH } from "./room.js";
import { createDenView } from "./view.js";

const byId = (id) => document.getElementById(id);

async function boot() {
  byId("app").dataset.view = "room";
  const world = createWorld();
  world.roster = SHADOW_WISP_ROSTER;
  world.archerCap = ARCHERS.maxAlive;
  setDepth(world, ROOM_DEPTH);
  const den = await createDenView(world, byId("view"), byId("stage"));
  startShell({ world, actors: den.actors, layout: den.layout, frame: den.frame });
}

boot();
