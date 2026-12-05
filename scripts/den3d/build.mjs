// Rebuilds the tree-shaken three.js runtime bundle in den3d/vendor/three.min.js.
import { build } from "esbuild";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "../..");

await build({
  entryPoints: [join(import.meta.dirname, "three-entry.js")],
  outfile: join(root, "den3d/vendor/three.min.js"),
  bundle: true,
  minify: true,
  format: "esm",
  legalComments: "none",
});
