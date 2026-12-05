import {
  BufferAttribute, BufferGeometry, Color, MathUtils, Matrix3, Mesh, MeshStandardMaterial, SphereGeometry, Vector3,
} from "./vendor/three.min.js";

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

const vPos = new Vector3();
const vNor = new Vector3();
const nMat = new Matrix3();

// Merge direct static Mesh children sharing the same single Material inside every Group in a hierarchy.
// Keeps animated joint Groups completely intact while slashing WebGL draw calls ~3-4x.
export function optimizeDraws(root) {
  const groups = [];
  root.traverse((node) => {
    if (node.isGroup || node.isScene) groups.push(node);
  });
  for (const group of groups) {
    const buckets = new Map();
    for (const child of [...group.children]) {
      if (!child.isMesh || child.children.length > 0 || Array.isArray(child.material) || child.userData.noMerge) continue;
      let list = buckets.get(child.material);
      if (!list) {
        list = [];
        buckets.set(child.material, list);
      }
      list.push(child);
    }
    for (const [material, meshes] of buckets) {
      if (meshes.length < 2) continue;
      let totalVerts = 0;
      let totalIndices = 0;
      for (const m of meshes) {
        const g = m.geometry;
        totalVerts += g.attributes.position.count;
        totalIndices += g.index ? g.index.count : g.attributes.position.count;
      }
      const posArr = new Float32Array(totalVerts * 3);
      const norArr = new Float32Array(totalVerts * 3);
      const uvArr = new Float32Array(totalVerts * 2);
      const idxArr = totalVerts > 65535 ? new Uint32Array(totalIndices) : new Uint16Array(totalIndices);
      let vOff = 0;
      let iOff = 0;
      let anyCast = false;
      let anyRecv = false;

      for (const m of meshes) {
        m.updateMatrix();
        nMat.getNormalMatrix(m.matrix);
        const g = m.geometry;
        const p = g.attributes.position;
        const n = g.attributes.normal;
        const uv = g.attributes.uv;
        if (m.castShadow) anyCast = true;
        if (m.receiveShadow) anyRecv = true;

        for (let i = 0; i < p.count; i++) {
          vPos.fromBufferAttribute(p, i).applyMatrix4(m.matrix);
          posArr[(vOff + i) * 3] = vPos.x;
          posArr[(vOff + i) * 3 + 1] = vPos.y;
          posArr[(vOff + i) * 3 + 2] = vPos.z;
          if (n) {
            vNor.fromBufferAttribute(n, i).applyMatrix3(nMat).normalize();
            norArr[(vOff + i) * 3] = vNor.x;
            norArr[(vOff + i) * 3 + 1] = vNor.y;
            norArr[(vOff + i) * 3 + 2] = vNor.z;
          }
          if (uv) {
            uvArr[(vOff + i) * 2] = uv.getX(i);
            uvArr[(vOff + i) * 2 + 1] = uv.getY(i);
          }
        }
        if (g.index) {
          const idx = g.index;
          for (let i = 0; i < idx.count; i++) idxArr[iOff + i] = idx.getX(i) + vOff;
          iOff += idx.count;
        } else {
          for (let i = 0; i < p.count; i++) idxArr[iOff + i] = vOff + i;
          iOff += p.count;
        }
        vOff += p.count;
        group.remove(m);
      }

      const merged = new BufferGeometry();
      merged.setAttribute("position", new BufferAttribute(posArr, 3));
      merged.setAttribute("normal", new BufferAttribute(norArr, 3));
      merged.setAttribute("uv", new BufferAttribute(uvArr, 2));
      merged.setIndex(new BufferAttribute(idxArr, 1));
      const out = new Mesh(merged, material);
      out.castShadow = anyCast;
      out.receiveShadow = anyRecv;
      group.add(out);
    }
  }
}

export function enableShadows(root) {
  optimizeDraws(root);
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
