// B856 (6): src/sound/manifest.ts keeps a row's timing.wordlessStart { start, end, heard },
// and faceAt laughs over [start, end] when heard is on the laugh list (e.g. C4.05 "Ah, ah",
// D2.41 "Hahaha") and does NOT laugh for non-laugh wordless starts or once tSec >= end.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld } from "../src/core/world";
import { faceAt } from "../src/faces/face";
import { useWordlessStarts } from "../src/faces/laugh-sound";
import { readManifest } from "../src/sound/manifest";

const makeWorld = (man: "Sal" | "Vince" | "Donnie", lineId: string, startTick: number, endTick: number) => {
  const w = emptyWorld(config, 1987);
  w.talk.speaking.push({ lineId, speaker: man, what: "line", startTick, endTick, cutTick: null, momentId: null });
  w.men[man].lineId = lineId;
  w.men[man].lineSince = startTick;
  w.men[man].lineUntil = endTick;
  return w;
};

describe("B856 (6): timing.wordlessStart in manifest and laughing face over wordless start", () => {
  it("readManifest keeps timing.wordlessStart { start, end, heard } and flags malformed entries", () => {
    const raw = {
      version: 1,
      sets: { first: { dir: "opus", ext: "ogg", mime: "audio/ogg", probe: "probe" } },
      items: {
        "C4.05": {
          kind: "line",
          pieces: [{ file: "voice/C4.05", seconds: 4.5, loop: null }],
          timing: {
            passed: true,
            state: "timed",
            by: "forced aligner",
            sound: { from: 0, to: 4.4 },
            firstWordAfterSound: 2.14,
            wordlessStart: { start: 0.0, end: 2.14, heard: "Ah, ah" },
            words: [{ w: "Well", start: 2.14, end: 2.45 }],
          },
        },
        "D2.41": {
          kind: "line",
          pieces: [{ file: "voice/D2.41", seconds: 3.8, loop: null }],
          timing: {
            passed: true,
            state: "timed",
            by: "forced aligner",
            sound: { from: 0, to: 3.7 },
            firstWordAfterSound: 1.4,
            wordlessStart: { start: 0.0, end: 1.4, heard: "Hahaha" },
            words: [{ w: "Look", start: 1.4, end: 1.75 }],
          },
        },
        "BAD.01": {
          kind: "line",
          pieces: [{ file: "voice/BAD.01", seconds: 2.0, loop: null }],
          timing: {
            passed: true,
            state: "timed",
            by: "forced aligner",
            sound: null,
            firstWordAfterSound: null,
            wordlessStart: { start: 1.5, end: 1.0, heard: "Hahaha" },
            words: [],
          },
        },
      },
    };
    const { manifest, problems } = readManifest(raw);
    const c4 = manifest.items["C4.05"]?.timing as { wordlessStart?: { start: number; end: number; heard: string } } | undefined;
    const d2 = manifest.items["D2.41"]?.timing as { wordlessStart?: { start: number; end: number; heard: string } } | undefined;
    const bad = manifest.items["BAD.01"]?.timing as { wordlessStart?: unknown } | undefined;
    expect(c4?.wordlessStart).toEqual({ start: 0.0, end: 2.14, heard: "Ah, ah" });
    expect(d2?.wordlessStart).toEqual({ start: 0.0, end: 1.4, heard: "Hahaha" });
    expect(bad?.wordlessStart).toBeUndefined();
    expect(problems.some((p) => p.includes("BAD.01"))).toBe(true);
  });

  it("faceAt laughs during [start, end] when heard is on the laugh list (C4.05 'Ah, ah' and D2.41 'Hahaha') and stops after end", () => {
    const hz = config.clock.tickHz;
    const startTick = 600;
    const endTick = startTick + Math.round(4.5 * hz);

    // C4.05: "Ah, ah" from 0.0 to 2.14 s
    const w1 = makeWorld("Sal", "C4.05", startTick, endTick);
    const midTick = startTick + Math.round(1.0 * hz);
    const afterTick = startTick + Math.round(2.5 * hz);
    const restFace = faceAt({ man: "Sal", world: emptyWorld(config, 1987), tick: midTick, config, stepped: false });
    const laughFace = faceAt({
      man: "Sal",
      world: w1,
      tick: midTick,
      config,
      stepped: false,
      wordlessStart: { start: 0.0, end: 2.14, heard: "Ah, ah" },
    } as Parameters<typeof faceAt>[0]);
    const afterFace = faceAt({
      man: "Sal",
      world: w1,
      tick: afterTick,
      config,
      stepped: false,
      wordlessStart: { start: 0.0, end: 2.14, heard: "Ah, ah" },
    } as Parameters<typeof faceAt>[0]);

    expect(laughFace.shapes.mouthSmileLeft).toBeGreaterThan((restFace.shapes.mouthSmileLeft ?? 0) + 0.3);
    expect(laughFace.shapes.jawOpen).toBeGreaterThan((restFace.shapes.jawOpen ?? 0) + 0.1);
    expect(afterFace.shapes.mouthSmileLeft).toBeLessThan(laughFace.shapes.mouthSmileLeft - 0.3);

    // D2.41: "Hahaha" from 0.0 to 1.4 s on Donnie
    const w2 = makeWorld("Donnie", "D2.41", startTick, endTick);
    const dMid = startTick + Math.round(0.7 * hz);
    const dLaugh = faceAt({
      man: "Donnie",
      world: w2,
      tick: dMid,
      config,
      stepped: false,
      wordlessStart: { start: 0.0, end: 1.4, heard: "Hahaha" },
    } as Parameters<typeof faceAt>[0]);
    expect(dLaugh.shapes.mouthSmileLeft).toBeGreaterThan(0.4);
    expect(dLaugh.shapes.jawOpen).toBeGreaterThan(0.1);

    // Non-laugh wordless start ("sigh") does NOT trigger laugh
    const sighFace = faceAt({
      man: "Sal",
      world: w1,
      tick: midTick,
      config,
      stepped: false,
      wordlessStart: { start: 0.0, end: 2.14, heard: "sigh" },
    });
    expect(sighFace.shapes.mouthSmileLeft).toBeCloseTo(restFace.shapes.mouthSmileLeft ?? 0, 2);
  });

  it("wires readManifest -> useWordlessStarts -> faceAt end-to-end without explicit override", () => {
    const { manifest } = readManifest({
      version: 1,
      sets: { first: { dir: "opus", ext: "ogg", mime: "audio/ogg", probe: "probe" } },
      items: {
        "C4.05": {
          kind: "line",
          pieces: [{ file: "voice/C4.05", seconds: 4.5, loop: null }],
          timing: {
            passed: true,
            state: "timed",
            by: "forced aligner",
            sound: { from: 0, to: 4.4 },
            firstWordAfterSound: 2.14,
            wordlessStart: { start: 0.0, end: 2.14, heard: "Ah, ah" },
            words: [{ w: "Well", start: 2.14, end: 2.45 }],
          },
        },
      },
    });
    try {
      const reg = useWordlessStarts(manifest);
      expect(reg.kept).toBe(1);
      const hz = config.clock.tickHz;
      const startTick = 600;
      const w = makeWorld("Sal", "C4.05", startTick, startTick + Math.round(4.5 * hz));
      const mid = faceAt({ man: "Sal", world: w, tick: startTick + Math.round(1.0 * hz), config, stepped: false });
      expect(mid.shapes.mouthSmileLeft).toBeGreaterThan(0.4);
      expect(mid.shapes.jawOpen).toBeGreaterThan(0.1);
    } finally {
      useWordlessStarts(null);
    }
  });
});
