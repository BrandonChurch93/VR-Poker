#!/usr/bin/env node
// SCRATCH, never committed (B1463 (2)): small wide stills of a take from the free camera, every Nth frame, to SEE where
// the drawn head and collar go. node tools/_scratch_probe20.mjs <take> <out dir> '<cam json>' [every=3] [frames] [tier]
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { openPage, pngOf, now, seconds } from "./lib/page.mjs";
import { config } from "./lib/paths.mjs";
const [takeFile, out, camS, everyS, framesS, tier = "rough"] = process.argv.slice(2);
const cam = JSON.parse(camS), every = Number(everyS ?? 3), text = readFileSync(takeFile, "utf8"), take = JSON.parse(text);
mkdirSync(out, { recursive: true });
const t0 = now();
const { page, close } = await openPage({ width: Number(process.env.W ?? 640), height: Number(process.env.H ?? 360), tier, seed: take.seed, query: { preset: take.preset } });
let code = 0;
try {
  const loaded = await page.evaluate((t) => window.vrPoker.loadTake(t), text);
  await page.evaluate(() => window.vrPoker.setCaptions(false));
  await page.evaluate(({ place, aim, fov }) => window.vrPoker.setCamera(place, aim, fov), cam);
  const n = Math.min(loaded.frames, Number(framesS ?? loaded.frames));
  console.log(`loaded ${loaded.frames} frames in ${seconds(t0).toFixed(1)} s; drawing every ${every} of ${n}`);
  const t1 = now(); let k = 0;
  for (const i of process.env.ONLY ? process.env.ONLY.split(",").map(Number) : Array.from({ length: Math.ceil(n / every) }, (_, k) => k * every)) { writeFileSync(`${out}/f${String(i).padStart(4, "0")}.png`, pngOf(await page.evaluate((i) => window.vrPoker.still("eyes", i), i))); k++; }
  console.log(`${k} stills in ${seconds(t1).toFixed(1)} s, ${(seconds(t1) / k).toFixed(2)} s each`);
} catch (e) { code = 1; console.error("probe failed: " + e.message.slice(0, 300)); } finally { await close(); }
process.exit(code);
