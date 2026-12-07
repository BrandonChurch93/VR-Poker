import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { faceAt } from "../src/faces/face";
import type { LaughSound } from "../src/faces/laugh-sound";
import { SEAT, worldWith } from "./faces.helpers";
import { deformMesh, loadHeadPictureReader } from "./faces.sheet-reader";

// B2407 (2): Sal rough head's inner-lip seam gap (sheet-reader measureMouth().mouthGapMm)
// stands within 0.5 mm of Sal film head's at jawOpen 0.45 and full laugh.

function salFullLaughShapes(): Record<string, number> {
  const world = worldWith(1987, "Sal", null, 100);
  world.talk.speaking.push({
    speaker: "Sal",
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
    man: "Sal",
    tick: 124,
    world,
    config,
    seat: SEAT,
    stepped: false,
    laughSound: peakSound,
  }).shapes;
}

describe("B2407 (2): Sal rough inner-lip seam gap within 0.5 mm of film at jawOpen 0.45 and full laugh", () => {
  const film = loadHeadPictureReader(resolve("public/assets/men/sal-head.film.glb"));
  const rough = loadHeadPictureReader(resolve("public/assets/men/sal-head.rough.glb"));

  it("jawOpen 0.45: rough mouthGapMm stands within 0.5 mm of film", () => {
    const f = film.measureMouth(deformMesh(film.head, { jawOpen: 0.45 }));
    const r = rough.measureMouth(deformMesh(rough.head, { jawOpen: 0.45 }));
    const diff = Math.abs(r.mouthGapMm - f.mouthGapMm);
    console.log(
      `MEASURED B2407(2) jawOpen=0.45: film mouthGapMm=${f.mouthGapMm.toFixed(2)} | rough mouthGapMm=${r.mouthGapMm.toFixed(2)} | diff=${diff.toFixed(2)}mm`,
    );
    expect(diff, `jawOpen=0.45: rough ${r.mouthGapMm.toFixed(2)}mm vs film ${f.mouthGapMm.toFixed(2)}mm (${diff.toFixed(2)}mm > 0.5mm)`).toBeLessThanOrEqual(0.5);
  });

  it("full laugh: rough mouthGapMm stands within 0.5 mm of film", () => {
    const laugh = salFullLaughShapes();
    const f = film.measureMouth(deformMesh(film.head, laugh));
    const r = rough.measureMouth(deformMesh(rough.head, laugh));
    const diff = Math.abs(r.mouthGapMm - f.mouthGapMm);
    console.log(
      `MEASURED B2407(2) fullLaugh: film mouthGapMm=${f.mouthGapMm.toFixed(2)} | rough mouthGapMm=${r.mouthGapMm.toFixed(2)} | diff=${diff.toFixed(2)}mm`,
    );
    expect(diff, `fullLaugh: rough ${r.mouthGapMm.toFixed(2)}mm vs film ${f.mouthGapMm.toFixed(2)}mm (${diff.toFixed(2)}mm > 0.5mm)`).toBeLessThanOrEqual(0.5);
  });
});
