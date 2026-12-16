const CLIPS = ["idle", "walk", "attack", "hit"];

function knownClip(name) {
  switch (name) {
    case "idle":
    case "walk":
    case "attack":
    case "hit":
      return name;
    default: {
      const unknown = name;
      throw new Error("Unknown clip " + unknown);
    }
  }
}

export function createClipPlayer(clips) {
  for (const name of CLIPS) {
    if (!clips[name] || clips[name].frames < 1) {
      throw new Error("Clip " + name + " needs at least one frame");
    }
  }
  let name = "idle";
  let frame = 0;
  let acc = 0;
  let stride = 0;
  let held = false;

  function play(next) {
    const clipName = knownClip(next);
    if (clipName === name) return;
    name = clipName;
    frame = 0;
    acc = 0;
    held = false;
  }

  function restart(next) {
    name = "idle";
    frame = 0;
    acc = 0;
    held = false;
    play(next);
  }

  function finish(distance) {
    play(distance > 0.002 ? "walk" : "idle");
  }

  return {
    play,
    restart,
    tick({ dt, distance, attack, hit }) {
      const moved = distance > 0.002;
      if (hit && name !== "hit") play("hit");
      else if (attack && name !== "attack" && name !== "hit") play("attack");

      const clip = clips[name];
      if ((name === "attack" || name === "hit") && clip.holdFrame != null) {
        frame = clip.holdFrame;
        return;
      }
      if (name === "attack" && clip.beats) {
        acc += dt;
        const beats = clip.beats;
        let next = 0;
        while (next < beats.length - 1 && acc >= beats[next + 1]) next += 1;
        frame = next;
        if (next === beats.length - 1 && acc >= beats[next] + 0.04) finish(distance);
        return;
      }
      if (name === "attack" || name === "hit") {
        acc += dt;
        const windupFrames = name === "attack" ? (clip.windupFrames || 0) : 0;
        if (windupFrames > 0 && !held && frame < 1) {
          if (acc < 0.12) return;
          acc -= 0.12;
          held = true;
        }
        const spf = 1 / (clip.fps || 12);
        while (acc >= spf) {
          acc -= spf;
          frame += 1;
          if (frame >= clip.frames) {
            if (clip.loop) {
              frame = 0;
              return;
            }
            frame = clip.frames - 1;
            finish(distance);
            return;
          }
        }
        return;
      }

      if (name === "idle" && moved) play("walk");
      if (name === "walk" && !moved && !attack) play("idle");

      if (name === "walk") {
        const walk = clips.walk;
        const strideLen = walk.stride || 0.9;
        stride += distance;
        const u = (stride / strideLen) % 1;
        frame = Math.min(walk.frames - 1, Math.floor(u * walk.frames));
        return;
      }

      acc += dt;
      const spf = 1 / (clips.idle.fps || 6);
      while (acc >= spf) {
        acc -= spf;
        frame = (frame + 1) % clips.idle.frames;
      }
    },
    pose() {
      const clip = clips[name];
      const windupFrames = clip.windupFrames || 0;
      return {
        name,
        frame,
        row: clip.row,
        frames: clip.frames,
        windup: name === "attack" && frame < windupFrames,
        follow: name === "attack" && frame >= windupFrames
      };
    }
  };
}
