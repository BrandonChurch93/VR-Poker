// A HAND REACHES LEVEL INTO THE BOWL OF PEANUTS (the lead's B3818 (2), Dec 8, 2026: "a hand led level from its
// rest into the bowl pushes the bowl off the side table and no peanut is made. That is how a player reaches
// for a peanut. Row red first, own commit: a hand of the hands' unit led level from rest into the bowl's
// opening, at 60 mm a tick and at the fastest hand speed your night rows use: the bowl ends on the side table
// within 20 mm of its place and peanut.0 is made").
//
// A night of the page's own systems (startNight, night.later, seed 1987), its hands the hands' unit's scripted
// source at rest, the right wrist steered by this file as a source's wrist is. The hand is open on the way, its
// fingers and its pinch closed for 40 ticks at the bowl, open on the way back. Three ways in:
//   - level, 60 mm a tick: the wrist goes straight up over its rest to the height that brings its grip point
//     20 mm over the bowl's middle (20 ticks, no step sideways), then level to the bowl at 60 mm a tick;
//   - level, 160 mm a tick: the same at the fastest hand speed the table's night rows use (the carries in a
//     night of tests/table.throwman.test.ts: 20, 40, 80 and 160 mm a tick);
//   - straight from its rest in 50 ticks: the way of the print that found it (tools/table-scratch/shop-three).
// MEASURED in Node; Headset: UNKNOWN.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Inputs, InputSource, Vec3, World } from "../src/core/world";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { gripPointOf } from "../src/scenes/table";
import { peanutsOf } from "../src/scenes/table/peanut";

/** The bowl ends this near its place, metres (the lead's B3818 (2)). */
const BOWL_STAYS_M = 0.02;
/** The grip point comes this far over the bowl's middle, metres. */
const OVER_MIDDLE_M = 0.02;
const CLOSED_TICKS = 40;
const far = (a: readonly number[], b: readonly number[]) => Math.sqrt((a[0]! - b[0]!) ** 2 + (a[1]! - b[1]!) ** 2 + (a[2]! - b[2]!) ** 2);
const f3 = (v: readonly number[]) => `(${v.map((x) => x.toFixed(3)).join(", ")})`;

type Way = { name: string; levelMmATick: number | null };
const WAYS: readonly Way[] = [
  { name: "level, 60 mm a tick", levelMmATick: 60 },
  { name: "level, 160 mm a tick", levelMmATick: 160 },
  { name: "straight from its rest in 50 ticks", levelMmATick: null },
];

const reach = (way: Way) => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world = night.engine.world;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  /** The wrist's places, one a tick from the tick the reach begins, and the ticks on which the hand is closed. */
  let places: Vec3[] = [];
  let closedFrom = -1;
  let n = 0;
  let from = -1;
  night.setSource({
    name: "scripted",
    gripBlend: 1,
    at(tick: number, w: Readonly<World>): Inputs {
      const inputs = (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w);
      const k = n - from;
      if (from >= 0 && k >= 0 && k < places.length) {
        const hand = inputs.hands.right;
        hand.wrist = { p: places[k]!, q: hand.wrist.q };
        if (k >= closedFrom && k < closedFrom + CLOSED_TICKS) {
          hand.curl = [1, 1, 1, 1, 1];
          hand.pinch = 1;
        }
      }
      n++;
      return inputs;
    },
  } as unknown as InputSource);
  night.engine.step(30);
  const bowl = world.things.list.find((t) => t.kind === "peanut_bowl")!;
  const home: Vec3 = [bowl.p[0], bowl.p[1], bowl.p[2]];
  const wrist = world.hands.right.wrist;
  const rest: Vec3 = [wrist.p[0], wrist.p[1], wrist.p[2]];
  const grip = gripPointOf(wrist);
  const to: Vec3 = [home[0] - (grip[0] - rest[0]), home[1] + OVER_MIDDLE_M - (grip[1] - rest[1]), home[2] - (grip[2] - rest[2])];
  const line = (a: Vec3, b: Vec3, ticks: number): Vec3[] => Array.from({ length: ticks }, (_, i) => [a[0] + ((b[0] - a[0]) * (i + 1)) / ticks, a[1] + ((b[1] - a[1]) * (i + 1)) / ticks, a[2] + ((b[2] - a[2]) * (i + 1)) / ticks] as Vec3);
  let inWay: Vec3[];
  if (way.levelMmATick === null) inWay = line(rest, to, 50);
  else {
    const over: Vec3 = [rest[0], to[1], rest[2]];
    const flat = Math.sqrt((to[0] - rest[0]) ** 2 + (to[2] - rest[2]) ** 2);
    inWay = [...line(rest, over, 20), ...line(over, to, Math.max(1, Math.ceil(flat / (way.levelMmATick / 1000))))];
  }
  const stay: Vec3[] = Array.from({ length: CLOSED_TICKS }, () => [to[0], to[1], to[2]] as Vec3);
  const back = [...inWay].reverse().slice(1);
  back.push([rest[0], rest[1], rest[2]]);
  places = [...inWay, ...stay, ...back];
  closedFrom = inWay.length;
  from = n;
  let bowlAtClosing: Vec3 = [0, 0, 0];
  let gripAtClosing: Vec3 = [0, 0, 0];
  let farthest = 0;
  for (let k = 0; k < places.length + 120; k++) {
    night.engine.step(1);
    farthest = Math.max(farthest, far(bowl.p, home));
    if (k === closedFrom) {
      bowlAtClosing = [bowl.p[0], bowl.p[1], bowl.p[2]];
      gripAtClosing = gripPointOf(world.hands.right.wrist);
    }
  }
  const made = peanutsOf(world.things).map((t) => t.id);
  return { home, rest, to, ticksIn: inWay.length, bowlAtClosing, gripAtClosing, farthest, end: [bowl.p[0], bowl.p[1], bowl.p[2]] as Vec3, where: bowl.where, off: far(bowl.p, home), made, madeCount: world.things.made.peanut ?? 0 };
};

describe("a hand reaches level into the bowl of peanuts (B3818, 2)", () => {
  it(`the right hand of the hands' unit led from its rest into the bowl's opening, level at 60 and at 160 mm a tick and straight in 50 ticks, and closed there: the bowl ends on the side table within ${BOWL_STAYS_M * 1000} mm of its place and peanut.0 is made`, () => {
    const got = WAYS.map((way) => ({ way, g: reach(way) }));
    console.log(
      `MEASURED a night of the page's own systems (night.later, seed 1987), the right hand at the hands' unit's rest ${f3(got[0]!.g.rest)}, the bowl at ${f3(got[0]!.g.home)}; the wrist steered so the grip point comes ${OVER_MIDDLE_M * 1000} mm over the bowl's middle, the hand closed ${CLOSED_TICKS} ticks there, opened and led back; 120 ticks more:\n` +
        got.map(({ way, g }) => `${way.name}: ${g.ticksIn} ticks in; on the tick the hand closes the grip point is at ${f3(g.gripAtClosing)} and the bowl at ${f3(g.bowlAtClosing)}; the bowl's farthest from its place ${(g.farthest * 1000).toFixed(0)} mm; it ends ${(g.off * 1000).toFixed(1)} mm from its place at ${f3(g.end)} where "${g.where}"; peanuts made ${g.madeCount}, in the room ${g.made.join(", ") || "none"}`).join("\n") +
        "\nHeadset: UNKNOWN.",
    );
    for (const { way, g } of got) {
      expect(g.where, `${way.name}: where the bowl ends`).toBe("table");
      expect(g.off, `${way.name}: the bowl ends this far from its place`).toBeLessThanOrEqual(BOWL_STAYS_M);
      expect(g.made, `${way.name}: the peanuts in the room`).toContain("peanut.0");
    }
  }, 60000);
});
