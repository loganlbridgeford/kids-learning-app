import {
  AdditiveBlending, BufferAttribute, BufferGeometry, CanvasTexture, CircleGeometry, Color, CylinderGeometry,
  DoubleSide, Group, MathUtils, Mesh, MeshBasicMaterial, PlaneGeometry, PointLight, Points, PointsMaterial,
  RingGeometry, SphereGeometry, Vector3,
} from "./vendor/three.min.js";
import { KNIGHT } from "../den/config.js";
import { RING_LIFE, SMOKE_LIFE, SWIPE_LIFE, TAU, rings, smokes, sparks, swipes } from "../den/fx.js";
import { WORD_LIFE, words } from "../den/words.js";

const PUFFS = 7;
const IMPACT_SPARKS = 18;
const SPARK_COUNT = sparks.length;
const POINT_COUNT = SPARK_COUNT + smokes.length * PUFFS + IMPACT_SPARKS;
const SPARK = new Color(0xf2d48a);
const IMPACT_COL = new Color(0xfff4c2);
const PUFF_COLORS = [new Color(0x5a3a78), new Color(0x35205a), new Color(0x201040)];
const world = new Vector3();
const LABEL_MARGIN = 6;

const TRAIL_SAMPLES = 18;
const TRAIL_MAX_AGE = 0.21;

function dotTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const g = canvas.getContext("2d");
  const glow = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  glow.addColorStop(0, "rgba(255, 255, 255, 1)");
  glow.addColorStop(0.5, "rgba(255, 255, 255, 0.55)");
  glow.addColorStop(1, "rgba(255, 255, 255, 0)");
  g.fillStyle = glow;
  g.fillRect(0, 0, 64, 64);
  return new CanvasTexture(canvas);
}

// Painted glowing swoosh/slash ribbon texture: u=0 (newest leading edge) -> u=1 (fading tail),
// v=0 (blade base) -> v=1 (hot glowing blade tip edge).
function slashTrailTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 64;
  const g = canvas.getContext("2d");
  // Horizontal trail fade from bright leading edge to wispy tail
  const gradX = g.createLinearGradient(0, 0, 256, 0);
  gradX.addColorStop(0.0, "rgba(255, 255, 240, 1.0)");
  gradX.addColorStop(0.14, "rgba(255, 232, 150, 0.95)");
  gradX.addColorStop(0.45, "rgba(255, 182, 68, 0.58)");
  gradX.addColorStop(0.78, "rgba(240, 130, 36, 0.18)");
  gradX.addColorStop(1.0, "rgba(220, 90, 20, 0.0)");
  g.fillStyle = gradX;
  g.fillRect(0, 0, 256, 64);

  // Bright hot blade-tip razor streak along v=1 (bottom of canvas in Three.js UV convention -> invert with multiply mask)
  g.globalCompositeOperation = "destination-in";
  const maskY = g.createLinearGradient(0, 0, 0, 64);
  maskY.addColorStop(0.0, "rgba(255, 255, 255, 0.0)");
  maskY.addColorStop(0.18, "rgba(255, 255, 255, 0.95)");
  maskY.addColorStop(0.55, "rgba(255, 255, 255, 0.48)");
  maskY.addColorStop(1.0, "rgba(255, 255, 255, 0.0)");
  g.fillStyle = maskY;
  g.fillRect(0, 0, 256, 64);

  // Crisp bright leading blade-tip highlight line
  g.globalCompositeOperation = "lighter";
  const tipLine = g.createLinearGradient(0, 0, 220, 0);
  tipLine.addColorStop(0.0, "rgba(255, 255, 255, 0.95)");
  tipLine.addColorStop(0.35, "rgba(255, 240, 185, 0.65)");
  tipLine.addColorStop(1.0, "rgba(255, 210, 110, 0.0)");
  g.fillStyle = tipLine;
  g.fillRect(0, 6, 220, 11);

  return new CanvasTexture(canvas);
}

// Crisp 4-point star flare texture for wind-up blade glint & sword-hit impact flash.
function starFlareTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const g = canvas.getContext("2d");
  const cx = 64;
  const cy = 64;

  const core = g.createRadialGradient(cx, cy, 0, cx, cy, 56);
  core.addColorStop(0.0, "rgba(255, 255, 245, 1.0)");
  core.addColorStop(0.22, "rgba(255, 232, 155, 0.85)");
  core.addColorStop(0.55, "rgba(255, 170, 55, 0.25)");
  core.addColorStop(1.0, "rgba(255, 130, 20, 0.0)");
  g.fillStyle = core;
  g.fillRect(0, 0, 128, 128);

  // Sharp 4-point star rays
  g.fillStyle = "rgba(255, 252, 230, 0.92)";
  for (let i = 0; i < 4; i++) {
    g.save();
    g.translate(cx, cy);
    g.rotate((i * Math.PI) / 2);
    g.beginPath();
    g.moveTo(0, -6);
    g.lineTo(60, 0);
    g.lineTo(0, 6);
    g.closePath();
    g.fill();
    g.restore();
  }
  return new CanvasTexture(canvas);
}

function flat(geometry, color, opacity) {
  geometry.rotateX(-Math.PI / 2);
  const mesh = new Mesh(geometry, new MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, side: DoubleSide }));
  mesh.position.y = 0.04;
  mesh.visible = false;
  return mesh;
}

// Sparks, rings, swipes, smoke, 3D blade-tip slash ribbon, impact star-flash + hit-stop trigger,
// shield arc, wisps, arrow and floating words: everything the 2D layer drew plus tactile 3D combat feel.
export function createEffects(scene, camera, host, wordLayer, knightActor = null) {
  const spots = new Float32Array(POINT_COUNT * 3);
  const tints = new Float32Array(POINT_COUNT * 3);
  const dots = new BufferGeometry();
  dots.setAttribute("position", new BufferAttribute(spots, 3));
  dots.setAttribute("color", new BufferAttribute(tints, 3));
  const sparkle = new Points(dots, new PointsMaterial({ size: 0.24, map: dotTexture(), vertexColors: true, transparent: true, depthWrite: false, blending: AdditiveBlending }));
  sparkle.frustumCulled = false;
  scene.add(sparkle);

  const ringMeshes = rings.map(() => flat(new RingGeometry(0.9, 1, 40), 0xf4ecd6, 1));
  const swipeMeshes = swipes.map(() => flat(new RingGeometry(0.76, 1, 24, 1, -0.9, 0.9), 0xffc15a, 0.55));
  ringMeshes.concat(swipeMeshes).forEach((mesh) => scene.add(mesh));

  const shield = flat(new CircleGeometry(KNIGHT.reach, 24, -KNIGHT.shieldArc, 2 * KNIGHT.shieldArc), 0x7ab0ec, 0.28);
  scene.add(shield);

  // Pre-allocated dynamic 3D sword slash ribbon following the real sword blade tip
  const trailPos = new Float32Array(TRAIL_SAMPLES * 2 * 3);
  const trailUv = new Float32Array(TRAIL_SAMPLES * 2 * 2);
  const trailIdx = [];
  for (let i = 0; i < TRAIL_SAMPLES; i++) {
    const u = i / (TRAIL_SAMPLES - 1);
    trailUv[i * 4] = u;
    trailUv[i * 4 + 1] = 0; // inner/base edge
    trailUv[i * 4 + 2] = u;
    trailUv[i * 4 + 3] = 1; // outer/tip edge
    if (i < TRAIL_SAMPLES - 1) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      trailIdx.push(a, b, c, b, d, c);
    }
  }
  const trailGeo = new BufferGeometry();
  trailGeo.setAttribute("position", new BufferAttribute(trailPos, 3));
  trailGeo.setAttribute("uv", new BufferAttribute(trailUv, 2));
  trailGeo.setIndex(trailIdx);
  const trailTex = slashTrailTexture();
  const trailMat = new MeshBasicMaterial({
    map: trailTex,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: AdditiveBlending,
    side: DoubleSide,
  });
  const trailMesh = new Mesh(trailGeo, trailMat);
  trailMesh.frustumCulled = false;
  trailMesh.visible = false;
  scene.add(trailMesh);

  // Bold chest-height 3D sweeping crescent swoosh arc aligned with the knight's actual strike arc (clearly readable from 45° overhead!)
  const ARC_SEGS = 24;
  const arcGeo = new BufferGeometry();
  const arcPos = new Float32Array((ARC_SEGS + 1) * 2 * 3);
  const arcUv = new Float32Array((ARC_SEGS + 1) * 2 * 2);
  const arcIdx = [];
  for (let i = 0; i <= ARC_SEGS; i++) {
    const u = i / ARC_SEGS; // 0 = leading blade edge, 1 = fading swoosh tail
    const ang = MathUtils.lerp(-1.05, 1.05, u);
    const taper = Math.sin(Math.min(1, u * 3.5) * (Math.PI / 2)) * (1 - u * 0.45);
    const outerR = 1.28;
    const innerR = outerR - (0.58 * taper + 0.08);
    // Diagonal slash plane tilted gently from upper-right to lower-left across chest height
    const tiltY = MathUtils.lerp(-0.18, 0.24, u);
    arcPos[i * 6] = Math.cos(ang) * innerR;
    arcPos[i * 6 + 1] = tiltY * 0.65;
    arcPos[i * 6 + 2] = Math.sin(ang) * innerR;
    arcPos[i * 6 + 3] = Math.cos(ang) * outerR;
    arcPos[i * 6 + 4] = tiltY;
    arcPos[i * 6 + 5] = Math.sin(ang) * outerR;
    arcUv[i * 4] = u;
    arcUv[i * 4 + 1] = 0;
    arcUv[i * 4 + 2] = u;
    arcUv[i * 4 + 3] = 1;
    if (i < ARC_SEGS) {
      const a = i * 2;
      arcIdx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  arcGeo.setAttribute("position", new BufferAttribute(arcPos, 3));
  arcGeo.setAttribute("uv", new BufferAttribute(arcUv, 2));
  arcGeo.setIndex(arcIdx);
  const arcMat = new MeshBasicMaterial({
    map: trailTex, transparent: true, opacity: 0, depthWrite: false, blending: AdditiveBlending, side: DoubleSide,
  });
  const arcMesh = new Mesh(arcGeo, arcMat);
  arcMesh.frustumCulled = false;
  arcMesh.visible = false;
  scene.add(arcMesh);
  let arcAge = 99;
  let arcAim = 0;
  let arcX = 0;
  let arcZ = 0;
  let lastSwingTime = 99;

  // Ring-buffer of pre-allocated Vector3 pairs for zero-allocation blade trail sampling
  const trailHistory = Array.from({ length: TRAIL_SAMPLES }, () => ({
    base: new Vector3(),
    tip: new Vector3(),
    age: 99,
  }));
  let trailCount = 0;
  let trailActive = false;
  const curBase = new Vector3();
  const curTip = new Vector3();
  const prevTip = new Vector3();
  const extTip = new Vector3();
  const midBase = new Vector3();
  const midTip = new Vector3();

  // Wind-up anticipation glint right on the blade tip + crisp impact star-flash on hit
  const flareTex = starFlareTexture();
  const glintMat = new MeshBasicMaterial({
    map: flareTex, transparent: true, opacity: 0, depthWrite: false, blending: AdditiveBlending, side: DoubleSide,
  });
  const glintMesh = new Mesh(new PlaneGeometry(0.42, 0.42), glintMat);
  glintMesh.visible = false;
  scene.add(glintMesh);

  const impactGroup = new Group();
  const impactMat = new MeshBasicMaterial({
    map: flareTex, transparent: true, opacity: 0, depthWrite: false, blending: AdditiveBlending, side: DoubleSide,
  });
  const impA = new Mesh(new PlaneGeometry(1.05, 1.05), impactMat);
  const impB = new Mesh(new PlaneGeometry(0.95, 0.95), impactMat);
  impB.rotation.set(Math.PI / 2, 0, Math.PI / 4);
  impactGroup.add(impA, impB);
  impactGroup.visible = false;
  scene.add(impactGroup);

  const impactLight = new PointLight(0xffe096, 0, 4.5, 1.6);
  scene.add(impactLight);

  // Extra impact spark pool (zero per-frame allocations)
  const impactSparks = Array.from({ length: IMPACT_SPARKS }, () => ({
    x: 0, y: -9, z: 0, vx: 0, vy: 0, vz: 0, life: 0,
  }));
  let impactTimer = 0;
  let pendingHitStop = 0;
  let prevSwingResolved = true;
  let prevScore = 0;

  const orbMaterial = new MeshBasicMaterial({ color: 0xc9a6ff });
  const orbs = [];
  const arrow = new Mesh(new CylinderGeometry(0.02, 0.02, 0.5, 5).rotateX(Math.PI / 2), new MeshBasicMaterial({ color: 0xf0d9a0 }));
  arrow.visible = false;
  scene.add(arrow);

  const hud = wordLayer.querySelector("#hud");
  const labels = words.map(() => {
    const label = document.createElement("span");
    label.className = "den-word";
    wordLayer.append(label);
    return label;
  });

  function pushTrailSample(base, tip) {
    // Shift history back by 1 slot (newest at index 0) without allocating
    const last = trailHistory[TRAIL_SAMPLES - 1];
    for (let i = TRAIL_SAMPLES - 1; i > 0; i--) {
      trailHistory[i] = trailHistory[i - 1];
    }
    last.base.copy(base);
    last.tip.copy(tip);
    last.age = 0;
    trailHistory[0] = last;
    if (trailCount < TRAIL_SAMPLES) trailCount++;
  }

  function triggerImpact(hx, hz) {
    impactTimer = 0.16;
    pendingHitStop = 0.048; // brief ~48 ms tactile hit-stop on sword hit
    impactGroup.position.set(hx, 0.78, hz);
    impactGroup.visible = true;
    impactLight.position.set(hx, 0.92, hz);
    impactLight.intensity = 18;
    for (let i = 0; i < IMPACT_SPARKS; i++) {
      const a = (i / IMPACT_SPARKS) * TAU + (i % 3) * 0.18;
      const spd = 2.0 + (i % 5) * 0.65;
      const sp = impactSparks[i];
      sp.x = hx;
      sp.y = 0.72 + (i % 3) * 0.08;
      sp.z = hz;
      sp.vx = Math.cos(a) * spd;
      sp.vy = 1.1 + (i % 4) * 0.55;
      sp.vz = Math.sin(a) * spd;
      sp.life = 0.22 + (i % 4) * 0.05;
    }
  }

  function updateSwordTrail(w, dt, now) {
    if (!knightActor) return;
    const { knight } = w;
    const st = knightActor.attackState();
    const hasSword = knightActor.getSwordWorld(curBase, curTip);

    // Launch chest-height 3D sweeping crescent arc right as the fast slash begins (swingTime crosses 0.11 s)
    if (lastSwingTime > knight.swingTime) arcAge = -0.10; // new swing started: wait 0.10 s anticipation
    lastSwingTime = knight.swingTime;
    if (arcAge < 0.28) {
      arcAge += dt;
      if (arcAge >= 0 && arcAge < 0.26) {
        if (arcAge < dt * 1.5) {
          arcAim = knight.aim;
          arcX = knight.x;
          arcZ = knight.y;
        }
        const u = MathUtils.clamp(arcAge / 0.26, 0, 1);
        const sweep = MathUtils.smoothstep(u, 0, 0.55);
        arcMesh.visible = true;
        arcMesh.position.set(arcX, 0.78, arcZ);
        // Sweeps swiftly across the knight's facing arc from right-back to left-front
        arcMesh.rotation.y = -arcAim - MathUtils.lerp(-0.95, 0.72, sweep);
        const sc = 0.72 + sweep * 0.36;
        arcMesh.scale.set(sc, 1, sc);
        const fadeIn = MathUtils.smoothstep(u, 0, 0.14);
        const fadeOut = 1 - MathUtils.smoothstep(u, 0.42, 1.0);
        arcMat.opacity = fadeIn * fadeOut * 0.92;
      } else {
        arcMesh.visible = false;
      }
    } else {
      arcMesh.visible = false;
    }

    // Subtle golden anticipation glint on the blade tip during wind-up (0.02..0.24 s of clip)
    if (st.active && hasSword && st.clipTime >= 0.02 && st.clipTime <= 0.25) {
      const u = Math.sin(MathUtils.clamp((st.clipTime - 0.02) / 0.23, 0, 1) * Math.PI);
      glintMesh.visible = true;
      glintMesh.position.copy(curTip);
      glintMesh.quaternion.copy(camera.quaternion);
      glintMesh.scale.setScalar(0.60 + u * 0.85);
      glintMat.opacity = u * 0.95;
    } else {
      glintMesh.visible = false;
    }

    // Active blade-tip ribbon window covering full overhead swing through follow-through (0.18..0.82 s of clip)
    const slashing = st.active && hasSword && st.clipTime >= 0.18 && st.clipTime <= 0.82;
    if (slashing) {
      extTip.subVectors(curTip, curBase);
      const bladeLen = extTip.length() || 0.5;
      extTip.normalize();
      curBase.addScaledVector(extTip, -0.06);
      curTip.addScaledVector(extTip, Math.min(0.26, bladeLen * 0.38));

      if (!trailActive) {
        trailCount = 0;
        trailActive = true;
        prevTip.copy(curTip);
      } else if (trailCount > 0) {
        const dist = curTip.distanceTo(prevTip);
        const steps = Math.min(5, Math.floor(dist / 0.11));
        for (let s = 1; s <= steps; s++) {
          const frac = s / (steps + 1);
          midBase.lerpVectors(trailHistory[0].base, curBase, frac);
          midTip.lerpVectors(trailHistory[0].tip, curTip, frac);
          pushTrailSample(midBase, midTip);
        }
      }
      pushTrailSample(curBase, curTip);
      prevTip.copy(curTip);
    } else {
      trailActive = false;
    }

    // Age existing ribbon samples
    let alive = 0;
    for (let i = 0; i < trailCount; i++) {
      trailHistory[i].age += dt;
      if (trailHistory[i].age < TRAIL_MAX_AGE) alive = i + 1;
    }
    if (!slashing && alive === 0) {
      trailCount = 0;
      trailMesh.visible = false;
      return;
    }

    if (trailCount < 2) {
      trailMesh.visible = false;
      return;
    }

    // Write ribbon vertices into pre-allocated geometry buffer
    const newestAge = trailHistory[0].age;
    const fade = 1 - MathUtils.clamp(newestAge / TRAIL_MAX_AGE, 0, 1);
    trailMat.opacity = Math.min(0.95, fade * 1.15);
    trailMesh.visible = trailMat.opacity > 0.02;
    if (!trailMesh.visible) return;

    for (let i = 0; i < TRAIL_SAMPLES; i++) {
      const s = trailHistory[Math.min(i, trailCount - 1)];
      const vi = i * 6;
      trailPos[vi] = s.base.x;
      trailPos[vi + 1] = s.base.y;
      trailPos[vi + 2] = s.base.z;
      trailPos[vi + 3] = s.tip.x;
      trailPos[vi + 4] = s.tip.y;
      trailPos[vi + 5] = s.tip.z;
    }
    trailGeo.attributes.position.needsUpdate = true;
    void now;
  }

  return {
    consumeHitStop() {
      const hs = pendingHitStop;
      pendingHitStop = 0;
      return hs;
    },
    update(w, dt, now, frozen = false) {
      const { knight } = w;

      // Detect enemy hit right as resolveStrike completes (zero changes to den/combat.js)
      if (!prevSwingResolved && knight.swingResolved) {
        let hitRing = null;
        for (const r of rings) {
          if (!r.hot && r.life > RING_LIFE - 0.06) {
            hitRing = r;
            break;
          }
        }
        if (hitRing) triggerImpact(hitRing.x, hitRing.y);
        else if (w.score > prevScore) triggerImpact(knight.x + Math.cos(knight.aim) * 0.9, knight.y + Math.sin(knight.aim) * 0.9);
      }
      prevSwingResolved = knight.swingResolved;
      prevScore = w.score;

      // Update 3D sword-tip slash trail & sweeping swoosh crescent (pauses briefly during hit-stop!)
      if (!frozen) updateSwordTrail(w, dt, now);

      // Update crisp impact star-flash & local light pulse
      if (impactTimer > 0) {
        impactTimer = Math.max(0, impactTimer - dt);
        const u = impactTimer / 0.16;
        impactGroup.visible = true;
        impA.quaternion.copy(camera.quaternion);
        impactGroup.scale.setScalar(0.45 + (1 - u) * 0.75);
        impactMat.opacity = Math.min(1, u * 1.6);
        impactLight.intensity = 18 * u * u;
      } else {
        impactGroup.visible = false;
        impactLight.intensity = 0;
      }

      let n = 0;
      const put = (x, y, z, color, fade) => {
        spots[n * 3] = x;
        spots[n * 3 + 1] = y;
        spots[n * 3 + 2] = z;
        tints[n * 3] = color.r * fade;
        tints[n * 3 + 1] = color.g * fade;
        tints[n * 3 + 2] = color.b * fade;
        n++;
      };
      for (const spark of sparks) put(spark.x, spark.life > 0 ? spark.z : -9, spark.y, SPARK, Math.min(1, spark.life * 2.5));
      for (const item of smokes) {
        const u = 1 - item.life / SMOKE_LIFE;
        for (let p = 0; p < PUFFS; p++) {
          const angle = (p / PUFFS) * TAU + u * 2.1;
          const spread = 0.12 + u * (0.3 + (p % 5) * 0.16);
          const fade = item.life > 0 ? Math.max(0, 1 - u) : 0;
          put(item.x + Math.cos(angle) * spread, 0.5 + u * 0.5 + (p % 3) * 0.1, item.y + Math.sin(angle) * spread, PUFF_COLORS[p % 3], fade);
        }
      }
      for (let i = 0; i < IMPACT_SPARKS; i++) {
        const sp = impactSparks[i];
        if (sp.life > 0) {
          sp.life = Math.max(0, sp.life - dt);
          sp.x += sp.vx * dt;
          sp.y += sp.vy * dt;
          sp.z += sp.vz * dt;
          sp.vy -= 7.5 * dt;
          put(sp.x, Math.max(0.05, sp.y), sp.z, IMPACT_COL, Math.min(1, sp.life * 4.5));
        } else {
          put(0, -9, 0, IMPACT_COL, 0);
        }
      }
      dots.attributes.position.needsUpdate = true;
      dots.attributes.color.needsUpdate = true;

      rings.forEach((ring, i) => {
        const mesh = ringMeshes[i];
        mesh.visible = ring.life > 0;
        if (!mesh.visible) return;
        const u = 1 - ring.life / RING_LIFE;
        mesh.position.set(ring.x, 0.04, ring.y);
        mesh.scale.setScalar(0.25 + u * 0.6);
        mesh.material.opacity = 1 - u;
        mesh.material.color.set(ring.hot ? 0xf2d48a : 0xf4ecd6);
      });
      swipes.forEach((swipe, i) => {
        const mesh = swipeMeshes[i];
        mesh.visible = swipe.life > 0;
        if (!mesh.visible) return;
        const u = 1 - swipe.life / SWIPE_LIFE;
        mesh.position.set(swipe.x, 0.06, swipe.y);
        mesh.rotation.y = -(swipe.aim - 1 + u * 1.4);
        mesh.scale.setScalar(swipe.reach * 0.85);
        mesh.material.opacity = (1 - u) * 0.42;
      });

      shield.visible = knight.shield;
      shield.position.set(knight.x, 0.04, knight.y);
      shield.rotation.y = -knight.aim;

      const foes = w.wisps;
      while (orbs.length < foes.length) {
        const orb = new Mesh(new SphereGeometry(0.15, 10, 8), orbMaterial);
        orbs.push(orb);
        scene.add(orb);
      }
      orbs.forEach((orb, i) => {
        orb.visible = i < foes.length;
        if (orb.visible) orb.position.set(foes[i].x, 0.55 + Math.sin(now / 260 + foes[i].phase) * 0.08, foes[i].y);
      });

      arrow.visible = Boolean(w.arrow);
      if (w.arrow) {
        arrow.position.set(w.arrow.x, 0.6, w.arrow.y);
        arrow.rotation.y = Math.atan2(w.arrow.dx, w.arrow.dy);
      }

      const box = host.getBoundingClientRect();
      const top = hud ? Math.max(0, hud.getBoundingClientRect().bottom - box.top) : 0;
      words.forEach((word, i) => {
        const label = labels[i];
        label.hidden = word.life <= 0;
        if (label.hidden) return;
        const u = 1 - word.life / WORD_LIFE;
        label.textContent = word.text;
        world.set(word.x, word.rise, word.y).project(camera);
        const halfW = label.offsetWidth / 2 + LABEL_MARGIN;
        const halfH = label.offsetHeight / 2 + LABEL_MARGIN;
        const x = MathUtils.clamp((world.x * 0.5 + 0.5) * box.width, halfW, box.width - halfW);
        const y = MathUtils.clamp((-world.y * 0.5 + 0.5) * box.height - u * 22, top + halfH, box.height - halfH);
        label.style.transform = `translate(-50%, -50%) translate(${x}px, ${y}px)`;
        label.style.opacity = String(Math.min(1, (1 - u) * 2.4));
      });
    },
  };
}
