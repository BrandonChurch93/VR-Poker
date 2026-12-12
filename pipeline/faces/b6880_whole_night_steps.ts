import { writeFileSync } from "node:fs";
import { config } from "../../src/core/config";
import type { ManName, World } from "../../src/core/world";
import { startNight } from "../../src/capture/worldtake";
import { faceAt } from "../../src/faces";
import { LOOK_PITCH_LID_BY_MAN } from "../../src/faces/live";
import type { Seat } from "../../src/faces/types";

const played = startNight({ preset: "night.first", seed: 2, mode: "capture", autoplay: true });
const seats: Record<ManName, Seat> = {
  Sal: { eyes: [0, 1.29, -0.9], forward: [0, 0, 1], up: [0, 1, 0] },
  Vince: { eyes: [-0.86, 1.29, 0.03], forward: [1, 0, 0], up: [0, 1, 0] },
  Donnie: { eyes: [0.86, 1.29, 0.03], forward: [-1, 0, 0], up: [0, 1, 0] },
};

const men: Array<"Vince" | "Donnie"> = ["Vince", "Donnie"];
const formNames = [
  "standing_0743e0b4",
  "guard_1345832c",
  "form1_deadband",
  "form2_thresh_020",
  "revert_0743e0b4",
  "ramp_01655_02174",
  "eased_over_pitch",
  "donnie_alone_guard",
  "guard_capped_carry",
] as const;
type FormName = (typeof formNames)[number];

const CAP: Record<"Vince" | "Donnie", number> = { Vince: 1 / 3, Donnie: 0.31666666666666665 };

// Store per-form, per-man, per-eye previous value and step stats
type StepStat = {
  maxStep: number;
  gt03333: number;
  gtWinCap: number;
  steps: number;
  cliffCrossings: number;
  maxCliffStep: number;
  rampBandMaxStep: number;
  maxCarryResidual: number;
  carryTicks: number;
};

const makeStat = (): StepStat => ({
  maxStep: 0,
  gt03333: 0,
  gtWinCap: 0,
  steps: 0,
  cliffCrossings: 0,
  maxCliffStep: 0,
  rampBandMaxStep: 0,
  maxCarryResidual: 0,
  carryTicks: 0,
});

const stats: Record<FormName, Record<"Vince" | "Donnie", StepStat>> = Object.fromEntries(
  formNames.map((f) => [f, { Vince: makeStat(), Donnie: makeStat() }]),
) as Record<FormName, Record<"Vince" | "Donnie", StepStat>>;

// Two-pass-free: store all step magnitudes for >max_whole(0743e0b4) count at the end?
// Even cheaper: keep a histogram or only store steps > 0.30 (tiny array!) so RAM stays tiny!
const bigSteps: Record<FormName, Record<"Vince" | "Donnie", number[]>> = Object.fromEntries(
  formNames.map((f) => [f, { Vince: [], Donnie: [] }]),
) as Record<FormName, Record<"Vince" | "Donnie", number[]>>;

const prevVal: Record<FormName, Record<"Vince" | "Donnie", [number, number] | null>> = Object.fromEntries(
  formNames.map((f) => [f, { Vince: null, Donnie: null }]),
) as Record<FormName, Record<"Vince" | "Donnie", [number, number] | null>>;

// For Form 2 cliff detection & Ramp band tracking
const prevP: Record<"Vince" | "Donnie", [number, number] | null> = { Vince: null, Donnie: null };
// For Capped-carry state (slew-rate limited output per eye)
const capState: Record<"Vince" | "Donnie", [number, number] | null> = { Vince: null, Donnie: null };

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
    const fB = faceAt({ man, world: w, tick, config, stepped: false, seat });

    LOOK_PITCH_LID_BY_MAN.Sal = true;
    LOOK_PITCH_LID_BY_MAN.Vince = false;
    LOOK_PITCH_LID_BY_MAN.Donnie = false;
    const fG = faceAt({ man, world: w, tick, config, stepped: false, seat });

    const bPair: [number, number] = [fB.shapes.eyeBlinkLeft ?? 0, fB.shapes.eyeBlinkRight ?? 0];
    const gPair: [number, number] = [fG.shapes.eyeBlinkLeft ?? 0, fG.shapes.eyeBlinkRight ?? 0];
    const hp = Math.max(0, fB.head.pitch);
    const pHead = Math.min(0.35, hp * 1.1);
    const pPair: [number, number] = [
      bPair[0] > gPair[0] + 1e-9 ? bPair[0] : pHead,
      bPair[1] > gPair[1] + 1e-9 ? bPair[1] : pHead,
    ];

    const evalOne = (f: FormName, idx: 0 | 1): number => {
      const b = bPair[idx];
      const g = gPair[idx];
      const p = pPair[idx];
      switch (f) {
        case "standing_0743e0b4":
        case "revert_0743e0b4":
          return b;
        case "guard_1345832c":
          return g;
        case "form1_deadband":
          return g <= p + 1e-9 && b > g + 1e-9 ? 0 : g;
        case "form2_thresh_020":
          return p >= 0.2 - 1e-9 ? b : g;
        case "ramp_01655_02174": {
          const pr = p <= 0.1655 ? 0 : p < 0.2174 ? ((p - 0.1655) / (0.2174 - 0.1655)) * 0.2174 : p;
          return Math.max(g, pr);
        }
        case "eased_over_pitch":
          return p + (1 - p) * g;
        case "donnie_alone_guard":
          return man === "Donnie" ? g : b;
        case "guard_capped_carry": {
          if (capState[man] === null) return g;
          const prev = capState[man]![idx];
          const diff = g - prev;
          const cap = CAP[man];
          if (Math.abs(diff) > cap + 1e-12) {
            const clamped = prev + Math.sign(diff) * cap;
            const res = Math.abs(g - clamped);
            if (res > stats[f][man].maxCarryResidual) stats[f][man].maxCarryResidual = res;
            stats[f][man].carryTicks++;
            return clamped;
          }
          return g;
        }
      }
    };

    for (const f of formNames) {
      const cur: [number, number] = [evalOne(f, 0), evalOne(f, 1)];
      if (f === "guard_capped_carry") capState[man] = cur;
      const pv = prevVal[f][man];
      if (pv !== null) {
        const st = stats[f][man];
        for (const idx of [0, 1] as const) {
          const step = Math.abs(cur[idx] - pv[idx]);
          st.steps++;
          if (step > st.maxStep) st.maxStep = step;
          if (step > 1 / 3 + 1e-9) st.gt03333++;
          if (step > CAP[man] + 1e-9) st.gtWinCap++;
          if (step > 0.3) bigSteps[f][man].push(step);

          if (f === "form2_thresh_020" && prevP[man] !== null) {
            const p0 = prevP[man]![idx];
            const p1 = pPair[idx];
            if ((p0 < 0.2 - 1e-9 && p1 >= 0.2 - 1e-9) || (p1 < 0.2 - 1e-9 && p0 >= 0.2 - 1e-9)) {
              st.cliffCrossings++;
              if (step > st.maxCliffStep) st.maxCliffStep = step;
            }
          }
          if (f === "ramp_01655_02174" && prevP[man] !== null) {
            const p0 = prevP[man]![idx];
            const p1 = pPair[idx];
            if ((p0 > 0.1655 && p0 < 0.2174) || (p1 > 0.1655 && p1 < 0.2174)) {
              if (step > st.rampBandMaxStep) st.rampBandMaxStep = step;
            }
          }
        }
      }
      prevVal[f][man] = cur;
    }
    prevP[man] = pPair;
  }
}

const maxStandingWhole = {
  Vince: stats.standing_0743e0b4.Vince.maxStep,
  Donnie: stats.standing_0743e0b4.Donnie.maxStep,
};

const summary = Object.fromEntries(
  formNames.map((f) => [
    f,
    {
      Vince: {
        ...stats[f].Vince,
        gtMaxWhole0743: bigSteps[f].Vince.filter((x) => x > maxStandingWhole.Vince + 1e-9).length,
      },
      Donnie: {
        ...stats[f].Donnie,
        gtMaxWhole0743: bigSteps[f].Donnie.filter((x) => x > maxStandingWhole.Donnie + 1e-9).length,
      },
    },
  ]),
);

const out = { preset: "night.first", seed: 2, totalTicks, maxStandingWhole, summary };
writeFileSync("pipeline/faces/b6880_whole_night_steps.json", JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 2));
