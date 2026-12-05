import { Color, MathUtils, Mesh, MeshStandardMaterial, SphereGeometry } from "./vendor/three.min.js";

export const TAU = Math.PI * 2;
// World metres per concept-art metre (matches scale-knight-daniel-lion-v2.png relative ratios).
export const CHAR_SCALE = 0.76;

export function dampAngle(from, to, rate, dt) {
  const delta = MathUtils.euclideanModulo(to - from + Math.PI, TAU) - Math.PI;
  return from + delta * (1 - Math.exp(-rate * dt));
}

export function makeMat(opts) {
  return new MeshStandardMaterial({ roughness: 0.75, metalness: 0.04, ...opts });
}

export function addPart(parent, geometry, material, pos, rot, scale) {
  const mesh = new Mesh(geometry, material);
  if (pos) mesh.position.set(pos[0], pos[1], pos[2]);
  if (rot) mesh.rotation.set(rot[0], rot[1], rot[2]);
  if (scale) {
    if (typeof scale === "number") mesh.scale.setScalar(scale);
    else mesh.scale.set(scale[0], scale[1], scale[2]);
  }
  parent.add(mesh);
  return mesh;
}

// Create a sculpted organic ellipsoid by deforming sphere vertices smoothly.
export function sculptSphere(rx, ry, rz, segW, segH, deform) {
  const geo = new SphereGeometry(1, segW, segH);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i) * rx;
    let y = pos.getY(i) * ry;
    let z = pos.getZ(i) * rz;
    if (deform) {
      const p = deform(x, y, z, pos.getX(i), pos.getY(i), pos.getZ(i));
      if (p) {
        x = p[0];
        y = p[1];
        z = p[2];
      }
    }
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

export function enableShadows(root) {
  root.traverse((node) => {
    if (!node.isMesh) return;
    if (!node.userData.noShadow) {
      node.castShadow = true;
      node.receiveShadow = true;
    }
    if (node.material && node.material.emissive && !node.userData.baseEmissive) {
      node.userData.baseEmissive = node.material.emissive.clone();
    }
  });
}

const tmpColor = new Color();

export function pulseEmissive(root, amount, r, g, b) {
  root.traverse((node) => {
    if (!node.isMesh || !node.material || !node.material.emissive) return;
    const base = node.userData.baseEmissive;
    if (!base) return;
    tmpColor.setRGB(base.r + r * amount, base.g + g * amount, base.b + b * amount);
    node.material.emissive.copy(tmpColor);
  });
}
