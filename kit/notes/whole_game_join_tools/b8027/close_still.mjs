#!/usr/bin/env node
// B8027 (1): one still of one man close, at rest. Run from the standing tree (cwd = the repo at the joined top):
//   node <this file> --man Sal|Vince|Donnie --out FILE.png [--preset night.first] [--frame 33] [--tier film] [--format 1280x720]
// The same calls as tools/still.mjs; the one thing added is the capture's free camera (vrPoker.setCamera,
// src/capture/api.ts). The three cameras are the "front" cameras of tools/faces_head_measure.mjs, l.223-225, as they
// stand at 07307998: no value is chosen here.
import { writeFileSync } from "node:fs";
import { resolve, join } from "node:path";
import { pathToFileURL } from "node:url";
const lib = (f) => import(pathToFileURL(join(process.cwd(), "tools", "lib", f)).href);
const { args, formatOf, openPage, pngOf, now, seconds, writeRecord } = await lib("page.mjs");
const { config } = await lib("paths.mjs");

const cameras = {
  Sal: { from: [0, 1.23, 0.25], aim: [0, 1.2, -0.859], fov: 26 },
  Vince: { from: [-0.15, 1.26, 0], aim: [-0.859, 1.23, 0], fov: 34 },
  Donnie: { from: [0.15, 1.26, 0], aim: [0.859, 1.23, 0], fov: 34 },
};
const a = args();
const cfg = config();
const man = a.flag("man", "Sal");
if (!cameras[man]) throw new Error(`No camera for ${man}.`);
// --fov: a wider upright angle than the tool's, so the whole head is inside a 16:9 frame (the tool's angles were made for its own frame).
// --camera seat: the tool's "seat" cameras (l.221-225: from the seat's eye [0, 1.25, 0.898], aimed at the man's head, 17 or 20 degrees).
const seatCameras = {
  Sal: { from: [0, 1.25, 0.898], aim: [0, 1.2, -0.859], fov: 17 },
  Vince: { from: [0, 1.25, 0.898], aim: [-0.859, 1.23, 0], fov: 20 },
  Donnie: { from: [0, 1.25, 0.898], aim: [0.859, 1.23, 0], fov: 20 },
};
const base = a.flag("camera", "front") === "seat" ? seatCameras[man] : cameras[man];
const cam = { ...base, fov: Number(a.flag("fov", String(base.fov))) };
const tier = a.flag("tier", "film");
const format = formatOf(a.flag("format", "1280x720"), cfg);
const frame = Number(a.flag("frame", "33"));
const preset = a.flag("preset", "night.first");
const seed = Number(a.flag("seed", cfg.seed));
const out = resolve(a.flag("out"));

const opened = now();
const { page, close, consoleLines } = await openPage({ width: format.width, height: format.height, tier, seed, query: { preset } });
let code = 0;
try {
  const loadSeconds = seconds(opened);
  const info = await page.evaluate(() => window.vrPoker.info());
  const made = await page.evaluate(async ({ preset, seed }) => {
    const t = await window.vrPoker.makeTake({ preset, seed });
    await window.vrPoker.loadTake(t.text);
    return { sha256: t.sha256, ticks: t.ticks };
  }, { preset, seed });
  await page.evaluate((c) => window.vrPoker.setCamera(c.from, c.aim, c.fov), cam);
  const started = now();
  const dataUrl = await page.evaluate(({ frame }) => window.vrPoker.still("eyes", frame), { frame });
  const drawSeconds = seconds(started);
  const stats = await page.evaluate(() => window.vrPoker.stats());
  writeFileSync(out, pngOf(dataUrl));
  writeRecord(out, { what: "still, one man close, free camera", man, camera: cam, frame, preset, seed, tier, samples: info.samples, format, takeSha256: made.sha256, loadSeconds, drawSeconds, stats, renderer: info.renderer, standIns: info.standIns });
  console.log(`Still: ${out}`);
  console.log(`${man} close, frame ${frame} of take ${preset} (seed ${seed}), tier ${tier} (${info.samples} samples), ${format.width}x${format.height}. Loaded in ${loadSeconds.toFixed(1)} s, drawn in ${drawSeconds.toFixed(2)} s.`);
  for (const l of consoleLines.filter((l) => /^(warning|error|pageerror)/.test(l)).slice(-8)) console.log("  page " + l);
} catch (e) {
  code = 1;
  console.error(`Still failed: ${e.message}`);
  for (const l of consoleLines.slice(-12)) console.error("  page " + l);
} finally {
  await close();
}
process.exit(code);
