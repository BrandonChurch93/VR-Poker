#!/usr/bin/env node
// Call 256: Sal clip-to-clip transition blending, mid-clip interrupts (cigar glide),
// concurrent speech + gaze + action safety, and home-rest 0 px invariance proof bench.
// Renders 1280x720 Join 37 `room.v1` film-tier stills.
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { openPage, pngOf, now, seconds } from "../../../../tools/lib/page.mjs";

const outDir = resolve("pipeline/look/bench/call256_scene_transitions");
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
    speaking: false,
  },
  {
    id: "deal_blend_mid",
    label: "idle -> deal.1 mid-blend (step 4/9)",
    action: "deal",
    variant: 0,
    step: 4,
    totalSteps: 63,
    befores: [{ action: "idle", variant: 0, prevSteps: 10 }],
    look: "straight",
    speaking: false,
  },
  {
    id: "bet_to_win_mid",
    label: "push-a-bet.1 -> pull-in-the-pot.1 mid-blend (step 4/9)",
    action: "pull in the pot",
    variant: 0,
    step: 4,
    totalSteps: 34,
    befores: [{ action: "push a bet", variant: 0, prevSteps: 35 }],
    look: "straight",
    speaking: false,
  },
  {
    id: "sip_interrupt_glide",
    label: "sip.1 @ s25 -> fold.1 mid-clip interrupt (cigar glide, step 3/9)",
    action: "fold",
    variant: 0,
    step: 3,
    totalSteps: 33,
    befores: [{ action: "sip", variant: 0, prevSteps: 25 }],
    look: "straight",
    speaking: false,
  },
  {
    id: "double_interrupt_glide",
    label: "sip@s25 -> fold@s3 -> idle.1 double interrupt (cigar glide, s2/9)",
    action: "idle",
    variant: 0,
    step: 2,
    totalSteps: 44,
    befores: [
      { action: "fold", variant: 0, prevSteps: 3 },
      { action: "sip", variant: 0, prevSteps: 25 },
    ],
    look: "straight",
    speaking: false,
  },
  {
    id: "deal_speech_gaze",
    label: "deal.1 @ s20 + concurrent speech + gaze at user",
    action: "deal",
    variant: 0,
    step: 20,
    totalSteps: 63,
    befores: [],
    look: "user",
    speaking: true,
  },
  {
    id: "laugh_speech_gaze",
    label: "laugh.1 @ s18 + concurrent speech + gaze left",
    action: "laugh",
    variant: 0,
    step: 18,
    totalSteps: 43,
    befores: [],
    look: "left",
    speaking: true,
  },
  {
    id: "post_seq_return_idle",
    label: "pull-in-the-pot.1 -> idle.1 post-blend return (step 10)",
    action: "idle",
    variant: 0,
    step: 10,
    totalSteps: 44,
    befores: [{ action: "pull in the pot", variant: 0, prevSteps: 34 }],
    look: "straight",
    speaking: false,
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

  // Match Call 253/254/255 tick advance so idle_rest is bit-identical (0 px diff)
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

      if (s.speaking) {
        w.men.Sal.lineId = "sal.bet.01";
        w.men.Sal.lastLineId = "sal.bet.01";
        w.men.Sal.lineSince = w.tick - 24;
        w.men.Sal.lineUntil = w.tick + 96;
      } else {
        w.men.Sal.lineId = null;
        w.men.Sal.lastLineId = null;
      }
      w.men.Sal.look = s.look;
      if (s.look !== "straight") {
        w.men.Sal.lookSince = w.tick - 60;
      }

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
      rawFile: `pipeline/look/bench/call256_scene_transitions/raw/${shot.id}.png`,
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
