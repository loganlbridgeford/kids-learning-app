import { AnimationMixer, LoopOnce } from "./vendor/three.min.js";

const BLEND_RATE = 11;

// Every clip keeps a weight that eases toward a target, so poses cross-fade instead of popping.
// One-shot clips restart on demand and hand control back when they finish.
export function createAnimator(root, clips) {
  const mixer = new AnimationMixer(root);
  const tracks = {};
  for (const clip of clips) {
    const action = mixer.clipAction(clip);
    action.enabled = false;
    action.play();
    tracks[clip.name] = { action, duration: clip.duration, weight: 0, target: 0, shot: false };
  }

  return {
    mixer,
    clips: tracks,
    target(name, value, speed) {
      const track = tracks[name];
      track.target = value;
      if (speed !== undefined) track.action.timeScale = speed;
    },
    shot(name, speed) {
      const track = tracks[name];
      track.action.setLoop(LoopOnce, 1);
      track.action.clampWhenFinished = true;
      track.action.reset();
      track.action.timeScale = speed;
      track.shot = true;
      track.target = 1;
    },
    busy() {
      for (const name in tracks) if (tracks[name].shot) return true;
      return false;
    },
    update(dt) {
      const ease = 1 - Math.exp(-BLEND_RATE * dt);
      for (const name in tracks) {
        const track = tracks[name];
        const { action } = track;
        if (track.shot && action.time >= track.duration - 0.03) {
          track.shot = false;
          track.target = 0;
        }
        track.weight += (track.target - track.weight) * ease;
        if (track.weight < 0.002 && track.target === 0) {
          track.weight = 0;
          action.enabled = false;
        } else {
          action.enabled = true;
          action.setEffectiveWeight(track.weight);
        }
      }
      mixer.update(dt);
    },
  };
}
