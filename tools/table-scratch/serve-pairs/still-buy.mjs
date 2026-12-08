#!/usr/bin/env node
// node tools/table-scratch/serve-pairs/still-buy.mjs --buy darts,glass,quarters [--preset night.later]
//      [--seed 1] [--ticks 300] [--tier film] [--format seatStill] --dir /some/folder
// For each order named: one take of the night with that order bought on tick 20 and nothing else pressed,
// and its last frame drawn from the player's eyes, as tools/still.mjs draws a still. One page for all of
// them. Written for the lead's B4184 (3): where an order lies on its first place, seen from the seat.
import { writeFileSync, mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { args, formatOf, openPage, pngOf, now, seconds, writeRecord } from "../../lib/page.mjs";
import { config, git } from "../../lib/paths.mjs";

const a = args();
const cfg = config();
const tier = a.flag("tier", "film");
const format = formatOf(a.flag("format", "seatStill"), cfg);
const preset = a.flag("preset", "night.later");
const seed = Number(a.flag("seed", "1"));
const ticks = Number(a.flag("ticks", "300"));
const buys = String(a.flag("buy", "darts")).split(",");
const dir = resolve(a.flag("dir", "."));
mkdirSync(dir, { recursive: true });

const opened = now();
const { page, close, consoleLines } = await openPage({ width: format.width, height: format.height, tier, seed, query: { preset } });
let code = 0;
try {
  const loadSeconds = seconds(opened);
  const info = await page.evaluate(() => window.vrPoker.info());
  for (const item of buys) {
    const made = await page.evaluate(async ({ preset, seed, ticks, item }) => {
      const t = await window.vrPoker.makeTake({ preset, seed, ticks, script: [{ tick: 20, presses: [`shop.buy:${item}`] }] });
      const loaded = await window.vrPoker.loadTake(t.text);
      return { sha256: t.sha256, ticks: t.ticks, frames: loaded?.frames ?? null };
    }, { preset, seed, ticks, item });
    const frames = made.frames ?? (await page.evaluate(() => window.vrPoker.info().take?.frames));
    const frame = frames - 1;
    const started = now();
    const dataUrl = await page.evaluate(({ frame }) => window.vrPoker.still("eyes", frame), { frame });
    const drawSeconds = seconds(started);
    const out = join(dir, `${item}.png`);
    writeFileSync(out, pngOf(dataUrl));
    writeRecord(out, { commitFull: git("rev-parse", "HEAD"), what: "still", view: "eyes", frame, preset, seed, ticks, script: [{ tick: 20, presses: [`shop.buy:${item}`] }], tier, samples: info.samples, format, takeSha256: made.sha256, loadSeconds, drawSeconds, renderer: info.renderer, standIns: info.standIns });
    console.log(`${item}: frame ${frame} of ${frames} of ${preset} seed ${seed} (take ${made.sha256.slice(0, 12)}), tier ${tier}, ${format.width}x${format.height}, drawn in ${drawSeconds.toFixed(1)} s -> ${out}`);
  }
} catch (e) {
  code = 1;
  console.error(`Still failed: ${e.message}`);
  for (const l of consoleLines.slice(-12)) console.error("  page " + l);
} finally {
  await close();
}
process.exit(code);
