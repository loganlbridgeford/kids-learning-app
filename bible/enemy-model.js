import BOUNDS from "./enemy-bounds.json" with { type: "json" };
import { ALLIES, CAST, METER, ONCE, clipName, enemyUrl } from "./enemy-registry.js";

const CLEAR = 0.01;
const PROP_CLEAR = 0.02;
const BLEND_PAD = 0.02;
const FADE = 0.16;
const TURN_RATE = 2.4;
const CRIMSON = [1, 0.2, 0.14];
const HOLD = new Set(["draw", "defeat"]);
const RANK = { defeat: 4, hit: 3, attack: 2, slam: 2, draw: 2, release: 2, roar: 2, turn_left: 1, turn_right: 1 };

export function repairTurns(clips, bone) {
  for (const clip of clips) {
    if (!/^turn_/.test(clip.name)) continue;
    const track = clip.tracks.find((t) => t.name === bone + ".quaternion");
    const v = track ? track.values : [];
    for (let i = 0; i < v.length; i += 4) [v[i + 1], v[i + 2]] = [v[i + 2], -v[i + 1]];
  }
}

export function clipLift(key, clip) {
  const b = BOUNDS[key]?.clips[clip];
  return Math.max(0, CLEAR - (b?.minY ?? CLEAR), PROP_CLEAR - (b?.propMinY ?? PROP_CLEAR));
}

export function bladeTip(THREE, root, spec) {
  const bone = spec.weapon && root.getObjectByName(THREE.PropertyBinding.sanitizeNodeName(spec.weapon));
  if (!bone) return null;
  const local = new THREE.Vector3(0, 0.6, 0);
  let blade = null;
  if (spec.blade) root.getObjectByName(spec.blade)?.traverse((o) => { if (o.isMesh && !blade) blade = o; });
  if (blade) {
    root.updateMatrixWorld(true);
    const origin = bone.getWorldPosition(new THREE.Vector3());
    const pos = blade.geometry.attributes.position;
    const v = new THREE.Vector3();
    let best = -1;
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      if (blade.isSkinnedMesh) blade.applyBoneTransform(i, v);
      v.applyMatrix4(blade.matrixWorld);
      const d = v.distanceToSquared(origin);
      if (d > best) { best = d; local.copy(v); }
    }
    bone.worldToLocal(local);
  }
  return { bone, local };
}

function storybook(THREE, mat, { roughness, metalness, emissiveLift }) {
  if (mat.map) mat.map.colorSpace = THREE.SRGBColorSpace;
  if ("roughness" in mat) mat.roughness = roughness;
  if ("metalness" in mat) mat.metalness = metalness;
  if (emissiveLift && mat.map && mat.emissive) {
    mat.emissive.setScalar(emissiveLift);
    mat.emissiveMap = mat.map;
    mat.emissiveIntensity = 1;
  }
}

function angDiff(a, b) {
  return Math.atan2(Math.sin(a - b), Math.cos(a - b));
}

export function enemyKit(THREE, load, clone) {
  const assets = new Map();

  function turnYaws(scene, clips) {
    const head = scene.getObjectByName("Head");
    const out = {};
    if (!head) return out;
    const mixer = new THREE.AnimationMixer(scene);
    const q = new THREE.Quaternion();
    const rest = new THREE.Quaternion();
    const f = new THREE.Vector3();
    for (const clip of clips.filter((c) => /^turn_/.test(c.name))) {
      const action = mixer.clipAction(clip).play();
      const yaws = [];
      for (let i = 0; i <= 16; i++) {
        action.time = (clip.duration * i) / 16;
        mixer.update(0);
        scene.updateMatrixWorld(true);
        head.getWorldQuaternion(q);
        if (!i) rest.copy(q).invert();
        f.set(0, 0, 1).applyQuaternion(q.multiply(rest));
        yaws.push(Math.atan2(f.x, f.z));
      }
      for (let i = 1; i < yaws.length; i++) yaws[i] = yaws[i - 1] + angDiff(yaws[i], yaws[i - 1]);
      out[clip.name] = yaws;
      action.stop();
    }
    mixer.uncacheRoot(scene);
    return out;
  }

  function asset(key) {
    if (!assets.has(key)) {
      assets.set(key, load(enemyUrl(key)).then((gltf) => {
        if (CAST[key].rolledTurns) repairTurns(gltf.animations, CAST[key].rolledTurns);
        return { scene: gltf.scene, clips: gltf.animations, turns: turnYaws(gltf.scene, gltf.animations) };
      }));
    }
    return assets.get(key);
  }

  return function mount(key, { scale = 1 } = {}) {
    const size = METER * scale;
    const enemy = !ALLIES[key];
    const look = CAST[key].mat;
    const model = new THREE.Group();
    if (enemy) model.userData.enemy = true;
    const inner = new THREE.Group();
    inner.scale.setScalar(size);
    model.add(inner);
    const actions = new Map();
    const mats = [];
    let mixer = null;
    let turns = {};
    let base = "idle";
    let shot = "";
    let playing = "";
    let lastYaw = null;
    let flashK = 0;
    let fadeU = 1;
    let dieT = 0;

    const handle = {
      model,
      ready: false,
      height: CAST[key].meters * size,
      radius: CAST[key].radius * size,
      speed: (CAST[key].stride ?? 0) * size,
      strike: BOUNDS[key]?.clips[clipName(key, "attack")]?.strike ?? 0,
      get role() { return shot || base; },
      has: (role) => actions.has(role),
      weight: (role) => (actions.get(role)?.isRunning() ? actions.get(role).getEffectiveWeight() : 0),
      play,
      rate,
      scrub,
      tick,
      flash,
      fade,
      reset
    };

    function start(role, fade) {
      playing = role;
      const next = actions.get(role);
      next.reset();
      next.setLoop(ONCE.has(role) ? THREE.LoopOnce : THREE.LoopRepeat, Infinity);
      next.clampWhenFinished = ONCE.has(role);
      next.paused = false;
      for (const [name, a] of actions) if (name !== role && a.isRunning()) a.fadeOut(fade);
      next.fadeIn(fade).play();
    }

    function play(role, fade = FADE) {
      if (!ONCE.has(role)) {
        if (mixer && !actions.has(role)) return false;
        base = role;
        if (shot === "draw") shot = "";
        if (!mixer || shot || playing === role) return false;
        start(role, fade);
        return true;
      }
      if (!mixer || !actions.has(role) || role === shot || (RANK[shot] || 0) > RANK[role]) return false;
      shot = role;
      dieT = 0;
      start(role, fade);
      return true;
    }

    function reset() {
      shot = "";
      fade(1);
      if (mixer && actions.has("idle")) start((base = "idle"), 0.2);
    }

    function rate(role, k) {
      actions.get(role)?.setEffectiveTimeScale(k);
    }

    function scrub(role, t, run = false) {
      if (!mixer || !actions.has(role)) return;
      if (shot !== role) play(role, 0.1);
      const a = actions.get(role);
      a.time = Math.min(t, a.getClip().duration);
      a.paused = !run;
    }

    function tick(dt) {
      if (!mixer || dt <= 0) return;
      const yaw = model.rotation.y;
      const rate = lastYaw == null ? 0 : angDiff(yaw, lastYaw) / dt;
      lastYaw = yaw;
      if (!shot && Math.abs(rate) > TURN_RATE) play(rate > 0 ? "turn_left" : "turn_right", 0.2);
      mixer.update(dt);
      if (shot === "defeat") {
        dieT += dt;
        fade(Math.min(1, Math.max(0, (actions.get(shot).getClip().duration - dieT) / 0.5)));
      }
      if (shot && !HOLD.has(shot)) {
        const a = actions.get(shot);
        if (!a.paused && a.time >= a.getClip().duration - FADE) {
          shot = "";
          start(base, FADE);
        }
      }
      let w = 0;
      let top = 0;
      let lift = 0;
      let twist = 0;
      for (const [role, a] of actions) {
        const k = a.isScheduled() ? a.getEffectiveWeight() : 0;
        if (k <= 0) continue;
        const name = a.getClip().name;
        w += k;
        top = Math.max(top, k);
        lift += k * clipLift(key, name);
        const yaws = turns[name];
        if (yaws) {
          const u = (Math.min(a.time, a.getClip().duration) / a.getClip().duration) * 16;
          const i = Math.min(15, Math.floor(u));
          twist += k * (yaws[i] + (yaws[i + 1] - yaws[i]) * (u - i));
        }
      }
      inner.position.y = w > 0 ? (lift / w + BLEND_PAD * 2 * (1 - top / w)) * size : 0;
      inner.rotation.y = -twist;
    }

    function flash(k) {
      if (k === flashK) return;
      flashK = k;
      paint();
    }

    function fade(u) {
      if (u === fadeU) return;
      fadeU = u;
      paint();
    }

    function paint() {
      for (const m of mats) {
        m.mat.color.copy(m.color).multiplyScalar(1 + 3 * flashK);
        m.mat.emissiveIntensity = m.glow * (1 + 2 * flashK);
        m.mat.opacity = m.opacity * fadeU;
        if (m.mat.transparent !== (m.transparent || fadeU < 1)) {
          m.mat.transparent = m.transparent || fadeU < 1;
          m.mat.depthWrite = m.depthWrite && fadeU >= 1;
          m.mat.needsUpdate = true;
        }
      }
    }

    handle.loaded = asset(key).then((a) => {
      const root = clone(a.scene);
      const copies = new Map();
      root.traverse((o) => {
        if (!o.isMesh) return;
        if (enemy) o.userData.enemy = true;
        o.castShadow = true;
        o.receiveShadow = !!look;
        o.frustumCulled = false;
        o.material = copies.get(o.material) || copies.set(o.material, o.material.clone()).get(o.material);
      });
      for (const mat of copies.values()) {
        if (enemy && mat.emissive) mat.emissive.multiply(new THREE.Color(...CRIMSON));
        if (look) storybook(THREE, mat, look);
        mats.push({ mat, color: mat.color.clone(), glow: mat.emissiveIntensity, opacity: mat.opacity, transparent: mat.transparent, depthWrite: mat.depthWrite });
      }
      inner.add(root);
      mixer = new THREE.AnimationMixer(root);
      const roleOf = Object.fromEntries(Object.entries(CAST[key].clips).map(([role, clip]) => [clip, role]));
      for (const clip of a.clips) {
        const role = roleOf[clip.name] ?? clip.name;
        if (!actions.has(role)) actions.set(role, mixer.clipAction(clip));
      }
      turns = a.turns;
      handle.ready = true;
      if (!actions.has(base)) base = "idle";
      if (actions.has(base)) start(base, 0);
      paint();
      return handle;
    }).catch((err) => {
      console.warn("enemy model " + key + " stays procedural:", err.message);
      return handle;
    });

    return handle;
  };
}
