#!/usr/bin/env node
// SCRATCH (look_builder_seven; never pushed): close stills of the built Sal's eyes from the player's eye on a
// scratch copy of the scene's bench page (bench7.html: the same page with the lamp's level settable and its inner
// things handed out for a reading). The camera and the boxes are bench.shots.mjs's own (`--only eyes`).
//   node out/work/eyes7/shoot.mjs --to DIR --shots "name:lamp:trial,name:lamp:trial" [--eyes file] [--tier film] [--analyse 1]
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { launch } from "../../../tools/lib/browser.mjs";
const ROOT = path.resolve(import.meta.dirname, "..", "..", "..");
const args = {};
for (let i = 2; i < process.argv.length; i++) if (process.argv[i].startsWith("--")) args[process.argv[i].slice(2)] = process.argv[i + 1] && !process.argv[i + 1].startsWith("--") ? process.argv[++i] : true;
const out = path.resolve(ROOT, args.to || "out/work/eyes7/run");
const port = Number(args.port || 5207);
const tier = args.tier || "film";
const px = Number(args.px || 1280);
const trials = (await import(path.resolve(import.meta.dirname, "trials.mjs"))).default;
const vite = spawn("npx", ["vite", "--port", String(port), "--strictPort"], { cwd: ROOT, stdio: ["ignore", "pipe", "pipe"], detached: true });
const stop = () => { try { process.kill(-vite.pid); } catch { /* gone */ } };
process.on("exit", stop);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const url = `http://localhost:${port}/src/scenes/sal/built/bench7.html?files=out/work&still=1&tier=${tier}${args.eyes ? `&eyes=${args.eyes}` : ""}${args.grade ? `&grade=${args.grade}` : ""}`;
let up = false;
for (let i = 0; i < 160 && !up; i++) { try { up = (await fetch(url)).ok; } catch { /* not yet */ } if (!up) await wait(250); }
if (!up) { console.error("the dev server did not come up"); process.exit(1); }
const { browser, page, consoleLines } = await launch({ width: px, height: px, frameLimit: true });
const job = { url, tier, shots: [] };
try {
  await page.goto(url);
  await page.waitForFunction(() => window.bench && window.bench.ready, null, { timeout: 180000 });
  job.ready = await page.evaluate(() => window.bench.ready);
  job.eye = await page.evaluate(() => window.bench.eye);
  await page.evaluate(() => { const b = window.bench; b.view("head", 16); b.rest(); b.picture(); });
  const e = await page.evaluate(() => window.bench.eyesAt());
  const mid = [0, 1, 2].map((i) => (e.left[i] + e.right[i]) / 2);
  const far = Math.hypot(...mid.map((n, i) => n - job.eye[i]));
  const degrees = (2 * Math.atan((px / 2) / ((116 / 0.026) * (px / 1280) * far)) * 180) / Math.PI;
  job.camera = { from: job.eye, at: mid, degrees, metresFromTheEye: far };
  fs.mkdirSync(out, { recursive: true });
  for (const spec of String(args.shots || "base:1:").split(",")) {
    const [name, lamp, trial = ""] = spec.split(":");
    const t0 = Date.now();
    const got = await page.evaluate(async ({ from, at, degrees, lamp, trial, fn, undo }) => {
      const b = window.bench; const I = window.inner;
      I.lamp(Number(lamp), 1);
      b.viewFrom(from, at, degrees); b.rest();
      let note = null;
      if (fn) { b.picture(); note = await (new Function("I", "b", `return (${fn})(I, b)`))(I, b); }
      const picture = b.picture();
      const eyes = b.eyesAt();
      const pxs = { left: b.px(...eyes.left), right: b.px(...eyes.right) };
      const numbers = b.numbers();
      const ids = b.ids();
      if (undo) { await (new Function("I", "b", `return (${undo})(I, b)`))(I, b); }
      return { picture, ids, pxs, numbers, note, marked: b.eyesMarked(), info: { calls: I.renderer.info.render.calls, triangles: I.renderer.info.render.triangles, programs: I.renderer.info.programs.length, textures: I.renderer.info.memory.textures } };
    }, { ...job.camera, lamp, trial, fn: trial ? String(trials[trial].on) : "", undo: trial && trials[trial].off ? String(trials[trial].off) : "" });
    fs.writeFileSync(path.join(out, `${name}.png`), Buffer.from(got.picture.split(",")[1], "base64"));
    fs.writeFileSync(path.join(out, `${name}.ids.png`), Buffer.from(got.ids.picture.split(",")[1], "base64"));
    job.legend = got.ids.legend;
    const box = (p) => [Math.round(p[0] - 58 * (px / 1280)), Math.round(p[1] - 22.5 * (px / 1280)), Math.round(116 * (px / 1280)), Math.round(45 * (px / 1280))];
    job.shots.push({ name, lamp: Number(lamp), trial, px: got.pxs, boxes: { left: box(got.pxs.left), right: box(got.pxs.right) }, numbers: got.numbers, note: got.note, marked: got.marked, info: got.info, ms: Date.now() - t0 });
    console.log(name, "lamp", lamp, trial, `${Date.now() - t0} ms`, JSON.stringify(got.note ?? ""));
  }
  if (args.analyse) {
    const fn = fs.readFileSync(path.resolve(import.meta.dirname, typeof args.analyse === "string" ? args.analyse : "analyse.js"), "utf8");
    job.analysis = await page.evaluate(({ fn, cam }) => { const b = window.bench; const I = window.inner; I.lamp(1, 1); b.viewFrom(cam.from, cam.at, cam.degrees); b.rest(); b.picture(); return (new Function("I", "b", fn))(I, b); }, { fn, cam: job.camera });
  }
} finally {
  fs.mkdirSync(out, { recursive: true });
  job.console = consoleLines.filter((l) => !l.includes("favicon")).slice(0, 40);
  fs.writeFileSync(path.join(out, `${args.record || "shots"}.json`), JSON.stringify(job, null, 1));
  await browser.close();
  stop();
}
