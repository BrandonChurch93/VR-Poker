#!/usr/bin/env node
// The tape on the rail (the lead's B1538, Dec 6, 2026): one page, the seat's view, lamp on, and the same view
// drawn at N ticks one after another; each drawing is written as a PNG. Nothing is read from the pixels here:
// read.py beside this file reads the box about the tape.
//   node pipeline/look/bench/table_tape/draws.mjs --tier rough --format 1280x720 --from 30 --draws 20 --out out/work/table_tape/<name>
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { args, formatOf, openPage, pngOf, writeRecord } from "../../../../tools/lib/page.mjs";
import { config } from "../../../../tools/lib/paths.mjs";

const a = args();
const cfg = config();
const tier = a.flag("tier", "rough");
const format = formatOf(a.flag("format", "1280x720"), cfg);
const view = a.flag("view", "room.v1");
const from = Number(a.flag("from", "30"));
const draws = Number(a.flag("draws", "20"));
const preset = a.flag("preset", "hand.before-draw");
const seed = Number(a.flag("seed", cfg.seed));
const out = resolve(a.flag("out", "out/work/table_tape/draws"));
mkdirSync(out, { recursive: true });
const { page, close, consoleLines } = await openPage({ width: format.width, height: format.height, tier, seed, query: { preset, lamp: "1" } });
let code = 0;
try {
  const info = await page.evaluate(() => window.vrPoker.info());
  await page.evaluate(async ({ preset, seed }) => {
    const t = await window.vrPoker.makeTake({ preset, seed });
    await window.vrPoker.loadTake(t.text);
  }, { preset, seed });
  for (let i = 0; i < draws; i++) {
    const frame = from + i;
    const dataUrl = await page.evaluate(({ view, frame }) => window.vrPoker.still(view, frame), { view, frame });
    const file = resolve(out, `f${String(frame).padStart(3, "0")}.png`);
    writeFileSync(file, pngOf(dataUrl));
    writeRecord(file, { what: "the seat's view, lamp on, one of the draws at ticks one after another", view, frame, preset, seed, tier, samples: info.samples, format, renderer: info.renderer });
  }
  console.log(`Draws: ${draws} of ${view} from frame ${from} in ${out} (${format.width}x${format.height}, ${tier}).`);
} catch (e) {
  code = 1;
  console.error(`Draws failed: ${e.message}`);
  for (const l of consoleLines.slice(-12)) console.error("  page " + l);
} finally {
  await close();
}
process.exit(code);
