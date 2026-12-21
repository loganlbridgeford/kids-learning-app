// The sculpted cast's and the lions' idle clips move the chest about a degree, which reads as frozen on a phone.
// This layers a slow breath, a weight shift and a glance over the clip on the spine, chest, neck
// and head only, about the character's own axes, so the hips and feet stay planted on the ground.
const LAYERS = [
  ["Spine", (breath, sway) => [0.02 * breath, 0, 0.035 * sway]],
  ["Chest", (breath, sway, look) => [0.05 * breath, 0.035 * look, -0.02 * sway]],
  ["Neck", (breath, sway, look) => [-0.02 * breath, 0.06 * look, 0]],
  ["Head", (breath, sway, look, nod) => [-0.025 * breath + 0.05 * nod, 0.12 * look, -0.02 * sway]]
];

export function createIdleLife(THREE, root, seed) {
  const bones = {};
  const euler = new THREE.Euler();
  const turn = new THREE.Quaternion();
  const frame = new THREE.Quaternion();
  const parent = new THREE.Quaternion();
  const inverse = new THREE.Quaternion();
  return (t, weight = 1) => {
    if (!(weight > 0)) return;
    if (!bones.Head) root.traverse((o) => {
      if (o.isBone && !bones[o.name]) bones[o.name] = o;
    });
    const breath = Math.sin(t * 1.45 + seed);
    const sway = Math.sin(t * 0.52 + seed * 2.3);
    const look = Math.sin(t * 0.55 + seed * 3.7) * 0.7 + Math.sin(t * 1.3 + seed) * 0.3;
    const nod = Math.sin(t * 0.9 + seed * 1.9);
    root.getWorldQuaternion(frame);
    for (const [name, motion] of LAYERS) {
      const bone = bones[name];
      if (!bone) continue;
      const [x, y, z] = motion(breath, sway, look, nod);
      turn.setFromEuler(euler.set(x * weight, y * weight, z * weight)).premultiply(frame).multiply(parent.copy(frame).invert());
      bone.parent.getWorldQuaternion(parent);
      bone.quaternion.premultiply(turn.premultiply(inverse.copy(parent).invert()).multiply(parent));
    }
  };
}
