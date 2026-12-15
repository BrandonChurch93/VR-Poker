#!/usr/bin/env node
// A STRIP OF FRAMES OF A TAKE, FOR A BEFORE AND AFTER (the lead's B8024 (4), Dec 15, 2026).
// As tools/seq.mjs draws them (each frame alone, in capture, through the page's own `still`), but the frames go
// where --dir says (default /dev/shm/men_strip/<name>) so a strip can be drawn when the disk is under the
// config's work.freeDiskGb, which tools/seq.mjs refuses under. Nothing here is a test and nothing is asserted.
// Run: node src/scenes/men/strip.tool.mjs --take FILE [--frames 10,20,30 | --from a --to b --count n] [--view eyes]
//        [--tier rough] [--format preview|WxH] [--name NAME] [--dir DIR] [--cols n] [--title TEXT]
import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { args, formatOf, openPage, pngOf } from "../../../tools/lib/page.mjs";
import { root, config } from "../../../tools/lib/paths.mjs";

const a = args();
const cfg = config();
const takeFile = resolve(a.flag("take", ""));
const tier = a.flag("tier", "rough");
const view = a.flag("view", "eyes");
const format = formatOf(a.flag("format", "preview"), cfg);
const name = a.flag("name", "strip");
const dir = resolve(a.flag("dir", join("/dev/shm/men_strip", name)));
mkdirSync(dir, { recursive: true });
const takeText = readFileSync(takeFile, "utf8");
const { page, close, consoleLines } = await openPage({ width: format.width, height: format.height, tier, seed: cfg.seed, query: { preset: "night.first" } });
let code = 0;
try {
  const loaded = await page.evaluate(async (text) => window.vrPoker.loadTake(text), takeText);
  const take = JSON.parse(takeText);
  let list;
  if (a.flag("frames", "")) list = a.flag("frames", "").split(",").map(Number);
  else {
    const from = Number(a.flag("from", "0")), to = Number(a.flag("to", String(loaded.frames - 1))), count = Number(a.flag("count", "12"));
    list = [...new Set(Array.from({ length: count }, (_, k) => Math.round(from + (k * (to - from)) / Math.max(1, count - 1))))];
  }
  const files = [], labels = [];
  for (const i of list) {
    const dataUrl = await page.evaluate(({ view, i }) => window.vrPoker.still(view, i), { view, i });
    const file = join(dir, `f${String(i).padStart(5, "0")}.png`);
    writeFileSync(file, pngOf(dataUrl));
    files.push(file);
    labels.push(`frame ${i}, tick ${take.startTick + Math.round((i * take.clock.tickHz) / take.clock.captureFps)}`);
  }
  const sheet = join(dir, "sheet.png");
  const r = spawnSync(process.execPath, [join(root, "tools", "sheet.mjs"), "--out", sheet, "--title", a.flag("title", `${name}: seed ${take.seed}, ${view}, ${tier}`), "--labels", labels.join("|"), "--cols", a.flag("cols", "6"), ...files], { encoding: "utf8" });
  if (r.status !== 0) console.log(`no sheet: ${(r.stderr || r.stdout || "").trim().split("\n")[0]}`);
  console.log(`Strip: ${dir}, ${files.length} frames of ${loaded.frames}, view ${view}, tier ${tier}, ${format.width}x${format.height}${r.status === 0 ? `; sheet ${sheet}` : ""}`);
} catch (e) {
  code = 1;
  console.error(`Strip failed: ${e.message}`);
  for (const l of consoleLines.slice(-10)) console.error("  page " + l);
} finally {
  await close();
}
process.exit(code);
