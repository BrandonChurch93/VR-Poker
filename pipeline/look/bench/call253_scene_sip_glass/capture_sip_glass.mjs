#!/usr/bin/env node
// Call 253: Sal sip whiskey-glass-in-hand (`holds.L`) before/after capture:
// Renders Join 37 `room.v1` film-tier stills showing Sal's whiskey glass during
// sip.1, sip.2, sip.3 (pickup, lift/swirl, peak sip, return) + idle-at-the-table.1 rest.
// Usage:
//   node pipeline/look/bench/call253_scene_sip_glass/capture_sip_glass.mjs --phase before
//   node pipeline/look/bench/call253_scene_sip_glass/capture_sip_glass.mjs --phase after
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { openPage, pngOf, now, seconds } from "../../../../tools/lib/page.mjs";

const phaseArgIdx = process.argv.indexOf("--phase");
const phase = phaseArgIdx >= 0 ? process.argv[phaseArgIdx + 1] : "after";
if (phase !== "before" && phase !== "after") {
  throw new Error(`Invalid --phase ${phase}; expected "before" or "after"`);
}

const outDir = resolve("pipeline/look/bench/call253_scene_sip_glass");
const rawDir = resolve(outDir, "raw");
mkdirSync(rawDir, { recursive: true });

const BEFORE_SHOTS = [
  { id: "before_sip1_s20", label: "BEFORE (293b66fe): sip.1 @ s20", action: "sip", variant: 0, step: 20, totalSteps: 60 },
  { id: "before_sip2_s32", label: "BEFORE (293b66fe): sip.2 @ s32", action: "sip", variant: 1, step: 32, totalSteps: 72 },
  { id: "before_sip3_s16", label: "BEFORE (293b66fe): sip.3 @ s16", action: "sip", variant: 2, step: 16, totalSteps: 42 },
  { id: "before_idle_rest", label: "BEFORE (293b66fe): idle rest @ s0", action: "idle", variant: 0, step: 0, totalSteps: 44 },
];

const AFTER_SHOTS = [
  { id: "after_sip1_s12", label: "AFTER: sip.1 @ s12 (pickup)", action: "sip", variant: 0, step: 12, totalSteps: 60 },
  { id: "after_sip1_s13", label: "AFTER: sip.1 @ s13 (lift)", action: "sip", variant: 0, step: 13, totalSteps: 60 },
  { id: "after_sip1_s20", label: "AFTER: sip.1 @ s20 (peak sip)", action: "sip", variant: 0, step: 20, totalSteps: 60 },
  { id: "after_sip1_s42", label: "AFTER: sip.1 @ s42 (return)", action: "sip", variant: 0, step: 42, totalSteps: 60 },
  { id: "after_sip2_s14", label: "AFTER: sip.2 @ s14 (swirl)", action: "sip", variant: 1, step: 14, totalSteps: 72 },
  { id: "after_sip2_s32", label: "AFTER: sip.2 @ s32 (long sip peak)", action: "sip", variant: 1, step: 32, totalSteps: 72 },
  { id: "after_sip2_s54", label: "AFTER: sip.2 @ s54 (return)", action: "sip", variant: 1, step: 54, totalSteps: 72 },
  { id: "after_sip3_s10", label: "AFTER: sip.3 @ s10 (pickup)", action: "sip", variant: 2, step: 10, totalSteps: 42 },
  { id: "after_sip3_s16", label: "AFTER: sip.3 @ s16 (quick toss peak)", action: "sip", variant: 2, step: 16, totalSteps: 42 },
  { id: "after_sip3_s25", label: "AFTER: sip.3 @ s25 (return)", action: "sip", variant: 2, step: 25, totalSteps: 42 },
  { id: "after_idle_rest", label: "AFTER: idle rest @ s0 (rest)", action: "idle", variant: 0, step: 0, totalSteps: 44 },
];

const SHOTS = phase === "before" ? BEFORE_SHOTS : AFTER_SHOTS;

const started = now();
const opened = await openPage({
  width: 1280,
  height: 720,
  tier: "film",
  seed: 2,
  query: { preset: "hand.before-draw", captions: "off" },
});

const results = [];
try {
  const { page } = opened;
  await page.evaluate(async () => {
    window.vrPoker.reset(2, "hand.before-draw");
    window.vrPoker.setCaptions(false);
    await window.vrPoker.ready;
    window.vrPoker.setCamera(null);
  });

  // Advance a few ticks so smoke wave phase is active and lamp is steady at 1.0
  await page.evaluate(() => {
    window.vrPoker.step(30);
  });

  for (const shot of SHOTS) {
    const t0 = now();
    const { dataUrl, tick, stats } = await page.evaluate((s) => {
      const w = window.vrPoker.state();
      const k = 4; // 60 Hz tickHz / 15 Hz puppetStepHz
      w.men.Sal.action = s.action;
      w.men.Sal.variant = s.variant;
      w.men.Sal.actionSince = w.tick - s.step * k;
      w.men.Sal.actionUntil = w.men.Sal.actionSince + s.totalSteps * k;
      w.men.Sal.lineId = null;
      w.men.Sal.lastLineId = null;
      w.men.Sal.look = "straight";
      const url = window.vrPoker.still("room.v1");
      return { dataUrl: url, tick: w.tick, stats: window.vrPoker.stats() };
    }, shot);

    const pngPath = resolve(rawDir, `${shot.id}.png`);
    writeFileSync(pngPath, pngOf(dataUrl));
    const dt = seconds(t0);
    console.log(`[${shot.id}] ${shot.label} | tick=${tick} draws=${stats.perSample.calls} tris=${stats.perSample.triangles} (${dt.toFixed(1)}s)`);
    results.push({
      ...shot,
      phase,
      tick,
      draws: stats.perSample.calls,
      triangles: stats.perSample.triangles,
      rawFile: `pipeline/look/bench/call253_scene_sip_glass/raw/${shot.id}.png`,
    });
  }
} finally {
  await opened.close();
}

const outPath = resolve(outDir, `capture_${phase}.json`);
writeFileSync(outPath, JSON.stringify({ phase, capturedAt: new Date().toISOString(), elapsedSeconds: Number(seconds(started).toFixed(2)), shots: results }, null, 2) + "\n");
console.log(`Done (${phase}) in ${seconds(started).toFixed(1)}s -> ${outPath}`);
