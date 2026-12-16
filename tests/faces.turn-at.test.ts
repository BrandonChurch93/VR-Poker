// B3302: Post-bound head & shoulders turn helper (`turnAt`) matches `faceAt` without computing lids, shapes, or breath.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { startNight } from "../src/capture/worldtake";
import { faceAt, readPerformance, turnAt, type FaceInput } from "../src/faces/index";

const loadLine = (id: string) => readPerformance(JSON.parse(readFileSync(resolve("public/faces", `${id}.json`), "utf8")));

describe("B3302: turnAt post-bound head & shoulders helper", () => {
  for (const stepped of [true, false]) it(`short takes keep only nods and lifts already under way, stepped=${stepped}`, () => {
    const { world } = startNight({ preset: "night.later", seed: 1987 }).engine;
    const m = world.men.Donnie;
    const row = loadLine("B8.06")!;
    const nod = row.accents.find(a => a.kind === "nod" && a.frame === 119)!;
    expect(nod.rise).toBe(5);
    // In the grab the row runs [1084,1192). The next rise would begin
    // at 1198, six ticks too late. Its first stepped sample is at 1200.
    const read = (end: number, tick: number, performance: typeof row) => {
      Object.assign(m, { lineId: tick < end ? row.id : null, lastLineId: row.id, lineSince: 1084, lineUntil: end });
      const input: FaceInput = { man: "Donnie", world, tick, config, stepped, performance, lastPerformance: performance };
      const face = faceAt(input);
      const turn = turnAt(input);
      expect(turn.head).toEqual(face.head);
      expect(turn.shoulders).toEqual(face.shoulders);
      return face.head.pitch;
    };
    const plain = { ...row, accents: [] };
    for (const tick of [1200, 1201, 1202, 1203]) {
      expect(read(1192, tick, row)).toBe(read(1192, tick, plain));
    }
    for (const kind of ["nod", "lift"] as const) {
      const accent = { ...row, accents: [{ ...nod, kind }] };
      // The rise begins at 1198. Ending right there must not trigger it.
      expect(read(1198, 1200, accent)).toBe(read(1198, 1200, plain));
      const live = read(1230, 1204, accent) - read(1230, 1204, plain);
      expect(kind === "nod" ? live : -live).toBeGreaterThan(0);
      expect(read(1202, 1204, accent) - read(1202, 1204, plain)).toBeCloseTo(live, 12);
    }
  });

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
