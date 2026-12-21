import { storybookHide } from "./storybook-paint.js";

// Sculpted herd animals: a signed-distance body meshed with surface nets, simplified with
// quadric edge collapse, then skinned to a small bone rig. Thin parts (trunk, tusks, ears,
// lower legs, tails) are lofted geometry merged into the same skinned mesh.
// Model space: +x is the head, +y up, ground at y = 0, 1 unit ≈ 1.22 m.

const HIDE = 0;
const KERATIN = 1;
const EYE = 2;
const HAIR = 3;

function cone(a, b, r1, r2, bone, k = 0.06, o = {}) {
  return { t: 0, a, b, r1, r2, bone, k, ...o };
}
function ell(c, r, bone, k = 0.06, o = {}) {
  return { t: 1, c, r, bone, k, ...o };
}
function sides(fn) {
  return [fn(1, "L"), fn(-1, "R")].flat();
}

function prep(p) {
  p.sz = p.sz || 1;
  if (p.t === 0) {
    const ba = [p.b[0] - p.a[0], p.b[1] - p.a[1], p.b[2] - p.a[2]];
    p.l2 = ba[0] * ba[0] + ba[1] * ba[1] + ba[2] * ba[2];
    p.ba = ba;
    p.rr = p.r1 - p.r2;
    p.a2 = p.l2 - p.rr * p.rr;
    p.il2 = 1 / p.l2;
    p.bc = [(p.a[0] + p.b[0]) / 2, (p.a[1] + p.b[1]) / 2, (p.a[2] + p.b[2]) / 2];
    p.br = Math.sqrt(p.l2) / 2 + Math.max(p.r1, p.r2);
    p.cz = p.a[2];
  } else {
    const tilt = p.tilt || 0;
    p.cs = Math.cos(tilt);
    p.sn = Math.sin(tilt);
    p.bc = p.c;
    p.br = Math.max(p.r[0], p.r[1], p.r[2]);
    p.cz = p.c[2];
  }
  return p;
}

function evalPrim(p, x, y, z) {
  z = p.cz + (z - p.cz) / p.sz;
  let d;
  if (p.t === 0) {
    const pax = x - p.a[0], pay = y - p.a[1], paz = z - p.a[2];
    const ba = p.ba, l2 = p.l2;
    const yy = pax * ba[0] + pay * ba[1] + paz * ba[2];
    const zz = yy - l2;
    const xvx = pax * l2 - ba[0] * yy, xvy = pay * l2 - ba[1] * yy, xvz = paz * l2 - ba[2] * yy;
    const x2 = xvx * xvx + xvy * xvy + xvz * xvz;
    const y2 = yy * yy * l2;
    const z2 = zz * zz * l2;
    const k = Math.sign(p.rr) * p.rr * p.rr * x2;
    if (Math.sign(zz) * p.a2 * z2 > k) d = Math.sqrt(x2 + z2) * p.il2 - p.r2;
    else if (Math.sign(yy) * p.a2 * y2 < k) d = Math.sqrt(x2 + y2) * p.il2 - p.r1;
    else d = (Math.sqrt(x2 * p.a2 * p.il2) + yy * p.rr) * p.il2 - p.r1;
  } else {
    const dx = x - p.c[0], dy = y - p.c[1], dz = z - p.c[2];
    const u = dx * p.cs + dy * p.sn;
    const v = -dx * p.sn + dy * p.cs;
    const r = p.r;
    const k0 = Math.sqrt((u / r[0]) ** 2 + (v / r[1]) ** 2 + (dz / r[2]) ** 2);
    const k1 = Math.sqrt((u / (r[0] * r[0])) ** 2 + (v / (r[1] * r[1])) ** 2 + (dz / (r[2] * r[2])) ** 2) + 1e-9;
    d = (k0 * (k0 - 1)) / k1;
  }
  return d * p.sz;
}

function smin(a, b, k) {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
}

function makeField(prims) {
  return (x, y, z) => {
    let d = 1e9;
    for (const p of prims) {
      const bx = x - p.bc[0], by = y - p.bc[1], bz = z - p.bc[2];
      const lb = (Math.sqrt(bx * bx + by * by + bz * bz) - p.br) * p.sz;
      if (p.sub) {
        if (lb > p.k - d) continue;
        d = -smin(-d, evalPrim(p, x, y, z), p.k);
      } else {
        if (lb > d + p.k) continue;
        d = smin(d, evalPrim(p, x, y, z), p.k);
      }
    }
    return -smin(-d, y, 0.02);
  };
}

const CORNER_EDGES = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];

function primBox(prims, h) {
  const lo = [Infinity, Infinity, Infinity];
  const hi = [-Infinity, -Infinity, -Infinity];
  for (const p of prims) {
    if (p.sub) continue;
    for (let k = 0; k < 3; k++) {
      lo[k] = Math.min(lo[k], p.bc[k] - p.br);
      hi[k] = Math.max(hi[k], p.bc[k] + p.br);
    }
  }
  lo[1] = Math.max(lo[1], 0);
  return [lo.map((v) => v - 2 * h), hi.map((v) => v + 2 * h)];
}

function surfaceNets(field, box, h) {
  const lo = box[0], hi = box[1];
  const nx = Math.ceil((hi[0] - lo[0]) / h) + 1;
  const ny = Math.ceil((hi[1] - lo[1]) / h) + 1;
  const nz = Math.ceil((hi[2] - lo[2]) / h) + 1;
  const f = new Float32Array(nx * ny * nz);
  let n = 0;
  for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) f[n++] = field(lo[0] + x * h, lo[1] + y * h, lo[2] + z * h);
  const cx = nx - 1, cy = ny - 1;
  const cell = new Int32Array(cx * cy * (nz - 1)).fill(-1);
  const P = [];
  const v = new Float64Array(8);
  for (let z = 0; z < nz - 1; z++) for (let y = 0; y < cy; y++) for (let x = 0; x < cx; x++) {
    let mask = 0;
    for (let c = 0; c < 8; c++) {
      v[c] = f[x + (c & 1) + nx * (y + ((c >> 1) & 1) + ny * (z + (c >> 2)))];
      if (v[c] < 0) mask |= 1 << c;
    }
    if (mask === 0 || mask === 255) continue;
    let sx = 0, sy = 0, sz = 0, cnt = 0;
    for (const [a, b] of CORNER_EDGES) {
      if (((mask >> a) & 1) === ((mask >> b) & 1)) continue;
      const t = v[a] / (v[a] - v[b]);
      sx += (a & 1) + t * ((b & 1) - (a & 1));
      sy += ((a >> 1) & 1) + t * (((b >> 1) & 1) - ((a >> 1) & 1));
      sz += (a >> 2) + t * ((b >> 2) - (a >> 2));
      cnt++;
    }
    cell[x + cx * (y + cy * z)] = P.length / 3;
    P.push(lo[0] + (x + sx / cnt) * h, lo[1] + (y + sy / cnt) * h, lo[2] + (z + sz / cnt) * h);
  }
  const T = [];
  const at = (x, y, z) => cell[x + cx * (y + cy * z)];
  const quad = (q, axis, inside) => {
    if (q.some((i) => i < 0)) return;
    const [a, b, c, d] = q;
    const ac = [P[c * 3] - P[a * 3], P[c * 3 + 1] - P[a * 3 + 1], P[c * 3 + 2] - P[a * 3 + 2]];
    const bd = [P[d * 3] - P[b * 3], P[d * 3 + 1] - P[b * 3 + 1], P[d * 3 + 2] - P[b * 3 + 2]];
    const nrm = [ac[1] * bd[2] - ac[2] * bd[1], ac[2] * bd[0] - ac[0] * bd[2], ac[0] * bd[1] - ac[1] * bd[0]];
    if (nrm[axis] * (inside ? 1 : -1) < 0) q.reverse();
    const [e, g, i, j] = q;
    const d2 = (u, w) => (P[u * 3] - P[w * 3]) ** 2 + (P[u * 3 + 1] - P[w * 3 + 1]) ** 2 + (P[u * 3 + 2] - P[w * 3 + 2]) ** 2;
    if (d2(e, i) < d2(g, j)) T.push(e, g, i, e, i, j);
    else T.push(e, g, j, g, i, j);
  };
  for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
    const i0 = x + nx * (y + ny * z);
    const in0 = f[i0] < 0;
    if (x < nx - 1 && y > 0 && z > 0 && y < ny - 1 && z < nz - 1 && in0 !== f[i0 + 1] < 0) quad([at(x, y - 1, z - 1), at(x, y, z - 1), at(x, y, z), at(x, y - 1, z)], 0, in0);
    if (y < ny - 1 && x > 0 && z > 0 && x < nx - 1 && z < nz - 1 && in0 !== f[i0 + nx] < 0) quad([at(x - 1, y, z - 1), at(x, y, z - 1), at(x, y, z), at(x - 1, y, z)], 1, in0);
    if (z < nz - 1 && x > 0 && y > 0 && x < nx - 1 && y < ny - 1 && in0 !== f[i0 + nx * ny] < 0) quad([at(x - 1, y - 1, z), at(x, y - 1, z), at(x, y, z), at(x - 1, y, z)], 2, in0);
  }
  return { P: Float64Array.from(P), T: Int32Array.from(T) };
}

class Heap {
  constructor() { this.a = []; }
  push(e) {
    const a = this.a;
    a.push(e);
    let i = a.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (a[p].c <= e.c) break;
      a[i] = a[p];
      i = p;
    }
    a[i] = e;
  }
  pop() {
    const a = this.a;
    const top = a[0];
    const last = a.pop();
    if (a.length) {
      let i = 0;
      for (;;) {
        const l = i * 2 + 1;
        if (l >= a.length) break;
        const r = l + 1;
        const m = r < a.length && a[r].c < a[l].c ? r : l;
        if (a[m].c >= last.c) break;
        a[i] = a[m];
        i = m;
      }
      a[i] = last;
    }
    return top;
  }
}

// Quadric edge collapse down to `target` triangles, keeping the mesh closed and unflipped.
function simplify(P, T, target, lenWeight) {
  const n = P.length / 3;
  const m = T.length / 3;
  const Q = new Float64Array(n * 10);
  const vt = Array.from({ length: n }, () => []);
  const normalOf = (a, b, c, out) => {
    const ux = P[b * 3] - P[a * 3], uy = P[b * 3 + 1] - P[a * 3 + 1], uz = P[b * 3 + 2] - P[a * 3 + 2];
    const wx = P[c * 3] - P[a * 3], wy = P[c * 3 + 1] - P[a * 3 + 1], wz = P[c * 3 + 2] - P[a * 3 + 2];
    out[0] = uy * wz - uz * wy;
    out[1] = uz * wx - ux * wz;
    out[2] = ux * wy - uy * wx;
    return out;
  };
  const nv = [0, 0, 0];
  for (let t = 0; t < m; t++) {
    const a = T[t * 3], b = T[t * 3 + 1], c = T[t * 3 + 2];
    normalOf(a, b, c, nv);
    const len = Math.hypot(nv[0], nv[1], nv[2]);
    if (len < 1e-14) continue;
    const nx = nv[0] / len, ny = nv[1] / len, nz = nv[2] / len;
    const d = -(nx * P[a * 3] + ny * P[a * 3 + 1] + nz * P[a * 3 + 2]);
    const w = len * 0.5;
    const q = [nx * nx, nx * ny, nx * nz, nx * d, ny * ny, ny * nz, ny * d, nz * nz, nz * d, d * d];
    for (const v of [a, b, c]) {
      for (let k = 0; k < 10; k++) Q[v * 10 + k] += q[k] * w;
      vt[v].push(t);
    }
  }
  const alive = new Uint8Array(m).fill(1);
  const dead = new Uint8Array(n);
  const stamp = new Int32Array(n);
  const err = (u, v, x, y, z) => {
    const q = (k) => Q[u * 10 + k] + Q[v * 10 + k];
    return q(0) * x * x + 2 * q(1) * x * y + 2 * q(2) * x * z + 2 * q(3) * x + q(4) * y * y + 2 * q(5) * y * z + 2 * q(6) * y + q(7) * z * z + 2 * q(8) * z + q(9);
  };
  const heap = new Heap();
  const pushEdge = (u, v) => {
    const ux = P[u * 3], uy = P[u * 3 + 1], uz = P[u * 3 + 2];
    const vx = P[v * 3], vy = P[v * 3 + 1], vz = P[v * 3 + 2];
    const cands = [[ux, uy, uz], [vx, vy, vz], [(ux + vx) / 2, (uy + vy) / 2, (uz + vz) / 2]];
    let best = null;
    let bestC = Infinity;
    for (const c of cands) {
      const e = err(u, v, c[0], c[1], c[2]);
      if (e < bestC) { bestC = e; best = c; }
    }
    const l2 = (ux - vx) ** 2 + (uy - vy) ** 2 + (uz - vz) ** 2;
    heap.push({ c: Math.max(0, bestC) + lenWeight * l2, u, v, su: stamp[u], sv: stamp[v], p: best });
  };
  const neighbours = (u) => {
    const s = new Set();
    for (const t of vt[u]) {
      if (!alive[t]) continue;
      for (let k = 0; k < 3; k++) if (T[t * 3 + k] !== u) s.add(T[t * 3 + k]);
    }
    return s;
  };
  const seen = new Set();
  for (let t = 0; t < m; t++) {
    for (let k = 0; k < 3; k++) {
      const a = T[t * 3 + k], b = T[t * 3 + ((k + 1) % 3)];
      const key = Math.min(a, b) * n + Math.max(a, b);
      if (seen.has(key)) continue;
      seen.add(key);
      pushEdge(a, b);
    }
  }
  let tris = m;
  const before = [0, 0, 0];
  const after = [0, 0, 0];
  while (tris > target && heap.a.length) {
    const e = heap.pop();
    const { u, v } = e;
    if (dead[u] || dead[v] || stamp[u] !== e.su || stamp[v] !== e.sv) continue;
    const nu = neighbours(u);
    const nvs = neighbours(v);
    let common = 0;
    for (const w of nu) if (nvs.has(w)) common++;
    if (common !== 2) continue;
    let ok = true;
    const save = [P[u * 3], P[u * 3 + 1], P[u * 3 + 2], P[v * 3], P[v * 3 + 1], P[v * 3 + 2]];
    for (const list of [vt[u], vt[v]]) {
      for (const t of list) {
        if (!alive[t]) continue;
        const a = T[t * 3], b = T[t * 3 + 1], c = T[t * 3 + 2];
        const hasU = a === u || b === u || c === u;
        const hasV = a === v || b === v || c === v;
        if (hasU && hasV) continue;
        normalOf(a, b, c, before);
        for (const w of [u, v]) { P[w * 3] = e.p[0]; P[w * 3 + 1] = e.p[1]; P[w * 3 + 2] = e.p[2]; }
        normalOf(a, b, c, after);
        P[u * 3] = save[0]; P[u * 3 + 1] = save[1]; P[u * 3 + 2] = save[2];
        P[v * 3] = save[3]; P[v * 3 + 1] = save[4]; P[v * 3 + 2] = save[5];
        const lb = Math.hypot(before[0], before[1], before[2]);
        const la = Math.hypot(after[0], after[1], after[2]);
        if (la < 1e-12 || (before[0] * after[0] + before[1] * after[1] + before[2] * after[2]) < 0.3 * lb * la) { ok = false; break; }
      }
      if (!ok) break;
    }
    if (!ok) continue;
    P[u * 3] = e.p[0]; P[u * 3 + 1] = e.p[1]; P[u * 3 + 2] = e.p[2];
    for (let k = 0; k < 10; k++) Q[u * 10 + k] += Q[v * 10 + k];
    for (const t of vt[v]) {
      if (!alive[t]) continue;
      const a = T[t * 3], b = T[t * 3 + 1], c = T[t * 3 + 2];
      if (a === u || b === u || c === u) {
        alive[t] = 0;
        tris--;
        continue;
      }
      for (let k = 0; k < 3; k++) if (T[t * 3 + k] === v) T[t * 3 + k] = u;
      vt[u].push(t);
    }
    dead[v] = 1;
    stamp[u]++;
    vt[u] = vt[u].filter((t) => alive[t]);
    for (const w of neighbours(u)) pushEdge(u, w);
  }
  const remap = new Int32Array(n).fill(-1);
  const outP = [];
  const outT = [];
  for (let t = 0; t < m; t++) {
    if (!alive[t]) continue;
    for (let k = 0; k < 3; k++) {
      const v = T[t * 3 + k];
      if (remap[v] < 0) {
        remap[v] = outP.length / 3;
        outP.push(P[v * 3], P[v * 3 + 1], P[v * 3 + 2]);
      }
      outT.push(remap[v]);
    }
  }
  return { P: outP, T: outT };
}

function gradient(field, x, y, z) {
  const e = 1e-3;
  const g = [
    field(x + e, y, z) - field(x - e, y, z),
    field(x, y + e, z) - field(x, y - e, z),
    field(x, y, z + e) - field(x, y, z - e)
  ];
  const l = Math.hypot(g[0], g[1], g[2]) || 1;
  return [g[0] / l, g[1] / l, g[2] / l];
}

class Sculpt {
  constructor(spec) {
    this.spec = spec;
    this.boneIndex = Object.fromEntries(spec.bones.map((b, i) => [b.name, i]));
    this.prims = spec.prims.map(prep);
    for (const p of this.prims) p.bi = this.boneIndex[p.bone];
    this.field = makeField(this.prims);
    this.pos = [];
    this.nor = [];
    this.col = [];
    this.si = [];
    this.sw = [];
    this.idx = [[], [], [], []];
  }
  occlusion(p, n) {
    let o = 0;
    let w = 1;
    for (let i = 1; i <= 5; i++) {
      const h = i * this.spec.aoStep;
      o += w * (h - this.field(p[0] + n[0] * h, p[1] + n[1] * h, p[2] + n[2] * h));
      w *= 0.55;
    }
    return Math.min(1, Math.max(0.42, 1 - o * this.spec.aoGain));
  }
  fieldWeights(x, y, z) {
    const best = new Float64Array(this.spec.bones.length).fill(Infinity);
    for (const p of this.prims) {
      if (p.sub) continue;
      const d = evalPrim(p, x, y, z);
      if (d < best[p.bi]) best[p.bi] = d;
    }
    let dmin = Infinity;
    for (const d of best) dmin = Math.min(dmin, d);
    return [...best].map((d, i) => [i, Math.exp(-(d - dmin) / this.spec.sigma)]);
  }
  vert(p, n, c, weights) {
    const top = weights.filter((w) => w[1] > 1e-4).sort((a, b) => b[1] - a[1]).slice(0, 4);
    const sum = top.reduce((s, w) => s + w[1], 0) || 1;
    for (let k = 0; k < 4; k++) {
      this.si.push(top[k] ? top[k][0] : 0);
      this.sw.push(top[k] ? top[k][1] / sum : 0);
    }
    this.pos.push(p[0], p[1], p[2]);
    this.nor.push(n[0], n[1], n[2]);
    this.col.push(c[0], c[1], c[2]);
    return this.pos.length / 3 - 1;
  }
  body() {
    const { cell, target, lenWeight } = this.spec;
    const nets = surfaceNets(this.field, primBox(this.prims, cell), cell);
    const low = simplify(nets.P, nets.T, target, lenWeight);
    const base = this.pos.length / 3;
    for (let i = 0; i < low.P.length; i += 3) {
      let x = low.P[i], y = low.P[i + 1], z = low.P[i + 2];
      for (let k = 0; k < 3; k++) {
        const d = this.field(x, y, z);
        const g = gradient(this.field, x, y, z);
        x -= g[0] * d;
        y -= g[1] * d;
        z -= g[2] * d;
      }
      const p = [x, y, z];
      const n = gradient(this.field, x, y, z);
      const ao = this.occlusion(p, n);
      this.vert(p, n, this.spec.paint(p, n, ao, "body"), this.fieldWeights(x, y, z));
    }
    for (const i of low.T) this.idx[HIDE].push(base + i);
    return { dense: nets.T.length / 3, body: low.T.length / 3 };
  }
  // geo: indexed or not, already in model space. weightFn(p) → [[boneName, w], ...] or null for field weights.
  geometry(geo, mat, tag, weightFn) {
    if (!geo.attributes.normal) geo.computeVertexNormals();
    const P = geo.attributes.position;
    const N = geo.attributes.normal;
    const base = this.pos.length / 3;
    for (let i = 0; i < P.count; i++) {
      const p = [P.getX(i), P.getY(i), P.getZ(i)];
      const n = [N.getX(i), N.getY(i), N.getZ(i)];
      const ao = this.occlusion(p, n);
      const w = weightFn ? weightFn(p).map(([b, v]) => [this.boneIndex[b], v]) : this.fieldWeights(p[0], p[1], p[2]);
      this.vert(p, n, this.spec.paint(p, n, ao, tag), w);
    }
    const I = geo.index.array;
    for (let i = 0; i < I.length; i++) this.idx[mat].push(base + I[i]);
  }
  build(THREE) {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(this.nor, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(this.col, 3));
    g.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(this.si, 4));
    g.setAttribute("skinWeight", new THREE.Float32BufferAttribute(this.sw, 4));
    const all = [];
    this.idx.forEach((list, mat) => {
      g.addGroup(all.length, list.length, mat);
      for (const i of list) all.push(i);
    });
    g.setIndex(all);
    return g;
  }
}

// Lofted tube along a Catmull-Rom path; radius(s) in model units, s in [0, 1] along the path.
function tube(THREE, pts, radius, rings, radial) {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
  const geo = new THREE.TubeGeometry(curve, rings, 1, radial, false);
  const P = geo.attributes.position;
  const c = new THREE.Vector3();
  const v = new THREE.Vector3();
  for (let i = 0; i <= rings; i++) {
    curve.getPointAt(i / rings, c);
    const r = radius(i / rings) * (i === rings ? 0.05 : 1);
    for (let j = 0; j <= radial; j++) {
      const k = i * (radial + 1) + j;
      v.fromBufferAttribute(P, k).sub(c).multiplyScalar(r).add(c);
      P.setXYZ(k, v.x, v.y, v.z);
    }
  }
  geo.computeVertexNormals();
  const N = geo.attributes.normal;
  for (let i = 0; i <= rings; i++) {
    const a = i * (radial + 1);
    const b = a + radial;
    v.set(N.getX(a) + N.getX(b), N.getY(a) + N.getY(b), N.getZ(a) + N.getZ(b)).normalize();
    N.setXYZ(a, v.x, v.y, v.z);
    N.setXYZ(b, v.x, v.y, v.z);
  }
  return { geo, curve };
}

// Chain weights: s in [0, 1] spread linearly across the named bones.
function chain(names) {
  return (s) => {
    const f = Math.min(names.length - 1, Math.max(0, s * (names.length - 1)));
    const i = Math.floor(f);
    const t = f - i;
    if (i >= names.length - 1) return [[names[names.length - 1], 1]];
    return [[names[i], 1 - t], [names[i + 1], t]];
  };
}
function alongCurve(curve, samples = 64) {
  const pts = [];
  for (let i = 0; i <= samples; i++) pts.push(curve.getPointAt(i / samples));
  return (p) => {
    let best = 0;
    let bd = Infinity;
    pts.forEach((q, i) => {
      const d = (q.x - p[0]) ** 2 + (q.y - p[1]) ** 2 + (q.z - p[2]) ** 2;
      if (d < bd) { bd = d; best = i; }
    });
    return best / samples;
  };
}

// A thin leaf (an ear) as a fan around `centre` out to `outline`, thickened and cupped.
// Built in a local plane: x back/forward, y up, z out of the plane; `fold` curls the top edge outward.
function leaf(THREE, outline, centre, thick, cup, fold = 0, rings = 6) {
  const loop = new THREE.CatmullRomCurve3(outline.map((q) => new THREE.Vector3(q[0], q[1], 0)), true);
  outline = loop.getSpacedPoints(32).slice(0, 32).map((v) => [v.x, v.y]);
  const pos = [];
  const idx = [];
  const S = outline.length;
  const ring = (rho, side) => {
    const out = [];
    for (let j = 0; j < S; j++) {
      const x = centre[0] + rho * (outline[j][0] - centre[0]);
      const y = centre[1] + rho * (outline[j][1] - centre[1]);
      const th = thick * (1 - 0.75 * rho) + 0.003 + 0.006 * smooth(0.8, 1, rho);
      pos.push(x, y, cup * rho * rho + fold * smooth(0.06, 0.2, y) * rho + side * th);
      out.push(pos.length / 3 - 1);
    }
    return out;
  };
  const rims = [1, -1].map((side) => {
    pos.push(centre[0], centre[1], side * (thick + 0.003));
    let prev = Array(S).fill(pos.length / 3 - 1);
    for (let i = 1; i <= rings; i++) {
      const cur = ring(i / rings, side);
      for (let j = 0; j < S; j++) {
        const j1 = (j + 1) % S;
        const quad = [prev[j], cur[j], cur[j1], prev[j1]];
        if (side > 0) idx.push(quad[0], quad[1], quad[2], quad[0], quad[2], quad[3]);
        else idx.push(quad[0], quad[2], quad[1], quad[0], quad[3], quad[2]);
      }
      prev = cur;
    }
    return prev;
  });
  const [f, b] = rims;
  for (let j = 0; j < S; j++) {
    const j1 = (j + 1) % S;
    idx.push(f[j], b[j], b[j1], f[j], b[j1], f[j1]);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  return geo;
}

function placed(geo, matrix) {
  const g = geo.clone();
  g.applyMatrix4(matrix);
  if (matrix.determinant() < 0) {
    const I = g.index.array;
    for (let i = 0; i < I.length; i += 3) {
      const t = I[i + 1];
      I[i + 1] = I[i + 2];
      I[i + 2] = t;
    }
  }
  g.deleteAttribute("normal");
  g.computeVertexNormals();
  return g;
}

function lin(THREE, hex) {
  const c = new THREE.Color(hex);
  return [c.r, c.g, c.b];
}
function mix(a, b, t) {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}
function scale(a, s) {
  return [a[0] * s, a[1] * s, a[2] * s];
}
function smooth(e0, e1, x) {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

const ELEPHANT_EAR = [
  [0.02, 0.15], [-0.08, 0.2], [-0.2, 0.21], [-0.31, 0.16], [-0.37, 0.07], [-0.38, -0.04], [-0.35, -0.15],
  [-0.28, -0.25], [-0.2, -0.32], [-0.12, -0.4], [-0.07, -0.45], [-0.03, -0.38], [0.0, -0.26], [0.03, -0.12], [0.04, 0.02]
];

function elephantSpec(THREE) {
  const front = 0.3;
  const hind = -0.34;
  const prims = [
    ell([0.27, 0.92, 0], [0.34, 0.35, 0.29], "body", 0.14),
    ell([0.0, 0.87, 0], [0.42, 0.37, 0.32], "body", 0.16),
    ell([-0.3, 0.89, 0], [0.3, 0.33, 0.28], "body", 0.14),
    ell([0.24, 1.1, 0], [0.2, 0.14, 0.17], "body", 0.12),
    ell([-0.28, 1.05, 0], [0.18, 0.13, 0.17], "body", 0.12),
    ...sides((s) => [
      cone([front, 0.98, s * 0.19], [front, 0.55, s * 0.17], 0.16, 0.118, "root", 0.1),
      cone([front, 0.55, s * 0.17], [front + 0.01, 0.12, s * 0.165], 0.118, 0.1, "root", 0.05),
      ell([front + 0.005, 0.3, s * 0.168], [0.118, 0.07, 0.112], "root", 0.05),
      cone([front + 0.01, 0.16, s * 0.165], [front + 0.015, 0.02, s * 0.165], 0.103, 0.122, "root", 0.05),
      cone([hind, 0.98, s * 0.18], [hind + 0.03, 0.5, s * 0.165], 0.18, 0.12, "root", 0.1),
      cone([hind + 0.03, 0.5, s * 0.165], [hind, 0.12, s * 0.16], 0.12, 0.098, "root", 0.05),
      cone([hind, 0.16, s * 0.16], [hind + 0.005, 0.02, s * 0.16], 0.1, 0.112, "root", 0.05)
    ]),
    cone([0.42, 1.0, 0], [0.6, 1.04, 0], 0.27, 0.23, "body", 0.1),
    ell([0.69, 1.1, 0], [0.2, 0.23, 0.19], "head", 0.1),
    ell([0.75, 1.19, 0], [0.14, 0.14, 0.15], "head", 0.1),
    ell([0.73, 0.97, 0], [0.16, 0.17, 0.18], "head", 0.08),
    cone([0.8, 1.06, 0], [0.89, 0.86, 0], 0.13, 0.09, "head", 0.08),
    ell([0.82, 0.79, 0], [0.07, 0.045, 0.065], "head", 0.05),
    ...sides((s) => [
      ell([0.86, 0.85, s * 0.085], [0.045, 0.045, 0.04], "head", 0.04),
      ell([0.82, 1.11, s * 0.135], [0.05, 0.03, 0.05], "head", 0.05)
    ]),
    ...sides((s) => [
      ell([0.72, 1.13, s * 0.21], [0.07, 0.08, 0.04], "head", 0.07, { sub: true }),
      ell([0.845, 1.075, s * 0.152], [0.024, 0.02, 0.02], "head", 0.015, { sub: true })
    ])
  ];
  const trunkPath = [[0.86, 0.94, 0], [0.9, 0.84, 0], [0.945, 0.66, 0], [0.95, 0.45, 0], [0.93, 0.26, 0], [0.95, 0.13, 0], [1.01, 0.08, 0]];
  const tuskPath = (s) => [[0.83, 0.85, s * 0.08], [0.89, 0.78, s * 0.098], [0.96, 0.72, s * 0.108], [1.02, 0.71, s * 0.104], [1.07, 0.74, s * 0.094]];
  const tailPath = [[-0.56, 1.0, 0], [-0.62, 0.95, 0], [-0.655, 0.8, 0], [-0.66, 0.62, 0], [-0.655, 0.5, 0]];
  const trunkBones = ["trunk0", "trunk1", "trunk2", "trunk3", "trunk4"];
  const tailBones = ["tail0", "tail1", "tail2"];
  const skin = [0.74, 0.74, 0.74];
  const dust = [0.8, 0.7, 0.6];
  const pink = [0.82, 0.66, 0.62];
  const ivory = lin(THREE, 0xd8c8a4);
  const nail = lin(THREE, 0x8a7f6c);
  const hair = lin(THREE, 0x1c1612);
  const eye = lin(THREE, 0x2a1a10);
  return {
    cell: 0.02,
    target: 4000,
    lenWeight: 0.0015,
    sigma: 0.045,
    aoStep: 0.035,
    aoGain: 4.5,
    bones: [
      { name: "root", at: [0, 0, 0] },
      { name: "body", parent: "root", at: [0, 0.88, 0] },
      { name: "head", parent: "body", at: [0.55, 1.04, 0] },
      { name: "earL", parent: "head", at: [0.63, 1.12, 0.19] },
      { name: "earR", parent: "head", at: [0.63, 1.12, -0.19] },
      { name: "trunk0", parent: "head", at: [0.88, 0.9, 0] },
      { name: "trunk1", parent: "trunk0", at: [0.94, 0.7, 0] },
      { name: "trunk2", parent: "trunk1", at: [0.95, 0.5, 0] },
      { name: "trunk3", parent: "trunk2", at: [0.935, 0.3, 0] },
      { name: "trunk4", parent: "trunk3", at: [0.95, 0.14, 0] },
      { name: "tail0", parent: "body", at: [-0.6, 0.97, 0] },
      { name: "tail1", parent: "tail0", at: [-0.655, 0.8, 0] },
      { name: "tail2", parent: "tail1", at: [-0.66, 0.62, 0] }
    ],
    prims,
    parts(sc) {
      const trunk = tube(THREE, trunkPath, (s) => {
        const r = 0.088 - 0.056 * Math.pow(s, 0.8);
        const ring = 1 + 0.07 * Math.sin(s * 150) * smooth(0.05, 0.2, s);
        const tip = s > 0.97 ? Math.sqrt(Math.max(0, 1 - ((s - 0.97) / 0.03) ** 2)) : 1;
        return r * ring * (0.25 + 0.75 * tip) * (1 + 0.15 * smooth(0.85, 0.96, s));
      }, 44, 10);
      const tS = alongCurve(trunk.curve);
      sc.geometry(trunk.geo, HIDE, "trunk", (p) => chain(trunkBones)(tS(p)));
      for (const s of [1, -1]) {
        const tusk = tube(THREE, tuskPath(s), (u) => 0.025 * (1 - 0.8 * Math.pow(u, 1.4)), 14, 8);
        sc.geometry(tusk.geo, KERATIN, "tusk", () => [["head", 1]]);
        const ear = leaf(THREE, ELEPHANT_EAR, [-0.17, -0.08], 0.024, 0.075, 0.05, 4);
        const m = new THREE.Matrix4().makeTranslation(0.63, 1.12, s * 0.19)
          .multiply(new THREE.Matrix4().makeRotationY(s * 0.1))
          .multiply(new THREE.Matrix4().makeRotationX(-s * 0.08))
          .multiply(new THREE.Matrix4().makeScale(1, 1, s));
        sc.geometry(placed(ear, m), HIDE, s > 0 ? "earL" : "earR", () => [[s > 0 ? "earL" : "earR", 1]]);
        const eyeGeo = new THREE.SphereGeometry(0.021, 10, 8).translate(0.842, 1.075, s * 0.148);
        sc.geometry(eyeGeo, EYE, "eye", () => [["head", 1]]);
        for (const [x, count] of [[front + 0.015, 4], [hind + 0.005, 3]]) {
          for (let i = 0; i < count; i++) {
            const a = (i - (count - 1) / 2) * 0.5 + s * 0.15;
            const g = new THREE.SphereGeometry(0.026, 6, 4)
              .scale(0.55, 0.8, 1)
              .rotateY(-a)
              .translate(x + Math.cos(a) * 0.112, 0.032, s * 0.165 + Math.sin(a) * 0.112);
            sc.geometry(g, KERATIN, "nail", () => [["root", 1]]);
          }
        }
      }
      const tail = tube(THREE, tailPath, (s) => 0.03 - 0.016 * s, 16, 7);
      const tailS = alongCurve(tail.curve);
      sc.geometry(tail.geo, HIDE, "tail", (p) => chain(tailBones)(tailS(p)));
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        const strand = tube(THREE, [[-0.655, 0.53, 0], [-0.655 + Math.cos(a) * 0.012, 0.47, Math.sin(a) * 0.012], [-0.655 + Math.cos(a) * 0.022, 0.41 + (i % 3) * 0.015, Math.sin(a) * 0.022]], (s) => 0.009 * (1 - s) + 0.001, 4, 4);
        sc.geometry(strand.geo, HAIR, "tuft", () => [["tail2", 1]]);
      }
    },
    paint(p, n, ao, tag) {
      if (tag === "tusk") return scale(mix([0.55, 0.47, 0.36], ivory, smooth(0.86, 0.95, p[0])), 0.7 + 0.3 * ao);
      if (tag === "nail") return scale(nail, ao);
      if (tag === "tuft") return hair;
      if (tag === "eye") return eye;
      let c = skin;
      c = mix(c, dust, smooth(0.45, 0.08, p[1]) * 0.8);
      if (tag === "trunk") c = mix(c, pink, smooth(0.25, 0.08, p[1]) * 0.5);
      if (tag === "earL" || tag === "earR") {
        const inner = (tag === "earL" ? -n[2] : n[2]) > 0 ? 1 : 0;
        c = mix(c, pink, inner * 0.35);
        c = scale(c, 1 - inner * 0.12);
      }
      const belly = smooth(0.0, -0.8, n[1]) * smooth(0.25, 0.6, p[1]);
      return scale(c, ao * (1 - belly * 0.12));
    },
    step(B, t, scare, ph) {
      const s = Math.min(1, scare);
      const sway = Math.sin(t * 0.8 + ph);
      B.body.position.z = sway * 0.016;
      B.body.position.y = 0.88 + Math.sin(t * 1.4 + ph) * 0.005;
      B.body.rotation.x = sway * 0.02;
      B.head.rotation.z = Math.sin(t * 0.7 + ph) * 0.035 + s * 0.16;
      B.head.rotation.y = Math.sin(t * 0.43 + ph * 2) * 0.09;
      B.head.rotation.x = -sway * 0.03;
      const flap = 0.5 + 0.5 * Math.sin(t * 1.25 + ph);
      const ear = 0.02 + flap * flap * 0.16 + s * 0.5;
      B.earL.rotation.y = ear;
      B.earR.rotation.y = -ear;
      B.earL.rotation.z = Math.sin(t * 1.25 + ph) * 0.03;
      B.earR.rotation.z = Math.sin(t * 1.25 + ph) * 0.03;
      trunkBones.forEach((name, i) => {
        const k = (i + 1) / trunkBones.length;
        B[name].rotation.z = Math.sin(t * 1.1 + ph - i * 0.55) * 0.1 * k + s * (0.12 + 0.28 * k);
        B[name].rotation.x = Math.sin(t * 0.7 + ph - i * 0.4) * 0.07 * k;
      });
      tailBones.forEach((name, i) => {
        B[name].rotation.x = Math.sin(t * 1.6 + ph - i * 0.7) * (0.22 + s * 0.4);
        B[name].rotation.z = Math.sin(t * 1.1 + ph - i * 0.5) * 0.06;
      });
    }
  };
}

function giraffeSpec(THREE) {
  const front = 0.27;
  const hind = -0.3;
  const prims = [
    ell([0.17, 1.03, 0], [0.26, 0.21, 0.155], "body", 0.12, { tilt: 0.22 }),
    ell([-0.06, 0.95, 0], [0.3, 0.18, 0.15], "body", 0.12, { tilt: 0.12 }),
    ell([-0.28, 0.93, 0], [0.17, 0.16, 0.135], "body", 0.1),
    ell([0.22, 1.17, 0], [0.16, 0.08, 0.075], "body", 0.08, { tilt: 0.3 }),
    ...sides((s) => [
      cone([front - 0.02, 1.04, s * 0.09], [front, 0.62, s * 0.085], 0.085, 0.042, "root", 0.07),
      cone([hind - 0.01, 0.98, s * 0.09], [hind + 0.04, 0.68, s * 0.085], 0.11, 0.055, "root", 0.07),
      cone([hind + 0.04, 0.68, s * 0.085], [hind + 0.03, 0.56, s * 0.08], 0.055, 0.04, "root", 0.04)
    ]),
    cone([0.27, 1.1, 0], [0.41, 1.39, 0], 0.125, 0.085, "neck0", 0.08, { sz: 0.75 }),
    cone([0.41, 1.39, 0], [0.52, 1.62, 0], 0.085, 0.065, "neck1", 0.05, { sz: 0.8 }),
    cone([0.52, 1.62, 0], [0.6, 1.82, 0], 0.065, 0.054, "neck2", 0.04, { sz: 0.85 }),
    ell([0.635, 1.875, 0], [0.072, 0.056, 0.05], "head", 0.04),
    cone([0.66, 1.875, 0], [0.815, 1.755, 0], 0.044, 0.026, "head", 0.035, { sz: 0.85 }),
    ell([0.8, 1.758, 0], [0.032, 0.026, 0.026], "head", 0.025),
    cone([0.665, 1.84, 0], [0.79, 1.735, 0], 0.028, 0.02, "jaw", 0.02),
    ell([0.7, 1.905, 0], [0.026, 0.02, 0.02], "head", 0.025),
    ...sides((s) => [ell([0.668, 1.9, s * 0.042], [0.022, 0.02, 0.014], "head", 0.02)]),
    ...sides((s) => [ell([0.675, 1.902, s * 0.053], [0.013, 0.012, 0.009], "head", 0.008, { sub: true })])
  ];
  const leg = (x0, s, hindLeg) => hindLeg
    ? [[x0 + 0.03, 0.6, s * 0.08], [x0 + 0.005, 0.49, s * 0.078], [x0 + 0.005, 0.3, s * 0.076], [x0 + 0.012, 0.09, s * 0.076], [x0 + 0.015, 0.05, s * 0.076]]
    : [[x0, 0.64, s * 0.085], [x0 + 0.005, 0.42, s * 0.082], [x0, 0.25, s * 0.08], [x0 + 0.005, 0.09, s * 0.08], [x0 + 0.008, 0.05, s * 0.08]];
  const legRadius = (hindLeg) => (u) => {
    const top = hindLeg ? 0.042 : 0.044;
    const knee = Math.exp(-(((u - (hindLeg ? 0.2 : 0.37)) / 0.07) ** 2)) * 0.009;
    const fetlock = Math.exp(-(((u - 0.86) / 0.05) ** 2)) * 0.006;
    return top - 0.019 * smooth(0.0, 0.6, u) + knee + fetlock;
  };
  const tailPath = [[-0.37, 0.98, 0], [-0.44, 0.95, 0], [-0.465, 0.88, 0], [-0.475, 0.76, 0], [-0.48, 0.62, 0]];
  const tailBones = ["tail0", "tail1", "tail2"];
  const neckPath = [[0.6, 1.86, 0], [0.56, 1.72, 0], [0.48, 1.53, 0], [0.38, 1.36, 0], [0.27, 1.21, 0], [0.18, 1.16, 0]];
  const skin = lin(THREE, 0xffffff);
  const face = [1.22, 1.14, 1.06];
  const lips = [0.55, 0.48, 0.44];
  const hoof = lin(THREE, 0x2e241c);
  const mane = lin(THREE, 0x6b4420);
  const black = lin(THREE, 0x1a1410);
  const eye = lin(THREE, 0x1c120c);
  return {
    cell: 0.0115,
    target: 4600,
    lenWeight: 0.0008,
    sigma: 0.025,
    aoStep: 0.022,
    aoGain: 6,
    bones: [
      { name: "root", at: [0, 0, 0] },
      { name: "body", parent: "root", at: [0, 0.95, 0] },
      { name: "neck0", parent: "body", at: [0.28, 1.12, 0] },
      { name: "neck1", parent: "neck0", at: [0.41, 1.39, 0] },
      { name: "neck2", parent: "neck1", at: [0.52, 1.62, 0] },
      { name: "head", parent: "neck2", at: [0.61, 1.84, 0] },
      { name: "jaw", parent: "head", at: [0.66, 1.84, 0] },
      { name: "earL", parent: "head", at: [0.625, 1.905, 0.04] },
      { name: "earR", parent: "head", at: [0.625, 1.905, -0.04] },
      { name: "tail0", parent: "body", at: [-0.43, 0.99, 0] },
      { name: "tail1", parent: "tail0", at: [-0.47, 0.84, 0] },
      { name: "tail2", parent: "tail1", at: [-0.48, 0.7, 0] }
    ],
    prims,
    parts(sc) {
      for (const s of [1, -1]) {
        for (const [x0, hindLeg] of [[front, false], [hind, true]]) {
          const lg = tube(THREE, leg(x0, s, hindLeg), legRadius(hindLeg), 26, 9);
          sc.geometry(lg.geo, HIDE, "leg", () => [["root", 1]]);
          const end = leg(x0, s, hindLeg)[4];
          const h = new THREE.CylinderGeometry(0.026, 0.033, 0.055, 10, 1).translate(end[0] + 0.004, 0.0275, end[2]);
          sc.geometry(h, KERATIN, "hoof", () => [["root", 1]]);
        }
        const ossicone = tube(THREE, [[0.632, 1.9, s * 0.022], [0.627, 1.95, s * 0.028], [0.62, 1.985, s * 0.031]], (u) => 0.0125 - 0.003 * u, 6, 7);
        sc.geometry(ossicone.geo, HIDE, "ossicone", () => [["head", 1]]);
        const knob = new THREE.SphereGeometry(0.0145, 8, 6).translate(0.62, 1.988, s * 0.031);
        sc.geometry(knob, HAIR, "knob", () => [["head", 1]]);
        const ear = new THREE.SphereGeometry(1, 10, 6).scale(0.022, 0.009, 0.04).translate(0, 0, 0.032);
        const m = new THREE.Matrix4().makeTranslation(0.625, 1.905, s * 0.04)
          .multiply(new THREE.Matrix4().makeRotationY(-s * 0.55))
          .multiply(new THREE.Matrix4().makeRotationX(s * 0.35))
          .multiply(new THREE.Matrix4().makeScale(1, 1, s));
        sc.geometry(placed(ear, m), HIDE, "ear", () => [[s > 0 ? "earL" : "earR", 1]]);
        const eyeGeo = new THREE.SphereGeometry(0.015, 10, 8).translate(0.672, 1.902, s * 0.046);
        sc.geometry(eyeGeo, EYE, "eye", () => [["head", 1]]);
      }
      const neck = new THREE.CatmullRomCurve3(neckPath.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
      const pos = [];
      const idx = [];
      const N = 40;
      const tmp = new THREE.Vector3();
      const tan = new THREE.Vector3();
      for (let i = 0; i <= N; i++) {
        const u = i / N;
        neck.getPointAt(u, tmp);
        neck.getTangentAt(u, tan);
        const up = new THREE.Vector3(-tan.y, tan.x, 0).normalize();
        if (up.x > 0) up.negate();
        const r = 0.054 + 0.07 * smooth(0.0, 1.0, u) - 0.02 * smooth(0.85, 1, u);
        const base = tmp.clone().addScaledVector(up, r * 0.8);
        const hgt = (0.03 + 0.008 * Math.sin(i * 2.3)) * (1 - smooth(0.88, 1, u)) + 0.004;
        const tip = base.clone().addScaledVector(up, hgt).addScaledVector(tan, -0.01);
        pos.push(base.x, base.y, 0.006, tip.x, tip.y, 0.0, base.x, base.y, -0.006);
        if (i) {
          const a = (i - 1) * 3;
          const b = i * 3;
          idx.push(a, b, b + 1, a, b + 1, a + 1, a + 2, a + 1, b + 1, a + 2, b + 1, b + 2);
        }
      }
      const maneGeo = new THREE.BufferGeometry();
      maneGeo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      maneGeo.setIndex(idx);
      maneGeo.computeVertexNormals();
      sc.geometry(maneGeo, HAIR, "mane", null);
      const tail = tube(THREE, tailPath, (u) => 0.016 - 0.008 * u, 14, 6);
      const tailS = alongCurve(tail.curve);
      sc.geometry(tail.geo, HIDE, "tail", (p) => chain(tailBones)(tailS(p)));
      const tuft = tube(THREE, [[-0.478, 0.66, 0], [-0.48, 0.58, 0], [-0.478, 0.48, 0]], (u) => 0.012 + 0.016 * Math.sin(Math.PI * Math.min(1, u * 1.2)) * (1 - u * 0.6), 10, 7);
      sc.geometry(tuft.geo, HAIR, "tuft", () => [["tail2", 1]]);
    },
    paint(p, n, ao, tag) {
      if (tag === "hoof") return scale(hoof, 0.6 + 0.4 * ao);
      if (tag === "mane") return scale(mane, 0.7 + 0.3 * ao);
      if (tag === "knob" || tag === "tuft") return black;
      if (tag === "eye") return eye;
      let c = skin;
      if (p[1] > 1.7) c = mix(mix(c, face, smooth(0.66, 0.76, p[0])), lips, smooth(0.8, 0.84, p[0]) * 0.8);
      if (tag === "ossicone") c = mix(c, [0.55, 0.45, 0.38], smooth(1.93, 1.98, p[1]));
      return scale(c, ao);
    },
    step(B, t, scare, ph) {
      const s = Math.min(1, scare);
      const sway = Math.sin(t * 0.6 + ph);
      B.body.position.z = Math.sin(t * 0.7 + ph) * 0.01;
      B.body.position.y = 0.95 + Math.sin(t * 1.3 + ph) * 0.003;
      B.neck0.rotation.z = sway * 0.035 + s * 0.1;
      B.neck0.rotation.x = Math.sin(t * 0.42 + ph) * 0.035;
      B.neck1.rotation.z = Math.sin(t * 0.6 + ph - 0.6) * 0.03 + s * 0.04;
      B.neck2.rotation.z = Math.sin(t * 0.6 + ph - 1.2) * 0.025;
      B.neck2.rotation.x = Math.sin(t * 0.42 + ph - 0.8) * 0.03;
      B.head.rotation.z = -sway * 0.05 - s * 0.12 + Math.sin(t * 1.1 + ph) * 0.02;
      B.head.rotation.y = Math.sin(t * 0.37 + ph * 1.7) * 0.18;
      const chewing = smooth(0.2, 0.5, Math.sin(t * 0.33 + ph)) * (1 - s);
      B.jaw.rotation.y = Math.sin(t * 6.5) * 0.09 * chewing;
      B.jaw.rotation.z = -Math.abs(Math.sin(t * 6.5)) * 0.06 * chewing;
      const flick = Math.pow(Math.max(0, Math.sin(t * 0.9 + ph * 3)), 12);
      B.earL.rotation.x = -flick * 0.4 - s * 0.3;
      B.earR.rotation.x = flick * 0.4 + s * 0.3;
      tailBones.forEach((name, i) => {
        B[name].rotation.x = Math.sin(t * 1.9 + ph - i * 0.8) * (0.25 + s * 0.5);
      });
    }
  };
}

function sheepSpec(THREE) {
  const core = [0, 0.52, 0];
  const rad = [0.34, 0.2, 0.21];
  const curls = [];
  for (let i = 0; i < 150; i++) {
    const y = 1 - (i + 0.5) / 75;
    const a = i * 2.39996;
    const ring = Math.sqrt(Math.max(0, 1 - y * y));
    const d = [Math.cos(a) * ring, y, Math.sin(a) * ring];
    if (d[1] < -0.5) continue;
    const r = 0.05 + 0.018 * Math.abs(Math.sin(i * 7.31));
    curls.push(ell([core[0] + d[0] * rad[0], core[1] + d[1] * rad[1], d[2] * rad[2]], [r, r * 0.85, r], "body", 0.012));
  }
  const prims = [
    ell(core, rad, "body", 0.08),
    cone([0.24, 0.56, 0], [0.42, 0.7, 0], 0.15, 0.1, "body", 0.06),
    ell([0.43, 0.8, 0], [0.08, 0.06, 0.08], "head", 0.03),
    ell([-0.37, 0.56, 0], [0.07, 0.08, 0.06], "body", 0.04),
    ...curls
  ];
  const legs = [[0.17, 1], [0.17, -1], [-0.2, 1], [-0.2, -1]];
  const wool = lin(THREE, 0xffffff);
  const face = lin(THREE, 0x7a5844);
  const ear = lin(THREE, 0x4a3426);
  const leg = lin(THREE, 0x4a3224);
  const nose = lin(THREE, 0x2a1c16);
  const hoof = lin(THREE, 0x1a1310);
  const eye = lin(THREE, 0x0c0806);
  const blob = (c, r, tilt = 0) => placed(new THREE.SphereGeometry(1, 22, 16), new THREE.Matrix4().makeTranslation(...c)
    .multiply(new THREE.Matrix4().makeRotationZ(tilt)).multiply(new THREE.Matrix4().makeScale(...r)));
  return {
    cell: 0.012,
    target: 6500,
    lenWeight: 0.001,
    sigma: 0.03,
    aoStep: 0.02,
    aoGain: 10,
    bones: [
      { name: "root", at: [0, 0, 0] },
      { name: "body", parent: "root", at: [0, 0.52, 0] },
      { name: "head", parent: "body", at: [0.42, 0.72, 0] },
      { name: "earL", parent: "head", at: [0.5, 0.78, 0.06] },
      { name: "earR", parent: "head", at: [0.5, 0.78, -0.06] },
      { name: "tail", parent: "body", at: [-0.36, 0.62, 0] }
    ],
    prims,
    parts(sc) {
      for (const [x, s] of legs) {
        const lg = tube(THREE, [[x, 0.42, s * 0.1], [x + 0.01, 0.24, s * 0.1], [x, 0.1, s * 0.1], [x + 0.004, 0.045, s * 0.1]], (u) => 0.044 - 0.016 * u + 0.006 * Math.exp(-((u - 0.45) ** 2) / 0.004) + 0.005 * Math.exp(-((u - 0.86) ** 2) / 0.003), 24, 12);
        sc.geometry(lg.geo, HAIR, "leg", () => [["root", 1]]);
        const h = new THREE.CylinderGeometry(0.026, 0.034, 0.062, 12, 1).translate(x + 0.004, 0.031, s * 0.1);
        sc.geometry(h, KERATIN, "hoof", () => [["root", 1]]);
      }
      const head = () => [["head", 1]];
      sc.geometry(blob([0.53, 0.75, 0], [0.095, 0.078, 0.064], -0.45), HAIR, "face", head);
      sc.geometry(blob([0.612, 0.682, 0], [0.072, 0.044, 0.041], -0.8), HAIR, "face", head);
      sc.geometry(blob([0.652, 0.641, 0], [0.017, 0.015, 0.026], -0.8), KERATIN, "nose", head);
      for (const s of [1, -1]) {
        const m = new THREE.Matrix4().makeTranslation(0.51, 0.79, s * 0.06)
          .multiply(new THREE.Matrix4().makeRotationY(s * 0.5))
          .multiply(new THREE.Matrix4().makeRotationX(s * 1.05))
          .multiply(new THREE.Matrix4().makeScale(1, 1, s));
        sc.geometry(placed(new THREE.SphereGeometry(1, 14, 8).scale(0.032, 0.014, 0.075).translate(0, 0, 0.065), m), HAIR, "ear", () => [[s > 0 ? "earL" : "earR", 1]]);
        sc.geometry(new THREE.SphereGeometry(0.012, 12, 10).translate(0.574, 0.776, s * 0.054), EYE, "eye", head);
      }
    },
    paint(p, n, ao, tag) {
      if (tag === "hoof") return scale(hoof, 0.6 + 0.4 * ao);
      if (tag === "eye") return eye;
      if (tag === "nose") return nose;
      if (tag === "ear") return scale(ear, 0.65 + 0.35 * ao);
      if (tag === "leg") return scale(leg, (0.6 + 0.4 * smooth(0.05, 0.4, p[1])) * (0.7 + 0.3 * ao));
      if (tag === "face") return scale(mix(face, nose, smooth(0.6, 0.67, p[0]) * 0.55), (0.7 + 0.3 * ao) * (0.94 + 0.06 * Math.sin(p[0] * 190) * Math.sin(p[1] * 170 + p[2] * 150)));
      const curl = 0.92 + 0.08 * Math.sin(p[0] * 61 + p[2] * 47) * Math.sin(p[1] * 53);
      return scale(wool, curl * ao * (1 - smooth(0.5, 0.35, p[1]) * 0.15));
    },
    step(B, t, scare, ph) {
      const s = Math.min(1, scare);
      const graze = smooth(0.3, 0.8, Math.sin(t * 0.35 + ph)) * (1 - s);
      B.body.position.y = 0.52 + Math.sin(t * 1.6 + ph) * 0.004;
      B.head.rotation.z = -graze * 0.55 + s * 0.2 + Math.sin(t * 2.1 + ph) * 0.03;
      B.head.rotation.y = Math.sin(t * 0.5 + ph * 1.3) * 0.2 * (1 - graze);
      const flick = Math.pow(Math.max(0, Math.sin(t * 1.1 + ph * 2)), 14);
      B.earL.rotation.x = flick * 0.35 - s * 0.25;
      B.earR.rotation.x = -flick * 0.35 + s * 0.25;
      B.tail.rotation.y = Math.sin(t * 5 + ph) * 0.25 * (0.3 + s);
    }
  };
}

const SPECS = { elephant: elephantSpec, giraffe: giraffeSpec, sheep: sheepSpec };
const built = {};

function buildKind(THREE, kind, hide) {
  const spec = SPECS[kind](THREE);
  const sc = new Sculpt(spec);
  const counts = sc.body();
  spec.parts(sc);
  const geometry = sc.build(THREE);
  const hideMat = storybookHide(THREE, { material: { map: null }, geometry }, hide);
  hideMat.vertexColors = true;
  hideMat.color.setScalar(0.3);
  const lift = new THREE.Color(hide.base).multiplyScalar(hide.auxLift ?? 0.08);
  const aux = (roughness, side = THREE.FrontSide) => new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness, metalness: 0, emissive: lift, side });
  const materials = [hideMat, aux(0.5), aux(0.2), aux(0.92, THREE.DoubleSide)];
  return { spec, geometry, materials, tris: geometry.index.count / 3, counts };
}

export function sculptAnimal(THREE, kind, hide) {
  const b = (built[kind] ||= buildKind(THREE, kind, hide));
  const bones = b.spec.bones.map((d) => {
    const bone = new THREE.Bone();
    bone.name = d.name;
    return bone;
  });
  const byName = Object.fromEntries(bones.map((bone) => [bone.name, bone]));
  b.spec.bones.forEach((d, i) => {
    const parent = d.parent ? b.spec.bones.find((q) => q.name === d.parent).at : [0, 0, 0];
    bones[i].position.set(d.at[0] - parent[0], d.at[1] - parent[1], d.at[2] - parent[2]);
    if (d.parent) byName[d.parent].add(bones[i]);
  });
  const mesh = new THREE.SkinnedMesh(b.geometry, b.materials);
  mesh.add(bones[0]);
  mesh.bind(new THREE.Skeleton(bones));
  mesh.castShadow = false;
  mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  const root = new THREE.Group();
  root.name = kind + "-sculpt";
  root.add(mesh);
  root.userData.tris = b.tris;
  root.userData.bodyTris = b.counts.body;
  // The legs follow the root, so swelling the body bone breathes the barrel without moving a hoof.
  root.userData.step = (t, scare, phase) => {
    b.spec.step(byName, t, scare, phase);
    const breath = 1 + 0.016 * Math.sin(t * (1.6 + scare * 2.4) + phase * 2.1);
    byName.body.scale.set(1, breath, breath);
  };
  return root;
}
