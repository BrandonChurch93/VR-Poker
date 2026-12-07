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
/** Of the twelve closings from outside, the two that took the bowl before this change (MEASURED: the turn that brings the palm to face the wall; at the other five the palm does not face it and nothing is taken): they still do. */
const OUTSIDE_TOOK: string[] = ["pinch, x +90", "fist, x +90"];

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
});
