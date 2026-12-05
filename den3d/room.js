import {
  AdditiveBlending, BoxGeometry, CanvasTexture, Color, ConeGeometry, CylinderGeometry, DoubleSide, Group, HemisphereLight, Mesh, MeshBasicMaterial,
  MeshStandardMaterial, PlaneGeometry, PointLight, Scene, SpotLight, cloneSkinned,
} from "./vendor/three.min.js";
import { createFloorTextures } from "./textures.js";

export const ROOM_DEPTH = 8.1;
const WALL = 2.7;
const WALL_SCALE = WALL / 4;
const INNER = 2.7;
const BACK = -0.02;
const TORCH_SCALE = WALL_SCALE;
const TORCH_HEIGHT = 1.45;
const DOORS = [-1.35, 1.35];

function beamTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 4;
  canvas.height = 128;
  const g = canvas.getContext("2d");
  const fade = g.createLinearGradient(0, 0, 0, 128);
  fade.addColorStop(0, "rgba(255, 238, 200, 0)");
  fade.addColorStop(0.55, "rgba(255, 238, 200, 0.05)");
  fade.addColorStop(1, "rgba(255, 238, 200, 0.14)");
  g.fillStyle = fade;
  g.fillRect(0, 0, 4, 128);
  return new CanvasTexture(canvas);
}

function place(source, name, x, z, yaw, scale, y = 0) {
  const piece = cloneSkinned(source.getObjectByName(name));
  piece.position.set(x, y, z);
  piece.rotation.y = yaw;
  piece.scale.setScalar(scale);
  piece.traverse((node) => {
    if (node.isMesh) node.receiveShadow = true;
  });
  return piece;
}

// The den: a sandstone floor, KayKit stone walls with two doors for the shadows, torches and a shaft of light over Daniel.
export function createRoom(props, daniel) {
  props.traverse((node) => {
    if (!node.isMesh) return;
    node.material.emissive.set(0x4a3c32);
    node.material.emissiveMap = node.material.map;
  });
  const scene = new Scene();
  scene.background = new Color(0x0b0910);
  const flames = [];

  const { map, bump } = createFloorTextures(2 * INNER, ROOM_DEPTH + 0.3);
  const floor = new Mesh(new PlaneGeometry(2 * INNER, ROOM_DEPTH + 0.3), new MeshStandardMaterial({ map, bumpMap: bump, bumpScale: 2.2, roughness: 0.92 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, BACK + (ROOM_DEPTH + 0.3) / 2);
  floor.receiveShadow = true;
  scene.add(floor);

  const ground = new Mesh(new PlaneGeometry(40, 40), new MeshStandardMaterial({ color: 0x15110f, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.03;
  scene.add(ground);

  const stone = new MeshStandardMaterial({ color: 0x7a6e66, roughness: 0.95 });
  const curb = new Mesh(new BoxGeometry(2 * INNER + 0.5, 0.2, 0.34), stone);
  curb.position.set(0, 0.07, BACK + ROOM_DEPTH + 0.4);
  curb.receiveShadow = true;
  scene.add(curb);

  const thick = WALL_SCALE;
  for (const x of DOORS) {
    scene.add(place(props, "door", x, BACK - thick / 2, 0, WALL_SCALE));
  }
  for (let i = 0; i < 3; i++) {
    const z = BACK + WALL / 2 + i * WALL;
    scene.add(place(props, "wall", -INNER - thick / 2, z, Math.PI / 2, WALL_SCALE));
    scene.add(place(props, "wall", INNER + thick / 2, z, -Math.PI / 2, WALL_SCALE));
  }
  for (const [x, z] of [[-INNER - 0.45, BACK - 0.45], [INNER + 0.45, BACK - 0.45], [-INNER - 0.45, BACK + ROOM_DEPTH + 0.45], [INNER + 0.45, BACK + ROOM_DEPTH + 0.45]]) {
    const post = place(props, "pillar", x, z, 0, WALL_SCALE * 1.05);
    post.traverse((node) => {
      if (node.isMesh) node.castShadow = true;
    });
    scene.add(post);
  }

  const torches = [
    { x: 0, z: BACK, yaw: 0 },
    { x: -INNER, z: 2.7, yaw: Math.PI / 2 }, { x: INNER, z: 2.7, yaw: -Math.PI / 2 },
    { x: -INNER, z: 5.4, yaw: Math.PI / 2 }, { x: INNER, z: 5.4, yaw: -Math.PI / 2 },
  ];
  const flameMaterial = new MeshBasicMaterial({ color: 0xffb347 });
  const reach = 0.62 * TORCH_SCALE;
  torches.forEach(({ x, z, yaw }, index) => {
    scene.add(place(props, "torch", x, z, yaw, TORCH_SCALE, TORCH_HEIGHT));
    const flame = new Mesh(new ConeGeometry(0.06, 0.2, 7), flameMaterial);
    flame.position.set(x + Math.sin(yaw) * reach, TORCH_HEIGHT + reach, z + Math.cos(yaw) * reach);
    scene.add(flame);
    flames.push(flame);
    if (index < 3) {
      const light = new PointLight(0xff9a3c, 14, 8, 1.4);
      light.position.set(flame.position.x + Math.sin(yaw) * 0.12, flame.position.y + 0.1, flame.position.z + Math.cos(yaw) * 0.12);
      scene.add(light);
      flame.userData.light = light;
    }
  });

  const dressing = new Group();
  dressing.add(place(props, "crates", -3.35, ROOM_DEPTH + 0.5, 0.5, 0.42));
  dressing.add(place(props, "barrel", -2.6, ROOM_DEPTH + 0.85, 0, 0.36));
  dressing.add(place(props, "barrels", 3.2, ROOM_DEPTH + 0.55, -0.35, 0.4));
  dressing.add(place(props, "rubble", 2.0, ROOM_DEPTH + 1.0, Math.PI, 0.28));
  dressing.traverse((node) => {
    if (node.isMesh) node.castShadow = true;
  });
  scene.add(dressing);

  scene.add(new HemisphereLight(0xaab4e6, 0x5a4636, 1.25));

  const beamAt = { x: daniel.x, z: daniel.y };
  const moon = new SpotLight(0xffe7bd, 60, 14, 0.62, 0.7, 1.4);
  moon.position.set(beamAt.x + 0.2, 5.6, beamAt.z - 0.9);
  moon.target.position.set(beamAt.x, 0, beamAt.z + 0.2);
  moon.castShadow = true;
  moon.shadow.mapSize.set(1024, 1024);
  moon.shadow.bias = -0.0004;
  moon.shadow.normalBias = 0.02;
  moon.shadow.radius = 5;
  scene.add(moon, moon.target);

  const beam = new Mesh(
    new CylinderGeometry(0.55, 1.15, 5.6, 28, 1, true),
    new MeshBasicMaterial({ map: beamTexture(), transparent: true, depthWrite: false, blending: AdditiveBlending, side: DoubleSide }),
  );
  beam.position.set(beamAt.x, 2.8, beamAt.z);
  scene.add(beam);

  return {
    scene,
    update(now) {
      flames.forEach((flame, i) => {
        const flicker = 0.9 + Math.sin(now / 90 + i * 2.1) * 0.08 + Math.sin(now / 37 + i) * 0.05;
        flame.scale.set(flicker, 0.85 + flicker * 0.25, flicker);
        if (flame.userData.light) flame.userData.light.intensity = 13 * flicker;
      });
    },
  };
}
