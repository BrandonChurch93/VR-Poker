#!/usr/bin/env node
// Call 254: Multi-action continuity proof bench for Sal's remaining prop-interaction actions:
// puff (idle.1, idle.4), tap-ash (idle.2 take/reach/return), look-at-his-cards.1..3,
// push-a-bet.1..3, and idle-at-the-table.1 rest (0 px invariance check).
// Renders 1280x720 Join 37 `room.v1` film-tier stills.
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { openPage, pngOf, now, seconds } from "../../../../tools/lib/page.mjs";

const outDir = resolve("pipeline/look/bench/call254_scene_actions_audit");
const rawDir = resolve(outDir, "raw");
mkdirSync(rawDir, { recursive: true });

const SHOTS = [
  { id: "idle_rest", label: "idle-at-the-table.1 @ s0 (home rest)", action: "idle", variant: 0, step: 0, totalSteps: 44 },
  { id: "puff1_s14", label: "puff.1 (idle.1) @ s14 (draw peak)", action: "puff his cigar", variant: 0, step: 14, totalSteps: 44 },
  { id: "puff4_s16", label: "puff.4 (idle.4) @ s16 (deep puff)", action: "puff his cigar", variant: 1, step: 16, totalSteps: 54 },
  { id: "tap_ash_s6", label: "tap-ash (idle.2) @ s6 (cigar take)", action: "idle", variant: 0, step: 6, totalSteps: 71, benchPlay: { name: "sal.action.idle-at-the-table.2", step: 6 } },
  { id: "tap_ash_s20", label: "tap-ash (idle.2) @ s20 (reach toward ashtray)", action: "idle", variant: 0, step: 20, totalSteps: 71, benchPlay: { name: "sal.action.idle-at-the-table.2", step: 20 } },
  { id: "tap_ash_s50", label: "tap-ash (idle.2) @ s50 (cigar return)", action: "idle", variant: 0, step: 50, totalSteps: 71, benchPlay: { name: "sal.action.idle-at-the-table.2", step: 50 } },
  { id: "look_cards1_s18", label: "look-at-his-cards.1 @ s18 (lifted fan)", action: "look at his cards", variant: 0, step: 18, totalSteps: 53 },
  { id: "look_cards2_s15", label: "look-at-his-cards.2 @ s15 (flat on felt)", action: "look at his cards", variant: 1, step: 15, totalSteps: 40 },
  { id: "look_cards3_s16", label: "look-at-his-cards.3 @ s16 (lean-back fan)", action: "look at his cards", variant: 2, step: 16, totalSteps: 53 },
  { id: "push_bet1_s12", label: "push-a-bet.1 @ s12 (push stack)", action: "push a bet", variant: 0, step: 12, totalSteps: 36 },
  { id: "push_bet2_s16", label: "push-a-bet.2 @ s16 (lift & toss)", action: "push a bet", variant: 1, step: 16, totalSteps: 35 },
  { id: "push_bet3_s32", label: "push-a-bet.3 @ s32 (push far stack)", action: "push a bet", variant: 2, step: 32, totalSteps: 52 },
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

  // Match Call 253 tick advance so idle_rest is bit-identical to Call 253 after_idle_rest.png
  await page.evaluate(() => {
    window.vrPoker.step(30);
  });

  for (const shot of SHOTS) {
    const t0 = now();
    const { dataUrl, tick, stats } = await page.evaluate((s) => {
      const w = window.vrPoker.state();
      const k = 4; // 60 Hz tickHz / 15 Hz puppetStepHz
      window.__salBenchPlay = s.benchPlay ?? undefined;
      w.men.Sal.action = s.action;
      w.men.Sal.variant = s.variant;
      w.men.Sal.actionSince = w.tick - s.step * k;
      w.men.Sal.actionUntil = w.men.Sal.actionSince + s.totalSteps * k;
      w.men.Sal.lineId = null;
      w.men.Sal.lastLineId = null;
      w.men.Sal.look = "straight";
      const url = window.vrPoker.still("room.v1");
      window.__salBenchPlay = undefined;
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
      rawFile: `pipeline/look/bench/call254_scene_actions_audit/raw/${shot.id}.png`,
    });
  }
} finally {
  await opened.close();
}

const outPath = resolve(outDir, "capture.json");
writeFileSync(outPath, JSON.stringify({ capturedAt: new Date().toISOString(), elapsedSeconds: Number(seconds(started).toFixed(2)), shots: results }, null, 2) + "\n");
console.log(`Done in ${seconds(started).toFixed(1)}s -> ${outPath}`);
