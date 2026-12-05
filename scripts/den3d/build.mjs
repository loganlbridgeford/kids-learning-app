// Rebuilds the 3D room's runtime files from the free CC0 packs (see assets/den3d/LICENSES.md).
//   KAYKIT_ADVENTURERS  checkout of KayKit-Game-Assets/KayKit-Character-Pack-Adventures-1.0
//   KAYKIT_DUNGEON      checkout of KayKit-Game-Assets/KayKit-Dungeon-Remastered-1.0
//   KENNEY_CUBE_PETS    unzipped Kenney "Cube Pets" (https://kenney.nl/assets/cube-pets)
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { dedup, mergeDocuments, meshopt, prune, resample, textureCompress, unpartition } from "@gltf-transform/functions";
import { build } from "esbuild";
import { MeshoptEncoder } from "meshoptimizer";
import { readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import sharp from "sharp";

const root = resolve(import.meta.dirname, "../..");
const assets = join(root, "assets/den3d");
const find = (env, ...parts) => join(process.env[env] ?? "", ...parts);
const kaykit = (name) => find("KAYKIT_ADVENTURERS", "addons/kaykit_character_pack_adventures/Characters/gltf", name);
const dungeon = (name) => join(find("KAYKIT_DUNGEON", "addons/kaykit_dungeon_remastered/Assets/gltf"), name);

await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ "meshopt.encoder": MeshoptEncoder });
const pack = (size, quality) => [
  unpartition(), prune(), dedup(),
  textureCompress({ encoder: sharp, targetFormat: "webp", resize: [size, size], quality }),
  meshopt({ encoder: MeshoptEncoder, level: "medium" }),
];

// Characters keep only the clips and hand props the room plays. Bone translation tracks other than the hips are dropped.
const CHARACTERS = [
  { src: kaykit("Knight.glb"), out: "knight.glb",
    clips: ["Idle", "Walking_A", "1H_Melee_Attack_Slice_Horizontal", "Hit_A", "Blocking", "Sit_Floor_Idle", "Sit_Floor_StandUp", "Cheer"],
    drop: ["1H_Sword_Offhand", "Badge_Shield", "Rectangle_Shield", "Spike_Shield", "2H_Sword"] },
  { src: kaykit("Mage.glb"), out: "daniel.glb",
    clips: ["Idle", "Hit_A", "Sit_Floor_Idle", "Sit_Floor_StandUp", "Cheer"],
    drop: ["Spellbook", "Spellbook_open", "1H_Wand", "2H_Staff", "Mage_Hat"] },
  { src: kaykit("Rogue_Hooded.glb"), out: "shade.glb",
    clips: ["Idle", "Walking_A", "1H_Melee_Attack_Chop", "Hit_A", "1H_Ranged_Aiming", "1H_Ranged_Shoot"],
    drop: ["Knife_Offhand", "1H_Crossbow", "2H_Crossbow", "Knife", "Throwable"] },
];

for (const job of CHARACTERS) {
  const doc = await io.read(job.src);
  const docRoot = doc.getRoot();
  const joints = new Set(docRoot.listSkins().flatMap((skin) => skin.listJoints()));
  for (const anim of docRoot.listAnimations()) {
    if (!job.clips.includes(anim.getName())) {
      anim.listChannels().forEach((c) => c.dispose());
      anim.listSamplers().forEach((s) => s.dispose());
      anim.dispose();
      continue;
    }
    for (const channel of anim.listChannels()) {
      const target = channel.getTargetNode();
      const bone = target.getName();
      const keep = joints.has(target) && !bone.startsWith("control") && (channel.getTargetPath() === "rotation" || bone === "hips" || bone === "root");
      if (!keep) channel.dispose();
    }
  }
  for (const node of docRoot.listNodes()) if (job.drop.includes(node.getName())) node.dispose();
  await doc.transform(prune(), resample(), ...pack(256, 90));
  await io.write(join(assets, job.out), doc);
}

const lion = await io.read(find("KENNEY_CUBE_PETS", "Models/GLB format/animal-lion.glb"));
for (const anim of lion.getRoot().listAnimations()) {
  if (["idle", "walk"].includes(anim.getName())) continue;
  anim.listChannels().forEach((c) => c.dispose());
  anim.listSamplers().forEach((s) => s.dispose());
  anim.dispose();
}
await lion.transform(prune(), ...pack(128, 90));
await io.write(join(assets, "lion.glb"), lion);

// One file holds every wall piece and prop so the room needs a single request and a single texture.
const PROPS = { wall: "wall.gltf.glb", door: "wall_doorway.glb", pillar: "pillar.gltf.glb", torch: "torch_mounted.gltf.glb", rubble: "rubble_half.gltf.glb", barrel: "barrel_large_decorated.gltf.glb", barrels: "barrel_small_stack.gltf.glb", crates: "crates_stacked.gltf.glb" };
const props = await io.read(dungeon(PROPS.wall));
const home = props.getRoot().listScenes()[0];
home.listChildren()[0].setName("wall");
for (const [name, file] of Object.entries(PROPS).slice(1)) {
  const known = new Set(props.getRoot().listScenes());
  mergeDocuments(props, await io.read(dungeon(file)));
  const added = props.getRoot().listScenes().find((scene) => !known.has(scene));
  for (const child of added.listChildren()) {
    child.setName(name);
    home.addChild(child);
  }
  added.dispose();
}
await props.transform(...pack(512, 88));
await io.write(join(assets, "props.glb"), props);

// three.js is tree-shaken into one module so the game stays free of a runtime build step.
await build({
  entryPoints: [join(import.meta.dirname, "three-entry.js")],
  outfile: join(root, "den3d/vendor/three.min.js"),
  bundle: true, minify: true, format: "esm", legalComments: "none",
});
console.log(readdirSync(assets).join(" "));
