import { readFileSync, writeFileSync } from "node:fs";
import { LEVEL_DEFAULTS } from "../level-defaults.js";
import { SWING_ARC, BODY_RADIUS, SWORD_HITS, SWORD_REACH, SWORD_CONE } from "../sword-hit.js";
import { ARMOR_TIERS, ACTIVE_ARMOR_TIER } from "../armor-tiers.js";

const root = new URL("../", import.meta.url);
export const BASELINE_FILE = new URL("gameplay-baseline.json", import.meta.url);

export const LEVELS = {
  noah: ["noah/index.html"],
  lot: ["lot/index.html"],
  sodom: ["sodom/index.html"],
  hagar: ["hagar/index.html"],
  joseph: ["joseph/index.html"],
  moses: ["moses/index.html"],
  darkness: ["darkness/index.html"],
  redsea: ["redsea/index.html"],
  amalek: ["amalek/index.html"],
  serpents: ["serpents/index.html"],
  rahab: ["rahab/index.html"],
  jordan: ["jordan/index.html"],
  jericho: ["jericho/index.html"],
  daniel: ["index.html", "den-scene.js"],
  danielHybrid: ["hybrid/index.html", "den-scene.js"]
};
const SHARED = ["knight-hp.js", "knight-strike.js", "shadow-melee.js", "stage.js", "sword-hit.js"];

const RULE_FN = /knight|wisp|arrow|archer|spirit|sword|shield|block|hurt|hit|wave|spawn|windup|fight|slam|pride|fear|boss|guard|target|clamp|shove|keep|front|fell|melee|camera|ring|lit|startle|budget|protect|lion|strike|round|update|cut|push|resolve|party|march|road|wall|daniel|^step$/i;
const ART_FN = /^(draw|make|build|paint|dress|pose|show|hide|publish|render|tint|add|stroke|burst|tick(Sparks|Dust|Fades)|on[A-Z])/;
const VISUAL_LINE = /Geometry\(|Material\(|Texture|Light\(|fxSys|\bfx\.|burst|\.material|\.color|emissive|opacity|\.scale\.|\.rotation\.|\.visible|classList|textContent|\.style|userData|playClip|\.play\(|say\(|audio|tone\(/;

const PROBES = [
  ["camera.fov", /new THREE\.PerspectiveCamera\(([^,]+),/g],
  ["speeds.knight", /const speed = ([^;]+);/g, "moveKnight"],
  ["speeds.knight", /^const SPEED = ([^;]+);/gm],
  ["speeds.wisp", /const speed = ([^;]+);/g, "moveWisps"],
  ["sword.hitChecks", /(?<!function )\b(?:arcHitsBody|inFront|inSwordCone|swordReaches)\(((?:[^()]|\([^()]*\))*)\)/g],
  ["strikes.otherSpirits", /kind === "sword" \? SWORD_HITS : (\d+)/g],
  ["strikes.boss", /const (\w+) = \{\s*hp: (\d+)/g],
  ["colliders.solids", /(?<!function )\bsolid\(([^;]*)\);/g],
  ["colliders.boxes", /const (\w+Box) = (\{[^}]*\});/g],
  ["colliders.push", /\b(push(?:Circle|Box)\([^;]*\));/g]
];

const read = (path) => readFileSync(new URL(path, root), "utf8");
const scriptOf = (path) => {
  const text = read(path);
  if (!path.endsWith(".html")) return text;
  return [...text.matchAll(/<script type="module">([\s\S]*?)<\/script>/g)].map((m) => m[1]).join("\n");
};
const tidy = (text) => text.replace(/\s+/g, " ").trim();
const value = (text) => (/^-?\d*\.?\d+$/.test(text) ? Number(text) : text);

function skipQuoted(src, i) {
  const q = src[i];
  for (i++; i < src.length && src[i] !== q; i++) if (src[i] === "\\") i++;
  return i;
}

function closeBrace(src, open) {
  let depth = 0;
  for (let i = open; i < src.length; i++) {
    const c = src[i];
    if (c === '"' || c === "'" || c === "`") i = skipQuoted(src, i);
    else if (c === "/" && src[i + 1] === "/") i = src.indexOf("\n", i);
    else if (c === "/" && src[i + 1] === "*") i = src.indexOf("*/", i) + 1;
    else if (c === "{") depth++;
    else if (c === "}" && --depth === 0) return i;
  }
  throw new Error("unbalanced braces at " + open);
}

function functions(src) {
  const out = [];
  for (const m of src.matchAll(/^[ \t]*(?:export\s+)?(?:async\s+)?function\s+(\w+)\s*\(/gm)) {
    let depth = 1, i = m.index + m[0].length;
    for (; depth; i++) depth += src[i] === "(" ? 1 : src[i] === ")" ? -1 : 0;
    const open = src.indexOf("{", i);
    out.push({ name: m[1], start: open, end: closeBrace(src, open) });
  }
  return out;
}

function numbersIn(body) {
  return body
    .split("\n")
    .filter((line) => !VISUAL_LINE.test(line))
    .join("\n")
    .replace(/\/\/.*$/gm, "")
    .replace(/"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`/g, "")
    .match(/(?<![\w.$])(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?(?![\w.])/gi)
    ?.map(Number) ?? [];
}

function rules(src) {
  const fns = functions(src);
  const out = {};
  for (const fn of fns) {
    if (!RULE_FN.test(fn.name) || ART_FN.test(fn.name)) continue;
    let body = src.slice(fn.start, fn.end + 1);
    for (const inner of fns) {
      if (inner.start > fn.start && inner.end < fn.end) body = body.slice(0, inner.start - fn.start) + " ".repeat(inner.end - inner.start + 1) + body.slice(inner.end - fn.start + 1);
    }
    const nums = numbersIn(body);
    if (!nums.length) continue;
    let key = fn.name;
    for (let n = 2; key in out; n++) key = fn.name + "#" + n;
    out[key] = nums;
  }
  return out;
}

function evaluate(expr, scope) {
  try {
    const v = new Function(...Object.keys(scope), "return (" + expr + ");")(...Object.values(scope));
    if (typeof v === "number" && Number.isFinite(v)) return v;
    if (v && (Array.isArray(v) || Object.getPrototypeOf(v) === Object.prototype)) return JSON.parse(JSON.stringify(v));
  } catch {}
  return tidy(expr);
}

function levelOf(src) {
  const m = /const LEVEL = Object\.assign\(\{\}, LEVEL_DEFAULTS, /.exec(src);
  if (!m) return { ...LEVEL_DEFAULTS };
  const open = m.index + m[0].length;
  return { ...LEVEL_DEFAULTS, ...evaluate(src.slice(open, closeBrace(src, open) + 1), { SWORD_REACH, SWORD_CONE }) };
}

function constants(src, LEVEL) {
  const scope = { LEVEL, Math };
  for (const [, name, expr] of src.matchAll(/^const ([A-Z][A-Z0-9_]*) = (.+);$/gm)) scope[name] = evaluate(expr, scope);
  delete scope.LEVEL;
  delete scope.Math;
  return scope;
}

function probe(src) {
  const fns = Object.fromEntries(functions(src).map((f) => [f.name, src.slice(f.start, f.end + 1)]));
  const out = {};
  for (const [key, re, fn] of PROBES) {
    const hits = [...(fn ? fns[fn] ?? "" : src).matchAll(re)].map((m) => value(tidy(m.slice(1).join(": "))));
    if (hits.length) out[key] = [...(out[key] ?? []), ...hits];
  }
  return out;
}

function nest(flat) {
  const out = {};
  for (const [path, v] of Object.entries(flat)) {
    const keys = path.split(".");
    let at = out;
    for (const k of keys.slice(0, -1)) at = at[k] ??= {};
    at[keys.at(-1)] = v;
  }
  return out;
}

export function extractBaseline() {
  const levels = {};
  for (const [id, files] of Object.entries(LEVELS)) {
    const src = files.map(scriptOf).join("\n");
    const level = levelOf(src);
    levels[id] = {
      sources: files,
      ...nest(probe(src)),
      level,
      constants: constants(src, level),
      rules: rules(src)
    };
  }
  const shared = {
    swordHit: { SWING_ARC, BODY_RADIUS, SWORD_HITS },
    armorTiers: { active: ACTIVE_ARMOR_TIER, tiers: ARMOR_TIERS },
    constants: {},
    rules: {}
  };
  for (const file of SHARED) {
    const src = read(file);
    shared.constants[file] = constants(src, LEVEL_DEFAULTS);
    shared.rules[file] = rules(src);
  }
  return { levelDefaults: LEVEL_DEFAULTS, shared, levels };
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split("/").pop()) && process.argv.includes("--write")) {
  writeFileSync(BASELINE_FILE, JSON.stringify(extractBaseline(), null, 2) + "\n");
  console.log("wrote " + BASELINE_FILE.pathname);
}
