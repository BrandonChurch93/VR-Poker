#!/usr/bin/env node
// npm run budget -- [--fresh] [--only rough|preview|film]
// Seconds per frame and time estimates per tier on the heavy test scene, on this machine
// (kit/05-ARCHITECTURE.md, The helper commands; kit/08-BUILD-ORDER.md, Phase 0, step 8).
// Each tier gets its own fresh page. A first frame at a tiny size makes the programs and sends the
// geometry, and is reported on its own; the timed frames follow at the real size. A frame's time is the
// draw and the read-back as PNG together, since a frame is not finished until it can be read.
// Resumable: every finished case is written at once to out/work/budget/budget.json and is kept while
// its record (commit, config, look, browser, machine) still matches. Run it detached with a log.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { args, openPage, now, seconds, record, freeDiskGb } from "./lib/page.mjs";
import { root, config, workDir } from "./lib/paths.mjs";

const a = args();
const cfg = config();
const out = join(workDir("budget"), "budget.json");
const preset = "phase0.throw";
const seed = cfg.seed;
const preview = cfg.formats.preview;
const seat = cfg.formats.seatStill;
const size = (f) => `${f.width}x${f.height}`;
const plan = [
  { tier: "rough", formats: [{ width: preview.width, height: preview.height, frames: 6 }], parts: 2 },
  { tier: "preview", formats: [{ width: preview.width, height: preview.height, frames: 4 }], parts: 2 },
  { tier: "film", formats: [{ width: preview.width, height: preview.height, frames: 2 }, { width: seat.width, height: seat.height, frames: 1 }], parts: 0 },
];
const only = a.flag("only");
const fresh = a.has("fresh");
const rec = record();
const bare = (c) => String(c).replace("+changes", "");
const same = (r) => !!r && bare(r.commit) === bare(rec.commit) && r.configSha256 === rec.configSha256 && r.lookSha256 === rec.lookSha256 && r.browser === rec.browser && r.machine.cores === rec.machine.cores && r.machine.cpu === rec.machine.cpu;
const median = (xs) => {
  const s = [...xs].sort((x, y) => x - y);
  return s.length ? (s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2) : 0;
};
const result = existsSync(out) ? JSON.parse(readFileSync(out, "utf8")) : { what: "budget", preset, seed, cases: {} };
const write = () => writeFileSync(out, JSON.stringify({ ...result, written: rec.made }, null, 2) + "\n");
const picksOf = (n, total) => Array.from({ length: n }, (_, k) => Math.min(total - 1, 33 + k * Math.max(1, Math.floor((total - 34) / Math.max(n, 1)))));
const started = now();
let code = 0;

for (const t of plan) {
  if (only && only !== t.tier) continue;
  const todo = t.formats.filter((f) => fresh || !same(result.cases[`${t.tier}@${size(f)}`]?.record));
  if (!todo.length) {
    console.log(`Tier ${t.tier}: kept from ${result.cases[`${t.tier}@${size(t.formats[0])}`].record.made} (same commit, config, look, browser and machine).`);
    continue;
  }
  if (freeDiskGb() < cfg.work.freeDiskGb) console.log(`Free disk is ${freeDiskGb().toFixed(1)} GB, under work.freeDiskGb (${cfg.work.freeDiskGb}); the budget writes one small file and goes on.`);
  const opened = now();
  let pageOpen;
  try {
    pageOpen = await openPage({ width: 64, height: 36, tier: t.tier, seed, query: { preset } });
    const { page } = pageOpen;
    const loadSeconds = seconds(opened);
    const info = await page.evaluate(() => window.vrPoker.info());
    const take = await page.evaluate(async ({ preset, seed }) => {
      const made = await window.vrPoker.makeTake({ preset, seed });
      const loaded = await window.vrPoker.loadTake(made.text);
      return { sha256: made.sha256, frames: loaded.frames };
    }, { preset, seed });
    const timed = (index) => page.evaluate(async (i) => {
      const t0 = performance.now();
      await window.vrPoker.frame(i);
      const t1 = performance.now();
      const chars = window.vrPoker.png().length;
      const t2 = performance.now();
      return { index: i, draw: (t1 - t0) / 1000, png: (t2 - t1) / 1000, seconds: (t2 - t0) / 1000, chars };
    }, index);
    const warm = await timed(33);
    console.log(`Tier ${t.tier} (${info.samples} samples, ${info.assets} assets): page ready in ${loadSeconds.toFixed(1)} s, first frame at 64x36 with the programs made in ${warm.seconds.toFixed(1)} s.`);
    for (const f of todo) {
      await page.evaluate(({ w, h }) => window.vrPoker.setFormat(w, h), { w: f.width, h: f.height });
      const picks = picksOf(f.frames, take.frames);
      const frames = [];
      for (const i of picks) frames.push(await timed(i));
      const stats = await page.evaluate(() => window.vrPoker.stats());
      const parts = {};
      if (t.parts && f === t.formats[0]) {
        const basePicks = picks.slice(1, 1 + t.parts);
        const withAll = median(frames.slice(1, 1 + t.parts).map((x) => x.seconds));
        for (const part of ["heads", "smoke", "shadows"]) {
          await page.evaluate((p) => window.vrPoker.measure.part(p, false), part);
          await timed(basePicks[0]); // not counted: the programs may be made again without the part
          const without = [];
          for (const i of basePicks) without.push(await timed(i));
          const st = await page.evaluate(() => window.vrPoker.stats());
          await page.evaluate((p) => window.vrPoker.measure.part(p, true), part);
          parts[part] = { withSeconds: withAll, withoutSeconds: median(without.map((x) => x.seconds)), costSeconds: withAll - median(without.map((x) => x.seconds)), perSampleWithout: st.perSample };
        }
        await timed(basePicks[0]); // back to the whole scene
      }
      const c = {
        tier: t.tier,
        samples: info.samples,
        assets: info.assets,
        format: { width: f.width, height: f.height },
        loadSeconds,
        firstTinyFrameSeconds: warm.seconds,
        frames,
        medianSeconds: median(frames.map((x) => x.seconds)),
        medianDrawSeconds: median(frames.map((x) => x.draw)),
        medianPngSeconds: median(frames.map((x) => x.png)),
        secondsPerSample: median(frames.map((x) => x.seconds)) / info.samples,
        perSample: stats.perSample,
        built: stats.built,
        parts,
        takeSha256: take.sha256,
        renderer: info.renderer,
        record: rec,
      };
      result.cases[`${t.tier}@${size(f)}`] = c;
      write();
      const partText = Object.entries(parts).map(([n, p]) => `${n} ${(p.costSeconds * 1000).toFixed(0)} ms`).join(", ");
      console.log(`  ${t.tier} at ${size(f)}: ${c.medianSeconds.toFixed(2)} s a frame (median of ${frames.length}: ${frames.map((x) => x.seconds.toFixed(2)).join(", ")}; draw ${c.medianDrawSeconds.toFixed(2)}, PNG ${c.medianPngSeconds.toFixed(2)}), ${Math.round(c.perSample.triangles).toLocaleString("en-US")} triangles in ${Math.round(c.perSample.calls)} draws a sample.${partText ? ` What a part costs a frame: ${partText}.` : ""}`);
    }
  } catch (e) {
    code = 1;
    console.error(`Tier ${t.tier} failed: ${e.message}`);
    for (const l of (pageOpen?.consoleLines ?? []).slice(-8)) console.error("  page " + l);
  } finally {
    if (pageOpen) await pageOpen.close();
  }
}

// What the numbers mean for the work.
const cases = result.cases;
const hm = (s) => (s >= 3600 ? `${Math.floor(s / 3600)} h ${String(Math.round((s % 3600) / 60)).padStart(2, "0")} min` : s >= 60 ? `${Math.floor(s / 60)} min ${String(Math.round(s % 60)).padStart(2, "0")} s` : `${s.toFixed(1)} s`);
const estimates = {};
const minuteFrames = 60 * preview.fps;
console.log(`\nEstimates on this machine (${rec.machine.cores} cores, ${rec.browser}), one process, from the heavy test scene:`);
for (const tier of ["rough", "preview", "film"]) {
  const c = cases[`${tier}@${size(preview)}`];
  if (!c) continue;
  estimates[`${tier}MinuteOfPreviewSeconds`] = c.medianSeconds * minuteFrames;
  console.log(`  A minute of video at ${size(preview)}, ${preview.fps} frames a second (${minuteFrames.toLocaleString("en-US")} frames), ${tier} tier: ${hm(c.medianSeconds * minuteFrames)}; ten seconds: ${hm(c.medianSeconds * preview.fps * 10)}.`);
}
const big = cases[`film@${size(seat)}`];
if (big) {
  estimates.filmSeatStillSeconds = big.medianSeconds;
  console.log(`  One still at ${size(seat)}, film tier (${big.samples} samples): ${hm(big.medianSeconds)}.`);
}
const rough = cases[`rough@${size(preview)}`];
if (rough) {
  const b = cfg.budgets.rough;
  const tri = rough.built.triangles;
  const calls = Math.round(rough.perSample.calls);
  console.log(`  budgets.rough: ${tri.toLocaleString("en-US")} triangles built of ${b.triangles.toLocaleString("en-US")} (${tri <= b.triangles ? "inside" : "OVER"}); ${calls} draws a sample of ${b.drawCalls}, the lamp's shadow pass included (${calls <= b.drawCalls ? "inside" : "OVER"}). Texture memory is not measured here.`);
}
result.estimates = estimates;
write();
console.log(`Budget ${code === 0 ? "done" : "FAILED in part"} in ${hm(seconds(started))}. File: ${relative(root, out)}`);
process.exit(code);
