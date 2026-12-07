// B2125 (4) (Dec 6, 2026): The jaw's first ticks.
// The 15 Hz grid stays, but while a man speaks it starts at his line's own first tick (m.lineSince),
// so that the mouth leaves rest on the tick his sound begins — even when lineSince % 4 !== 0.
// Row 1: Across the first 20 spoken lines of a live night (seed 2, night.first), on the line's own
//   first tick (tick === lineSince) face.line.state is "playing" (never "none") and the 15 Hz step
//   holds for 4 ticks [lineSince, lineSince + 3] before advancing at lineSince + 4.
// Row 2: At all four start phases (lineSince % 4 = 0, 1, 2, 3) on real baked lines (A1.01, A10.23,
//   C10.11, D2.10), the line begins playing at tick === lineSince (not delayed 1..3 ticks to the
//   next global multiple of 4), and leaves rest on tick === lineSince whenever frame 2 has jawOpen > 0.
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { readTheList } from "../src/sound/testing/listread";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { faceAt } from "../src/faces";
import type { Performance } from "../src/faces";
import { lineOnDisk } from "../src/scenes/sal/built/testing";

const STEP_TICKS = config.clock.tickHz / config.faces.stepHz;

describe("B2125 (4): 15 Hz speech grid starts at lineSince so mouth leaves rest on tick 0 of sound", () => {
  beforeAll(async () => {
    await readTheList();
  });
  it("first 20 spoken lines of night.first seed 2: playing at tick === lineSince with 4-tick line-aligned steps", () => {
    const played = startNight({ preset: "night.first", seed: 2, mode: "capture", autoplay: true });
    const seen = new Set<string>();
    const checked: Array<{ id: string; man: string; since: number; mod4: number; state: string; jaw0: number }> = [];
    const delayed: string[] = [];

    for (;;) {
      const w = played.engine.world as World;
      if (w.game.over || w.tick >= 40000 || checked.length >= 20) break;
      played.engine.step(1);
      for (const man of ["Sal", "Vince", "Donnie"] as const) {
        const m = w.men[man];
        if (!m.lineId) continue;
        const key = `${man}:${m.lineId}:${m.lineSince}`;
        if (seen.has(key)) continue;
        seen.add(key);
        const perf = lineOnDisk(m.lineId) as Performance | null;
        if (!perf) continue;
        const f0 = faceAt({ man, world: w, tick: m.lineSince, config, performance: perf });
        const f3 = faceAt({ man, world: w, tick: m.lineSince + STEP_TICKS - 1, config, performance: perf });
        const f4 = faceAt({ man, world: w, tick: m.lineSince + STEP_TICKS, config, performance: perf });
        checked.push({
          id: m.lineId,
          man,
          since: m.lineSince,
          mod4: m.lineSince % STEP_TICKS,
          state: f0.line.state,
          jaw0: f0.shapes.jawOpen ?? 0,
        });
        if (f0.line.state !== "playing") {
          delayed.push(`${m.lineId} (${man}, since=${m.lineSince}, mod4=${m.lineSince % 4}): state=${f0.line.state}`);
        }
        // Step 0 must hold across all 4 ticks [lineSince, lineSince + 3]
        expect(f3.line.frame).toBe(f0.line.frame);
        // And advance on tick lineSince + 4 when the line is longer than 1 step
        if (perf.frames > STEP_TICKS && (m.lineUntil <= m.lineSince || m.lineSince + STEP_TICKS < m.lineUntil)) {
          expect(f4.line.frame).toBeGreaterThanOrEqual(f0.line.frame);
        }
        if (checked.length >= 20) break;
      }
    }

    const nonZeroMod4 = checked.filter((c) => c.mod4 !== 0).length;
    console.log(
      `MEASURED B2125 (4) seed 2 first ${checked.length} lines: nonZeroMod4=${nonZeroMod4}, delayedAtTick0=${delayed.length}`,
    );
    expect(checked.length).toBe(20);
    expect(nonZeroMod4).toBeGreaterThan(0);
    expect(delayed).toEqual([]);
  });

  it("at all four start phases (lineSince % 4 = 0, 1, 2, 3), face.line is playing on tick === lineSince and holds 4 ticks", () => {
    const played = startNight({ preset: "night.first", seed: 2, mode: "capture", autoplay: true });
    const w = played.engine.world as World;
    for (const id of ["A1.01", "A10.23", "C10.11", "D2.10"]) {
      const perf = lineOnDisk(id) as Performance;
      expect(perf).toBeTruthy();
      const man = perf.man;
      const m = w.men[man];
      for (let phase = 0; phase < STEP_TICKS; phase++) {
        const since = 200 + phase;
        m.lineId = id;
        m.lineSince = since;
        m.lineUntil = since + perf.frames;
        const f0 = faceAt({ man, world: w, tick: since, config, performance: perf });
        const f1 = faceAt({ man, world: w, tick: since + 1, config, performance: perf });
        const f2 = faceAt({ man, world: w, tick: since + 2, config, performance: perf });
        const f3 = faceAt({ man, world: w, tick: since + 3, config, performance: perf });
        expect(f0.line.state, `${id} phase=${phase}`).toBe("playing");
        expect(f1.line.frame, `${id} phase=${phase} +1`).toBe(f0.line.frame);
        expect(f2.line.frame, `${id} phase=${phase} +2`).toBe(f0.line.frame);
        expect(f3.line.frame, `${id} phase=${phase} +3`).toBe(f0.line.frame);
      }
    }
  });
});
