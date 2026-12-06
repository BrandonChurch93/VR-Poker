#!/usr/bin/env node
// Call 255: Full-library Sal action proof bench covering key moments of:
// deal (.1, .3), fold (.1, .2, .3), laugh (.1, .2), win / pull-in-the-pot (.1, .2, .3),
// lose / push-the-pot (.1), and idle-at-the-table.1 rest (0 px invariance check).
// Renders 1280x720 Join 37 `room.v1` film-tier stills.
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { openPage, pngOf, now, seconds } from "../../../../tools/lib/page.mjs";

const outDir = resolve("pipeline/look/bench/call255_scene_all_clips");
const rawDir = resolve(outDir, "raw");
mkdirSync(rawDir, { recursive: true });

const SHOTS = [
  { id: "idle_rest", label: "idle-at-the-table.1 @ s0 (home rest)", action: "idle", variant: 0, step: 0, totalSteps: 44 },
  { id: "deal1_s20", label: "deal.1 @ s20 (deal round, flat cards)", action: "deal", variant: 0, step: 20, totalSteps: 63 },
  { id: "deal3_s22", label: "deal.3 @ s22 (fast deal flick)", action: "deal", variant: 2, step: 22, totalSteps: 57 },
  { id: "fold1_s14", label: "fold.1 @ s14 (flick onto discards)", action: "fold", variant: 0, step: 14, totalSteps: 33 },
  { id: "fold2_s17", label: "fold.2 @ s17 (lay down & shove)", action: "fold", variant: 1, step: 17, totalSteps: 36 },
  { id: "fold3_s16", label: "fold.3 @ s16 (drop & open palms)", action: "fold", variant: 2, step: 16, totalSteps: 38 },
  { id: "laugh1_s18", label: "laugh.1 @ s18 (rock back & slap)", action: "laugh", variant: 0, step: 18, totalSteps: 43 },
  { id: "laugh2_s16", label: "laugh.2 @ s16 (double over table)", action: "laugh", variant: 1, step: 16, totalSteps: 49 },
  { id: "win1_s14", label: "win: pull-in-the-pot.1 @ s14 (2-hand rake)", action: "pull in the pot", variant: 0, step: 14, totalSteps: 34 },
  { id: "win2_s16", label: "win: pull-in-the-pot.2 @ s16 (1-hand rake)", action: "pull in the pot", variant: 1, step: 16, totalSteps: 43 },
  { id: "win3_s18", label: "win: pull-in-the-pot.3 @ s18 (2-hand pat)", action: "pull in the pot", variant: 2, step: 18, totalSteps: 44 },
  { id: "lose1_s14", label: "lose: push-the-pot.1 @ s14 (2-hand push)", action: "push the pot", variant: 0, step: 14, totalSteps: 37 },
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

  // Match Call 253/254 tick advance so idle_rest is bit-identical to Call 253 after_idle_rest.png
  await page.evaluate(() => {
    window.vrPoker.step(30);
  });

  for (const shot of SHOTS) {
    const t0 = now();
    const { dataUrl, tick, stats } = await page.evaluate((s) => {
      const w = window.vrPoker.state();
      const k = 4; // 60 Hz tickHz / 15 Hz puppetStepHz
      window.__salBenchPlay = undefined;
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
      rawFile: `pipeline/look/bench/call255_scene_all_clips/raw/${shot.id}.png`,
    });
  }
} finally {
  await opened.close();
}

const outPath = resolve(outDir, "capture.json");
writeFileSync(outPath, JSON.stringify({ capturedAt: new Date().toISOString(), elapsedSeconds: Number(seconds(started).toFixed(2)), shots: results }, null, 2) + "\n");
console.log(`Done in ${seconds(started).toFixed(1)}s -> ${outPath}`);
