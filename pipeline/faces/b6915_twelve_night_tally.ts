import { writeFileSync } from "node:fs";
import { config } from "../../src/core/config";
import type { World } from "../../src/core/world";
import { startNight } from "../../src/capture/worldtake";
import { turnAt } from "../../src/faces";
import type { Seat } from "../../src/faces/types";

const TAG = process.argv[2] || "before";
const OUT = process.argv[3] || `/tmp/b6915_tally_${TAG}.json`;
const START_IDX = Number(process.argv[4] ?? 0);
const COUNT = Number(process.argv[5] ?? 12);

const DEG = 180 / Math.PI;
const SAL_SEAT: Seat = { eyes: [0, 1.29, -0.9], forward: [0, 0, 1], up: [0, 1, 0] };

const NIGHTS: Array<{ preset: "night.first" | "night.later"; seed: number }> = [
  { preset: "night.first", seed: 2 },
  { preset: "night.first", seed: 3 },
  { preset: "night.first", seed: 5 },
  { preset: "night.first", seed: 7 },
  { preset: "night.first", seed: 9 },
  { preset: "night.first", seed: 1987 },
  { preset: "night.later", seed: 2 },
  { preset: "night.later", seed: 3 },
  { preset: "night.later", seed: 5 },
  { preset: "night.later", seed: 7 },
  { preset: "night.later", seed: 9 },
  { preset: "night.later", seed: 1987 },
];

const t0 = Date.now();
let totalSteps = 0;
let allGt2 = 0;
let laughEndOrCutGt2 = 0;
let cutTailGt2 = 0;
let uncutEndGt2 = 0;
let nonLaughGt2 = 0;
let maxAllDeg = 0;
let maxCutTailDeg = 0;
let maxUncutEndDeg = 0;

let totalLaughs = 0;
let laughsUnder112 = 0;
let minLaughTicks = Infinity;
let maxUnder112Ticks = 0;
const under112Samples: Array<{ night: string; since: number; until: number; dur: number; cut: boolean }> = [];

const perNight: Array<Record<string, unknown>> = [];

const SLICE = NIGHTS.slice(START_IDX, START_IDX + COUNT);

for (const { preset, seed } of SLICE) {
  const nt0 = Date.now();
  const played = startNight({ preset, seed, mode: "capture", autoplay: true });
  let prevPitch: number | null = null;
  let nightSteps = 0;
  let nightGt2 = 0;
  let nightLaughGt2 = 0;
  let nightCutGt2 = 0;
  let nightUncutGt2 = 0;
  let nightLaughs = 0;
  let nightUnder112 = 0;
  let activeLaughSince: number | null = null;
  let activeLaughUntil = 0;
  let lastLaughEnd = -1e9;
  let lastLaughWasCut = false;

  while (true) {
    const w = played.engine.world as World;
    const tick = w.tick;
    const wm = w.men.Sal;

    // Track distinct Sal laugh actions
    if (wm.action === "laugh") {
      if (activeLaughSince !== wm.actionSince) {
        if (activeLaughSince !== null) {
          const dur = tick - activeLaughSince;
          totalLaughs++;
          nightLaughs++;
          if (dur < minLaughTicks) minLaughTicks = dur;
          if (dur < 112) {
            laughsUnder112++;
            nightUnder112++;
            if (dur > maxUnder112Ticks) maxUnder112Ticks = dur;
            if (under112Samples.length < 15) under112Samples.push({ night: `${preset}:${seed}`, since: activeLaughSince, until: tick, dur, cut: true });
          }
        }
        activeLaughSince = wm.actionSince;
        activeLaughUntil = wm.actionUntil;
      }
    } else if (activeLaughSince !== null) {
      const dur = tick - activeLaughSince;
      const wasCut = Boolean(wm.cut && wm.cutOf?.action === "laugh");
      totalLaughs++;
      nightLaughs++;
      if (dur < minLaughTicks) minLaughTicks = dur;
      if (dur < 112) {
        laughsUnder112++;
        nightUnder112++;
        if (dur > maxUnder112Ticks) maxUnder112Ticks = dur;
        if (under112Samples.length < 15) under112Samples.push({ night: `${preset}:${seed}`, since: activeLaughSince, until: tick, dur, cut: wasCut });
      }
      lastLaughEnd = tick;
      lastLaughWasCut = wasCut;
      activeLaughSince = null;
    }

    if (tick % 4 === 0) {
      const tr = turnAt({ man: "Sal", world: w, tick, config, seat: SAL_SEAT, stepped: true });
      const pDeg = tr.head.pitch * DEG;
      if (prevPitch !== null) {
        const dDeg = Math.abs(pDeg - prevPitch);
        totalSteps++;
        nightSteps++;
        if (dDeg > maxAllDeg) maxAllDeg = dDeg;

        const inCutTail = Boolean(wm.cut && wm.cutOf?.action === "laugh" && tick >= wm.actionSince && tick <= wm.actionSince + 100);
        const inUncutEnd = wm.action === "laugh" && tick >= wm.actionUntil - 100 && tick <= wm.actionUntil + 4;
        const justAfterUncut = !lastLaughWasCut && tick >= lastLaughEnd && tick <= lastLaughEnd + 4;

        if (inCutTail && dDeg > maxCutTailDeg) maxCutTailDeg = dDeg;
        if ((inUncutEnd || justAfterUncut) && dDeg > maxUncutEndDeg) maxUncutEndDeg = dDeg;

        if (dDeg > 2.0) {
          allGt2++;
          nightGt2++;
          if (inCutTail) {
            cutTailGt2++;
            nightCutGt2++;
            laughEndOrCutGt2++;
            nightLaughGt2++;
          } else if (inUncutEnd || justAfterUncut) {
            uncutEndGt2++;
            nightUncutGt2++;
            laughEndOrCutGt2++;
            nightLaughGt2++;
          } else {
            nonLaughGt2++;
          }
        }
      }
      prevPitch = pDeg;
    }

    if (w.game.over || tick >= 120_000) break;
    played.engine.step(1);
  }

  const nightSec = Number(((Date.now() - nt0) / 1000).toFixed(2));
  const row = {
    night: `${preset}:${seed}`,
    ticks: played.engine.world.tick,
    elapsed_s: nightSec,
    steps: nightSteps,
    allGt2: nightGt2,
    laughEndOrCutGt2: nightLaughGt2,
    cutTailGt2: nightCutGt2,
    uncutEndGt2: nightUncutGt2,
    laughs: nightLaughs,
    laughsUnder112: nightUnder112,
  };
  perNight.push(row);
  console.log(
    `NIGHT ${TAG} ${row.night} ticks=${row.ticks} elapsed=${row.elapsed_s}s steps=${row.steps} allGt2=${row.allGt2} laughEndOrCutGt2=${row.laughEndOrCutGt2} (cut=${row.cutTailGt2} uncut=${row.uncutEndGt2}) laughs=${row.laughs} under112=${row.laughsUnder112}`,
  );
}

const out = {
  tag: TAG,
  startIdx: START_IDX,
  count: SLICE.length,
  elapsed_s: Number(((Date.now() - t0) / 1000).toFixed(2)),
  nights: SLICE.length,
  totalSteps,
  allGt2,
  laughEndOrCutGt2,
  cutTailGt2,
  uncutEndGt2,
  nonLaughGt2,
  maxAllDeg: Number(maxAllDeg.toFixed(4)),
  maxCutTailDeg: Number(maxCutTailDeg.toFixed(4)),
  maxUncutEndDeg: Number(maxUncutEndDeg.toFixed(4)),
  totalLaughs,
  laughsUnder112,
  minLaughTicks: Number.isFinite(minLaughTicks) ? minLaughTicks : null,
  maxUnder112Ticks,
  under112Samples,
  perNight,
};
writeFileSync(OUT, JSON.stringify(out, null, 2) + "\n");
console.log(JSON.stringify({ ...out, perNight: undefined, under112Samples: under112Samples.slice(0, 5) }, null, 2));
