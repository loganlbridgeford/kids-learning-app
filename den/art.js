import { measureAnchors } from "./sheet.js";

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
      sheets[id] = {
        ...spec, image, frameW: image.width / spec.cols, frameH: image.height / spec.rows,
        anchors: measureAnchors(image, spec.cols, spec.rows, spec.rig.tail || 0, spec.footPad),
      };
    }),
    ...PARTS.map(async (name) => {
      parts[name] = await loadImage("assets/den/" + name + ".png");
    }),
  ]);
  return { sheets, parts };
}
