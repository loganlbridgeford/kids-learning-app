import { drawAirFx, drawGroundFx } from "./fx.js";
import { drawKnight, drawLion } from "./creatures.js";
import { drawArrow, drawDaniel, drawShadow, drawSpirit } from "./figures.js";
import { drawWords } from "./words.js";

function drawActor(ctx, view, art, actor, now) {
  switch (actor.type) {
    case "knight":
      drawKnight(ctx, view, actor, now);
      break;
    case "daniel":
      drawDaniel(ctx, view, art.parts, actor, now);
      break;
    case "lion":
      drawLion(ctx, view, actor, now);
      break;
    case "spirit":
    case "wisp":
    case "archer":
      drawSpirit(ctx, view, art.parts, actor, now);
      break;
    case "arrow":
      drawArrow(ctx, view, actor);
      break;
    default: {
      const unknown = actor.type;
      throw new Error("Unknown actor " + unknown);
    }
  }
}

// The list is nearly sorted from the last frame, so insertion sort is the cheapest way to keep it in order.
function sortByDepth(list) {
  for (let i = 1; i < list.length; i++) {
    const item = list[i];
    let j = i - 1;
    while (j >= 0 && list[j].y > item.y) {
      list[j + 1] = list[j];
      j--;
    }
    list[j + 1] = item;
  }
}

function collect(world) {
  const list = world.drawList;
  list.length = 0;
  if (world.knight) list.push(world.knight);
  list.push(world.daniel, world.lions[0], world.lions[1]);
  for (const foe of world.spirits) list.push(foe);
  for (const foe of world.wisps) list.push(foe);
  if (world.archer) list.push(world.archer);
  if (world.arrow) list.push(world.arrow);
  sortByDepth(list);
  return list;
}

// Layers: stage, ground marks, every shadow, actors sorted back to front by their feet, air effects, floating words.
export function drawWorld(ctx, view, stage, art, world, now) {
  ctx.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
  stage.draw(ctx, view, now);
  drawGroundFx(ctx, view);
  const list = collect(world);
  for (let i = 0; i < list.length; i++) drawShadow(ctx, view, list[i]);
  for (let i = 0; i < list.length; i++) drawActor(ctx, view, art, list[i], now);
  drawAirFx(ctx, view, art.parts);
  drawWords(ctx, view);
}
