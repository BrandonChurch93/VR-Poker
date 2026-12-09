// B3302: Post-bound head & shoulders turn helper (`turnAt`) matches `faceAt` without computing lids, shapes, or breath.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { startNight } from "../src/capture/worldtake";
import { faceAt, readPerformance, turnAt, type FaceInput } from "../src/faces/index";

const loadLine = (id: string) => readPerformance(JSON.parse(readFileSync(resolve("public/faces", `${id}.json`), "utf8")));

describe("B3302: turnAt post-bound head & shoulders helper", () => {
  it("matches faceAt head and shoulders to 1e-12 rad across all three men, seats, spoken lines, and laughs", () => {
    const night = startNight({ preset: "night.first", seed: 1988, mode: "capture", autoplay: true });
    const salLine = loadLine("D2.10");
    const vinceLine = loadLine("C6.21");
    const men: readonly FaceInput["man"][] = ["Sal", "Vince", "Donnie"];

    const seats: readonly (FaceInput["seat"] | undefined)[] = [
      undefined,
      { eyes: [0.0, 1.32, -0.68], forward: [0, 0, 1], up: [0, 1, 0] },
      { eyes: [-0.85, 1.30, 0.10], forward: [0.85, -0.22, 0.48], up: [0, 1, 0] },
      { eyes: [0.85, 1.30, 0.10], forward: [-0.85, -0.18, 0.49], up: [0, 1, 0] },
    ];

    for (const stepIdx of [0, 12, 45, 120, 248, 360]) {
      night.engine.step(stepIdx === 0 ? 4 : 40);
      const world = night.engine.world;
      const tick = world.tick;
      for (const man of men) {
        const perf = man === "Sal" ? salLine : man === "Vince" ? vinceLine : null;
        for (const seat of seats) {
          const input: FaceInput = {
            man,
            world,
            tick,
            config,
            performance: perf,
            seat,
            body: man === "Sal" ? { laugh: { since: tick - 20, until: tick + 40, open: 0.6 } } : { smile: 0.4 },
          };
          const full = faceAt(input);
          const turn = turnAt(input);
          expect(Math.abs(turn.head.yaw - full.head.yaw), `${man} t=${tick} head.yaw`).toBeLessThan(1e-12);
          expect(Math.abs(turn.head.pitch - full.head.pitch), `${man} t=${tick} head.pitch`).toBeLessThan(1e-12);
          expect(turn.head.roll).toBe(0);
          expect(Math.abs(turn.shoulders.yaw - full.shoulders.yaw), `${man} t=${tick} shoulders.yaw`).toBeLessThan(1e-12);
        }
      }
    }
  });

  it("fast-paths appliedLook with headPitch and matches faceAt", () => {
    const night = startNight({ preset: "night.first", seed: 2, mode: "capture", autoplay: true });
    night.engine.step(20);
    const input: FaceInput = {
      man: "Vince",
      world: night.engine.world,
      tick: night.engine.world.tick,
      config,
      seat: { eyes: [-0.8, 1.3, 0.1], forward: [0.9, 0, 0.4], up: [0, 1, 0] },
      appliedLook: { headYaw: 0.18, headPitch: -0.07, shouldersYaw: 0.05 },
    };
    const full = faceAt(input);
    const turn = turnAt(input);
    expect(turn.head).toEqual(full.head);
    expect(turn.shoulders).toEqual(full.shoulders);
  });
});
