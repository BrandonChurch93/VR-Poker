import { config } from "../../src/core/config";
import type { ManName, World } from "../../src/core/world";
import { startNight } from "../../src/capture/worldtake";
import { faceAt } from "../../src/faces";
import { LOOK_PITCH_LID_BY_MAN, blinkAt } from "../../src/faces/live";
import type { Seat } from "../../src/faces/types";

const played = startNight({ preset: "night.first", seed: 2, mode: "capture", autoplay: true });

const seats: Record<ManName, Seat> = {
  Sal: { eyes: [0, 1.29, -0.9], forward: [0, 0, 1], up: [0, 1, 0] },
  Vince: { eyes: [-0.86, 1.29, 0.03], forward: [1, 0, 0], up: [0, 1, 0] },
  Donnie: { eyes: [0.86, 1.29, 0.03], forward: [-1, 0, 0], up: [0, 1, 0] },
};

const men: ManName[] = ["Sal", "Vince", "Donnie"];
type Stat = {
  changed: number;
  lt005: number;
  mid005_02: number;
  gt02: number;
  curRun: number;
  maxRun: number;
  maxRunStart: number;
  curRunStart: number;
  blinkEdgeTicks: number;
  blinkFallTicks: number;
  blinkRiseTicks: number;
  maxDelta: number;
};

const makeStat = (): Stat => ({
  changed: 0,
  lt005: 0,
  mid005_02: 0,
  gt02: 0,
  curRun: 0,
  maxRun: 0,
  maxRunStart: -1,
  curRunStart: -1,
  blinkEdgeTicks: 0,
  blinkFallTicks: 0,
  blinkRiseTicks: 0,
  maxDelta: 0,
});

const stats: Record<ManName, Stat> = { Sal: makeStat(), Vince: makeStat(), Donnie: makeStat() };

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

    const dL = Math.abs((fBefore.shapes.eyeBlinkLeft ?? 0) - (fGuard.shapes.eyeBlinkLeft ?? 0));
    const dR = Math.abs((fBefore.shapes.eyeBlinkRight ?? 0) - (fGuard.shapes.eyeBlinkRight ?? 0));
    const d = Math.max(dL, dR);
    const s = stats[man];

    if (d > 1e-9) {
      s.changed++;
      if (d > s.maxDelta) s.maxDelta = d;
      if (d < 0.05) s.lt005++;
      else if (d <= 0.2) s.mid005_02++;
      else s.gt02++;

      if (s.curRun === 0) s.curRunStart = tick;
      s.curRun++;
      if (s.curRun > s.maxRun) {
        s.maxRun = s.curRun;
        s.maxRunStart = s.curRunStart;
      }

      const bPrev = blinkAt(w, man, Math.max(0, tick - 1), config);
      const bCur = blinkAt(w, man, tick, config);
      const bNext = blinkAt(w, man, tick + 1, config);
      if (bCur > 1e-9) {
        s.blinkEdgeTicks++;
        if (bNext > bCur + 1e-9 || (bCur > bPrev + 1e-9 && bNext >= bCur - 1e-9)) s.blinkFallTicks++;
        else if (bNext < bCur - 1e-9 || bCur < bPrev - 1e-9) s.blinkRiseTicks++;
      }
    } else {
      s.curRun = 0;
    }
  }
}

console.log(JSON.stringify({ preset: "night.first", seed: 2, totalTicks, gameOver: (played.engine.world as World).game.over, stats }, null, 2));
