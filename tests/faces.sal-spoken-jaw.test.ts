// B2443 (1) (Dec 7, 2026): Sheet q41 blind reading selected B (Sal spoken jawOpen scale 0.62,
// 0.464 at G5.04#22) as nearest F1's copy in mouth opening height-for-width on both tiers.
// Band [0.24, 0.32] around B's reading (film 0.287, rough 0.308; rejects A 0.80 at 0.325/0.346 and
// C 1.00 at 0.368/0.375). The bared-teeth grimace is NOT closed by this change and stays NOT MET by name.
import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { faceAt } from "../src/faces";
import { SAL_SPEECH_JAW_SCALE } from "../src/faces/face";
import { readPerformance } from "../src/faces/performance";
import type { FaceWorld } from "../src/faces/types";
import { deformMesh, loadHeadPictureReader } from "./faces.sheet-reader";

const TIERS = ["film", "rough"] as const;
const OPENING_HW_MIN = 0.24;
const OPENING_HW_MAX = 0.32;

describe("B2443 (1): Sal spoken jawOpen 0.62 opening height-for-width at widest spoken shape (both tiers)", () => {
  it("keeps Sal's widest spoken mouth opening height/width inside [0.24, 0.32] on film and rough", () => {
    const dir = resolve("public/faces");
    const files = readdirSync(dir).filter((f) => f.endsWith(".json") && f !== "index.json");
    let bestFile = "";
    let bestFrame = 0;
    let bestRawJaw = -1;
    let bestPerf: ReturnType<typeof readPerformance> = null;

    for (const f of files) {
      const perf = readPerformance(JSON.parse(readFileSync(resolve(dir, f), "utf8")));
      if (!perf || perf.man !== "Sal") continue;
      const jc = perf.curves.jawOpen;
      for (let i = 0; i < perf.frames; i++) {
        const j = (typeof jc === "number" ? jc : (jc?.[i] ?? 0)) / 255;
        if (j > bestRawJaw) {
          bestRawJaw = j;
          bestFile = f;
          bestFrame = i;
          bestPerf = perf;
        }
      }
    }

    expect(bestPerf, "found Sal widest spoken performance").not.toBeNull();
    const world = {
      seed: 1987,
      talk: { speaking: [] },
      men: {
        Sal: { action: "idle", lookAt: "You", lookPoint: [0, 1.32, 0.9], lookSince: 0, lineId: bestPerf!.id, lineSince: 600 },
        Vince: { action: "idle", lookAt: "You", lookPoint: [0, 1.32, 0.9], lookSince: 0 },
        Donnie: { action: "idle", lookAt: "You", lookPoint: [0, 1.32, 0.9], lookSince: 0 },
      },
    } as unknown as FaceWorld;

    const face = faceAt({ man: "Sal", world, tick: 600 + bestFrame, config, performance: bestPerf, stepped: false });
    expect(face.shapes.jawOpen ?? 0).toBeCloseTo(bestRawJaw * SAL_SPEECH_JAW_SCALE, 4);

    for (const tier of TIERS) {
      const r = loadHeadPictureReader(resolve(`public/assets/men/sal-head.${tier}.glb`));
      const base = r.head.base;
      const pos = deformMesh(r.head, face.shapes);
      const mouth = r.measureMouth(pos);
      const posSmile = deformMesh(r.head, { mouthSmileLeft: 1, mouthSmileRight: 1 });
      let lx = 0;
      let rx = 0;
      let bestL = -1;
      let bestR = -1;
      for (let i = 0; i < base.length; i += 3) {
        const x = base[i]!;
        const y = base[i + 1]!;
        const z = base[i + 2]!;
        if (z < 0.04 || y > -0.02 || y < -0.085) continue;
        const dx = posSmile[i]! - x;
        if (x > 0.015 && dx > bestL) {
          bestL = dx;
          lx = pos[i]!;
        }
        if (x < -0.015 && -dx > bestR) {
          bestR = -dx;
          rx = pos[i]!;
        }
      }
      const mouthWidthMm = (lx - rx) * 1000;
      const heightOverWidth = mouth.mouthGapMm / mouthWidthMm;
      console.log(
        `MEASURED B2443 (1) Sal ${tier} widest spoken (${bestFile}#${bestFrame}): ` +
          `rawJaw=${bestRawJaw.toFixed(4)} scaledJaw=${(face.shapes.jawOpen ?? 0).toFixed(4)} ` +
          `gap=${mouth.mouthGapMm.toFixed(2)}mm width=${mouthWidthMm.toFixed(2)}mm h/w=${heightOverWidth.toFixed(3)} ` +
          `(band [${OPENING_HW_MIN}, ${OPENING_HW_MAX}]; grimace NOT MET)`,
      );
      expect(heightOverWidth, `Sal ${tier} widest spoken opening h/w`).toBeGreaterThanOrEqual(OPENING_HW_MIN);
      expect(heightOverWidth, `Sal ${tier} widest spoken opening h/w`).toBeLessThanOrEqual(OPENING_HW_MAX);
    }
  });
});
