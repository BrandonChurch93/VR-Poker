// Each generic grip: a scripted reach, grab, use and put-down, measured at every tick against hands.checks.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { clearances, handsBench, skinDepth, thumbFromSeat, underFelt } from "../src/hands/bench";
import { gripNameFor } from "../src/hands/grips";
import { scriptedHands, type ScriptStep } from "../src/hands/sources/scripted";
import { moreOf } from "../src/hands/system";

const checks = config.hands.checks;
const hz = config.clock.tickHz;

const run = (kind: string, from: [number, number], to: [number, number], hand: "left" | "right" = "right") => {
  const bench = handsBench({ seed: 11 });
  const thing = bench.table.put(bench.world, kind, from[0], from[1]);
  const script: ScriptStep[] = [
    { do: "take", hand, thing: thing.id },
    { do: "look", hand },
    { do: "put", hand, at: to },
    { do: "rest", hand },
  ];
  const source = scriptedHands(config, bench.table.port, createRandom(11), script);
  bench.engine.setSource(source);
  const seen = { deepest: -Infinity, thumb: 0, blendTicks: 0, grabbedAt: -1, hands: Infinity, head: Infinity, under: -Infinity, grip: "", held: 0, lagAfter: 0 };
  let ticks = 0;
  while (!source.idle() && ticks < 3000) {
    const world = bench.tick();
    ticks++;
    const h = world.hands[hand];
    if (h.holds !== null) {
      seen.held++;
      seen.grip = h.grip ?? "";
      if (seen.grabbedAt < 0) seen.grabbedAt = world.tick;
      if (h.gripBlend < 1) seen.blendTicks = world.tick - seen.grabbedAt + 1;
      seen.deepest = Math.max(seen.deepest, skinDepth(world, hand, bench.table));
      const t = thumbFromSeat(world, hand, bench.table);
      if (t !== null) seen.thumb = Math.max(seen.thumb, t);
    }
    const c = clearances(world);
    seen.hands = Math.min(seen.hands, c.hands);
    seen.head = Math.min(seen.head, c.head);
    seen.under = Math.max(seen.under, underFelt(world, bench.table));
  }
  for (let i = 0; i < 30; i++) bench.tick();
  seen.lagAfter = moreOf(bench.world)[hand].lag;
  return { bench, thing, seen, ticks, source };
};

describe("the generic grips, by scripted hands", () => {
  const cases: [string, string][] = [
    ["stack", "pinch"],
    ["dice", "pinch"],
    ["roll", "fist"],
    ["glass", "fist"],
  ];
  for (const [kind, grip] of cases) {
    it(`${kind}: reach, grab, use and put down with the ${grip} grip, every tick inside hands.checks`, () => {
      const to: [number, number] = [0.05, 0.2];
      const { bench, thing, seen, source } = run(kind, [0.2, 0.3], to);
      expect(source.skipped).toEqual([]);
      expect(gripNameFor(bench.table.port.shape(bench.world, thing.id)!)).toBe(grip);
      expect(seen.grip).toBe(grip);
      expect(config.hands.genericGrips).toContain(grip);
      expect(seen.held).toBeGreaterThan(30);
      // no fingertip deeper in the thing than the skin gives
      expect(seen.deepest * 1000).toBeLessThanOrEqual(checks.skinDeepMm);
      // the thumb on its seat once the grip is in
      expect(seen.thumb * 1000).toBeLessThanOrEqual(checks.thumbSeatMm);
      // the grip is in within blendInSeconds
      expect(seen.blendTicks).toBeLessThanOrEqual(Math.round(checks.blendInSeconds * hz));
      // put down where it was aimed, at rest on the felt, in nobody's hand
      const t = bench.world.things.list.find((x) => x.id === thing.id)!;
      expect(t.heldBy).toBeNull();
      expect(t.where).toBe("table");
      expect(Math.hypot(t.p[0] - to[0], t.p[2] - to[1]) * 1000).toBeLessThanOrEqual(checks.returnToleranceMm);
      // the clay hand never in the table, the hands and the head clear of each other, the clay hand back on the real one
      expect(seen.under * 1000).toBeLessThanOrEqual(0.001);
      expect(seen.hands).toBeGreaterThan(0);
      expect(seen.head).toBeGreaterThan(0);
      expect(seen.lagAfter * 1000).toBeLessThanOrEqual(checks.returnToleranceMm);
      console.log(kind, JSON.stringify(seen));
    });
  }
});
