import { createClipPlayer } from "../sprite-clip.js";

const TAU = Math.PI * 2;
const ALPHA_MIN = 40;
const FOOT_BAND = 0.08;
const SEAM_COVER = 0.05;

// Per cell: horizontal centre of the planted feet and the row where they touch down (both as 0..1 of the cell).
// Anchoring every frame there keeps idle, walk, attack and hit poses standing on the same ground point.
export function measureAnchors(image, cols, rows, skipFrac, footPad) {
  const anchors = new Float32Array(cols * rows * 2);
  for (let i = 0; i < cols * rows; i++) {
    anchors[i * 2] = 0.5;
    anchors[i * 2 + 1] = 1 - footPad;
  }
  const scratch = document.createElement("canvas");
  scratch.width = image.width;
  scratch.height = image.height;
  const g = scratch.getContext("2d", { willReadFrequently: true });
  g.drawImage(image, 0, 0);
  let pixels;
  try {
    pixels = g.getImageData(0, 0, image.width, image.height).data;
  } catch (error) {
    return anchors;
  }
  const frameW = image.width / cols;
  const frameH = image.height / rows;
  const filled = (x0, x1, y) => {
    let n = 0;
    for (let x = x0; x < x1; x++) if (pixels[(y * image.width + x) * 4 + 3] > ALPHA_MIN) n++;
    return n;
  };
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const x0 = Math.floor(col * frameW + frameW * skipFrac);
      const x1 = Math.floor((col + 1) * frameW);
      const y0 = Math.floor(row * frameH);
      const y1 = Math.floor((row + 1) * frameH);
      let bottom = y1 - 1;
      while (bottom > y0 && filled(x0, x1, bottom) <= 2) bottom--;
      let top = y0;
      while (top < bottom && filled(x0, x1, top) <= 2) top++;
      const band = Math.max(2, Math.round((bottom - top) * FOOT_BAND));
      let sum = 0;
      let count = 0;
      for (let y = bottom - band; y <= bottom; y++) {
        for (let x = x0; x < x1; x++) {
          if (pixels[(y * image.width + x) * 4 + 3] > ALPHA_MIN) {
            sum += x - col * frameW;
            count++;
          }
        }
      }
      const at = (row * cols + col) * 2;
      if (count) anchors[at] = sum / count / frameW;
      anchors[at + 1] = (bottom + 1 - y0) / frameH;
    }
  }
  return anchors;
}

export function createSheetRig(sheet, phase = 0) {
  return {
    sheet, player: createClipPlayer(sheet.clips), flip: false, x: 0, y: 0, seeded: false,
    phase, pace: 0, args: { dt: 0, distance: 0, attack: false, hit: false },
  };
}

// Advance a clip from the ground distance travelled since the last call, so strides match the floor.
export function stepRig(rig, x, y, dt, attack, hit) {
  const args = rig.args;
  const distance = rig.seeded ? Math.hypot(x - rig.x, y - rig.y) : 0;
  args.dt = dt;
  args.distance = distance;
  args.attack = attack;
  args.hit = hit;
  rig.x = x;
  rig.y = y;
  rig.seeded = true;
  rig.phase += (distance / rig.sheet.clips.walk.stride) * TAU;
  if (dt > 0) rig.pace += (Math.min(1, distance / dt / rig.sheet.rig.topSpeed) - rig.pace) * Math.min(1, dt * 8);
  rig.player.tick(args);
}

export function attachRigs(world, art) {
  world.knight.rig = createSheetRig(art.sheets.knight);
  for (const lion of world.lions) lion.rig = createSheetRig(art.sheets.lion, lion.phase);
}

export const sheetActors = {
  step(world, dt) {
    const { knight } = world;
    stepRig(knight.rig, knight.x, knight.y, dt, knight.attackPulse, knight.hitPulse);
    for (const lion of world.lions) stepRig(lion.rig, lion.x, lion.y, dt, false, false);
  },
};

// Body parts cut from one painted frame and moved separately: legs stay planted on the ground,
// the torso and head pitch and breathe over them, and the tail swings from its root.
export function drawSheet(ctx, rig, px, py, height, motion) {
  const { sheet } = rig;
  const pose = rig.player.pose();
  const at = (pose.row * sheet.cols + pose.frame) * 2;
  const fw = sheet.frameW;
  const fh = sheet.frameH;
  const k = height / fh;
  const ax = sheet.anchors[at] * fw;
  const ay = sheet.anchors[at + 1] * fh;
  const perMetre = fh / sheet.worldHeight;
  const seam = ay - sheet.rig.seam * perMetre;
  const cut = sheet.rig.tail ? Math.floor(fw * sheet.rig.tail) : 0;
  const sx = pose.frame * fw;
  const sy = pose.row * fh;

  ctx.save();
  ctx.translate(px, py);
  if (rig.flip) ctx.scale(-1, 1);
  ctx.translate(motion.shift, 0);
  ctx.scale(motion.sx, motion.sy);
  const under = seam - fh * SEAM_COVER;
  ctx.drawImage(sheet.image, sx + cut, sy + under, fw - cut, fh - under, (cut - ax) * k, (under - ay) * k, (fw - cut) * k, (fh - under) * k);
  if (cut) {
    const pivotX = (cut - ax) * k;
    const pivotY = -sheet.rig.tailRoot * perMetre * k;
    ctx.save();
    ctx.translate(pivotX, pivotY);
    ctx.rotate(motion.tail);
    ctx.translate(-pivotX, -pivotY);
    ctx.drawImage(sheet.image, sx, sy, cut + 1, fh, -ax * k, -ay * k, (cut + 1) * k, fh * k);
    ctx.restore();
  }
  const seamY = (seam - ay) * k;
  ctx.translate(0, seamY + motion.lift);
  ctx.rotate(motion.lean);
  ctx.scale(1, motion.breath);
  ctx.translate(0, -seamY);
  ctx.drawImage(sheet.image, sx + cut, sy, fw - cut, seam + 2, (cut - ax) * k, -ay * k, (fw - cut) * k, (seam + 2) * k);
  ctx.restore();
}
