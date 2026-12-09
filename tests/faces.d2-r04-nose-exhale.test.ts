// B4334 (3): D2.r04 ("[one breath out through the nose] ...", Vince, kind: "cue", one beat at frame 11)
// is a single-beat nose-exhale cue, NOT an open-mouth laugh. On m323 (seed 1987, tick 19695),
// loadPerformance attached public/audio/opus/voice/D2.r04.json as perf.sound (readLaughSound), which set
// laughSoundActive = true, discarded public/faces/D2.r04.json's own curves, held Vince's open-mouth
// laugh (mouthSmile 1.00, jawOpen ~0.50, mouthLowerDown ~0.50) across all nine tiles, and drove
// laughSoundAt's 5.2 Hz headPitch shake (three lifts ~192 ms apart, first lift ~39 ms before the mark).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { faceAt } from "../src/faces/face";
import { addsAt } from "../src/faces/live";
import { readLaughSound } from "../src/faces/laugh-sound";
import { readPerformance, valuesAt } from "../src/faces/performance";
import type { FaceWorld } from "../src/faces/types";
import { readManifest } from "../src/sound/manifest";
import { loadPerformance } from "../src/faces/store";

const RAD_TO_DEG = 180 / Math.PI;

function worldForD2r04(startTick: number, endTick: number): FaceWorld {
  return {
    tick: startTick,
    seed: 1987,
    men: {
      Sal: { action: "idle", actionSince: 0, lookAt: "Vince", lineId: null, lineSince: 0, temper: 0, tells: [] },
      Vince: {
        action: "laugh",
        actionSince: startTick + 1,
        actionUntil: startTick + 97,
        lookAt: "You",
        lineId: "D2.r04",
        lineSince: startTick,
        temper: 0,
        tells: [],
      },
      Donnie: { action: "idle", actionSince: 0, lookAt: "Vince", lineId: null, lineSince: 0, temper: 0, tells: [] },
    },
    talk: {
      speaking: [
        {
          id: 1,
          lineId: "D2.r04",
          speaker: "Vince",
          startTick,
          endTick,
          cutTick: null,
        },
      ],
    },
  } as unknown as FaceWorld;
}

describe("B4334 (3): Vince D2.r04 nose-exhale cue is not played as an open-mouth laugh", () => {
  it("does not attach laughSound to D2.r04 and keeps its single-beat mouth and head pitch", async () => {
    const { manifest } = readManifest(JSON.parse(readFileSync("public/audio/manifest.json", "utf8")));
    const origFetch = globalThis.fetch;
    globalThis.fetch = (async (input: RequestInfo | URL) => {
      const url = String(input);
      const rel = url.startsWith("/") ? url.slice(1) : url;
      const body = readFileSync(`public/${rel}`, "utf8");
      return new Response(body, { status: 200, headers: { "content-type": "application/json" } });
    }) as typeof fetch;

    let perf;
    try {
      perf = await loadPerformance("/faces", "D2.r04", { manifest, set: "first" });
    } finally {
      globalThis.fetch = origFetch;
    }

    expect(perf).not.toBeNull();
    // 1. D2.r04 is a nose-exhale cue, not a laugh: loadPerformance must not attach laughSound.
    expect(perf!.sound).toBeUndefined();

    // 2. Even with body.laugh active (Vince's reactive laugh action), D2.r04 must follow its own
    // single-beat performance rather than standing open-mouthed with Vince's laugh mix or 5.2 Hz pitch shake.
    const startTick = 19695;
    const endTick = 19739;
    const world = worldForD2r04(startTick, endTick);

    let maxJaw = 0;
    let maxSmile = 0;
    let maxLowerDown = 0;
    let maxPitchAbsDeg = 0;
    let jawAtMark = 0;
    let funnelAtMark = 0;
    let maxJawLate = 0;

    for (let t = startTick; t < endTick; t++) {
      const f = faceAt({
        man: "Vince",
        world,
        tick: t,
        config,
        performance: perf,
        body: { laugh: { since: startTick + 1, until: startTick + 97, open: 0.25 } },
      });
      const jaw = f.shapes.jawOpen ?? 0;
      const smile = Math.max(f.shapes.mouthSmileLeft ?? 0, f.shapes.mouthSmileRight ?? 0);
      const lower = Math.max(f.shapes.mouthLowerDownLeft ?? 0, f.shapes.mouthLowerDownRight ?? 0);
      const pitchDeg = Math.abs(f.head.pitch * RAD_TO_DEG);
      if (jaw > maxJaw) maxJaw = jaw;
      if (smile > maxSmile) maxSmile = smile;
      if (lower > maxLowerDown) maxLowerDown = lower;
      if (pitchDeg > maxPitchAbsDeg) maxPitchAbsDeg = pitchDeg;
      if (t === startTick + 11) {
        jawAtMark = jaw;
        funnelAtMark = f.shapes.mouthFunnel ?? 0;
      }
      if (t >= startTick + 24) {
        if (jaw > maxJawLate) maxJawLate = jaw;
      }
    }

    expect(maxJaw).toBeLessThanOrEqual(0.03);
    expect(maxSmile).toBeLessThanOrEqual(0.2);
    expect(maxLowerDown).toBeLessThanOrEqual(0.02);
    expect(jawAtMark).toBeLessThanOrEqual(0.03);
    expect(funnelAtMark).toBeLessThanOrEqual(0.02);
    expect(maxJawLate).toBeLessThanOrEqual(0.02);
    expect(maxPitchAbsDeg).toBeLessThan(1.5);
  });

  it("sanity: raw D2.r04 sidecar currently parses as a LaughSound (confirming the cause)", () => {
    const rawSidecar = JSON.parse(readFileSync("public/audio/opus/voice/D2.r04.json", "utf8"));
    const perf = readPerformance(JSON.parse(readFileSync("public/faces/D2.r04.json", "utf8")));
    expect(perf).not.toBeNull();
    expect(rawSidecar.kind).toBe("cue");
    expect(readLaughSound(rawSidecar)).not.toBeNull();
  });

  it("B4683: under D2.r04 with body.laugh true, LAUGH_MIX_BY_MAN is applied on no tick and jawOpen stays <= D2.r04.json track max", () => {
    const perf = readPerformance(JSON.parse(readFileSync("public/faces/D2.r04.json", "utf8")));
    expect(perf).not.toBeNull();
    let maxTrackJaw = 0;
    for (let f = 0; f < perf!.frames; f++) {
      const v = valuesAt(perf!, f);
      if ((v.jawOpen ?? 0) > maxTrackJaw) maxTrackJaw = v.jawOpen ?? 0;
    }

    const startTick = 19695;
    const endTick = 19739;
    const world = worldForD2r04(startTick, endTick);
    const body = { laugh: { since: startTick + 1, until: startTick + 97, open: 0.25 } };

    for (let t = startTick; t < endTick; t++) {
      const { adds } = addsAt(world, "Vince", t, config, body, undefined, null);
      expect(adds.jawOpen ?? 0, `tick ${t}: no LAUGH_MIX jawOpen on breath row`).toBe(0);
      expect(adds.mouthSmileLeft ?? 0, `tick ${t}: no LAUGH_MIX mouthSmileLeft on breath row`).toBe(0);
      expect(adds.eyeSquintLeft ?? 0, `tick ${t}: no LAUGH_MIX eyeSquintLeft on breath row`).toBe(0);
      expect(adds.cheekSquintLeft ?? 0, `tick ${t}: no LAUGH_MIX cheekSquintLeft on breath row`).toBe(0);

      const fWithPerf = faceAt({ man: "Vince", world, tick: t, config, performance: perf, body });
      expect(fWithPerf.shapes.jawOpen ?? 0, `tick ${t}: jawOpen with perf <= D2.r04 track max`).toBeLessThanOrEqual(maxTrackJaw + 1e-6);

      const fWithoutPerf = faceAt({ man: "Vince", world, tick: t, config, performance: null, body });
      expect(fWithoutPerf.shapes.jawOpen ?? 0, `tick ${t}: jawOpen without perf <= D2.r04 track max`).toBeLessThanOrEqual(maxTrackJaw + 1e-6);
    }
  });

  it("B4683: a laugh with no sounding row still lays the closed-mouth smile mix and head shake as today", () => {
    const startTick = 19695;
    const silentWorld = {
      ...worldForD2r04(startTick, startTick + 44),
      talk: { speaking: [] },
    } as unknown as FaceWorld;
    const body = { laugh: { since: startTick + 1, until: startTick + 97, open: 0.25 } };

    const midTick = startTick + 40;
    const { adds, headYaw } = addsAt(silentWorld, "Vince", midTick, config, body, undefined, null);
    expect(adds.mouthSmileLeft ?? 0).toBeGreaterThan(0.3);
    expect(adds.cheekSquintLeft ?? 0).toBeGreaterThan(0.2);
    expect(adds.jawOpen ?? 0).toBe(0);
    expect(Math.abs(headYaw)).toBeGreaterThan(0.001);
  });

  it("B4761 (2): D2.r04 is a closed-mouth nose breath on every frame (jawOpen <= 0.03, no lip-parting shape or viseme > 0.02, noseSneer <= 0.15)", () => {
    const perf = readPerformance(JSON.parse(readFileSync("public/faces/D2.r04.json", "utf8")));
    expect(perf).not.toBeNull();
    const lipShapes = [
      "mouthFunnel",
      "mouthPucker",
      "mouthUpperUpLeft",
      "mouthUpperUpRight",
      "mouthLowerDownLeft",
      "mouthLowerDownRight",
    ];
    let maxJaw = 0;
    let maxJawFrame = -1;
    let maxLip = 0;
    let maxLipShape = "";
    let maxLipFrame = -1;
    let maxViseme = 0;
    let maxNose = 0;
    for (let f = 0; f < perf!.frames; f++) {
      const v = valuesAt(perf!, f);
      const jaw = v.jawOpen ?? 0;
      if (jaw > maxJaw) { maxJaw = jaw; maxJawFrame = f; }
      for (const s of lipShapes) {
        const val = v[s] ?? 0;
        if (val > maxLip) { maxLip = val; maxLipShape = s; maxLipFrame = f; }
      }
      for (const [k, val] of Object.entries(v)) {
        if (k.startsWith("viseme_") && val > maxViseme) maxViseme = val;
      }
      const nose = Math.max(v.noseSneerLeft ?? 0, v.noseSneerRight ?? 0);
      if (nose > maxNose) maxNose = nose;
    }
    console.log(
      `MEASURED B4761 (2) D2.r04.json: maxJaw=${maxJaw.toFixed(3)}@f${maxJawFrame}, maxLip=${maxLip.toFixed(3)}(${maxLipShape})@f${maxLipFrame}, maxViseme=${maxViseme.toFixed(3)}, maxNose=${maxNose.toFixed(3)}`,
    );
    expect(maxJaw, `D2.r04 max jawOpen ${maxJaw.toFixed(3)} at f${maxJawFrame}`).toBeLessThanOrEqual(0.03);
    expect(maxLip, `D2.r04 max lip-parting ${maxLipShape}=${maxLip.toFixed(3)} at f${maxLipFrame}`).toBeLessThanOrEqual(0.02);
    expect(maxViseme, `D2.r04 max viseme ${maxViseme.toFixed(3)}`).toBeLessThanOrEqual(0.02);
    expect(maxNose, `D2.r04 max noseSneer ${maxNose.toFixed(3)}`).toBeGreaterThan(0);
    expect(maxNose, `D2.r04 max noseSneer ${maxNose.toFixed(3)}`).toBeLessThanOrEqual(0.15);

    const wordless = JSON.parse(readFileSync("pipeline/faces/wordless.json", "utf8"));
    const findKind = (text: string) => {
      const low = text.toLowerCase();
      return (wordless.kinds.find((k: { words: string[] }) => k.words.some((w: string) => low.includes(w))) || wordless.fallback).kind;
    };
    expect(findKind("one breath out through the nose")).toBe("nose_breath");
    expect(findKind("a quiet exhale through the nose")).toBe("nose_breath");
    expect(findKind("a short laugh through the nose")).toBe("laugh");
    expect(findKind("a long tired sigh")).toBe("sigh");
  });
});
