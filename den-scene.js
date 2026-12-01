import * as THREE from "three";

const PIT = 8.2;
const WALK = 5.1;
const DANIEL_KEEP = 1.45;
const KNIGHT_R = 0.46;
const SPEED = 3.35;
const TOUCH = 1.2;
const SWORD = 1.75;

function metal(color, roughness, metalness, emissive, emissiveIntensity) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness,
    emissive: emissive ?? 0x000000,
    emissiveIntensity: emissiveIntensity ?? 1,
  });
}

function part(geo, material) {
  return new THREE.Mesh(geo, material);
}

function yawOf(x, z) {
  return Math.atan2(-x, -z);
}

function approach(current, desired, dt, rate) {
  const delta = Math.atan2(Math.sin(desired - current), Math.cos(desired - current));
  return current + delta * Math.min(1, dt * rate);
}

function makeKnight() {
  const root = new THREE.Group();
  const steel = metal(0xb7c2cc, 0.38, 0.62);
  const gold = metal(0xe0b44a, 0.32, 0.72, 0x6a4a12, 0.25);
  const cloth = metal(0x2a4f9a, 0.72, 0.08);
  const capeMat = metal(0x2456b0, 0.7, 0.05);
  const skin = metal(0xf0c9a0, 0.72, 0);
  const hairMat = metal(0xd5dde6, 0.48, 0.08);
  const leather = metal(0x5c4030, 0.82, 0.02);
  const bootMat = metal(0x3a2a22, 0.7, 0.08);

  const legs = new THREE.Group();
  legs.position.y = 0.78;
  function leg(side) {
    const g = new THREE.Group();
    g.position.x = side * 0.13;
    const thigh = part(new THREE.CapsuleGeometry(0.09, 0.18, 4, 8), leather);
    thigh.position.y = -0.16;
    const shin = part(new THREE.CapsuleGeometry(0.07, 0.16, 4, 8), steel);
    shin.position.y = -0.4;
    const boot = part(new THREE.BoxGeometry(0.14, 0.09, 0.22), bootMat);
    boot.position.set(0, -0.54, 0.02);
    g.add(thigh, shin, boot);
    return g;
  }
  const legL = leg(-1);
  const legR = leg(1);
  legs.add(legL, legR);

  const body = new THREE.Group();
  body.position.y = 0.78;
  const pelvis = part(new THREE.BoxGeometry(0.4, 0.18, 0.26), leather);
  const torso = part(new THREE.BoxGeometry(0.52, 0.4, 0.3), steel);
  torso.position.y = 0.3;
  const belt = part(new THREE.BoxGeometry(0.54, 0.08, 0.32), gold);
  belt.position.y = 0.08;
  const scarf = part(new THREE.BoxGeometry(0.34, 0.12, 0.18), cloth);
  scarf.position.set(0, 0.5, 0.02);
  const cape = part(new THREE.PlaneGeometry(0.46, 0.62), capeMat);
  cape.material.side = THREE.DoubleSide;
  cape.position.set(0, 0.22, 0.22);
  cape.rotation.x = 0.28;
  const pauldronL = part(new THREE.SphereGeometry(0.12, 10, 8), steel);
  pauldronL.scale.set(1.3, 0.7, 1);
  pauldronL.position.set(-0.3, 0.5, 0);
  const pauldronR = pauldronL.clone();
  pauldronR.position.x = 0.3;

  const head = part(new THREE.SphereGeometry(0.26, 18, 14), skin);
  head.position.y = 0.78;
  head.scale.set(1, 1.05, 0.92);
  const hair = part(new THREE.SphereGeometry(0.28, 16, 12), hairMat);
  hair.position.y = 0.86;
  hair.scale.set(1.08, 0.7, 1.02);
  const bangs = part(new THREE.SphereGeometry(0.16, 12, 8), hairMat);
  bangs.position.set(0, 0.76, -0.16);
  bangs.scale.set(1.35, 0.5, 0.55);
  function eye(x) {
    const e = part(new THREE.SphereGeometry(0.045, 10, 8), metal(0x2f74d0, 0.25, 0.1, 0x1a3a70, 0.45));
    e.position.set(x, 0.78, -0.2);
    return e;
  }

  function arm(side) {
    const g = new THREE.Group();
    g.position.set(side * 0.34, 0.46, 0);
    const upper = part(new THREE.CapsuleGeometry(0.075, 0.16, 4, 8), steel);
    upper.position.y = -0.14;
    const lower = new THREE.Group();
    lower.position.y = -0.3;
    const forearm = part(new THREE.CapsuleGeometry(0.06, 0.14, 4, 8), steel);
    forearm.position.y = -0.12;
    lower.add(forearm);
    g.add(upper, lower);
    g.userData.lower = lower;
    return g;
  }
  const armL = arm(-1);
  const armR = arm(1);

  const sword = new THREE.Group();
  const blade = part(new THREE.BoxGeometry(0.055, 0.78, 0.02), metal(0xf6e7a8, 0.22, 0.8, 0xf2d48a, 0.55));
  blade.position.y = 0.46;
  const cross = part(new THREE.BoxGeometry(0.24, 0.045, 0.06), gold);
  const grip = part(new THREE.CylinderGeometry(0.028, 0.03, 0.16, 8), leather);
  grip.position.y = -0.1;
  sword.add(blade, cross, grip);
  sword.position.set(0, -0.22, -0.02);
  armR.userData.lower.add(sword);

  const shield = new THREE.Group();
  const plate = part(new THREE.CylinderGeometry(0.3, 0.3, 0.06, 24), cloth);
  plate.rotation.x = Math.PI / 2;
  const rim = part(new THREE.TorusGeometry(0.3, 0.028, 8, 24), gold);
  rim.rotation.x = Math.PI / 2;
  const starV = part(new THREE.BoxGeometry(0.07, 0.32, 0.02), metal(0xf2d48a, 0.3, 0.6, 0xf2d48a, 0.5));
  const starH = part(new THREE.BoxGeometry(0.32, 0.07, 0.02), metal(0xf2d48a, 0.3, 0.6, 0xf2d48a, 0.5));
  starV.position.z = -0.045;
  starH.position.z = -0.045;
  shield.add(plate, rim, starV, starH);
  shield.position.set(-0.16, -0.18, -0.16);
  shield.scale.set(0.82, 0.82, 0.82);
  armL.userData.lower.add(shield);

  body.add(pelvis, torso, belt, scarf, cape, pauldronL, pauldronR, head, hair, bangs, eye(-0.09), eye(0.09), armL, armR);
  root.add(legs, body);
  root.userData.rig = { legL, legR, armL, armR, cape, body };
  return root;
}

function cutout(url, height) {
  const group = new THREE.Group();
  const tex = new THREE.TextureLoader().load(url, (loaded) => {
    const image = loaded.image;
    if (!image || !image.width) return;
    const aspect = image.width / image.height;
    plane.scale.set(height * aspect, height, 1);
    plane.position.y = height * 0.5;
  });
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    alphaTest: 0.18,
    side: THREE.DoubleSide,
    depthWrite: true,
  });
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
  plane.position.y = height * 0.5;
  plane.scale.set(height * 0.72, height, 1);
  group.add(plane);
  return group;
}

function buildRoom(scene) {
  const loader = new THREE.TextureLoader();
  const flagstone = loader.load("assets/concept/parts/flagstone.jpg");
  flagstone.colorSpace = THREE.SRGBColorSpace;
  flagstone.wrapS = THREE.RepeatWrapping;
  flagstone.wrapT = THREE.RepeatWrapping;
  flagstone.repeat.set(4, 4);

  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(PIT, 64),
    new THREE.MeshStandardMaterial({ map: flagstone, color: 0xd9c7ae, roughness: 0.92, metalness: 0.02 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0.02;
  scene.add(floor);

  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(PIT - 0.08, 0.22, 10, 64),
    metal(0x6e6256, 0.84, 0.08)
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.16;
  scene.add(rim);

  const wall = new THREE.Mesh(
    new THREE.CylinderGeometry(PIT + 0.15, PIT + 1.15, 3.2, 48, 1, true),
    new THREE.MeshStandardMaterial({ color: 0x4a4036, roughness: 0.95, metalness: 0, side: THREE.DoubleSide })
  );
  wall.position.y = 1.7;
  scene.add(wall);

  const lip = new THREE.Mesh(
    new THREE.TorusGeometry(PIT + 1.15, 0.28, 8, 48),
    metal(0x4a4036, 0.9, 0.04)
  );
  lip.rotation.x = Math.PI / 2;
  lip.position.y = 3.45;
  scene.add(lip);

  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(18, 32),
    new THREE.MeshStandardMaterial({ color: 0x161310, roughness: 1 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.04;
  scene.add(ground);
}

function keepKnightOut(x, z) {
  let nx = x;
  let nz = z;
  const center = Math.hypot(nx, nz);
  const inner = DANIEL_KEEP + KNIGHT_R;
  if (center < inner) {
    const scale = inner / (center || 1);
    nx *= scale;
    nz *= scale;
  }
  const wall = WALK;
  const outer = Math.hypot(nx, nz);
  if (outer > wall) {
    nx *= wall / outer;
    nz *= wall / outer;
  }
  return { x: nx, z: nz };
}

/**
 * @param {HTMLCanvasElement} canvas
 */
export function createDen(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x100e0c);
  scene.fog = new THREE.Fog(0x2a241c, 14, 28);
  const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 80);

  const hemi = new THREE.HemisphereLight(0xfff0d4, 0x3a3028, 1.15);
  const key = new THREE.DirectionalLight(0xffe0b0, 1.8);
  key.position.set(-4, 9, 3);
  scene.add(new THREE.AmbientLight(0xfff2dc, 0.45));
  const fill = new THREE.PointLight(0xe39b4a, 8, 16);
  fill.position.set(0, 3.4, 0.4);
  scene.add(hemi, key, fill);
  buildRoom(scene);

  const knight = makeKnight();
  scene.add(knight);
  const rig = knight.userData.rig;

  const daniel = cutout("assets/concept/daniel-watch.png", 1.9);
  daniel.position.y = 0;
  scene.add(daniel);

  const lions = [0.4, 2.45, 4.35].map((angle, index) => {
    const mesh = cutout("assets/concept/lion-calm.png", 0.92);
    const home = { x: Math.cos(angle) * 2.55, z: Math.sin(angle) * 2.55 };
    mesh.position.set(home.x, 0.05, home.z);
    scene.add(mesh);
    return {
      mesh,
      home,
      ox: 0,
      oz: 0,
      mode: "calm",
      swipe: 0,
      cool: index * 0.2,
      hit: false,
      phase: index * 1.3,
    };
  });

  const cam = new THREE.Vector3(0, 4.6, 8);
  const look = new THREE.Vector3(0, 1, 2);
  let yaw = 0;
  let camYaw = 0;
  let walk = 0;
  let swing = 0;
  let blocking = false;
  let clock = 0;
  /** @type {"fight" | "win" | "lose"} */
  let phase = "fight";

  function resize(width, height) {
    if (width < 2 || height < 2) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  function reset() {
    yaw = 0;
    camYaw = 0;
    walk = 0;
    swing = 0;
    blocking = false;
    phase = "fight";
    knight.position.set(0, 0, 4.15);
    knight.rotation.set(0, 0, 0);
    for (const lion of lions) {
      lion.ox = 0;
      lion.oz = 0;
      lion.mode = "calm";
      lion.swipe = 0;
      lion.cool = 0;
      lion.hit = false;
      lion.mesh.position.set(lion.home.x, 0.05, lion.home.z);
      lion.mesh.rotation.set(0, 0, 0);
    }
  }

  function poseKnight(dt, moving) {
    const bob = moving ? Math.abs(Math.sin(walk * 2)) * 0.06 : Math.sin(clock * 1.6) * 0.015;
    knight.position.y = bob;
    const step = moving ? Math.sin(walk) : Math.sin(clock * 1.4) * 0.08;
    rig.legL.rotation.x = step * 0.7;
    rig.legR.rotation.x = -step * 0.7;
    const armSwing = moving ? -step * 0.45 : Math.sin(clock * 1.2) * 0.06;
    const strikeU = swing > 0 ? Math.sin((1 - swing / 0.42) * Math.PI) : 0;
    rig.armR.rotation.x = -0.35 + armSwing - strikeU * 1.7;
    rig.armR.rotation.z = -0.15 - strikeU * 0.35;
    if (blocking) {
      rig.armL.rotation.x = -1.25;
      rig.armL.rotation.z = 0.35;
    } else {
      rig.armL.rotation.x = -0.3 - armSwing;
      rig.armL.rotation.z = 0.2;
    }
    rig.cape.rotation.x = 0.18 + (moving ? Math.sin(walk) * 0.08 : 0) + (blocking ? 0.05 : 0);
    if (phase === "lose") {
      knight.rotation.z = THREE.MathUtils.lerp(knight.rotation.z, 0.7, Math.min(1, dt * 3));
      knight.position.y = THREE.MathUtils.lerp(knight.position.y, 0.15, Math.min(1, dt * 3));
    } else {
      knight.rotation.z = THREE.MathUtils.lerp(knight.rotation.z, 0, Math.min(1, dt * 6));
    }
  }

  function faceCutout(mesh, extraYaw) {
    mesh.rotation.y = Math.atan2(camera.position.x - mesh.position.x, camera.position.z - mesh.position.z) + extraYaw;
  }

  /**
   * @param {number} dt
   * @param {{ forward: number, strafe: number, strike: boolean, block: boolean }} input
   * @param {{ harm: boolean }} options
   */
  function step(dt, input, options) {
    clock += dt;
    if (swing > 0) swing = Math.max(0, swing - dt);
    if (input.strike && swing <= 0) swing = 0.42;
    blocking = input.block && phase === "fight";

    const forward = new THREE.Vector3(-Math.sin(camYaw), 0, -Math.cos(camYaw));
    const right = new THREE.Vector3(Math.cos(camYaw), 0, -Math.sin(camYaw));
    const move = new THREE.Vector3();
    if (phase === "fight") {
      move.addScaledVector(forward, input.forward);
      move.addScaledVector(right, input.strafe);
    }
    const moving = move.lengthSq() > 0.01 && phase === "fight";
    if (moving) {
      move.normalize().multiplyScalar(SPEED * dt * Math.min(1, Math.hypot(input.forward, input.strafe)));
      const next = keepKnightOut(knight.position.x + move.x, knight.position.z + move.z);
      knight.position.x = next.x;
      knight.position.z = next.z;
      yaw = approach(yaw, yawOf(move.x, move.z), dt, 10);
      walk += dt * 8;
    }
    knight.rotation.y = yaw;
    poseKnight(dt, moving);

    const breath = Math.sin(clock * 1.5);
    daniel.position.y = breath * 0.02;
    daniel.scale.y = 1 + breath * 0.012;
    faceCutout(daniel, Math.sin(clock * 0.7) * 0.06);

    let wounds = 0;
    let blocks = 0;
    const kx = knight.position.x;
    const kz = knight.position.z;
    const face = new THREE.Vector2(-Math.sin(yaw), -Math.cos(yaw));
    const swordHot = swing > 0.12 && swing < 0.34;

    for (const lion of lions) {
      lion.ox *= Math.max(0, 1 - dt * 1.8);
      lion.oz *= Math.max(0, 1 - dt * 1.8);
      if (lion.cool > 0) lion.cool -= dt;
      const hx = lion.home.x + lion.ox;
      const hz = lion.home.z + lion.oz;
      if (lion.mode === "calm" && phase === "fight" && lion.cool <= 0) {
        const dist = Math.hypot(kx - hx, kz - hz);
        if (dist < TOUCH) {
          lion.mode = "swipe";
          lion.swipe = 0;
          lion.hit = false;
        }
      }
      let lunge = 0;
      if (lion.mode === "swipe") {
        lion.swipe += dt;
        const u = lion.swipe / 0.5;
        lunge = u < 1 ? Math.sin(u * Math.PI) : 0;
        if (!lion.hit && lion.swipe > 0.18) {
          lion.hit = true;
          const lx = hx;
          const lz = hz;
          const dist = Math.hypot(kx - lx, kz - lz);
          if (dist < TOUCH + 0.25) {
            const aim = new THREE.Vector2(lx - kx, lz - kz);
            const len = aim.length() || 1;
            const dot = (aim.x / len) * face.x + (aim.y / len) * face.y;
            if (blocking && dot > 0.25) blocks += 1;
            else if (options.harm) wounds += 1;
          }
        }
        if (lion.swipe >= 0.62) {
          lion.mode = "calm";
          lion.cool = 0.85;
        }
      }
      const toKnight = Math.hypot(kx - hx, kz - hz) || 1;
      const px = hx + ((kx - hx) / toKnight) * lunge * 0.55;
      const pz = hz + ((kz - hz) / toKnight) * lunge * 0.55;
      lion.mesh.position.set(px, 0.05 + Math.sin(clock * 1.3 + lion.phase) * 0.02, pz);
      lion.mesh.rotation.x = lunge * 0.55;
      const sway = Math.sin(clock * 0.8 + lion.phase) * 0.05;
      faceCutout(lion.mesh, sway);
      const chest = 1 + Math.sin(clock * 1.4 + lion.phase) * 0.03;
      lion.mesh.scale.y = chest;

      if (swordHot && phase === "fight") {
        const dx = lion.mesh.position.x - kx;
        const dz = lion.mesh.position.z - kz;
        const dist = Math.hypot(dx, dz);
        const dot = dist > 0.001 ? (dx / dist) * face.x + (dz / dist) * face.y : 0;
        if (dist < SWORD && dot > 0.45 && !lion.mesh.userData.pushed) {
          lion.mesh.userData.pushed = true;
          const away = dist > 0.001 ? dist : 1;
          lion.ox += (dx / away) * 0.85;
          lion.oz += (dz / away) * 0.85;
        }
      }
      if (!swordHot) lion.mesh.userData.pushed = false;
    }

    return { wounds, blocks };
  }

  function setPhase(next) {
    switch (next) {
      case "fight":
      case "win":
      case "lose":
        phase = next;
        return;
      default: {
        const unexpected = next;
        throw new Error("Unknown den phase " + unexpected);
      }
    }
  }

  function render() {
    const behind = new THREE.Vector3(Math.sin(camYaw), 0, Math.cos(camYaw));
    const focus = new THREE.Vector3(knight.position.x, 0.9, knight.position.z);
    const want = focus.clone().addScaledVector(behind, 3.7);
    want.y = 2.9;
    const maxCam = PIT - 0.85;
    const camRadius = Math.hypot(want.x, want.z);
    if (camRadius > maxCam) {
      want.x *= maxCam / camRadius;
      want.z *= maxCam / camRadius;
    }
    const ahead = focus.clone().lerp(new THREE.Vector3(0, 1.35, 0), 0.5);
    ahead.y = 1.45;
    const follow = phase === "fight" ? 0.12 : 0.05;
    cam.lerp(want, follow);
    look.lerp(ahead, follow);
    camYaw = approach(camYaw, yaw, 0.016, 6);
    camera.position.copy(cam);
    camera.lookAt(look);
    if (phase === "win") {
      hemi.intensity = THREE.MathUtils.lerp(hemi.intensity, 1.35, 0.04);
      hemi.color.lerp(new THREE.Color(0xffe0b0), 0.04);
      scene.fog.color.lerp(new THREE.Color(0x6a5340), 0.04);
    }
    renderer.render(scene, camera);
  }

  function snapshot() {
    return {
      x: knight.position.x,
      z: knight.position.z,
      yaw,
      swing,
      blocking,
      lions: lions.map((lion) => ({
        mode: lion.mode,
        x: lion.mesh.position.x,
        z: lion.mesh.position.z,
      })),
    };
  }

  reset();
  return { resize, reset, step, render, setPhase, snapshot };
}
