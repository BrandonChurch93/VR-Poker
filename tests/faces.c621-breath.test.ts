// B2365 (2): C6.21 (Vince's "Heh.") breath over frames 0..12.
// MEASURED against pipeline/faces/lib/wav.mjs relativeLoudness(rms, -40 dB) floor:
//   frame 0 is under the floor (-54.9 dB vs top95); frame 1 is the first frame over the floor
//   (-36.3 dB vs top95, -48.9 dBFS; frames 1..12 stay over the floor up to -15.4 dB / -28.0 dBFS).
// Therefore the mouth parts from frame 1 (firstOverFloor) through frame 12 by a small jaw
// (jawOpen in [0.02, 0.12]) and the breath's shape (viseme_E >= 0.02).
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { curveAt, readPerformance } from "../src/faces";
// @ts-ignore — JS pipeline helper
import { loudness, readWav, relativeLoudness } from "../pipeline/faces/lib/wav.mjs";

const REPO = path.resolve(__dirname, "..");

describe("B2365 (2): C6.21 breath over pipeline word-start floor parts the mouth from first frame over floor", () => {
  it("C6.21 frames 1..12 are over the -40 dB word-start floor, and public/faces/C6.21.json parts with small jaw and breath shape from frame 1", () => {
    const perf = readPerformance(JSON.parse(fs.readFileSync(path.join(REPO, "public/faces/C6.21.json"), "utf8")));
    if (!perf) throw new Error("failed to read public/faces/C6.21.json");
    const wav = readWav(path.join(REPO, "audio/voice/cuts/levelled/C6.21.wav"));
    const rms: Float64Array = loudness(wav, perf.hz, perf.frames);
    const rel: Float64Array = relativeLoudness(rms, -40);

    let firstOverFloor = -1;
    for (let f = 0; f <= 12; f++) {
      if (rel[f]! > 0) {
        firstOverFloor = f;
        break;
      }
    }
    expect(firstOverFloor).toBe(1);

    // Frame 0 remains at rest
    expect(curveAt(perf, "jawOpen", 0) ?? 0).toBe(0);
    expect(curveAt(perf, "viseme_E", 0) ?? 0).toBe(0);

    const jaws: number[] = [];
    const visE: number[] = [];
    for (let f = firstOverFloor; f <= 12; f++) {
      jaws.push(curveAt(perf, "jawOpen", f) ?? 0);
      visE.push(curveAt(perf, "viseme_E", f) ?? 0);
    }
    const minJaw = Math.min(...jaws);
    const maxJaw = Math.max(...jaws);
    const minVisE = Math.min(...visE);
    const maxVisE = Math.max(...visE);

    console.log(
      `MEASURED B2365 (2) C6.21: firstOverFloor=f${firstOverFloor} (relLoud=${rel[firstOverFloor]!.toFixed(4)}) ` +
      `f1..12 jawOpen=[${minJaw.toFixed(4)}..${maxJaw.toFixed(4)}] viseme_E=[${minVisE.toFixed(4)}..${maxVisE.toFixed(4)}]`,
    );

    for (let f = firstOverFloor; f <= 12; f++) {
      const j = curveAt(perf, "jawOpen", f) ?? 0;
      const e = curveAt(perf, "viseme_E", f) ?? 0;
      expect(j, `C6.21 f${f} jawOpen small jaw >= 0.02`).toBeGreaterThanOrEqual(0.02);
      expect(j, `C6.21 f${f} jawOpen stays small <= 0.12`).toBeLessThanOrEqual(0.12);
      expect(e, `C6.21 f${f} viseme_E breath shape >= 0.02`).toBeGreaterThanOrEqual(0.02);
    }
  });
});
