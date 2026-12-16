// A HAND THAT CLOSES IN THE STANDING BOWL OF PEANUTS TAKES NO THING (the lead's B2858, 4).
//
// MEASURED before this by the table's builder (tests/table.peanut.test.ts on agent/blender-table 9e21e6fd): the
// bowl standing on the side table, the right hand's clay grip point 30 mm over its middle, closing by a pinch and
// by a fist at six turns of the wrist (the grip point is the table's: src/scenes/table/queries.ts, gripPointOf): 12 of 12 take the bowl (grip "fist") on the closing tick, so the hand is
// not empty and the table makes no peanut.
//
// HELD HERE, the same twelve closings in a night: with the grip point in the bowl's opening (within IN_BOWL_M of
// its axis, from its underside to OVER_BOWL_M over its top: the table's own numbers, src/scenes/table/peanut.ts,
// PEANUT.inBowlM and overBowlM) the hand holds nothing, or the peanut the table makes there, on the closing tick
// and on each of the HOLD ticks after, never the bowl nor any other thing, and the bowl moves 0.0 mm; with
// the grip point OUT_M from the axis, over the wall and outside the opening, each closing that took the bowl
// before this still takes it.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Inputs, InputSource, Quat, Vec3, World } from "../src/core/world";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { gripPointOf } from "../src/scenes/table";
import { readTheList } from "../src/sound/testing/listread";

const SEED = 1987;
/** Ticks the hand stays closed where it closed. */
const HOLD = 40;
/** The grip point outside the opening: this far from the bowl's axis, metres (the opening is 0.06, the wall 0.064). */
const OUT_M = 0.08;
/**
 * Of the twelve closings from outside, those that take the bowl. While the bowl was the whole hand's (the generic
 * fist) they were the two whose palm faces the wall, "pinch, x +90" and "fist, x +90". The bowl is held by its rim
 * between the pads now (the lead's B8045; tests/hands.bowl-rim.test.ts), so it is taken, as every thing of the pads
 * is, where the pinch point is within the hands' reach of it: MEASURED Dec 16, 2026, ten of the twelve, the two
 * of before among them; at x -90 the pinch point is past that reach and nothing is taken.
 */
const OUTSIDE_TOOK: string[] = ["pinch, no turn", "pinch, z 180", "pinch, z +90", "pinch, z -90", "pinch, x +90", "fist, no turn", "fist, z 180", "fist, z +90", "fist, z -90", "fist, x +90"];

const s2 = Math.SQRT1_2;
const TURNS: [string, Quat][] = [["no turn", [0, 0, 0, 1]], ["z 180", [0, 0, 1, 0]], ["z +90", [0, 0, s2, s2]], ["z -90", [0, 0, -s2, s2]], ["x +90", [s2, 0, 0, s2]], ["x -90", [-s2, 0, 0, s2]]];

/** One night: the right hand's grip point is led to `off` from the bowl's middle and closes there. What it held, and when. */
const closes = (mode: "pinch" | "fist", q: Quat, off: Vec3) => {
  const night = startNight({ preset: "night.later", seed: SEED });
  const world = night.engine.world;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  let n = 0;
  let from = -1;
  let to: Vec3 = [0, 0, 0];
  let wrist: Vec3 | null = null;
  const LEAD = 45;
  const source = {
    name: "scripted",
    gripBlend: 1,
    at(tick: number, w: Readonly<World>): Inputs {
      const inputs = (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w);
      if (from >= 0) {
        const k = n - from;
        if (wrist === null) wrist = [...inputs.hands.right.wrist.p] as Vec3;
        // the grip point goes to its place from 0.2 m over it, no more than 30 mm a tick
        const gp = gripPointOf({ p: wrist, q });
        const want: Vec3 = [to[0], to[1] + 0.2 * Math.max(0, 1 - k / 35), to[2]];
        const d: Vec3 = [want[0] - gp[0], want[1] - gp[1], want[2] - gp[2]];
        const step = Math.min(1, 0.03 / Math.max(Math.hypot(d[0], d[1], d[2]), 1e-9));
        wrist = [wrist[0] + d[0] * step, wrist[1] + d[1] * step, wrist[2] + d[2] * step];
        const shut = k >= LEAD;
        inputs.hands.right = { tracked: true, wrist: { p: wrist, q }, pinch: mode === "pinch" && shut ? 1 : 0, curl: mode === "fist" && shut ? [0.9, 0.9, 0.9, 0.9, 0.9] : [0, 0, 0, 0, 0], joints: null };
      }
      n++;
      return inputs;
    },
  } as unknown as InputSource;
  night.setSource(source);
  night.engine.step(30);
  const bowl = world.things.list.find((t) => t.kind === "peanut_bowl")!;
  const stood: Vec3 = [...bowl.p] as Vec3;
  to = [bowl.p[0] + off[0], bowl.p[1] + off[1], bowl.p[2] + off[2]];
  from = n;
  let heldAt = -1;
  let held = "";
  let gap = -1;
  for (let i = 0; i < LEAD + HOLD; i++) {
    night.engine.step(1);
    if (i === LEAD - 1) {
      const gp = gripPointOf(world.hands.right.wrist);
      gap = Math.hypot(gp[0] - to[0], gp[1] - to[1], gp[2] - to[2]);
    }
    if (heldAt < 0 && world.hands.right.holds !== null) {
      heldAt = i - LEAD;
      held = world.hands.right.holds;
    }
  }
  const moved = Math.hypot(bowl.p[0] - stood[0], bowl.p[1] - stood[1], bowl.p[2] - stood[2]);
  return { held, heldAt, gap, moved, where: bowl.where };
};

/** The speeds a hand comes down the bowl's axis at, mm a tick: 36.7 is the top step of a wrist's reach (2.2 m/s). */
const DOWN_MM = [5, 15, 30, 36.7];
/**
 * One night: the right hand's grip point comes down the bowl's axis at `mmTick` a tick from 0.3 m over its middle
 * to 30 mm over it and closes on tick `closeAt` of the way (never, under 0). The first tick on which the table
 * reads the point in the opening (this tick's clay wrist, the one the table makes its peanut by; a bowl in a hand
 * has no opening, so the open hand's way gives that tick) and the tick the bowl was taken, if it was.
 */
const comesDown = (mmTick: number, closeAt: number, mode: "pinch" | "fist") => {
  const night = startNight({ preset: "night.later", seed: SEED });
  const world = night.engine.world;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  const q: Quat = [0, 0, 0, 1];
  const g = gripPointOf({ p: [0, 0, 0], q });
  let n = 0;
  let from = -1;
  let top: Vec3 = [0, 0, 0];
  const source = {
    name: "scripted",
    gripBlend: 1,
    at(tick: number, w: Readonly<World>): Inputs {
      const inputs = (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w);
      if (from >= 0) {
        const k = n - from;
        const y = Math.max(top[1] - 0.27, top[1] - (Math.max(0, k - 20) * mmTick) / 1000);
        const shut = closeAt >= 0 && k >= closeAt;
        inputs.hands.right = { tracked: true, wrist: { p: [top[0] - g[0], y - g[1], top[2] - g[2]], q }, pinch: mode === "pinch" && shut ? 1 : 0, curl: mode === "fist" && shut ? [0.9, 0.9, 0.9, 0.9, 0.9] : [0, 0, 0, 0, 0], joints: null };
      }
      n++;
      return inputs;
    },
  } as unknown as InputSource;
  night.setSource(source);
  night.engine.step(30);
  const bowl = world.things.list.find((t) => t.kind === "peanut_bowl")!;
  top = [bowl.p[0], bowl.p[1] + 0.3, bowl.p[2]];
  from = n;
  let firstIn = -1;
  let tookAt = -1;
  const ticks = 20 + Math.ceil(270 / mmTick) + HOLD;
  for (let k = 0; k < ticks; k++) {
    night.engine.step(1);
    const inOpening = tablePort.openingAt!(world, world.hands.right.wrist, "right") !== null;
    if (inOpening && firstIn < 0) firstIn = k;
    if (tookAt < 0 && world.hands.right.holds === bowl.id) tookAt = k;
  }
  return { firstIn, tookAt };
};

describe("the standing bowl of peanuts", () => {
  it("a hand that closes with its grip point in the opening holds nothing; one that closes over the wall from outside takes the bowl as before", { timeout: 120_000 }, async () => {
    const read = await readTheList();
    console.log(`[bowl-opening] list read: ${read.said.split("\n")[0]}`);
    const inside: string[] = [];
    let peanuts = 0;
    const outside: string[] = [];
    for (const mode of ["pinch", "fist"] as const) {
      for (const [name, q] of TURNS) {
        const a = closes(mode, q, [0, 0.03, 0]);
        console.log(`[bowl-opening] in the opening, ${mode}, ${name}: holds ${a.held || "nothing"}${a.heldAt >= 0 ? ` from tick ${a.heldAt} of the closing` : ""}; the clay grip point ${(a.gap * 1000).toFixed(1)} mm from its place at the closing; the bowl moved ${(a.moved * 1000).toFixed(1)} mm`);
        // the bar (moved Dec 7, 2026, 3:21 PM MT, said to the lead beforehand): from "holds nothing" to "holds
        // nothing or the table's peanut, never the bowl nor any other thing". MEASURED by the table's builder on a
        // merge of this commit's parent with his peanut code (agent/blender-table 023d6dbf): 12 of 12 hold
        // `peanut.N` from tick 1 of the closing, which is the wanted thing; on a tree without his code they hold nothing.
        if (a.held !== "" && !a.held.startsWith("peanut.")) inside.push(`${mode}, ${name}: ${a.held}`);
        if (a.held.startsWith("peanut.")) peanuts++;
        // the bowl moves 0.0 mm (the lead's ruling, Dec 7, 2026, 3:35 PM MT): under 0.05 mm
        if (a.moved >= 0.00005) inside.push(`${mode}, ${name}: the bowl moved ${(a.moved * 1000).toFixed(1)} mm`);
        const b = closes(mode, q, [0, 0.03, OUT_M]);
        console.log(`[bowl-opening] outside, ${mode}, ${name}: holds ${b.held || "nothing"}${b.heldAt >= 0 ? ` from tick ${b.heldAt} of the closing` : ""}; the clay grip point ${(b.gap * 1000).toFixed(1)} mm from its place at the closing`);
        if (b.held === "peanut_bowl") outside.push(`${mode}, ${name}`);
      }
    }
    console.log(`[bowl-opening] in the opening: ${12 - inside.length} of 12 hold nothing or a peanut (${peanuts} a peanut) and leave the bowl where it stood; outside: ${outside.length} of 12 take the bowl (${outside.join("; ")})`);
    expect(inside, "closings in the opening that took the bowl or any thing but a peanut, or moved the bowl").toEqual([]);
    expect(outside, "closings from outside that take the bowl").toEqual(OUTSIDE_TOOK);
  });

  // THE ONE-TICK LAG (the lead's B2883 (1), B2910 (2)). The hands judge a hold from the clay wrist as it stood at
  // the end of the tick before; the table reads this tick's. MEASURED before the mend (Dec 7, 2026): a hand coming
  // down the bowl's axis that closes on the very tick the table first reads its grip point in the opening took
  // the bowl on that tick, 8 of 8 (5, 15, 30 and 36.7 mm a tick, pinch and fist), and a hand that closed 1, 2 or 3
  // ticks before that at 30 and 36.7 mm a tick took it on that tick too, 12 of 12. HELD: the opening is asked for
  // the wrist of the tick before AND for the source's wrist of this tick, and the bowl is held back if either is
  // in. A closing whose point is still over the opening when it takes the bowl takes it as any closing does.
  it("no closing takes the bowl on a tick on which the table reads the grip point in its opening, or after one", { timeout: 120_000 }, async () => {
    const read = await readTheList();
    console.log(`[bowl-opening] list read: ${read.said.split("\n")[0]}`);
    const wrong: string[] = [];
    let closings = 0;
    let before = 0;
    for (const v of DOWN_MM) {
      const enters = comesDown(v, -1, "pinch").firstIn;
      expect(enters, `${v} mm a tick: the open hand's grip point comes into the opening`).toBeGreaterThan(0);
      for (const mode of ["pinch", "fist"] as const) {
        const out: string[] = [];
        for (let d = -3; d <= 3; d++) {
          const c = comesDown(v, enters + d, mode);
          closings++;
          out.push(`${d}: ${c.tookAt < 0 ? "no bowl" : `the bowl on tick ${c.tookAt - enters}`}`);
          // (the open hand's way and this one are the same way, tick for tick, until a thing is taken)
          if (c.tookAt >= enters) wrong.push(`${v} mm a tick, ${mode}, closed on tick ${d}: the bowl taken on tick ${c.tookAt - enters}`);
          if (c.tookAt >= 0 && c.tookAt < enters) before++;
        }
        console.log(`[bowl-opening] down the axis at ${v} mm a tick, ${mode}, closing on tick (0 = the first tick the table reads the point in the opening): ${out.join("; ")}`);
      }
    }
    console.log(`[bowl-opening] ${closings} closings on the way down: ${wrong.length} take the bowl on or after the tick the table reads the point in the opening; ${before} take it before that tick, over the opening`);
    expect(wrong, "closings that took the bowl with the grip point in the opening as the table reads it").toEqual([]);
  });
});
