import {
  BoxGeometry, CapsuleGeometry, ConeGeometry, CylinderGeometry, DoubleSide, Group, LatheGeometry, MathUtils,
  PlaneGeometry, SphereGeometry, TorusGeometry, Vector2,
} from "./vendor/three.min.js";
import { paintDanielFace, paintDanielRobe, paintDanielShawl, paintDanielTunic } from "./paint.js";
import { CHAR_SCALE, addPart, enableShadows, makeMat, pulseEmissive, sculptSphere } from "./rig-utils.js";

// Build the draped lower robe for standing posture (evenly spaced points so gold filigree hem sits at bottom).
function buildStandingRobe(robeMat, tunicMat, goldMat) {
  const g = new Group();
  const tunicPts = [
    new Vector2(0.255, 0.12), new Vector2(0.242, 0.32), new Vector2(0.224, 0.52),
    new Vector2(0.204, 0.72), new Vector2(0.185, 0.92),
  ];
  addPart(g, new LatheGeometry(tunicPts, 18), tunicMat, [0, 0, 0], null, [1.0, 1.0, 0.86]);

  const robePts = [
    new Vector2(0.292, 0.11), new Vector2(0.274, 0.31), new Vector2(0.250, 0.52),
    new Vector2(0.224, 0.72), new Vector2(0.200, 0.92),
  ];
  const robeGeo = new LatheGeometry(robePts, 20, 0.36, Math.PI * 2 - 0.72);
  addPart(g, robeGeo, robeMat, [0, 0, 0], null, [1.0, 1.0, 0.88]);

  for (const side of [-1, 1]) {
    addPart(g, new BoxGeometry(0.028, 0.80, 0.026), goldMat, [side * 0.098, 0.52, 0.21], [-0.07, side * 0.32, 0]);
  }
  return g;
}

// Build draped kneeling lower body (knees forward, shins & sandals tucked behind like daniel-poses.png).
function buildKneelingRobe(robeMat, tunicMat, goldMat, leatherMat, skinMat) {
  const g = new Group();

  // Draped maroon robe covering kneeling thighs & pooling on the stone floor (bottom -> top)
  const drapePts = [
    new Vector2(0.29, 0.02), new Vector2(0.27, 0.16), new Vector2(0.225, 0.36), new Vector2(0.185, 0.52),
  ];
  addPart(g, new LatheGeometry(drapePts, 18), robeMat, [0, 0, -0.02], null, [1.0, 1.0, 1.15]);

  // Cream tunic front fold between knees
  addPart(g, sculptSphere(0.10, 0.24, 0.11, 12, 10), tunicMat, [0, 0.24, 0.16]);
  // Gold hem trim around kneeling robe base
  addPart(g, new TorusGeometry(0.27, 0.013, 8, 22), goldMat, [0, 0.03, -0.02], [Math.PI / 2, 0, 0], [1.02, 1.16, 1]);

  // Kneeling thighs & folded shins/sandals tucked behind (visible from side & back!)
  for (const side of [-1, 1]) {
    addPart(g, new SphereGeometry(0.092, 10, 8), robeMat, [side * 0.115, 0.10, 0.16], null, [1.0, 0.9, 1.15]);
    addPart(g, new CapsuleGeometry(0.076, 0.25, 6, 10), robeMat, [side * 0.11, 0.09, -0.06], [Math.PI * 0.48, 0, 0]);
    // Tucked foot & sandal sole behind knees
    addPart(g, new SphereGeometry(0.050, 8, 8), skinMat, [side * 0.11, 0.11, -0.26], null, [0.95, 1.15, 0.75]);
    addPart(g, new BoxGeometry(0.088, 0.175, 0.026), leatherMat, [side * 0.11, 0.11, -0.302], [0.22, 0, 0]);
    addPart(g, new BoxGeometry(0.092, 0.030, 0.052), leatherMat, [side * 0.11, 0.14, -0.272]);
  }
  return g;
}

// Sleek draped mustard shawl mantle conforming softly over shoulders, front stoles & U-drape back (daniel-turnaround.png).
function buildMustardShawl(chest, shawlMat) {
  const g = new Group();
  chest.add(g);

  // Soft shoulder cap conforming closely to upper chest/shoulders (thin curved shell, NOT a bulky ring)
  const capPts = [
    new Vector2(0.275, 0.30), new Vector2(0.265, 0.36), new Vector2(0.22, 0.415), new Vector2(0.13, 0.435),
  ];
  addPart(g, new LatheGeometry(capPts, 20), shawlMat, [0, 0, -0.005], null, [1.05, 1.0, 0.80]);

  // Two draped front vertical stoles hanging smoothly down either side of the cream chest panel
  const stoleGeo = new PlaneGeometry(0.11, 0.46, 4, 4);
  const pos = stoleGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i) / 0.11;
    const v = (0.23 - pos.getY(i)) / 0.46; // 0 top .. 1 bottom
    pos.setZ(i, Math.cos(u * Math.PI) * 0.022 + Math.sin(v * Math.PI) * 0.015);
  }
  stoleGeo.computeVertexNormals();
  for (const side of [-1, 1]) {
    addPart(g, stoleGeo, shawlMat, [side * 0.135, 0.18, 0.172], [-0.06, side * 0.24, side * -0.04]);
  }

  // Graceful thin draped U-fold mantle across the upper back (matches Back view of daniel-turnaround.png)
  const backGeo = new PlaneGeometry(0.46, 0.38, 8, 6);
  const bp = backGeo.attributes.position;
  for (let i = 0; i < bp.count; i++) {
    const u = bp.getX(i) / 0.23; // -1..1
    const v = (0.19 - bp.getY(i)) / 0.38; // 0 top .. 1 bottom
    const x = bp.getX(i) * (1 - v * 0.12);
    // U-shaped bottom curve (deeper in center, higher at sides)
    const uDrop = (1 - u * u * 0.42);
    const y = 0.19 - v * 0.38 * uDrop;
    // Wraps gently around back of torso with soft cloth pleat
    const z = -(1 - u * u) * 0.075 - Math.sin(v * Math.PI) * 0.025 + Math.cos(u * Math.PI * 3) * 0.008 * v;
    bp.setXYZ(i, x, y, z);
  }
  backGeo.computeVertexNormals();
  addPart(g, backGeo, shawlMat, [0, 0.20, -0.135]);
}

// Sculpted cream headwrap with braided headband & trailing back veil + tassels (daniel-turnaround.png).
function buildHeadwrap(head, creamMat, bandMat, goldMat) {
  const wrap = new Group();
  head.add(wrap);

  // Crown dome of headwrap
  const dome = sculptSphere(0.130, 0.122, 0.134, 16, 12, (x, y, z, nx, ny, nz) => {
    if (nz > 0.32 && ny < 0.32) return [x * 0.84, y + 0.032, z * 0.56];
    return [x, y + 0.015, z - 0.008];
  });
  addPart(wrap, dome, creamMat, [0, 0.135, 0]);

  // Draped side flaps framing cheeks/ears down to shoulders
  for (const side of [-1, 1]) {
    addPart(wrap, new CapsuleGeometry(0.044, 0.22, 6, 10), creamMat, [side * 0.114, 0.02, -0.018], [0.14, 0, side * 0.10], [0.65, 1.0, 1.1]);
  }
  // Smooth flowing back veil draping over neck & upper shawl
  const veilGeo = new PlaneGeometry(0.28, 0.34, 6, 5);
  const vp = veilGeo.attributes.position;
  for (let i = 0; i < vp.count; i++) {
    const u = vp.getX(i) / 0.14;
    const v = (0.17 - vp.getY(i)) / 0.34;
    const x = vp.getX(i) * (0.85 + v * 0.35);
    const y = 0.17 - v * 0.34;
    const z = -(1 - u * u) * 0.06 - v * 0.045;
    vp.setXYZ(i, x, y, z);
  }
  veilGeo.computeVertexNormals();
  addPart(wrap, veilGeo, creamMat, [0, 0.02, -0.088]);

  // Braided brown-gold headband (agal) wrapping crown snugly
  addPart(wrap, new TorusGeometry(0.125, 0.020, 10, 22), bandMat, [0, 0.185, -0.005], [Math.PI / 2 - 0.12, 0, 0], [1.0, 1.05, 1]);
  addPart(wrap, new TorusGeometry(0.127, 0.009, 8, 22), goldMat, [0, 0.197, -0.005], [Math.PI / 2 - 0.12, 0, 0], [1.0, 1.05, 1]);
  // Back knot & two hanging woven bands (matches Back view of daniel-turnaround.png)
  addPart(wrap, new BoxGeometry(0.052, 0.042, 0.032), bandMat, [0, 0.16, -0.132]);
  addPart(wrap, new BoxGeometry(0.024, 0.135, 0.014), bandMat, [-0.015, 0.082, -0.136], [0.08, 0, 0.05]);
  addPart(wrap, new BoxGeometry(0.024, 0.135, 0.014), bandMat, [0.015, 0.082, -0.136], [0.08, 0, -0.05]);
}

// Sculpted full white beard & mustache (daniel-turnaround.png).
function buildBeard(head, beardMat) {
  const beard = new Group();
  head.add(beard);

  const main = sculptSphere(0.108, 0.132, 0.092, 16, 14, (x, y, z, nx, ny, nz) => {
    const taper = ny < 0 ? 1 - Math.abs(ny) * 0.36 : 1;
    const wave = Math.sin(nx * 9) * 0.006;
    return [x * taper, y, z * (0.88 + (nz > 0 ? 0.18 : 0)) + wave];
  });
  addPart(beard, main, beardMat, [0, -0.01, 0.056]);

  for (const side of [-1, 1]) {
    addPart(beard, new SphereGeometry(0.048, 10, 8), beardMat, [side * 0.084, 0.065, 0.046], null, [0.80, 1.22, 0.88]);
    addPart(beard, new CapsuleGeometry(0.020, 0.044, 6, 8), beardMat, [side * 0.033, 0.068, 0.110], [0.15, side * 0.32, side * 1.25]);
  }
  addPart(beard, new ConeGeometry(0.045, 0.085, 8), beardMat, [0, -0.118, 0.066], [Math.PI, 0, 0]);
}

export function createDaniel(scale = CHAR_SCALE) {
  const group = new Group();
  const rig = new Group();
  rig.scale.setScalar(scale);
  group.add(rig);

  // Materials matching daniel-turnaround.png
  const robeMat = makeMat({ map: paintDanielRobe(), roughness: 0.82, side: DoubleSide });
  const robePlain = makeMat({ color: 0x5d242a, roughness: 0.84 });
  const tunicMat = makeMat({ map: paintDanielTunic(), roughness: 0.82 });
  const shawlMat = makeMat({ map: paintDanielShawl(), roughness: 0.80, side: DoubleSide });
  const tealMat = makeMat({ color: 0x2d6070, roughness: 0.78 });
  const creamMat = makeMat({ color: 0xefe5d0, roughness: 0.80, side: DoubleSide });
  const bandMat = makeMat({ color: 0x86592d, roughness: 0.76 });
  const goldMat = makeMat({ color: 0xc99a4b, metalness: 0.32, roughness: 0.45 });
  const beardMat = makeMat({ color: 0xf1ece2, roughness: 0.74 });
  const skinMat = makeMat({ color: 0xe3a97d, roughness: 0.72 });
  const faceMat = makeMat({ map: paintDanielFace(), roughness: 0.70 });
  const leatherMat = makeMat({ color: 0x5e3920, roughness: 0.84 });

  // Standing lower body
  const standBase = new Group();
  rig.add(standBase);
  standBase.add(buildStandingRobe(robeMat, tunicMat, goldMat));
  for (const side of [-1, 1]) {
    addPart(standBase, new CylinderGeometry(0.050, 0.056, 0.14, 10), skinMat, [side * 0.11, 0.09, 0.02]);
    addPart(standBase, new BoxGeometry(0.106, 0.030, 0.22), leatherMat, [side * 0.11, 0.015, 0.05]);
    addPart(standBase, new SphereGeometry(0.052, 8, 8), skinMat, [side * 0.11, 0.046, 0.08], null, [1.0, 0.65, 1.32]);
    addPart(standBase, new BoxGeometry(0.108, 0.026, 0.044), leatherMat, [side * 0.11, 0.056, 0.095]);
    addPart(standBase, new BoxGeometry(0.108, 0.026, 0.042), leatherMat, [side * 0.11, 0.066, 0.02]);
  }

  // Kneeling lower body (default during watch)
  const kneelBase = buildKneelingRobe(robeMat, tunicMat, goldMat, leatherMat, skinMat);
  rig.add(kneelBase);

  // Upper body pivot
  const upper = new Group();
  rig.add(upper);

  // Wrapped waist belt (teal upper band + brown-gold woven sash) + hanging teal front panel
  addPart(upper, new TorusGeometry(0.184, 0.030, 10, 20), tealMat, [0, 0.04, 0], [Math.PI / 2, 0, 0], [1.05, 0.88, 1]);
  addPart(upper, new TorusGeometry(0.190, 0.026, 10, 20), bandMat, [0, -0.01, 0], [Math.PI / 2, 0, 0], [1.05, 0.88, 1]);
  const sash = new Group();
  sash.position.set(0, -0.02, 0.172);
  upper.add(sash);
  addPart(sash, new BoxGeometry(0.092, 0.36, 0.022), tealMat, [-0.015, -0.17, 0]);
  addPart(sash, new BoxGeometry(0.096, 0.058, 0.026), goldMat, [-0.015, -0.32, 0]);
  addPart(sash, new BoxGeometry(0.044, 0.28, 0.024), bandMat, [0.052, -0.13, 0.012]);

  // Torso (cream inner tunic chest + maroon robe + sleek mustard shawl)
  const chest = new Group();
  chest.position.y = 0.06;
  upper.add(chest);

  const torsoGeo = sculptSphere(0.215, 0.245, 0.175, 16, 12, (x, y, z, nx, ny) => {
    const w = 0.94 + MathUtils.clamp((ny + 1) * 0.5, 0, 1) * 0.14;
    return [x * w, y, z * w];
  });
  addPart(chest, torsoGeo, robePlain, [0, 0.18, 0]);
  addPart(chest, new BoxGeometry(0.155, 0.35, 0.08), tunicMat, [0, 0.20, 0.128]);
  addPart(chest, new BoxGeometry(0.022, 0.31, 0.086), goldMat, [-0.082, 0.20, 0.128], [0, 0, 0.06]);
  addPart(chest, new BoxGeometry(0.022, 0.31, 0.086), goldMat, [0.082, 0.20, 0.128], [0, 0, -0.06]);

  buildMustardShawl(chest, shawlMat);

  // Head
  const head = new Group();
  head.position.set(0, 0.46, 0.015);
  chest.add(head);

  addPart(head, new CylinderGeometry(0.056, 0.066, 0.09, 10), skinMat, [0, 0.0, 0]);
  addPart(head, sculptSphere(0.110, 0.124, 0.114, 20, 16), faceMat, [0, 0.115, 0], [0, -Math.PI / 2, 0]);
  addPart(head, new SphereGeometry(0.022, 8, 8), skinMat, [0, 0.105, 0.116], null, [0.95, 1.05, 1.15]);

  buildBeard(head, beardMat);
  buildHeadwrap(head, creamMat, bandMat, goldMat);

  // Articulated wide-sleeved maroon arms with closed cuffs & expressive hands
  function buildArm(side) {
    const shoulder = new Group();
    shoulder.position.set(side * 0.225, 0.34, 0.01);
    chest.add(shoulder);

    addPart(shoulder, new CapsuleGeometry(0.074, 0.17, 6, 10), robePlain, [side * 0.012, -0.12, 0]);

    const elbow = new Group();
    elbow.position.set(side * 0.012, -0.23, 0);
    shoulder.add(elbow);

    addPart(elbow, new CylinderGeometry(0.068, 0.062, 0.23, 12), robePlain, [0, -0.105, 0]);
    addPart(elbow, new TorusGeometry(0.063, 0.011, 8, 16), goldMat, [0, -0.212, 0], [Math.PI / 2, 0, 0]);

    const hand = new Group();
    hand.position.set(0, -0.235, 0);
    elbow.add(hand);
    addPart(hand, new SphereGeometry(0.042, 8, 8), skinMat, [0, -0.018, 0], null, [0.85, 1.25, 0.62]);
    addPart(hand, new CapsuleGeometry(0.023, 0.055, 5, 8), skinMat, [0, -0.062, 0], null, [1.15, 1.0, 0.55]);

    return { shoulder, elbow, hand };
  }

  const armR = buildArm(-1);
  const armL = buildArm(1);

  enableShadows(group);

  let idleTime = 0;

  function setPose(poseName, t = 0) {
    const breath = Math.sin(t * 2.0);
    chest.rotation.set(0, 0, 0);
    head.rotation.set(0, 0, 0);
    sash.rotation.set(0, 0, 0);

    if (poseName === "kneel") {
      standBase.visible = false;
      kneelBase.visible = true;
      upper.position.set(0, 0.49 + breath * 0.008, 0.02);
      chest.rotation.x = 0.06 + breath * 0.02;
      // Head tilted peacefully upward in prayer (daniel-poses.png)
      head.rotation.x = -0.32 + breath * 0.025;
      sash.scale.y = 0.72;

      // Palms pressed together upright in front of chest/beard (daniel-poses.png Kneeling Prayer!)
      armL.shoulder.rotation.set(-0.62, 0.35, -0.38);
      armL.elbow.rotation.set(-1.45, 0, -0.62);
      armL.hand.rotation.set(-0.35, 0.2, -0.55);

      armR.shoulder.rotation.set(-0.62, -0.35, 0.38);
      armR.elbow.rotation.set(-1.45, 0, 0.62);
      armR.hand.rotation.set(-0.35, -0.2, 0.55);
    } else if (poseName === "turnaround") {
      standBase.visible = true;
      kneelBase.visible = false;
      upper.position.set(0, 0.90 + breath * 0.006, 0);
      sash.scale.y = 1.0;

      // Hands clasped peacefully together in front of waist (daniel-turnaround.png)
      armL.shoulder.rotation.set(-0.30, 0.25, -0.14);
      armL.elbow.rotation.set(-0.98, 0, -0.82);
      armL.hand.rotation.set(0, 0, -0.35);

      armR.shoulder.rotation.set(-0.30, -0.25, 0.14);
      armR.elbow.rotation.set(-0.98, 0, 0.82);
      armR.hand.rotation.set(0, 0, 0.35);
    } else {
      // "standing": Brave and Trusting (right hand placed warmly on heart, daniel-poses.png)
      standBase.visible = true;
      kneelBase.visible = false;
      upper.position.set(0, 0.90 + breath * 0.008, 0);
      head.rotation.x = -0.05 + breath * 0.015;
      sash.scale.y = 1.0;

      armR.shoulder.rotation.set(-0.55, -0.15, -0.12);
      armR.elbow.rotation.set(-1.42, 0, 0.78);
      armR.hand.rotation.set(0, 0, 0.28);

      armL.shoulder.rotation.set(0.08, 0, 0.12);
      armL.elbow.rotation.set(-0.20, 0, -0.06);
      armL.hand.rotation.set(0, 0, 0);
    }
  }

  setPose("kneel", 0);

  return {
    group,
    setPose,
    update(daniel, dt) {
      idleTime += dt;
      group.position.set(daniel.x, 0, daniel.y);
      if (daniel.rise > 0.35) {
        setPose("standing", idleTime);
        const u = MathUtils.smoothstep(daniel.rise, 0.35, 1);
        upper.position.y = MathUtils.lerp(0.65, 0.90, u);
      } else {
        setPose("kneel", idleTime);
        if (daniel.rise > 0) upper.position.y += daniel.rise * 0.35;
      }
      group.rotation.z = Math.sin(daniel.flinch * 18) * daniel.flinch * 0.08;
      pulseEmissive(rig, daniel.flinch, 0.55, 0.12, 0.06);
    },
  };
}
