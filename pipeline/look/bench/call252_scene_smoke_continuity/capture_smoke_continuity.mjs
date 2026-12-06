#!/usr/bin/env node
// Call 252 (M160 Call 251 standing order) Sal scene smoke & cigar continuity capture:
// Renders Join 37 `room.v1` film-tier stills across `sal.action.sip.3` (steps 9, 10, 16, 22, 24, 25, 26)
// and `sal.action.lean-back.3` (peak lean-back step 11) so cigar-smoke origin continuity, eye/nose clearance,
// viewer-right drift, and ashtray thread anchoring are visually verified in the live room scene.
// Usage: node pipeline/look/bench/call252_scene_smoke_continuity/capture_smoke_continuity.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { openPage, pngOf, now, seconds } from "../../../../tools/lib/page.mjs";

const outDir = resolve("pipeline/look/bench/call252_scene_smoke_continuity");
const rawDir = resolve(outDir, "raw");
mkdirSync(rawDir, { recursive: true });

const SHOTS = [
  { id: "sip3_s09", label: "sip.3 @ s09 (mouth, pre-take)", action: "sip", variant: 2, step: 9, totalSteps: 42, expectedCigar: "head" },
  { id: "sip3_s10", label: "sip.3 @ s10 (hand R, take)", action: "sip", variant: 2, step: 10, totalSteps: 42, expectedCigar: "R" },
  { id: "sip3_s16", label: "sip.3 @ s16 (hand R, mid-sip)", action: "sip", variant: 2, step: 16, totalSteps: 42, expectedCigar: "R" },
  { id: "sip3_s22", label: "sip.3 @ s22 (hand R, rising)", action: "sip", variant: 2, step: 22, totalSteps: 42, expectedCigar: "R" },
  { id: "sip3_s24", label: "sip.3 @ s24 (hand R, near mouth)", action: "sip", variant: 2, step: 24, totalSteps: 42, expectedCigar: "R" },
  { id: "sip3_s25", label: "sip.3 @ s25 (hand R, pre-return)", action: "sip", variant: 2, step: 25, totalSteps: 42, expectedCigar: "R" },
  { id: "sip3_s26", label: "sip.3 @ s26 (mouth, returned)", action: "sip", variant: 2, step: 26, totalSteps: 42, expectedCigar: "head" },
  { id: "leanback3_s11", label: "lean-back.3 @ s11 (peak lean-back)", action: "lean back", variant: 2, step: 11, totalSteps: 44, expectedCigar: "head" },
];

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
      tick,
      draws: stats.perSample.calls,
      triangles: stats.perSample.triangles,
      rawFile: `pipeline/look/bench/call252_scene_smoke_continuity/raw/${shot.id}.png`,
    });
  }
} finally {
  await opened.close();
}

const manifestPath = resolve(outDir, "capture_results.json");
writeFileSync(manifestPath, JSON.stringify({ capturedAt: new Date().toISOString(), elapsedSeconds: Number(seconds(started).toFixed(2)), shots: results }, null, 2) + "\n");
console.log(`Done in ${seconds(started).toFixed(1)}s -> ${manifestPath}`);
