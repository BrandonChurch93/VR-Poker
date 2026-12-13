import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { faceAt } from "../src/faces/face";
import type { LaughSound } from "../src/faces/laugh-sound";
import { SEAT, worldWith } from "./faces.helpers";
import { deformMesh, loadHeadPictureReader } from "./faces.sheet-reader";

describe("B7357 (5) scratch read-only print: Vince laugh chin drop & teeth rows gap on 0743e0b4", () => {
  it("prints film and rough chinDropIod and teethGapIod verbatim from laugh-shapes.test.ts:115-140", () => {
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
    const face = faceAt({
      man: "Vince",
      tick: 124,
      world,
      config,
      seat: SEAT,
      stepped: false,
      laughSound: peakSound,
    });
    const shapes = face.shapes;

    for (const tier of ["film", "rough"] as const) {
      const r = loadHeadPictureReader(resolve(`public/assets/men/vince-head.${tier}.glb`));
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
      console.log(
        `MEASURED B7357 Vince ${tier} | iodMm=${r.iodMm.toFixed(3)} jawOpen=${(shapes.jawOpen ?? 0).toFixed(4)} | chinDropIod=${chinDropIod.toFixed(4)} (${((restMinY - exprMinY) * 1000).toFixed(2)}mm) | teethGapIod=${teethGapIod.toFixed(4)} (${((upMidMinY - loMidMaxY) * 1000).toFixed(2)}mm)`,
      );
      expect(Number.isFinite(chinDropIod)).toBe(true);
      expect(Number.isFinite(teethGapIod)).toBe(true);
    }
  });
});
