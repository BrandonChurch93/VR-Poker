import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { faceAt } from "../src/faces/face";
import type { LaughSound } from "../src/faces/laugh-sound";
import { SEAT, worldWith } from "./faces.helpers";
import { deformMesh, loadHeadPictureReader } from "./faces.sheet-reader";

const measureAll = (
  r: ReturnType<typeof loadHeadPictureReader>,
  shapes: Record<string, number>,
) => {
  const pos = deformMesh(r.head, shapes);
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
  const chinDropIod = ((restMinY - exprMinY) * 1000) / r.iodMm;
  const teethGapIod = ((upMidMinY - loMidMaxY) * 1000) / r.iodMm;
  const eyes = r.measureBothEyes(pos);
  const mouth = r.measureMouth(pos);
  return {
    chinDropIod,
    teethGapIod,
    dMouthOpenIod: mouth.dMouthOpenIod,
    mouthGapIod: mouth.mouthGapIod,
    eyeL: eyes.L.ratio,
    eyeR: eyes.R.ratio,
  };
};

describe("B7374 (3) scratch 18+2 grid: Vince laugh mix on 0743e0b4", () => {
  it("prints 18 jawOpen/mouthLowerDown/mouthUpperUp rows plus 2 eyeSquintRight rows on film and rough", () => {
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
    const baseShapes = faceAt({
      man: "Vince",
      tick: 124,
      world,
      config,
      seat: SEAT,
      stepped: false,
      laughSound: peakSound,
    }).shapes;

    const rows: Array<{ label: string; shapes: Record<string, number> }> = [];
    for (const j of [0.30, 0.32, 0.34]) {
      for (const ld of [0.20, 0.40, 0.60]) {
        for (const uu of [0.14, 0.28]) {
          rows.push({
            label: `j=${j.toFixed(2)} ld=${ld.toFixed(2)} uu=${uu.toFixed(2)}`,
            shapes: {
              ...baseShapes,
              jawOpen: j,
              mouthLowerDownLeft: ld,
              mouthLowerDownRight: ld,
              mouthUpperUpLeft: uu,
              mouthUpperUpRight: uu,
            },
          });
        }
      }
    }
    rows.push({
      label: "BASE eyeSquintR=0.50",
      shapes: { ...baseShapes, eyeSquintRight: 0.50 },
    });
    rows.push({
      label: "BASE eyeSquintR=0.45",
      shapes: { ...baseShapes, eyeSquintRight: 0.45 },
    });

    const readers = {
      film: loadHeadPictureReader(resolve("public/assets/men/vince-head.film.glb")),
      rough: loadHeadPictureReader(resolve("public/assets/men/vince-head.rough.glb")),
    };

    const inFour = (m: ReturnType<typeof measureAll>) =>
      m.chinDropIod >= 0.0806 &&
      m.chinDropIod <= 0.1091 &&
      m.teethGapIod >= 0.121 &&
      m.teethGapIod <= 0.181 &&
      m.dMouthOpenIod >= 0.213 &&
      m.mouthGapIod >= 0.235;

    const filmIn: string[] = [];
    const bothIn: string[] = [];
    for (const row of rows) {
      const f = measureAll(readers.film, row.shapes);
      const r = measureAll(readers.rough, row.shapes);
      const okF = inFour(f);
      const okB = okF && inFour(r);
      if (okF) filmIn.push(row.label);
      if (okB) bothIn.push(row.label);
      console.log(
        `ROW | ${row.label} | film: chin=${f.chinDropIod.toFixed(4)} teeth=${f.teethGapIod.toFixed(4)} open=${f.dMouthOpenIod.toFixed(4)} gap=${f.mouthGapIod.toFixed(4)} eyeL=${f.eyeL.toFixed(3)} eyeR=${f.eyeR.toFixed(3)} | rough: chin=${r.chinDropIod.toFixed(4)} teeth=${r.teethGapIod.toFixed(4)} open=${r.dMouthOpenIod.toFixed(4)} gap=${r.mouthGapIod.toFixed(4)} eyeL=${r.eyeL.toFixed(3)} eyeR=${r.eyeR.toFixed(3)} | FILM_IN=${okF} BOTH_IN=${okB}`,
      );
    }
    console.log(`FILM_IN=${filmIn.length ? filmIn.join("; ") : "NONE"}`);
    console.log(`BOTH_IN=${bothIn.length ? bothIn.join("; ") : "NONE"}`);
    expect(rows.length).toBe(20);
  });
});
