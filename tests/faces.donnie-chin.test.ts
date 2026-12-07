// B2152 (4) (Dec 6, 2026): Donnie's chin drops no farther at the widest speech than at his laugh's peak,
// and the jaw turn (deg) + chin drop (mm) are measured for Sal, Vince, and Donnie at widest speech and laugh peak.
// MEASURED on F3 (VR Poker - R4 F3 - 2400x1792.png, copy in /tmp): neutral chin crease y=639 px, laugh y=664 px
// (25 px drop = 12.61 mm by crown-to-chin 290.5 mm / 576 px, 9.92 mm by eye-to-chin, 9.30 mm by IPD).
// On donnie-head.film.glb, jawOpen 1.0 drops the chin 46.34 mm (26.74 deg on teeth_lower); laugh peak
// (jawOpen 0.50, mouthSmile 1.0) drops 18.41 mm (13.10 deg), which is already above F3 (sent to Donnie's
// head builder as a shape-size fault). In speech, faceAt caps Donnie's spoken jawOpen so his widest spoken
// chin drop never exceeds his laugh peak.
import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import type { FaceWorld } from "../src/faces/types";
import { faceAt } from "../src/faces";
import { LAUGH_MIX_BY_MAN } from "../src/faces/live";
import { readPerformance } from "../src/faces/performance";
import { deformMesh, readHeadGlb } from "./faces.sheet-reader";

const donniePeakLaughWeights = (): Record<string, number> => {
  const out: Record<string, number> = {};
  const mix = LAUGH_MIX_BY_MAN.Donnie;
  for (const [k, v] of Object.entries(mix.hold)) out[k] = (out[k] ?? 0) + v;
  for (const [k, v] of Object.entries(mix.pulse)) out[k] = Math.min(1, (out[k] ?? 0) + v);
  return out;
};

const loadChinReader = (glbPath: string) => {
  const meshes = readHeadGlb(glbPath);
  const head = meshes.get("head") ?? Array.from(meshes.values())[0]!;
  const def1 = deformMesh(head, { jawOpen: 1 });
  let chinIdx = -1;
  let bestDrop = -1;
  for (let i = 0; i < head.base.length; i += 3) {
    const x = head.base[i]!;
    const y0 = head.base[i + 1]!;
    const z0 = head.base[i + 2]!;
    const dy = (y0 - def1[i + 1]!) * 1000;
    if (Math.abs(x) < 0.015 && z0 > 0.03 && dy > bestDrop) {
      bestDrop = dy;
      chinIdx = i;
    }
  }
  const lt = meshes.get("teeth_lower");
  return (weights: Record<string, number>) => {
    const def = deformMesh(head, weights);
    const dropMm = (head.base[chinIdx + 1]! - def[chinIdx + 1]!) * 1000;
    let jawDeg: number | null = null;
    if (lt) {
      const dt = deformMesh(lt, weights);
      const n = lt.base.length / 3;
      let cy0 = 0, cz0 = 0, cy1 = 0, cz1 = 0;
      for (let i = 0; i < lt.base.length; i += 3) {
        cy0 += lt.base[i + 1]!; cz0 += lt.base[i + 2]!;
        cy1 += dt[i + 1]!; cz1 += dt[i + 2]!;
      }
      cy0 /= n; cz0 /= n; cy1 /= n; cz1 /= n;
      let num = 0, den = 0;
      for (let i = 0; i < lt.base.length; i += 3) {
        const y0 = lt.base[i + 1]! - cy0, z0 = lt.base[i + 2]! - cz0;
        const y1 = dt[i + 1]! - cy1, z1 = dt[i + 2]! - cz1;
        num += y0 * z1 - z0 * y1;
        den += y0 * y1 + z0 * z1;
      }
      jawDeg = Math.abs((Math.atan2(num, den) * 180) / Math.PI);
    }
    return { dropMm, jawDeg };
  };
};

describe("B2152 (4) / B2312 (5)(a): Donnie's chin drop at widest speech (highest jawOpen AND widest chin drop) <= laugh peak", () => {
  it("Donnie's chin drops no farther at widest spoken line (by jawOpen and by viseme_aa chin drop) through faceAt than at his laugh peak", () => {
    const glb = resolve("public/assets/men/donnie-head.film.glb");
    const measureChinDropMm = loadChinReader(glb);
    const dir = resolve("public/faces");
    const files = readdirSync(dir).filter((f) => f.endsWith(".json") && f !== "index.json");
    let worstJawFile = "";
    let worstJawFrame = 0;
    let worstJaw = -1;
    let worstJawWeights: Record<string, number> = {};

    let worstDropFile = "";
    let worstDropFrame = 0;
    let worstDropMm = -1;
    let worstDropJaw = 0;
    let worstDropAA = 0;
    let worstDropDeg: number | null = null;

    const dummyWorld = {
      seed: 1987,
      talk: { speaking: [] },
      men: {
        Sal: { action: "idle", lookAt: "You", lookPoint: [0, 1.32, 0.9], lookSince: 0 },
        Vince: { action: "idle", lookAt: "You", lookPoint: [0, 1.32, 0.9], lookSince: 0 },
        Donnie: { action: "idle", lookAt: "You", lookPoint: [0, 1.32, 0.9], lookSince: 0, lineId: "TEST", lineSince: 600 },
      },
    } as unknown as FaceWorld;

    for (const f of files) {
      const raw = JSON.parse(readFileSync(resolve(dir, f), "utf8"));
      const perf = readPerformance(raw);
      if (!perf || perf.man !== "Donnie") continue;
      let peakJawFrame = 0;
      let peakJaw = -1;
      let peakAAFrame = 0;
      let peakAA = -1;
      const jawCurve = perf.curves.jawOpen;
      const aaCurve = perf.curves.viseme_aa;
      for (let i = 0; i < perf.frames; i++) {
        const j = (typeof jawCurve === "number" ? jawCurve : (jawCurve?.[i] ?? 0)) / 255;
        if (j > peakJaw) {
          peakJaw = j;
          peakJawFrame = i;
        }
        const aa = (typeof aaCurve === "number" ? aaCurve : (aaCurve?.[i] ?? 0)) / 255;
        if (aa > peakAA) {
          peakAA = aa;
          peakAAFrame = i;
        }
      }
      const cands = new Set<number>();
      if (peakJaw > 0.3) cands.add(peakJawFrame);
      if (peakAA > 0.5) cands.add(peakAAFrame);
      for (const frame of cands) {
        const tick = 600 + Math.round((frame / perf.hz) * config.clock.tickHz);
        const w: FaceWorld = {
          ...dummyWorld,
          men: { ...dummyWorld.men, Donnie: { ...dummyWorld.men.Donnie, lineId: perf.id, lineSince: 600 } },
        };
        const face = faceAt({ man: "Donnie", world: w, tick, config, performance: perf, stepped: false });
        const jaw = face.shapes.jawOpen ?? 0;
        if (jaw > worstJaw) {
          worstJaw = jaw;
          worstJawFile = f;
          worstJawFrame = frame;
          worstJawWeights = { ...face.shapes };
        }
        const m = measureChinDropMm(face.shapes);
        if (m.dropMm > worstDropMm) {
          worstDropMm = m.dropMm;
          worstDropFile = f;
          worstDropFrame = frame;
          worstDropJaw = jaw;
          worstDropAA = face.shapes.viseme_aa ?? 0;
          worstDropDeg = m.jawDeg;
        }
      }
    }

    const laughWeights = donniePeakLaughWeights();
    const speechJaw = measureChinDropMm(worstJawWeights);
    const laugh = measureChinDropMm(laughWeights);
    console.log(
      `MEASURED B2152 (4) / B2312 (5)(a) Donnie: highest-jawOpen ${worstJawFile}#${worstJawFrame} jawOpen=${worstJaw.toFixed(3)} chinDrop=${speechJaw.dropMm.toFixed(2)}mm (${speechJaw.jawDeg?.toFixed(2)}deg) | ` +
        `widest-chin-drop ${worstDropFile}#${worstDropFrame} jawOpen=${worstDropJaw.toFixed(3)} viseme_aa=${worstDropAA.toFixed(3)} chinDrop=${worstDropMm.toFixed(2)}mm (${worstDropDeg?.toFixed(2)}deg) | ` +
        `vs laugh peak jawOpen=${(laughWeights.jawOpen ?? 0).toFixed(3)} mouthUpperUp=${(laughWeights.mouthUpperUpLeft ?? 0).toFixed(3)} chinDrop=${laugh.dropMm.toFixed(2)}mm (${laugh.jawDeg?.toFixed(2)}deg) | F3 ref=12.61mm`,
    );
    expect(speechJaw.dropMm, "highest-jawOpen speech chin drop <= laugh peak").toBeLessThanOrEqual(laugh.dropMm);
    expect(worstDropMm, "widest viseme_aa speech chin drop <= laugh peak").toBeLessThanOrEqual(laugh.dropMm);
  });
});
