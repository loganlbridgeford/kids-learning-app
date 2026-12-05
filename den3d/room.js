import {
  AdditiveBlending, BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, Color, ConeGeometry, CylinderGeometry,
  DirectionalLight, DoubleSide, FogExp2, Group, HemisphereLight, Mesh, MeshBasicMaterial, MeshStandardMaterial,
  PlaneGeometry, PointLight, Points, PointsMaterial, Scene, SphereGeometry, SpotLight, TorusGeometry,
} from "./vendor/three.min.js";
import { paintIshtarFrieze, paintNightWindow, paintWallBrick } from "./paint.js";
import { optimizeDraws } from "./rig-utils.js";
import { createFloorTextures } from "./textures.js";

export const ROOM_DEPTH = 8.1;
const INNER = 2.62;
const BACK = -0.02;
const SIDE_H = 2.35;
const BACK_H = 3.25;
const WALL_T = 0.42;

function beamTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 4;
  canvas.height = 128;
  const g = canvas.getContext("2d");
  const fade = g.createLinearGradient(0, 0, 0, 128);
  fade.addColorStop(0, "rgba(175, 214, 255, 0.22)");
  fade.addColorStop(0.5, "rgba(185, 220, 255, 0.09)");
  fade.addColorStop(0.85, "rgba(255, 224, 165, 0.08)");
  fade.addColorStop(1, "rgba(255, 215, 145, 0)");
  g.fillStyle = fade;
  g.fillRect(0, 0, 4, 128);
  return new CanvasTexture(canvas);
}

function moteTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 32;
  const g = canvas.getContext("2d");
  const rad = g.createRadialGradient(16, 16, 0, 16, 16, 16);
  rad.addColorStop(0, "rgba(255, 248, 225, 1)");
  rad.addColorStop(0.45, "rgba(210, 232, 255, 0.5)");
  rad.addColorStop(1, "rgba(210, 232, 255, 0)");
  g.fillStyle = rad;
  g.fillRect(0, 0, 32, 32);
  return new CanvasTexture(canvas);
}

// Wrought-iron Babylonian fire-bowl wall sconce (matches lions-den-scene-v3.png).
function buildSconce(ironMat, flameMat, coreMat) {
  const g = new Group();
  // Wall mounting bracket
  const plate = new Mesh(new BoxGeometry(0.10, 0.24, 0.04), ironMat);
  g.add(plate);
  const arm = new Mesh(new CylinderGeometry(0.022, 0.028, 0.26, 7), ironMat);
  arm.rotation.x = Math.PI * 0.34;
  arm.position.set(0, -0.02, 0.12);
  g.add(arm);
  // Flared wrought-iron fire bowl
  const bowl = new Mesh(new CylinderGeometry(0.14, 0.06, 0.12, 10), ironMat);
  bowl.position.set(0, 0.08, 0.22);
  g.add(bowl);
  const rim = new Mesh(new TorusGeometry(0.14, 0.018, 6, 12), ironMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.set(0, 0.14, 0.22);
  g.add(rim);
  // Layered glowing flame
  const flame = new Group();
  flame.position.set(0, 0.16, 0.22);
  const outer = new Mesh(new ConeGeometry(0.095, 0.30, 8), flameMat);
  outer.position.y = 0.14;
  const inner = new Mesh(new ConeGeometry(0.055, 0.20, 7), coreMat);
  inner.position.y = 0.10;
  flame.add(outer, inner);
  g.add(flame);
  return { group: g, flame };
}

// Recessed arched Babylonian doorway on back wall where shadow spirits emerge.
function buildArchway(x, z, stoneMat, trimMat, darkMat) {
  const g = new Group();
  g.position.set(x, 0, z);
  const dark = new Mesh(new BoxGeometry(0.92, 1.24, 0.12), darkMat);
  dark.position.set(0, 0.62, 0.02);
  g.add(dark);
  const archFill = new Mesh(new CylinderGeometry(0.46, 0.46, 0.12, 14, 1, false, 0, Math.PI), darkMat);
  archFill.rotation.set(Math.PI / 2, 0, -Math.PI / 2);
  archFill.position.set(0, 1.22, 0.02);
  g.add(archFill);
  for (const s of [-1, 1]) {
    const post = new Mesh(new BoxGeometry(0.18, 1.28, 0.20), stoneMat);
    post.position.set(s * 0.54, 0.64, 0.06);
    post.castShadow = true;
    post.receiveShadow = true;
    g.add(post);
  }
  const archRim = new Mesh(new TorusGeometry(0.54, 0.10, 8, 16, Math.PI), trimMat);
  archRim.position.set(0, 1.22, 0.08);
  g.add(archRim);
  return g;
}

// Babylonian Lions' Den room matching lions-den-scene-v3.png:
// warm sandstone ashlar walls, deep lapis-blue Ishtar lion frieze, moonlit barred window,
// warm flickering wall sconces, textured flagstone floor with straw, and soft shadows.
export function createRoom(daniel) {
  const scene = new Scene();
  scene.background = new Color(0x161114);
  scene.fog = new FogExp2(0x181216, 0.022);

  // Textured sandstone flagstone floor with straw wisps
  const floorDepth = ROOM_DEPTH + 1.4;
  const { map, bump } = createFloorTextures(2 * INNER + 0.2, floorDepth);
  const floor = new Mesh(
    new PlaneGeometry(2 * INNER + 0.2, floorDepth),
    new MeshStandardMaterial({ map, bumpMap: bump, bumpScale: 2.0, roughness: 0.90 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, BACK + floorDepth / 2);
  floor.receiveShadow = true;
  scene.add(floor);

  const outerGround = new Mesh(
    new PlaneGeometry(36, 36),
    new MeshStandardMaterial({ color: 0x1c1512, roughness: 1 }),
  );
  outerGround.rotation.x = -Math.PI / 2;
  outerGround.position.y = -0.04;
  scene.add(outerGround);

  // Warm carved sandstone wall materials (gentle emissive bounce keeps side walls rich and never black)
  const backBrickTex = paintWallBrick(4, 2.5);
  const sideBrickTex = paintWallBrick(6, 2);
  const backWallMat = new MeshStandardMaterial({
    map: backBrickTex, roughness: 0.88, emissive: new Color(0x4a311e), emissiveMap: backBrickTex, emissiveIntensity: 0.55,
  });
  const sideWallMat = new MeshStandardMaterial({
    map: sideBrickTex, roughness: 0.88, emissive: new Color(0x563922), emissiveMap: sideBrickTex, emissiveIntensity: 0.72,
  });
  const trimStone = new MeshStandardMaterial({ color: 0xa67c4e, roughness: 0.84, emissive: 0x362313, emissiveIntensity: 0.45 });
  const corniceMat = new MeshStandardMaterial({ color: 0x87623d, roughness: 0.88, emissive: 0x2b1b0e, emissiveIntensity: 0.45 });
  const darkAlcove = new MeshBasicMaterial({ color: 0x0b0812 });

  // Back wall
  const backWall = new Mesh(new BoxGeometry(2 * INNER + WALL_T * 2, BACK_H, WALL_T), backWallMat);
  backWall.position.set(0, BACK_H / 2, BACK - WALL_T / 2);
  backWall.receiveShadow = true;
  scene.add(backWall);

  // Back wall Ishtar lapis-blue & gold lion frieze (sits clearly below the HUD)
  const backFriezeTex = paintIshtarFrieze(3.5);
  const backFriezeMat = new MeshStandardMaterial({
    map: backFriezeTex, roughness: 0.55, emissive: new Color(0x364d7c), emissiveMap: backFriezeTex, emissiveIntensity: 0.78,
  });
  const backFrieze = new Mesh(new PlaneGeometry(2 * INNER, 0.52), backFriezeMat);
  backFrieze.position.set(0, 1.82, BACK + 0.015);
  scene.add(backFrieze);

  // Carved stone cornice molding along back wall top
  const backCornice = new Mesh(new BoxGeometry(2 * INNER + WALL_T * 2 + 0.1, 0.16, WALL_T + 0.14), corniceMat);
  backCornice.position.set(0, BACK_H + 0.04, BACK - WALL_T / 2 + 0.04);
  scene.add(backCornice);

  // Two arched shadow-spawn doorways on back wall (at SPAWN_DOORS = ±1.55)
  scene.add(buildArchway(-1.55, BACK, trimStone, corniceMat, darkAlcove));
  scene.add(buildArchway(1.55, BACK, trimStone, corniceMat, darkAlcove));

  // Center barred Babylonian night window showing full moon & stepped ziggurat (lions-den-scene-v3.png)
  const winGroup = new Group();
  winGroup.position.set(0, 2.38, BACK + 0.02);
  scene.add(winGroup);

  const winFrame = new Mesh(new BoxGeometry(1.76, 1.18, 0.16), trimStone);
  winGroup.add(winFrame);
  const winSky = new Mesh(new PlaneGeometry(1.54, 0.98), new MeshBasicMaterial({ map: paintNightWindow() }));
  winSky.position.z = 0.09;
  winGroup.add(winSky);
  // Wrought-iron window bars
  const ironMat = new MeshStandardMaterial({ color: 0x262225, metalness: 0.55, roughness: 0.55 });
  for (let i = -3; i <= 3; i++) {
    const bar = new Mesh(new BoxGeometry(0.032, 0.98, 0.03), ironMat);
    bar.position.set(i * 0.21, 0, 0.105);
    winGroup.add(bar);
  }
  for (const by of [-0.24, 0.0, 0.24]) {
    const hbar = new Mesh(new BoxGeometry(1.54, 0.03, 0.03), ironMat);
    hbar.position.set(0, by, 0.105);
    winGroup.add(hbar);
  }

  // Left & Right thick sandstone side walls + Ishtar lapis-blue lion frieze + stone pilasters
  const sideLen = ROOM_DEPTH + 1.1;
  const sideZ = BACK + sideLen / 2 - 0.1;
  const sideFriezeTex = paintIshtarFrieze(5.5);
  const sideFriezeMat = new MeshStandardMaterial({
    map: sideFriezeTex, roughness: 0.55, emissive: new Color(0x3a4d78), emissiveMap: sideFriezeTex, emissiveIntensity: 0.85,
  });

  for (const side of [-1, 1]) {
    const wx = side * (INNER + WALL_T / 2);
    const wall = new Mesh(new BoxGeometry(WALL_T, SIDE_H, sideLen), sideWallMat);
    wall.position.set(wx, SIDE_H / 2, sideZ);
    wall.receiveShadow = true;
    scene.add(wall);

    // Warm beveled top ledge on side walls so they read clearly from overhead
    const topCap = new Mesh(new BoxGeometry(WALL_T + 0.12, 0.16, sideLen + 0.1), corniceMat);
    topCap.position.set(wx, SIDE_H + 0.05, sideZ);
    scene.add(topCap);

    // Continuous lapis-blue Babylonian lion frieze on inner face of both side walls
    const frieze = new Mesh(new PlaneGeometry(sideLen - 0.1, 0.52), sideFriezeMat);
    frieze.position.set(side * (INNER - 0.015), 1.72, sideZ);
    frieze.rotation.y = side === -1 ? Math.PI / 2 : -Math.PI / 2;
    scene.add(frieze);

    // Carved stone pilasters dividing wall bays
    for (const pz of [0.1, 3.0, 5.9, 8.6]) {
      const pilaster = new Mesh(new BoxGeometry(0.24, SIDE_H + 0.12, 0.30), trimStone);
      pilaster.position.set(side * (INNER + 0.04), (SIDE_H + 0.12) / 2, pz);
      pilaster.castShadow = true;
      pilaster.receiveShadow = true;
      scene.add(pilaster);
    }
  }

  // Low stone step border along the near edge
  const nearCurb = new Mesh(new BoxGeometry(2 * INNER + WALL_T * 2, 0.24, 0.32), corniceMat);
  nearCurb.position.set(0, 0.10, BACK + ROOM_DEPTH + 0.95);
  nearCurb.receiveShadow = true;
  scene.add(nearCurb);

  // Clay Babylonian water jars tucked safely in the far corners (hand-crafted room dressing)
  const clayMat = new MeshStandardMaterial({ color: 0x9b5a36, roughness: 0.78 });
  for (const [jx, jz, js] of [[-2.35, 0.45, 1.0], [-2.12, 0.72, 0.75], [2.32, 0.50, 0.92]]) {
    const jar = new Mesh(new SphereGeometry(0.18 * js, 10, 8), clayMat);
    jar.scale.set(1, 1.35, 1);
    jar.position.set(jx, 0.22 * js, jz);
    jar.castShadow = true;
    jar.receiveShadow = true;
    scene.add(jar);
    const neck = new Mesh(new CylinderGeometry(0.08 * js, 0.11 * js, 0.12 * js, 8), clayMat);
    neck.position.set(jx, 0.44 * js, jz);
    scene.add(neck);
  }

  // Warm flickering wrought-iron wall sconces along both side walls (matching lions-den-scene-v3.png)
  const flameMat = new MeshBasicMaterial({ color: 0xff8c2b });
  const coreMat = new MeshBasicMaterial({ color: 0xffe48a });
  const flames = [];
  const sconceSpots = [
    { x: -INNER, z: 1.75, yaw: Math.PI / 2, lit: true },
    { x: INNER, z: 1.75, yaw: -Math.PI / 2, lit: true },
    { x: -INNER, z: 4.55, yaw: Math.PI / 2, lit: true },
    { x: INNER, z: 4.55, yaw: -Math.PI / 2, lit: true },
    { x: -INNER, z: 7.25, yaw: Math.PI / 2, lit: false },
    { x: INNER, z: 7.25, yaw: -Math.PI / 2, lit: false },
  ];
  for (const spot of sconceSpots) {
    const { group: sc, flame } = buildSconce(ironMat, flameMat, coreMat);
    sc.position.set(spot.x, 1.18, spot.z);
    sc.rotation.y = spot.yaw;
    scene.add(sc);
    if (spot.lit) {
      const light = new PointLight(0xff9b3d, 15, 7.5, 1.35);
      light.position.set(spot.x + Math.sin(spot.yaw) * 0.42, 1.48, spot.z);
      scene.add(light);
      flame.userData.light = light;
    }
    flames.push(flame);
  }

  // Balanced storybook lighting: cool moonlit sky bounce + warm golden sandstone ground bounce
  scene.add(new HemisphereLight(0x9cb4e8, 0x6f4a2a, 0.88));

  // Soft warm directional fill so character faces, armor, robes and lion manes model crisply
  const keyFill = new DirectionalLight(0xffddb0, 0.68);
  keyFill.position.set(2.2, 6.5, 5.2);
  scene.add(keyFill);

  // Main dramatic SpotLight pooling warm golden-moonlight over Daniel & casting soft real-time shadows
  const beamAt = { x: daniel.x, z: daniel.y };
  const moonSpot = new SpotLight(0xffe6ba, 68, 16, 0.72, 0.75, 1.25);
  moonSpot.position.set(beamAt.x + 0.15, 5.8, beamAt.z - 1.1);
  moonSpot.target.position.set(beamAt.x, 0, beamAt.z + 0.8);
  moonSpot.castShadow = true;
  moonSpot.shadow.mapSize.set(1024, 1024);
  moonSpot.shadow.bias = -0.0005;
  moonSpot.shadow.normalBias = 0.025;
  moonSpot.shadow.radius = 4;
  scene.add(moonSpot, moonSpot.target);

  // Soft cool-blue moonlight shaft streaming from the barred window onto Daniel
  const beam = new Mesh(
    new CylinderGeometry(0.42, 1.18, 4.4, 24, 1, true),
    new MeshBasicMaterial({
      map: beamTexture(), transparent: true, opacity: 0.72, depthWrite: false, blending: AdditiveBlending, side: DoubleSide,
    }),
  );
  beam.position.set(beamAt.x, 1.95, (BACK + beamAt.z) * 0.56);
  beam.rotation.x = 0.44;
  scene.add(beam);

  // Gentle floating dust motes inside the moonbeam (matches lions-den-scene-v3.png)
  const MOTE_COUNT = 26;
  const motePos = new Float32Array(MOTE_COUNT * 3);
  const moteSeeds = [];
  for (let i = 0; i < MOTE_COUNT; i++) {
    const a = (i / MOTE_COUNT) * Math.PI * 2 + i * 1.3;
    const r = 0.15 + ((i * 37) % 100) / 100 * 0.75;
    const y = 0.25 + ((i * 53) % 100) / 100 * 2.4;
    moteSeeds.push({ a, r, y, speed: 0.12 + (i % 5) * 0.03 });
    motePos[i * 3] = beamAt.x + Math.cos(a) * r;
    motePos[i * 3 + 1] = y;
    motePos[i * 3 + 2] = beamAt.z + Math.sin(a) * r * 0.85 - (y * 0.35);
  }
  const moteGeo = new BufferGeometry();
  moteGeo.setAttribute("position", new BufferAttribute(motePos, 3));
  const motes = new Points(
    moteGeo,
    new PointsMaterial({ size: 0.09, map: moteTexture(), transparent: true, opacity: 0.65, depthWrite: false, blending: AdditiveBlending }),
  );
  scene.add(motes);
  optimizeDraws(scene);

  return {
    scene,
    update(now) {
      const t = now * 0.001;
      flames.forEach((flame, i) => {
        const flicker = 0.92 + Math.sin(t * 11 + i * 2.1) * 0.07 + Math.sin(t * 23 + i) * 0.04;
        flame.scale.set(flicker, 0.88 + flicker * 0.22, flicker);
        if (flame.userData.light) flame.userData.light.intensity = 14.5 * flicker;
      });
      for (let i = 0; i < MOTE_COUNT; i++) {
        const s = moteSeeds[i];
        const y = ((s.y + t * s.speed) % 2.45) + 0.2;
        const drift = Math.sin(t * 0.9 + s.a) * 0.08;
        motePos[i * 3] = beamAt.x + Math.cos(s.a) * s.r + drift;
        motePos[i * 3 + 1] = y;
        motePos[i * 3 + 2] = beamAt.z + Math.sin(s.a) * s.r * 0.8 - (y * 0.32);
      }
      moteGeo.attributes.position.needsUpdate = true;
    },
  };
}
