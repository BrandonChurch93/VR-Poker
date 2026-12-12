import { writeFileSync } from "node:fs";
import { config } from "../../src/core/config";
import type { ManName, World } from "../../src/core/world";
import { startNight } from "../../src/capture/worldtake";
import { faceAt } from "../../src/faces";
import { LOOK_PITCH_LID_BY_MAN, blinkAt } from "../../src/faces/live";
import type { Seat } from "../../src/faces/types";

const RAD2DEG = 180 / Math.PI;
const played = startNight({ preset: "night.first", seed: 2, mode: "capture", autoplay: true });

const seats: Record<ManName, Seat> = {
  Sal: { eyes: [0, 1.29, -0.9], forward: [0, 0, 1], up: [0, 1, 0] },
  Vince: { eyes: [-0.86, 1.29, 0.03], forward: [1, 0, 0], up: [0, 1, 0] },
  Donnie: { eyes: [0.86, 1.29, 0.03], forward: [-1, 0, 0], up: [0, 1, 0] },
};

const men: Array<"Vince" | "Donnie"> = ["Vince", "Donnie"];

type Sample = { tick: number; bL: number; bR: number; gL: number; gR: number; b: number; d: number };
type BlinkRow = {
  tick: number;
  b: number;
  bL: [number, number, number];
  bR: [number, number, number];
  gL: [number, number, number];
  gR: [number, number, number];
};

const hist: Record<"Vince" | "Donnie", Sample[]> = { Vince: [], Donnie: [] };
const blinkRows: Record<"Vince" | "Donnie", BlinkRow[]> = { Vince: [], Donnie: [] };

type RunSummary = {
  start: number;
  end: number;
  ticks: number;
  actions: Record<string, number>;
  lookPoints: Record<string, number>;
  eyePitchDegMin: number;
  eyePitchDegMax: number;
  headPitchDegMin: number;
  headPitchDegMax: number;
  maxDelta: number;
  minDelta: number;
};

const makeRun = (start: number, end: number): RunSummary => ({
  start, end, ticks: 0,
  actions: {}, lookPoints: {},
  eyePitchDegMin: 999, eyePitchDegMax: -999,
  headPitchDegMin: 999, headPitchDegMax: -999,
  maxDelta: 0, minDelta: 999,
});

const vinceRun = makeRun(23406, 23406 + 278 - 1);
const donnieRun = makeRun(54308, 54308 + 273 - 1);

const donnieGt02ByAction: Record<string, number> = {};
const donnieGt02ByLookPoint: Record<string, number> = {};
let donnieGt02Total = 0;

const inc = (m: Record<string, number>, k: string) => { m[k] = (m[k] ?? 0) + 1; };
const lpKey = (p?: readonly number[] | null) =>
  p ? `[${p[0].toFixed(2)},${p[1].toFixed(2)},${p[2].toFixed(2)}]` : "none";

let totalTicks = 0;
for (let i = 0; i < 200000; i++) {
  const w = played.engine.world as World;
  if (w.game.over) break;
  played.engine.step(1);
  totalTicks++;
  const tick = w.tick;

  for (const man of men) {
    const seat = seats[man];
    LOOK_PITCH_LID_BY_MAN.Sal = true;
    LOOK_PITCH_LID_BY_MAN.Vince = true;
    LOOK_PITCH_LID_BY_MAN.Donnie = true;
    const fBefore = faceAt({ man, world: w, tick, config, stepped: false, seat });

    LOOK_PITCH_LID_BY_MAN.Sal = true;
    LOOK_PITCH_LID_BY_MAN.Vince = false;
    LOOK_PITCH_LID_BY_MAN.Donnie = false;
    const fGuard = faceAt({ man, world: w, tick, config, stepped: false, seat });

    const bL = fBefore.shapes.eyeBlinkLeft ?? 0;
    const bR = fBefore.shapes.eyeBlinkRight ?? 0;
    const gL = fGuard.shapes.eyeBlinkLeft ?? 0;
    const gR = fGuard.shapes.eyeBlinkRight ?? 0;
    const d = Math.max(Math.abs(bL - gL), Math.abs(bR - gR));
    const b = blinkAt(w, man, tick, config);

    const h = hist[man];
    h.push({ tick, bL, bR, gL, gR, b, d });
    if (h.length > 3) h.shift();
    if (h.length === 3) {
      const [p, c, n] = h;
      if (c.d > 1e-9 && c.b > 1e-9) {
        blinkRows[man].push({
          tick: c.tick,
          b: c.b,
          bL: [p.bL, c.bL, n.bL],
          bR: [p.bR, c.bR, n.bR],
          gL: [p.gL, c.gL, n.gL],
          gR: [p.gR, c.gR, n.gR],
        });
      }
    }

    const mState = w.men[man] as { action?: string; lookPoint?: number[] } | undefined;
    const action = mState?.action ?? "none";
    const lp = lpKey(mState?.lookPoint);

    const run = man === "Vince" ? vinceRun : donnieRun;
    if (tick >= run.start && tick <= run.end) {
      run.ticks++;
      inc(run.actions, action);
      inc(run.lookPoints, lp);
      const ep = ((fGuard.eyes.left.pitch + fGuard.eyes.right.pitch) * 0.5) * RAD2DEG;
      const hp = fGuard.head.pitch * RAD2DEG;
      if (ep < run.eyePitchDegMin) run.eyePitchDegMin = ep;
      if (ep > run.eyePitchDegMax) run.eyePitchDegMax = ep;
      if (hp < run.headPitchDegMin) run.headPitchDegMin = hp;
      if (hp > run.headPitchDegMax) run.headPitchDegMax = hp;
      if (d > run.maxDelta) run.maxDelta = d;
      if (d < run.minDelta) run.minDelta = d;
    }

    if (man === "Donnie" && d > 0.2) {
      donnieGt02Total++;
      inc(donnieGt02ByAction, action);
      inc(donnieGt02ByLookPoint, lp);
    }
  }
}

const summarizeBlinks = (rows: BlinkRow[]) => {
  let maxStepGuard = 0, maxStepBefore = 0;
  let guardStepWhereBeforeNone = 0;
  let guardStepWhereBeforeNoneMax = 0;
  for (const r of rows) {
    for (const [bArr, gArr] of [[r.bL, r.gL], [r.bR, r.gR]] as const) {
      for (const [i0, i1] of [[0, 1], [1, 2]] as const) {
        const gStep = Math.abs(gArr[i1] - gArr[i0]);
        const bStep = Math.abs(bArr[i1] - bArr[i0]);
        if (gStep > maxStepGuard) maxStepGuard = gStep;
        if (bStep > maxStepBefore) maxStepBefore = bStep;
        if (gStep > 1e-9 && bStep <= 1e-9) {
          guardStepWhereBeforeNone++;
          if (gStep > guardStepWhereBeforeNoneMax) guardStepWhereBeforeNoneMax = gStep;
        }
      }
    }
  }
  return { count: rows.length, maxStepGuard, maxStepBefore, guardStepWhereBeforeNone, guardStepWhereBeforeNoneMax };
};

const out = {
  preset: "night.first",
  seed: 2,
  totalTicks,
  blinkSummary: {
    Vince: summarizeBlinks(blinkRows.Vince),
    Donnie: summarizeBlinks(blinkRows.Donnie),
  },
  blinkRows,
  longestRuns: { Vince: vinceRun, Donnie: donnieRun },
  donnieGt02: {
    total: donnieGt02Total,
    byAction: donnieGt02ByAction,
    byLookPoint: donnieGt02ByLookPoint,
  },
};

writeFileSync("pipeline/faces/b6836_night_detail.json", JSON.stringify(out, null, 2));
console.log(JSON.stringify({
  totalTicks,
  blinkSummary: out.blinkSummary,
  longestRuns: out.longestRuns,
  donnieGt02: out.donnieGt02,
}, null, 2));
