// Scratch unit readout outside tests/ and src/ for B7461 (3):
// Prints tests/faces.laugh-shapes.test.ts Case 1 (lines 81-110) and Case 2 (lines 114-144)
// side by side for kind A (BASE on 0743e0b4) and kind C (jawOpen 0.32, mouthLowerDown 0.40, mouthUpperUp 0.28)
// on both film and rough tiers, with zero edits to tests/ or src/.
import { resolve } from "node:path";
import { config } from "../src/core/config";
import { faceAt } from "../src/faces/face";
import type { LaughSound } from "../src/faces/laugh-sound";
import { SEAT, worldWith } from "../tests/faces.helpers";
import { deformMesh, loadHeadPictureReader, SPLIT_GIVE_OR_TAKE } from "../tests/faces.sheet-reader";

const TIERS = ["film", "rough"] as const;

const peakVinceShapesA = (): Record<string, number> => {
  const world = worldWith(1987, "Vince", null, 100);
  world.talk.speaking.push({
    speaker: "Vince",
    lineId: "F1.03",
    startTick: 100,
    endTick: 220,
    cutTick: null,
    what: "sound",
    momentId: null,
  });
  const peakSound: LaughSound = {
    seconds: 4.0,
    bursts: [[0.2, 1.5]],
    level30: new Array(120).fill(-8),
  };
  return faceAt({
    man: "Vince",
    tick: 124,
    world,
    config,
    seat: SEAT,
    stepped: false,
    laughSound: peakSound,
  }).shapes;
};

const shapesA = peakVinceShapesA();
const shapesC: Record<string, number> = {
  ...shapesA,
  jawOpen: 0.32,
  mouthLowerDownLeft: 0.40,
  mouthLowerDownRight: 0.40,
  mouthUpperUpLeft: 0.28,
  mouthUpperUpRight: 0.28,
};

const pf = (ok: boolean): string => (ok ? "PASS" : "FAIL");

const measureChinAndTeeth = (
  r: ReturnType<typeof loadHeadPictureReader>,
  pos: Float32Array,
): { chinDropIod: number; teethGapIod: number } => {
  const base = r.head.base;
  const part = r.head.part;
  let restMinY = Infinity;
  let exprMinY = Infinity;
  let upMidMinY = Infinity;
  let loMidMaxY = -Infinity;
  for (let i = 0; i < base.length / 3; i++) {
    const p = part ? part[i] : 0;
    const x = base[i * 3]!;
    const y = base[i * 3 + 1]!;
    const z = base[i * 3 + 2]!;
    const py = pos[i * 3 + 1]!;
    if (p === 0 && Math.abs(x) < 0.025 && z > 0.035 && y < -0.05) {
      if (y < restMinY) restMinY = y;
      if (py < exprMinY) exprMinY = py;
    }
    if (p === 1 && Math.abs(x) < 0.015 && py < upMidMinY) upMidMinY = py;
    if (p === 2 && Math.abs(x) < 0.015 && py > loMidMaxY) loMidMaxY = py;
  }
  return {
    chinDropIod: ((restMinY - exprMinY) * 1000) / r.iodMm,
    teethGapIod: ((upMidMinY - loMidMaxY) * 1000) / r.iodMm,
  };
};

console.log("B7461 (3) VINCE LAUGH BARS: KIND A (BASE 0743e0b4) vs KIND C (j=0.32, ld=0.40, uu=0.28)");
console.log(
  `WEIGHTS | A: jaw=${shapesA.jawOpen?.toFixed(3)} ld=${shapesA.mouthLowerDownLeft?.toFixed(3)} uu=${shapesA.mouthUpperUpLeft?.toFixed(3)} cheek=${shapesA.cheekSquintLeft?.toFixed(3)}/${shapesA.cheekSquintRight?.toFixed(3)} browDown=${shapesA.browDownLeft ?? 0}/${shapesA.browDownRight ?? 0} browOuterUp=${shapesA.browOuterUpLeft ?? 0}/${shapesA.browOuterUpRight ?? 0} browInnerUp=${(shapesA.browInnerUp ?? 0).toFixed(3)}`,
);
console.log(
  `WEIGHTS | C: jaw=${shapesC.jawOpen?.toFixed(3)} ld=${shapesC.mouthLowerDownLeft?.toFixed(3)} uu=${shapesC.mouthUpperUpLeft?.toFixed(3)} cheek=${shapesC.cheekSquintLeft?.toFixed(3)}/${shapesC.cheekSquintRight?.toFixed(3)} browDown=${shapesC.browDownLeft ?? 0}/${shapesC.browDownRight ?? 0} browOuterUp=${shapesC.browOuterUpLeft ?? 0}/${shapesC.browOuterUpRight ?? 0} browInnerUp=${(shapesC.browInnerUp ?? 0).toFixed(3)}`,
);

let eyesIdentical = true;

for (const tier of TIERS) {
  const r = loadHeadPictureReader(resolve(`public/assets/men/vince-head.${tier}.glb`));
  const posA = deformMesh(r.head, shapesA);
  const posC = deformMesh(r.head, shapesC);
  const eyesA = r.measureBothEyes(posA);
  const eyesC = r.measureBothEyes(posC);
  const mouthA = r.measureMouth(posA);
  const mouthC = r.measureMouth(posC);
  const ctA = measureChinAndTeeth(r, posA);
  const ctC = measureChinAndTeeth(r, posC);

  console.log(`\n=== TIER: ${tier} ===`);
  for (const side of ["L", "R"] as const) {
    const eA = eyesA[side];
    const eC = eyesC[side];
    const f2Min = side === "L" ? 0.8 * 0.184 : 0.8 * 0.187;
    if (
      eA.ratio !== eC.ratio ||
      eA.lowerRiseFrac !== eC.lowerRiseFrac ||
      eA.upperDropFrac !== eC.upperDropFrac ||
      eA.expr.openOverWidth !== eC.expr.openOverWidth
    ) {
      eyesIdentical = false;
    }
    console.log(
      `CASE1 ${tier} eye ${side} ratio [0.382..0.582] | A=${eA.ratio.toFixed(4)} (${pf(eA.ratio >= 0.382 && eA.ratio <= 0.582)}) | C=${eC.ratio.toFixed(4)} (${pf(eC.ratio >= 0.382 && eC.ratio <= 0.582)})`,
    );
    console.log(
      `CASE1 ${tier} eye ${side} lowerRiseFrac >=0.39 (±${SPLIT_GIVE_OR_TAKE}) | A=${eA.lowerRiseFrac.toFixed(4)} (${pf(eA.lowerRiseFrac >= 0.39)}) | C=${eC.lowerRiseFrac.toFixed(4)} (${pf(eC.lowerRiseFrac >= 0.39)})`,
    );
    console.log(
      `CASE1 ${tier} eye ${side} upperDropFrac <=0.20 (±${SPLIT_GIVE_OR_TAKE}) | A=${eA.upperDropFrac.toFixed(4)} (${pf(eA.upperDropFrac <= 0.2)}) | C=${eC.upperDropFrac.toFixed(4)} (${pf(eC.upperDropFrac <= 0.2)})`,
    );
    console.log(
      `CASE1 ${tier} eye ${side} openOverWidth >=${f2Min.toFixed(4)} | A=${eA.expr.openOverWidth.toFixed(4)} (${pf(eA.expr.openOverWidth >= f2Min)}) | C=${eC.expr.openOverWidth.toFixed(4)} (${pf(eC.expr.openOverWidth >= f2Min)})`,
    );
  }
  console.log(
    `CASE1 ${tier} mouth dMouthOpenIod >=0.213 | A=${mouthA.dMouthOpenIod.toFixed(4)} (${pf(mouthA.dMouthOpenIod >= 0.213)}) | C=${mouthC.dMouthOpenIod.toFixed(4)} (${pf(mouthC.dMouthOpenIod >= 0.213)})`,
  );
  console.log(
    `CASE1 ${tier} mouth mouthGapIod >=0.225 | A=${mouthA.mouthGapIod.toFixed(4)} (${pf(mouthA.mouthGapIod >= 0.225)}) | C=${mouthC.mouthGapIod.toFixed(4)} (${pf(mouthC.mouthGapIod >= 0.225)})`,
  );
  console.log(
    `CASE2 ${tier} chinDropIod [0.0806..0.1091] | A=${ctA.chinDropIod.toFixed(4)} (${pf(ctA.chinDropIod >= 0.0806 && ctA.chinDropIod <= 0.1091)}) | C=${ctC.chinDropIod.toFixed(4)} (${pf(ctC.chinDropIod >= 0.0806 && ctC.chinDropIod <= 0.1091)})`,
  );
  console.log(
    `CASE2 ${tier} teethGapIod [0.1210..0.1810] | A=${ctA.teethGapIod.toFixed(4)} (${pf(ctA.teethGapIod >= 0.121 && ctA.teethGapIod <= 0.181)}) | C=${ctC.teethGapIod.toFixed(4)} (${pf(ctC.teethGapIod >= 0.121 && ctC.teethGapIod <= 0.181)})`,
  );
}

console.log(`\nEYES_IDENTICAL_A_VS_C=${eyesIdentical}`);
