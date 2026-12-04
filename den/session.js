import { createStrikeBuffer } from "../knight-strike.js";
import { WATCH_SECONDS } from "./config.js";
import { tone } from "./audio.js";
import { keepOnFloor, separate } from "./crowd.js";
import { clearFx, updateFx } from "./fx.js";
import { clearWords, updateWords } from "./words.js";
import { updateFoes } from "./foes.js";
import { showLesson, showScreen, syncHud } from "./hud.js";
import { stepRig } from "./sheet.js";
import { updateKnight, startStrike } from "./knight.js";
import { updateLions } from "./lions.js";
import { gatherBodies, resetWatch } from "./world.js";

const RISE_SECONDS = 0.68;
const CROUCH = 0.55;
const FINALE_SECONDS = 0.82;
const LESSON_STEP = 0.28;
const LESSON_SHIELD = 0.32;
const LESSON_SPEED = 0.5;

export function createSession(world, input, layout) {
  const session = {
    screen: "story", lesson: "fight", taught: false,
    elapsed: 0, left: WATCH_SECONDS, riseTime: -1, finale: 0, lessonTime: 0,
  };

  const strikeBuffer = createStrikeBuffer(() => {
    if (session.screen !== "fight") return;
    if (session.lesson === "strike") advanceLesson();
    else if (session.lesson === "fight") tone("strike");
    startStrike(world);
  });

  function setLesson(name) {
    session.lesson = name;
    session.lessonTime = 0;
    showLesson(name);
  }

  function advanceLesson() {
    if (session.lesson === "move") setLesson("strike");
    else if (session.lesson === "strike") setLesson("shield");
    else {
      session.taught = true;
      session.elapsed = 0;
      session.left = WATCH_SECONDS;
      world.spawnIn = 0.45;
      setLesson("fight");
      tone("open");
      return;
    }
    tone("tap");
  }

  function startFight() {
    session.elapsed = 0;
    session.left = WATCH_SECONDS;
    resetWatch(world);
    clearFx();
    clearWords();
    input.reset();
    setLesson(session.taught ? "fight" : "move");
  }

  function setScreen(name) {
    session.screen = name;
    showScreen(name);
    layout(name);
    if (name === "call") {
      resetWatch(world);
      world.knight.rise = CROUCH;
      session.riseTime = -1;
    } else if (name === "fight") startFight();
    else if (name === "win" || name === "lose") {
      session.finale = 0;
      input.reset();
    }
    syncHud(world.daniel, session.left, world.score);
  }

  function endRound(result) {
    world.spirits.length = 0;
    world.wisps.length = 0;
    world.archer = null;
    world.arrow = null;
    tone(result);
    setScreen(result);
  }

  function updateLesson(dt) {
    const { knight } = world;
    const moving = Math.hypot(knight.vx, knight.vy) > LESSON_SPEED;
    const doing = session.lesson === "move" ? moving : session.lesson === "shield" && input.shield;
    session.lessonTime = doing ? session.lessonTime + dt : 0;
    if (session.lessonTime > (session.lesson === "move" ? LESSON_STEP : LESSON_SHIELD)) advanceLesson();
  }

  function updateFight(dt) {
    strikeBuffer.tick(dt);
    updateKnight(world, input, dt);
    if (session.lesson !== "fight") {
      updateLesson(dt);
      return;
    }
    session.elapsed += dt;
    session.left = Math.max(0, WATCH_SECONDS - session.elapsed);
    updateFoes(world, session.elapsed, WATCH_SECONDS, dt);
  }

  function settle(dt) {
    const bodies = gatherBodies(world);
    separate(bodies, dt);
    for (const body of bodies) if (body.type !== "daniel") keepOnFloor(body, world.depth);
    const { knight } = world;
    stepRig(knight.rig, knight.x, knight.y, dt, knight.attackPulse, knight.hitPulse);
    knight.attackPulse = false;
    knight.hitPulse = false;
    for (const lion of world.lions) stepRig(lion.rig, lion.x, lion.y, dt, false, false);
  }

  function update(dt) {
    if (session.screen === "story") return;
    const { knight, daniel } = world;
    if (session.screen === "call" && session.riseTime >= 0) {
      session.riseTime += dt;
      const u = Math.min(1, session.riseTime / RISE_SECONDS);
      knight.rise = CROUCH + (1 - CROUCH) * (1 - (1 - u) * (1 - u));
      if (u >= 1) setScreen("fight");
    }
    gatherBodies(world);
    if (session.screen === "fight") updateFight(dt);
    updateLions(world, dt);
    settle(dt);
    updateFx(dt);
    updateWords(dt);
    world.vitals.tick(dt);
    daniel.flinch = Math.max(0, daniel.flinch - dt * 1.5);
    if (session.screen === "win") {
      session.finale += dt;
      daniel.rise = Math.min(1, session.finale / FINALE_SECONDS);
    }
    if (session.screen !== "fight") return;
    syncHud(daniel, session.left, world.score);
    if (world.vitals.hp <= 0 || daniel.hp <= 0) endRound("lose");
    else if (session.left <= 0) endRound("win");
  }

  return {
    session,
    strikeBuffer,
    update,
    setScreen,
    beginRise() {
      if (session.screen === "call" && session.riseTime < 0) session.riseTime = 0;
    },
    replay() {
      session.taught = false;
      setScreen("story");
    },
  };
}
