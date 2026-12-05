import {
  AdditiveBlending, BufferAttribute, BufferGeometry, CanvasTexture, CircleGeometry, Color, CylinderGeometry, DoubleSide, Mesh, MeshBasicMaterial,
  Points, PointsMaterial, RingGeometry, SphereGeometry, Vector3,
} from "./vendor/three.min.js";
import { KNIGHT } from "../den/config.js";
import { RING_LIFE, SMOKE_LIFE, SWIPE_LIFE, TAU, rings, smokes, sparks, swipes } from "../den/fx.js";
import { WORD_LIFE, words } from "../den/words.js";

const PUFFS = 7;
const SPARK_COUNT = sparks.length;
const POINT_COUNT = SPARK_COUNT + smokes.length * PUFFS;
const SPARK = new Color(0xf2d48a);
const PUFF_COLORS = [new Color(0x5a3a78), new Color(0x35205a), new Color(0x201040)];
const world = new Vector3();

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

function flat(geometry, color, opacity) {
  geometry.rotateX(-Math.PI / 2);
  const mesh = new Mesh(geometry, new MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, side: DoubleSide }));
  mesh.position.y = 0.04;
  mesh.visible = false;
  return mesh;
}

// Sparks, rings, swipes, smoke, shield arc, wisps, the arrow and floating words: everything the 2D layer drew
// from the same fx and world state, redrawn as 3D objects and DOM labels.
export function createEffects(scene, camera, host, wordLayer) {
  const spots = new Float32Array(POINT_COUNT * 3);
  const tints = new Float32Array(POINT_COUNT * 3);
  const dots = new BufferGeometry();
  dots.setAttribute("position", new BufferAttribute(spots, 3));
  dots.setAttribute("color", new BufferAttribute(tints, 3));
  const sparkle = new Points(dots, new PointsMaterial({ size: 0.22, map: dotTexture(), vertexColors: true, transparent: true, depthWrite: false, blending: AdditiveBlending }));
  sparkle.frustumCulled = false;
  scene.add(sparkle);

  const ringMeshes = rings.map(() => flat(new RingGeometry(0.9, 1, 40), 0xf4ecd6, 1));
  const swipeMeshes = swipes.map(() => flat(new RingGeometry(0.74, 1, 24, 1, -0.9, 0.9), 0xffc15a, 1));
  ringMeshes.concat(swipeMeshes).forEach((mesh) => scene.add(mesh));

  const shield = flat(new CircleGeometry(KNIGHT.reach, 24, -KNIGHT.shieldArc, 2 * KNIGHT.shieldArc), 0x7ab0ec, 0.28);
  scene.add(shield);

  const orbMaterial = new MeshBasicMaterial({ color: 0xc9a6ff });
  const orbs = [];
  const arrow = new Mesh(new CylinderGeometry(0.02, 0.02, 0.5, 5).rotateX(Math.PI / 2), new MeshBasicMaterial({ color: 0xf0d9a0 }));
  arrow.visible = false;
  scene.add(arrow);

  const labels = words.map(() => {
    const label = document.createElement("span");
    label.className = "den-word";
    wordLayer.append(label);
    return label;
  });

  return {
    update(w, now) {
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
        mesh.material.opacity = 1 - u;
      });

      const { knight } = w;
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
      words.forEach((word, i) => {
        const label = labels[i];
        label.hidden = word.life <= 0;
        if (label.hidden) return;
        const u = 1 - word.life / WORD_LIFE;
        world.set(word.x, word.rise, word.y).project(camera);
        const x = (world.x * 0.5 + 0.5) * box.width;
        const y = (-world.y * 0.5 + 0.5) * box.height - u * 22;
        label.style.transform = `translate(-50%, -50%) translate(${x}px, ${y}px)`;
        label.style.opacity = String(Math.min(1, (1 - u) * 2.4));
        label.textContent = word.text;
      });
    },
  };
}
