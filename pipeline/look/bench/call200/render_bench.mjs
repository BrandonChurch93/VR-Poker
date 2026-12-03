#!/usr/bin/env node
// Render 4 faces (R, X, C, S) on Call 200 Sal bench page (grade=page, player's eye, main's light).
// Usage: node pipeline/look/bench/call200/render_bench.mjs --head /out/work/head_B/sal-head --tier rough --out out/work/call200/bench_rough_main [--faces R,X,C,S] [--size 600] [--fov 11]
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { launch } from "../../../../tools/lib/browser.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..");
const args = {};
for (let i = 2; i < process.argv.length; i++) {
  if (process.argv[i].startsWith("--")) {
    args[process.argv[i].slice(2)] = process.argv[i + 1] && !process.argv[i + 1].startsWith("--") ? process.argv[++i] : true;
  }
}

const head = args.head || "/out/work/head_B/sal-head";
const body = args.body || "/out/work/sal/sal-body";
const tier = args.tier || "rough";
const outDir = path.resolve(ROOT, args.out || "out/work/call200/bench_out");
const size = Number(args.size || 600);
const fov = Number(args.fov || 11);
const port = Number(args.port || 5198);
const faceList = String(args.faces || "R,X,C,S").split(",");

// Exact mixes from pipeline/blender/look/trials/mixes.sh (96483569)
const FACES = {
  R: { sal_cigarClench: 1, mouthFrownLeft: 0.4, mouthFrownRight: 0.4, mouthShrugLower: 0.6 },
  X: { cheekSquintLeft: 0.9, cheekSquintRight: 0.9, mouthSmileLeft: 1, mouthSmileRight: 1 },
  C: {
    sal_cigarClench: 0.7, jawOpen: 0.55, mouthSmileLeft: 1, mouthSmileRight: 1,
    mouthUpperUpLeft: 0.6, mouthUpperUpRight: 0.6, cheekSquintLeft: 0.9, cheekSquintRight: 0.9,
    eyeWideLeft: 0.4, eyeWideRight: 0.4, browInnerUp: 1, browOuterUpLeft: 1, browOuterUpRight: 1,
  },
  S: {
    sal_cigarClench: 1, browDownLeft: 1, browDownRight: 1, eyeSquintLeft: 0.4, eyeSquintRight: 0.4,
    noseSneerLeft: 0.5, noseSneerRight: 0.6, mouthFrownLeft: 1, mouthFrownRight: 1,
    mouthShrugLower: 1, mouthPressLeft: 0.5, mouthPressRight: 0.5, mouthShrugUpper: 0.3,
    browOuterUpLeft: 0.25, browOuterUpRight: 0.25,
  },
};

fs.mkdirSync(outDir, { recursive: true });
const vite = spawn("npx", ["vite", "--port", String(port), "--strictPort"], { cwd: ROOT, stdio: ["ignore", "pipe", "pipe"], detached: true });
const stop = () => { try { process.kill(-vite.pid); } catch { /* ignore */ } };
process.on("exit", stop);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const url = `http://localhost:${port}/pipeline/look/bench/call200/sal_bench.html?body=${encodeURIComponent(body)}&head=${encodeURIComponent(head)}&tier=${encodeURIComponent(tier)}&grade=page`;
let up = false;
for (let i = 0; i < 120 && !up; i++) {
  try { up = (await fetch(url)).ok; } catch { /* wait */ }
  if (!up) await wait(250);
}
if (!up) { console.error("render_bench: vite did not come up"); process.exit(1); }

const { browser, page } = await launch({ width: size, height: size, frameLimit: true });
const errs = [];
page.on("pageerror", (e) => errs.push(`pageerror: ${e.message}`));
page.on("console", (m) => { if (m.type() === "error") errs.push(`console: ${m.text()}`); });
try {
  await page.goto(url);
  await page.waitForFunction(() => window.bench && window.bench.ready, null, { timeout: 120000 });
  const info = await page.evaluate(() => window.bench.ready);
  console.log("Ready:", info);
  for (const key of faceList) {
    const shapes = FACES[key];
    if (!shapes) throw new Error(`Unknown face: ${key}`);
    const t0 = Date.now();
    await page.evaluate(({ fov, shapes }) => {
      window.bench.view(fov);
      window.bench.faceShapes(shapes);
      window.bench.picture();
    }, { fov, shapes });
    const outPath = path.join(outDir, `${key}.png`);
    await page.screenshot({ path: outPath });
    console.log(`  ${key} -> ${path.relative(ROOT, outPath)} (${((Date.now() - t0) / 1000).toFixed(1)}s)`);
  }
  if (errs.length) console.error("Errors:", errs);
} finally {
  await browser.close();
  stop();
}
