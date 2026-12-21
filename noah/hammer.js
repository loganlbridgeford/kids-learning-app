const CYCLE = 1.15;
const LIFT_END = 0.58;
const HOLD_END = 0.7;
const STRIKE_END = 0.82;
const GRIP = [-0.16, 0.6, 0.242];
const BLEND_RATE = 7;
const PLANE_X = -0.27;

const smooth = (u) => u * u * (3 - 2 * u);
const lerp = (a, b, u) => a + (b - a) * u;

export function hammerLift(t) {
  const u = (((t % CYCLE) + CYCLE) % CYCLE) / CYCLE;
  if (u < LIFT_END) return smooth(u / LIFT_END);
  if (u < HOLD_END) return 1 + 0.04 * Math.sin((Math.PI * (u - LIFT_END)) / (HOLD_END - LIFT_END));
  if (u < STRIKE_END) return 1 - Math.pow((u - HOLD_END) / (STRIKE_END - HOLD_END), 2.2);
  return 0.06 * Math.sin((Math.PI * (u - STRIKE_END)) / (1 - STRIKE_END));
}

export function hammerStruck(prev, t) {
  const n = (x) => Math.floor(x / CYCLE - STRIKE_END);
  return t > prev && n(t) > n(prev);
}

const POSES = {
  hammer(lift) {
    const hand = lerp(-0.96, 1.5, lift);
    return {
      wrist: [PLANE_X, lerp(1.124, 1.5, lift), lerp(0.29, 0.06, lift) + 0.12 * Math.sin(Math.PI * lift)],
      hand,
      handle: hand + lerp(0.75, 1.05, lift),
      pole: [-1, -0.5, -0.3],
      lean: 0.08 + 0.12 * (1 - lift)
    };
  },
  carry() {
    return { wrist: [-0.25, 0.86, 0.06], hand: -1.66, handle: -0.61, pole: [-0.4, 0, -1], lean: 0 };
  }
};

export function createHammerArm(THREE, model) {
  const bones = {};
  let mesh = null;
  model.traverse((o) => {
    if (o.isBone) bones[o.name] = o;
    if (o.isSkinnedMesh && o.name === "noah_mallet") mesh = o;
  });
  const mallet = bones.Mallet;
  const meshToBone = new THREE.Matrix4();
  if (mesh) meshToBone.multiplyMatrices(mesh.skeleton.boneInverses[mesh.skeleton.bones.indexOf(mallet)], mesh.bindMatrix).invert();
  const right = [bones.UpperArmR, bones.LowerArmR, bones.HandR];
  const left = [bones.UpperArmL, bones.LowerArmL, bones.HandL];
  const driven = [bones.Spine, ...right, ...left];
  const rest = driven.map(() => new THREE.Quaternion());
  const frame = new THREE.Matrix4();
  const frameQ = new THREE.Quaternion();
  const V = Array.from({ length: 12 }, () => new THREE.Vector3());
  const Q = [new THREE.Quaternion(), new THREE.Quaternion(), new THREE.Quaternion(), new THREE.Quaternion()];
  const M = [new THREE.Matrix4(), new THREE.Matrix4(), new THREE.Matrix4()];
  const scale = new THREE.Vector3();
  let armW = 0;
  let groundW = 0;

  const point = (p, out) => out.set(p[0], p[1], p[2]).applyMatrix4(frame);
  const dir = (x, y, z, out) => out.set(x, y, z).applyQuaternion(frameQ).normalize();
  const planeDir = (phi, out) => dir(0, Math.sin(phi), Math.cos(phi), out);

  function aim(bone, to) {
    bone.updateWorldMatrix(true, false);
    const world = bone.getWorldQuaternion(Q[0]);
    Q[1].setFromUnitVectors(V[11].set(0, 1, 0).applyQuaternion(world), to).multiply(world);
    bone.quaternion.copy(bone.parent.getWorldQuaternion(Q[2]).invert().multiply(Q[1]));
    bone.updateMatrixWorld(true);
  }

  function lean(angle) {
    const spine = bones.Spine;
    spine.updateWorldMatrix(true, false);
    Q[3].setFromAxisAngle(dir(1, 0, 0, V[10]), angle).multiply(spine.getWorldQuaternion(Q[0]));
    spine.quaternion.copy(spine.parent.getWorldQuaternion(Q[2]).invert().multiply(Q[3]));
    spine.updateMatrixWorld(true);
  }

  function reach([upper, lower], target, pole) {
    const s = upper.getWorldPosition(V[0]);
    const e0 = lower.getWorldPosition(V[1]);
    const l1 = s.distanceTo(e0);
    const l2 = e0.distanceTo(lower.children.find((c) => c.isBone).getWorldPosition(V[2]));
    const to = V[3].subVectors(target, s);
    const d = Math.min(Math.max(to.length(), 0.05), (l1 + l2) * 0.999);
    to.normalize();
    const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
    const h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
    const bend = V[4].copy(pole).addScaledVector(to, -pole.dot(to)).normalize();
    const elbow = V[5].copy(s).addScaledVector(to, a).addScaledVector(bend, h);
    const wrist = V[6].copy(s).addScaledVector(to, d);
    aim(upper, V[7].subVectors(elbow, s).normalize());
    aim(lower, V[7].subVectors(wrist, elbow).normalize());
  }

  function meshAt(grip, handle, face, out) {
    const y = V[7].copy(handle);
    const x = V[8].copy(face).addScaledVector(y, -face.dot(y)).normalize();
    const z = V[9].crossVectors(x, y);
    out.makeBasis(x.multiplyScalar(scale.x), y.multiplyScalar(scale.y), z.multiplyScalar(scale.z));
    const g = V[10].set(GRIP[0], GRIP[1], GRIP[2]).applyMatrix4(out);
    return out.setPosition(grip.x - g.x, grip.y - g.y, grip.z - g.z);
  }

  return {
    pose(mode, t, dt) {
      if (!mesh) return;
      const k = 1 - Math.exp(-BLEND_RATE * Math.max(0, dt));
      armW += ((POSES[mode] ? 1 : 0) - armW) * k;
      groundW += ((mode === "ground" ? 1 : 0) - groundW) * k;
      model.updateMatrixWorld(true);
      frame.copy(model.matrixWorld);
      model.getWorldQuaternion(frameQ);
      frame.decompose(V[0], Q[0], scale);
      driven.forEach((b, i) => rest[i].copy(b.quaternion));
      const pose = (POSES[mode] || POSES.carry)(mode === "hammer" ? hammerLift(t) : 0);
      lean(pose.lean);
      reach(right, point(pose.wrist, V[9]).clone(), dir(...pose.pole, new THREE.Vector3()));
      aim(right[2], planeDir(pose.hand, V[9]));
      reach(left, point([0.24, 0.87, 0.12], V[9]).clone(), dir(0.3, 0, -1, new THREE.Vector3()));
      aim(left[2], dir(0.1, -1, 0.15, V[9]));
      driven.forEach((b, i) => b.quaternion.copy(rest[i].slerp(b.quaternion, armW)));
      bones.Spine.updateMatrixWorld(true);
      const palm = right[2].localToWorld(new THREE.Vector3(0, 0.075, 0.012));
      const handle = planeDir(pose.handle, new THREE.Vector3());
      meshAt(palm, handle, planeDir(pose.handle - Math.PI / 2, V[0]), M[0]);
      if (groundW > 0.001) {
        meshAt(point([-0.42, 0.045, 0.14], V[1]), dir(0.25, 0, 1, V[2]), dir(1, 0, -0.25, V[3]), M[1]);
        M[0].decompose(V[1], Q[0], V[3]);
        M[1].decompose(V[2], Q[1], V[4]);
        M[0].compose(V[1].lerp(V[2], groundW), Q[0].slerp(Q[1], groundW), V[3]);
      }
      M[0].multiply(meshToBone);
      mallet.parent.updateWorldMatrix(true, false);
      M[2].copy(mallet.parent.matrixWorld).invert().multiply(M[0]).decompose(mallet.position, mallet.quaternion, mallet.scale);
      mallet.updateMatrixWorld(true);
    },
    strikePoint(out) {
      return point([PLANE_X, 0.88, 0.78], out);
    }
  };
}
