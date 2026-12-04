import { createClipPlayer } from "../sprite-clip.js";

const MANIFEST = "assets/game-art/daniel/manifest.json";
const PARTS = ["daniel-body", "daniel-head", "daniel-hands", "daniel-calm", "spirit-sword", "spirit-spear", "spirit-club", "spirit-archer"];

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Missing art " + url));
    img.src = url;
  });
}

// Every sheet and part is fetched once; rigs below only keep playback state.
export async function loadArt() {
  const manifestUrl = new URL(MANIFEST, location.href);
  const manifest = await (await fetch(manifestUrl)).json();
  const sheets = {};
  const parts = {};
  await Promise.all([
    ...Object.entries(manifest.actors).map(async ([id, spec]) => {
      const image = await loadImage(new URL(spec.file, manifestUrl).href);
      sheets[id] = { ...spec, image, frameW: image.width / spec.cols, frameH: image.height / spec.rows };
    }),
    ...PARTS.map(async (name) => {
      parts[name] = await loadImage("assets/den/" + name + ".png");
    }),
  ]);
  return { sheets, parts };
}

export function createSheetRig(sheet) {
  return { sheet, player: createClipPlayer(sheet.clips), flip: false, x: 0, y: 0, seeded: false, args: { dt: 0, distance: 0, attack: false, hit: false } };
}

// Advance a clip from the ground distance travelled since the last call, so the stride matches the floor.
export function stepRig(rig, x, y, dt, attack, hit) {
  const args = rig.args;
  args.dt = dt;
  args.distance = rig.seeded ? Math.hypot(x - rig.x, y - rig.y) : 0;
  args.attack = attack;
  args.hit = hit;
  rig.x = x;
  rig.y = y;
  rig.seeded = true;
  rig.player.tick(args);
}

export function drawSheetFrame(ctx, rig, px, py, height, squash) {
  const { sheet } = rig;
  const pose = rig.player.pose();
  const width = height * (sheet.frameW / sheet.frameH);
  ctx.save();
  ctx.translate(px, py + height * sheet.footPad);
  if (rig.flip) ctx.scale(-1, 1);
  ctx.drawImage(sheet.image, pose.frame * sheet.frameW, pose.row * sheet.frameH, sheet.frameW, sheet.frameH, -width / 2, -height * squash, width, height * squash);
  ctx.restore();
}
