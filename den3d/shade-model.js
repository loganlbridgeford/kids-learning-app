import {
  BoxGeometry, CapsuleGeometry, ConeGeometry, CylinderGeometry, Group, LatheGeometry, MathUtils, SphereGeometry,
  TorusGeometry, Vector2,
} from "./vendor/three.min.js";
import { CHAR_SCALE, TAU, addPart, dampAngle, enableShadows, makeMat } from "./rig-utils.js";

const YAW_RATE = 10;

function attachWeapon(hand, kind, weaponMat, glowMat) {
  if (kind === "sword") {
    addPart(hand, new CylinderGeometry(0.02, 0.02, 0.16, 6), weaponMat, [0, 0, 0.04], [Math.PI / 2, 0, 0]);
    addPart(hand, new BoxGeometry(0.18, 0.03, 0.03), glowMat, [0, 0, 0.12]);
    addPart(hand, new ConeGeometry(0.045, 0.72, 4), glowMat, [0, 0, 0.48], [Math.PI / 2, 0, 0]);
  } else if (kind === "spear") {
    addPart(hand, new CylinderGeometry(0.024, 0.024, 1.45, 6), weaponMat, [0, 0, 0.35], [Math.PI / 2, 0, 0]);
    addPart(hand, new ConeGeometry(0.065, 0.28, 5), glowMat, [0, 0, 1.15], [Math.PI / 2, 0, 0]);
  } else if (kind === "club") {
    addPart(hand, new CylinderGeometry(0.035, 0.065, 0.75, 7), weaponMat, [0, 0, 0.25], [Math.PI / 2, 0, 0]);
    addPart(hand, new SphereGeometry(0.12, 8, 6), glowMat, [0, 0, 0.62]);
  } else if (kind === "archer") {
    addPart(hand, new TorusGeometry(0.34, 0.024, 6, 16, Math.PI * 1.1), glowMat, [0, 0, 0.12], [0, Math.PI / 2, -Math.PI * 0.55]);
  }
}

export function createShadePool(scale = CHAR_SCALE) {
  const free = [];
  const cloakMat = makeMat({ color: 0x3a205c, emissive: 0x1a0936, emissiveIntensity: 0.75, roughness: 0.85 });
  const hoodMat = makeMat({ color: 0x2a1448, emissive: 0x14062b, emissiveIntensity: 0.65, roughness: 0.88 });
  const eyeMat = makeMat({ color: 0xe9d2ff, emissive: 0xb97aff, emissiveIntensity: 1.8, roughness: 0.2 });
  const weaponMat = makeMat({ color: 0x241338, emissive: 0x3b1870, emissiveIntensity: 0.7, roughness: 0.7 });
  const glowMat = makeMat({ color: 0x8e56e0, emissive: 0x6b2dc7, emissiveIntensity: 1.0, roughness: 0.45 });

  function build(kind) {
    const group = new Group();
    const rig = new Group();
    rig.scale.setScalar(scale * 0.94);
    group.add(rig);

    const body = new Group();
    rig.add(body);

    // Floating cloaked shadow robe tapering down to wispy hem
    const pts = [
      new Vector2(0.10, 1.32), new Vector2(0.24, 1.16), new Vector2(0.20, 0.78),
      new Vector2(0.29, 0.26), new Vector2(0.22, 0.08),
    ];
    addPart(body, new LatheGeometry(pts, 14), cloakMat);

    // Pointed dark hood & glowing eyes inside shadow cowl
    const head = new Group();
    head.position.set(0, 1.32, 0);
    body.add(head);
    addPart(head, new SphereGeometry(0.15, 12, 10), hoodMat, [0, 0.08, 0]);
    addPart(head, new ConeGeometry(0.16, 0.28, 10), hoodMat, [0, 0.16, -0.06], [-0.45, 0, 0]);
    addPart(head, new SphereGeometry(0.028, 6, 6), eyeMat, [-0.052, 0.08, 0.125]);
    addPart(head, new SphereGeometry(0.028, 6, 6), eyeMat, [0.052, 0.08, 0.125]);

    const armR = new Group();
    armR.position.set(-0.24, 1.14, 0.04);
    body.add(armR);
    addPart(armR, new CapsuleGeometry(0.06, 0.34, 5, 8), cloakMat, [0, -0.18, 0]);
    const handR = new Group();
    handR.position.set(0, -0.36, 0.04);
    armR.add(handR);
    attachWeapon(handR, kind, weaponMat, glowMat);

    const armL = new Group();
    armL.position.set(0.24, 1.14, 0.04);
    body.add(armL);
    addPart(armL, new CapsuleGeometry(0.06, 0.34, 5, 8), cloakMat, [0, -0.18, 0]);

    enableShadows(group);
    return { kind, group, body, armR, armL, head, yaw: 0, phase: 0, swing: 0 };
  }

  return {
    take(kind) {
      const at = free.findIndex((actor) => actor.kind === kind);
      return at >= 0 ? free.splice(at, 1)[0] : build(kind);
    },
    give(actor) {
      actor.group.visible = false;
      free.push(actor);
    },
    update(actor, foe, aimAt, fired, dt) {
      actor.yaw = dampAngle(actor.yaw, Math.PI / 2 - aimAt, YAW_RATE, dt);
      actor.group.visible = true;
      actor.group.position.set(foe.x, 0, foe.y);
      actor.group.rotation.y = actor.yaw;

      const speed = Math.hypot(foe.vx, foe.vy);
      actor.phase = (actor.phase + dt * (2.6 + speed * 2.5)) % TAU;
      actor.body.position.y = 0.06 + Math.sin(actor.phase) * 0.04;
      actor.body.rotation.x = MathUtils.clamp(speed * 0.22, 0, 0.25);

      if (actor.kind === "archer") {
        actor.armR.rotation.set(-1.35, 0.15, 0);
        actor.armL.rotation.set(-1.3, -0.4, 0);
        if (fired) actor.body.rotation.x = -0.25;
      } else if (foe.stagger > 0) {
        actor.body.rotation.x = -0.35;
        actor.armR.rotation.set(-0.6, 0, -0.5);
        actor.armL.rotation.set(-0.6, 0, 0.5);
      } else if (foe.windup > 0) {
        actor.armR.rotation.set(-2.3, 0, -0.45);
        actor.armL.rotation.set(-0.4, 0, 0.3);
      } else if (foe.swing > 0) {
        actor.armR.rotation.set(-0.45, 0.6, 0.35);
        actor.armL.rotation.set(0.3, 0, 0.2);
      } else {
        actor.armR.rotation.set(-0.35 + Math.sin(actor.phase) * 0.2, 0, -0.15);
        actor.armL.rotation.set(-0.2 - Math.sin(actor.phase) * 0.2, 0, 0.15);
      }
    },
  };
}
