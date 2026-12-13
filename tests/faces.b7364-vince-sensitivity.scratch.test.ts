import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { faceAt } from "../src/faces/face";
import type { LaughSound } from "../src/faces/laugh-sound";
import { LAUGH_MIX_BY_MAN } from "../src/faces/live";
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

describe("B7364 (3) scratch sensitivity table: Vince laugh mix on 0743e0b4", () => {
  it("prints base, each Vince laugh shape > 0 zeroed, and jawOpen 0.30 / 0.42 on film and rough", () => {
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

    const vinceMixKeys = Array.from(
      new Set([
        ...Object.keys(LAUGH_MIX_BY_MAN.Vince.hold),
        ...Object.keys(LAUGH_MIX_BY_MAN.Vince.pulse),
      ]),
    ).filter((k) => (baseShapes[k] ?? 0) > 0);

    const rows: Array<{ label: string; shapes: Record<string, number> }> = [
      { label: "BASE", shapes: { ...baseShapes } },
      ...vinceMixKeys.map((k) => ({
        label: `${k}=0 (was ${(baseShapes[k] ?? 0).toFixed(2)})`,
        shapes: { ...baseShapes, [k]: 0 },
      })),
      { label: "jawOpen=0.30", shapes: { ...baseShapes, jawOpen: 0.30 } },
      { label: "jawOpen=0.42", shapes: { ...baseShapes, jawOpen: 0.42 } },
    ];

    const readers = {
      film: loadHeadPictureReader(resolve("public/assets/men/vince-head.film.glb")),
      rough: loadHeadPictureReader(resolve("public/assets/men/vince-head.rough.glb")),
    };

    const inAll = (m: ReturnType<typeof measureAll>) =>
      m.chinDropIod >= 0.0806 &&
      m.chinDropIod <= 0.1091 &&
      m.teethGapIod >= 0.121 &&
      m.teethGapIod <= 0.181 &&
      m.dMouthOpenIod >= 0.213 &&
      m.mouthGapIod >= 0.235;

    const passingRows: string[] = [];
    for (const row of rows) {
      const f = measureAll(readers.film, row.shapes);
      const r = measureAll(readers.rough, row.shapes);
      const both = inAll(f) && inAll(r);
      if (both) passingRows.push(row.label);
      console.log(
        `ROW | ${row.label} | film: chin=${f.chinDropIod.toFixed(4)} teeth=${f.teethGapIod.toFixed(4)} open=${f.dMouthOpenIod.toFixed(4)} gap=${f.mouthGapIod.toFixed(4)} eyeL=${f.eyeL.toFixed(3)} eyeR=${f.eyeR.toFixed(3)} | rough: chin=${r.chinDropIod.toFixed(4)} teeth=${r.teethGapIod.toFixed(4)} open=${r.dMouthOpenIod.toFixed(4)} gap=${r.mouthGapIod.toFixed(4)} eyeL=${r.eyeL.toFixed(3)} eyeR=${r.eyeR.toFixed(3)} | ALL_IN=${both}`,
      );
    }
    console.log(`PASSING_ROWS=${passingRows.length ? passingRows.join(", ") : "NONE"}`);
    expect(rows.length).toBeGreaterThan(0);
  });
});
