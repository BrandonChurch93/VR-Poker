#!/usr/bin/env node
// node pipeline/look/bench/hands_tools/still_long.mjs [--view eyes] [--tier rough] [--format WxH] [--preset p] [--seed n]
//        [--frame i] [--ticks n] [--take-out file] [--reach 1] [--out file.png]
// tools/still.mjs with a take of --ticks ticks (a preset's own take is its seconds long: hand.whole 6,840 ticks, and a
// frame past its end is drawn as its last), and --take-out to keep the take's text for a probe. --reach 1 opens the
// page with ?handsReach=1 (src/hands/reach.ts: the shoulder goes to the hand and the made-up player leans).
import { writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { args, formatOf, openPage, pngOf, now, seconds, writeRecord } from "../../../../tools/lib/page.mjs";
import { root, config, workDir } from "../../../../tools/lib/paths.mjs";
import { costWords, shapesWords } from "../../../../tools/lib/words.mjs";

const a = args();
const cfg = config();
const tier = a.flag("tier", "film");
const format = formatOf(a.flag("format", "seatStill"), cfg);
const view = a.flag("view", "eyes");
const frame = Number(a.flag("frame", "33"));
const preset = a.flag("preset", "phase0.throw");
const seed = Number(a.flag("seed", cfg.seed));
const diagnostic = a.flag("diagnostic", "none");
const ticks = Number(a.flag("ticks", "0"));
const takeOut = a.flag("take-out");
const reach = a.flag("reach", "0") === "1";
const out = a.flag("out") ? resolve(a.flag("out")) : join(workDir("stills"), `still.${preset}.s${seed}.f${String(frame).padStart(4, "0")}.${view}.${tier}.${format.width}x${format.height}${diagnostic === "none" ? "" : "." + diagnostic}.png`);

const opened = now();
const { page, close, consoleLines } = await openPage({ width: format.width, height: format.height, tier, seed, query: reach ? { preset, handsReach: 1 } : { preset } });
let code = 0;
try {
  const loadSeconds = seconds(opened);
  const info = await page.evaluate(() => window.vrPoker.info());
  const made = await page.evaluate(async ({ preset, seed, ticks, keep }) => {
    const t = await window.vrPoker.makeTake(ticks > 0 ? { preset, seed, ticks } : { preset, seed });
    await window.vrPoker.loadTake(t.text);
    return { sha256: t.sha256, ticks: t.ticks, bytes: t.bytes, text: keep ? t.text : null };
  }, { preset, seed, ticks, keep: !!takeOut });
  if (takeOut) writeFileSync(resolve(takeOut), made.text);
  if (diagnostic !== "none") await page.evaluate((d) => window.vrPoker.setDiagnostic(d), diagnostic);
  const started = now();
  const dataUrl = await page.evaluate(({ view, frame }) => window.vrPoker.still(view, frame), { view, frame });
  const drawSeconds = seconds(started);
  const stats = await page.evaluate(() => window.vrPoker.stats());
  writeFileSync(out, pngOf(dataUrl));
  writeRecord(out, { what: "still", handsReach: reach, view, frame, preset, seed, tier, samples: info.samples, format, diagnostic, takeSha256: made.sha256, takeTicks: made.ticks, loadSeconds, drawSeconds, stats, renderer: info.renderer, standIns: info.standIns });
  console.log(`Still: ${relative(root, out)}`);
  console.log(`View ${view}, frame ${frame} of take ${preset} (seed ${seed}, take ${made.sha256.slice(0, 12)}), tier ${tier} (${info.samples} samples), ${format.width}x${format.height}.`);
  console.log(`Loaded in ${loadSeconds.toFixed(1)} s, drawn in ${drawSeconds.toFixed(2)} s. ${costWords(stats)}`);
  console.log(shapesWords(info.shapes));
  for (const l of consoleLines.filter((l) => /^(warning|error|pageerror)/.test(l)).slice(-8)) console.log("  page " + l);
} catch (e) {
  code = 1;
  console.error(`Still failed: ${e.message}`);
  for (const l of consoleLines.slice(-12)) console.error("  page " + l);
} finally {
  await close();
}
process.exit(code);
