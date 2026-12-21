// Measures skinned bounds of every cast (enemy and ally) clip in Chrome and writes bible/enemy-bounds.json.
// Usage: serve the repo root (python3 -m http.server 47321), then
//   node scripts/enemy-bounds.mjs [http://127.0.0.1:47321] [path/to/chrome]
import { writeFileSync } from "node:fs";
import { chromium } from "playwright";

const base = process.argv[2] || "http://127.0.0.1:47321";
const browser = await chromium.launch({ executablePath: process.argv[3] });
const page = await browser.newPage();
page.on("pageerror", (e) => { console.error(e); process.exitCode = 1; });
await page.goto(base + "/scripts/enemy-bounds.html");
const bounds = await page.waitForFunction(() => window.__bounds, null, { timeout: 300000 }).then((h) => h.jsonValue());
await browser.close();
const file = new URL("../bible/enemy-bounds.json", import.meta.url);
writeFileSync(file, JSON.stringify(bounds, null, 2) + "\n");
console.log("wrote " + file.pathname);
