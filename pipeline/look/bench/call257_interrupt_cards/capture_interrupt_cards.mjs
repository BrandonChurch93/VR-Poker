#!/usr/bin/env node
// Call 257: Interrupt card-fan face-clearance fix & mid-sip whiskey glass continuity proof bench.
// Renders 1280x720 Join 37 `room.v1` film-tier stills.
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { openPage, pngOf, now, seconds } from "../../../../tools/lib/page.mjs";

const outDir = resolve("pipeline/look/bench/call257_interrupt_cards");
const rawDir = resolve(outDir, "raw");
mkdirSync(rawDir, { recursive: true });

const SHOTS = [
  {
    id: "idle_rest",
    label: "idle-at-the-table.1 @ s0 (home rest)",
    action: "idle",
    variant: 0,
    step: 0,
    totalSteps: 44,
    befores: [],
    look: "straight",
  },
  {
    id: "sip_to_fold_s3",
    label: "Tile 5: sip@s25 -> fold @ s3/9 (mid-sip interrupt)",
    action: "fold",
    variant: 0,
    step: 3,
    totalSteps: 33,
    befores: [{ action: "sip", variant: 0, prevSteps: 25 }],
    look: "straight",
  },
  {
    id: "double_interrupt_s2",
    label: "Tile 6 FIXED: sip@s25 -> fold@s3 -> idle @ s2/9 (double interrupt)",
    action: "idle",
    variant: 0,
    step: 2,
    totalSteps: 44,
    befores: [
      { action: "fold", variant: 0, prevSteps: 3 },
      { action: "sip", variant: 0, prevSteps: 25 },
    ],
    look: "straight",
  },
  {
    id: "sip_to_idle_s2",
    label: "sip@s25 -> idle @ s2/9 (single interrupt mid-blend)",
    action: "idle",
    variant: 0,
    step: 2,
    totalSteps: 44,
    befores: [{ action: "sip", variant: 0, prevSteps: 25 }],
    look: "straight",
  },
  {
    id: "sip_to_idle_s10",
    label: "sip@s25 -> idle @ s10 (post-blend recovery, fan back in hand)",
    action: "idle",
    variant: 0,
    step: 10,
    totalSteps: 44,
    befores: [{ action: "sip", variant: 0, prevSteps: 25 }],
    look: "straight",
  },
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

  // Match Call 253/254/255/256 tick advance so idle_rest is bit-identical (0 px diff)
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

      const befores = [];
      let cursor = w.men.Sal.actionSince;
      for (const b of s.befores) {
        const since = cursor - b.prevSteps * k;
        befores.push({
          action: b.action,
          variant: b.variant,
          since,
          until: cursor,
          line: null,
          lineSince: 0,
        });
        cursor = since;
      }
      w.men.Sal.befores = befores;
      w.men.Sal.before = befores[0] ?? null;
      w.men.Sal.lineId = null;
      w.men.Sal.lastLineId = null;
      w.men.Sal.look = s.look;

      const url = window.vrPoker.still("room.v1");
      return { dataUrl: url, tick: w.tick, stats: window.vrPoker.stats() };
    }, shot);

    const pngPath = resolve(rawDir, `${shot.id}.png`);
    writeFileSync(pngPath, pngOf(dataUrl));
    const dt = seconds(t0);
    console.log(
      `[${shot.id}] ${shot.label} | tick=${tick} draws=${stats.perSample.calls} tris=${stats.perSample.triangles} (${dt.toFixed(1)}s)`,
    );
    results.push({
      ...shot,
      tick,
      draws: stats.perSample.calls,
      triangles: stats.perSample.triangles,
      rawFile: `pipeline/look/bench/call257_interrupt_cards/raw/${shot.id}.png`,
    });
  }
} finally {
  await opened.close();
}

const outPath = resolve(outDir, "capture.json");
writeFileSync(
  outPath,
  JSON.stringify(
    {
      capturedAt: new Date().toISOString(),
      elapsedSeconds: Number(seconds(started).toFixed(2)),
      shots: results,
    },
    null,
    2,
  ) + "\n",
);
console.log(`Done in ${seconds(started).toFixed(1)}s -> ${outPath}`);
