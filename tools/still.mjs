#!/usr/bin/env node
// npm run still -- [--view room.v1] [--tier film] [--format seatStill|preview|WIDTHxHEIGHT] [--preset p]
//                  [--seed n] [--frame i] [--diagnostic name] [--out file.png]
// One frame of a take, drawn alone in capture (kit/05-ARCHITECTURE.md, The helper commands).
// With no --view the camera is the player's eyes from the take.
import { writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { args, formatOf, openPage, pngOf, now, seconds, writeRecord } from "./lib/page.mjs";
import { root, config, workDir } from "./lib/paths.mjs";

const a = args();
const cfg = config();
const tier = a.flag("tier", "film");
const format = formatOf(a.flag("format", "seatStill"), cfg);
const view = a.flag("view", "eyes");
const frame = Number(a.flag("frame", "33"));
const preset = a.flag("preset", "phase0.throw");
const seed = Number(a.flag("seed", cfg.seed));
const diagnostic = a.flag("diagnostic", "none");
const out = a.flag("out") ? resolve(a.flag("out")) : join(workDir("stills"), `still.${preset}.s${seed}.f${String(frame).padStart(4, "0")}.${view}.${tier}.${format.width}x${format.height}${diagnostic === "none" ? "" : "." + diagnostic}.png`);

const opened = now();
const { page, close, consoleLines } = await openPage({ width: format.width, height: format.height, tier, seed, query: { preset } });
let code = 0;
try {
  const loadSeconds = seconds(opened);
  const info = await page.evaluate(() => window.vrPoker.info());
  const made = await page.evaluate(async ({ preset, seed }) => {
    const t = await window.vrPoker.makeTake({ preset, seed });
    await window.vrPoker.loadTake(t.text);
    return { sha256: t.sha256, ticks: t.ticks, bytes: t.bytes };
  }, { preset, seed });
  if (diagnostic !== "none") await page.evaluate((d) => window.vrPoker.setDiagnostic(d), diagnostic);
  const started = now();
  const dataUrl = await page.evaluate(({ view, frame }) => window.vrPoker.still(view, frame), { view, frame });
  const drawSeconds = seconds(started);
  const stats = await page.evaluate(() => window.vrPoker.stats());
  writeFileSync(out, pngOf(dataUrl));
  writeRecord(out, { what: "still", view, frame, preset, seed, tier, samples: info.samples, format, diagnostic, takeSha256: made.sha256, loadSeconds, drawSeconds, stats, renderer: info.renderer, standIns: info.standIns });
  console.log(`Still: ${relative(root, out)}`);
  console.log(`View ${view}, frame ${frame} of take ${preset} (seed ${seed}, take ${made.sha256.slice(0, 12)}), tier ${tier} (${info.samples} samples), ${format.width}x${format.height}.`);
  console.log(`Loaded in ${loadSeconds.toFixed(1)} s, drawn in ${drawSeconds.toFixed(2)} s. One sample: ${Math.round(stats.perSample.triangles).toLocaleString("en-US")} triangles in ${Math.round(stats.perSample.calls)} draws. Built: ${stats.built.triangles.toLocaleString("en-US")} triangles, ${stats.built.headPoints.toLocaleString("en-US")} head points in three heads.`);
  const missing = Object.entries(info.shapes).filter(([, s]) => s.found !== s.wanted);
  console.log(missing.length ? `Face shapes missing: ${missing.map(([n, s]) => `${n} ${s.missing.join(" ")}`).join("; ")}` : `Face shapes: every name found on every head (${Object.values(info.shapes).map((s) => s.found).join(", ")}).`);
  for (const l of consoleLines.filter((l) => /^(warning|error|pageerror)/.test(l)).slice(-8)) console.log("  page " + l);
} catch (e) {
  code = 1;
  console.error(`Still failed: ${e.message}`);
  for (const l of consoleLines.slice(-12)) console.error("  page " + l);
} finally {
  await close();
}
process.exit(code);
