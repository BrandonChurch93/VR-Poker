// THE HOLD LETS GO OF A THING THE TABLE HAS TAKEN FROM THE HAND (the lead's B5573 (1)).
//
// The table alone says where a thing is. A hand whose hold was whole and whose thing the table has since moved from
// the hand (the thing's `where` no longer "hand": the pot's piece at the pot's push, the first table's 8:24 PM mail)
// reads null in the hands' slice on the next tick, whoever drives the hand. The one line is in src/hands/system.ts,
// beside the other let-gos; the bars are pipeline/look/bench/hands_tools/camera_script/LETGO_B5573.md, written first.
//
// THE ONE CASE THIS TOUCHES FOR A MOUSE AND A CONTROLLER (B5378 (4), kept): a mouse's, a controller's and a tracked
// hand's hold are not changed but in this one case: a hold that was whole, whose thing the table has since taken from
// the hand while the button stays down or the hand stays shut. Before the line the hands' slice went on naming the
// thing; with it the hold reads null on the next tick. What a tracked hand does stays UNKNOWN (B5363): no row here is
// driven by tracked joints.
//
// THE ROWS, each on the hands' own bench (the stand-in table), a set of keys taken off the felt. On tick N the row
// itself moves the keys from the hand as a table does it (heldBy null, where "air"); the source is not told.
//   (T1) a scripted hand that goes on naming its hold: null on tick N + 1
//   (T2) a mouse's hand, the button held down: null on tick N + 1
//   (T3) a hand that names nothing and stays shut (fingers only, as a controller's input reaches the system): null on
//        tick N + 1
//   (T4) a hold that is not yet whole (its blend under 1 at the end of tick N): the same move does not end it
// What the hand does after N + 1 is printed and is no bar in (T1) to (T4).
//
// NO HOLD BACK TO A NAME WHOSE HOLD THE TABLE ENDED (the lead's B5622 (1)). With the one line alone a source that
// goes on naming the thing was given it again on N + 2, out of the air (MEASURED: (T1)'s print, 60 of 60 ticks; on
// the merge's tree the pot's piece held on 239 of 240 ticks and never landed). The rule: the hands' system gives no
// hold back to a name whose hold the table ended until the source has named null or another thing once. It reads a
// source that names; a source that names nothing is not read by it.
//   (T5) a scripted hand that goes on naming: not taken again on any of the ticks after N + 1, and the keys land
//        (held by no hand, where "table")
//   (T6) once the source has named null on one tick (N + 2), the same name is given its hold again
//   (T7) the same with another thing named on that one tick
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import type { HandSide, Inputs, InputSource, World } from "../src/core/world";
import { handsBench, type Bench } from "../src/hands/bench";
import { mouseHands } from "../src/hands/sources/mouse";
import { scriptedHands } from "../src/hands/sources/scripted";

const SEED = 5;
const KEYS_AT: [number, number] = [0.2, 0.42];
/** A second set of keys for (T7), out of the hand's way. */
const OTHER_AT: [number, number] = [-0.3, 0.3];
const hz = config.clock.tickHz;
const SIDES: HandSide[] = ["left", "right"];
/** Ticks the hold has stood whole before the keys are moved from the hand. */
const WHOLE_TICKS = 12;
/** Ticks read after N + 1, printed only. */
const AFTER_TICKS = hz;

let KEYS = "";
const benchWithKeys = (): Bench => {
  const bench = handsBench({ seed: SEED });
  KEYS = bench.table.put(bench.world, "keys", KEYS_AT[0], KEYS_AT[1], {}, "You").id;
  return bench;
};
interface Read {
  /** The hand that held the keys, null if none came to hold them as the row asks. */
  side: HandSide | null;
  /** The tick the keys were moved from the hand. */
  n: number;
  /** The hold's blend at the end of tick N. */
  blend: number;
  /** The keys' `where` at the end of tick N, before the move. */
  whereWas: string;
  /** What the source's input named on tick N + 1 (undefined: it named nothing). */
  namedNext: string | null | undefined;
  /** The hands' slice on tick N + 1. */
  holdsNext: string | null;
  /** Of the ticks after N + 1, how many the hand holds the keys again, and the first of them (-1: none). */
  heldAfter: number;
  firstAgain: number;
  /** What the input named on N + 2, after `once` (if given) had its say. */
  namedSecond: string | null | undefined;
  /** The keys at the end of the ticks read: their `where`, and the hand that holds them (null: none). */
  whereEnd: string;
  heldByEnd: string | null;
}
/** Runs the source until the keys are held (whole for WHOLE_TICKS, or on the first tick held with the blend under 1), moves them from the hand, and reads the next ticks. */
/** `once`: what the input names on the one tick N + 2 in the place of what the source names there (null, or another thing's name); on every other tick the source's own input goes through untouched. */
const take = (bench: Bench, source: InputSource, whole: boolean, drive?: (world: World, i: number) => void, once?: { holds: string | null }): Read => {
  let last: Inputs | null = null;
  /** How many inputs the source has given since the keys were moved from the hand (-1: not yet moved). */
  let since = -1;
  const out: Read = { side: null, n: -1, blend: -1, whereWas: "", namedNext: undefined, holdsNext: null, heldAfter: 0, firstAgain: -1, namedSecond: undefined, whereEnd: "", heldByEnd: null };
  bench.engine.setSource({
    name: source.name,
    at: (tick, world) => {
      const inputs = source.at(tick, world);
      if (since >= 0) since++;
      // the second input after the move is tick N + 2's
      if (since === 2 && out.side !== null) {
        if (once) inputs.hands[out.side] = { ...inputs.hands[out.side], holds: once.holds };
        out.namedSecond = inputs.hands[out.side].holds;
      }
      return (last = inputs);
    },
  });
  let wholeFor = 0;
  let world = bench.world;
  for (let i = 0; i < 10 * hz && out.side === null; i++) {
    world = bench.tick();
    drive?.(world, i);
    const side = SIDES.find((s) => world.hands[s].holds === KEYS) ?? null;
    if (side === null) {
      wholeFor = 0;
      continue;
    }
    const blend = world.hands[side].gripBlend;
    wholeFor = blend >= 1 ? wholeFor + 1 : 0;
    if (whole ? wholeFor >= WHOLE_TICKS : blend < 1) out.side = side;
  }
  if (out.side === null) return out;
  const side = out.side;
  const keys = world.things.list.find((t) => t.id === KEYS)!;
  out.n = world.tick;
  out.blend = world.hands[side].gripBlend;
  out.whereWas = keys.where;
  // the table takes the thing from the hand
  keys.heldBy = null;
  keys.where = "air";
  since = 0;
  world = bench.tick();
  drive?.(world, -1);
  out.namedNext = last!.hands[side].holds;
  out.holdsNext = world.hands[side].holds;
  for (let i = 0; i < AFTER_TICKS; i++) {
    world = bench.tick();
    drive?.(world, -1);
    if (world.hands[side].holds === KEYS) {
      out.heldAfter++;
      if (out.firstAgain < 0) out.firstAgain = world.tick;
    }
  }
  const end = world.things.list.find((t) => t.id === KEYS)!;
  out.whereEnd = end.where;
  out.heldByEnd = end.heldBy;
  return out;
};
const say = (name: string, r: Read) =>
  console.log(
    `[letgo-taken] ${name}: hand ${r.side}, moved from the hand on tick N = ${r.n} (blend ${r.blend}, where "${r.whereWas}" before the move); on N + 1 the input names ${r.namedNext === undefined ? "nothing" : JSON.stringify(r.namedNext)} and the hands' slice holds ${JSON.stringify(r.holdsNext)}; in the ${AFTER_TICKS} ticks after, the hand holds the keys again on ${r.heldAfter}${r.firstAgain >= 0 ? `, first on tick ${r.firstAgain} (N + ${r.firstAgain - r.n})` : ""}; on N + 2 the input names ${r.namedSecond === undefined ? "nothing" : JSON.stringify(r.namedSecond)}; at the end the keys are where "${r.whereEnd}", held by ${JSON.stringify(r.heldByEnd)}`,
  );
const SCRIPT = [
  { do: "take", hand: "right", thing: "" },
  { do: "show", hand: "right", seconds: 3 },
] as const;
const scriptFor = (bench: Bench, fingersOnly: boolean): InputSource =>
  scriptedHands(config, bench.table.port, bench.engine.ctx.random, [{ ...SCRIPT[0], thing: KEYS }, { ...SCRIPT[1] }], fingersOnly ? { fingersOnly: true } : undefined);
const mouseFor = (bench: Bench): { source: InputSource; drive: (world: World, i: number) => void } => {
  bench.world.ui.screen = "seated";
  const mouse = mouseHands(config, bench.table.port);
  let x = 0;
  let y = -0.2;
  // the pointer glides to the keys in 0.4 s, rests 0.25 s, then the button goes down and stays down
  const n = Math.round(0.4 * hz);
  const drive = (world: World, i: number) => {
    if (i >= 0 && i < n) {
      const at = mouse.screenOf(bench.table.port.shape(world, KEYS)!.p)!;
      const u = (i + 1) / n;
      const e = u * u * (3 - 2 * u);
      x = x + (at[0] - x) * e;
      y = y + (at[1] - y) * e;
      mouse.push(world.tick, { type: "move", x, y });
    }
    if (i === n + Math.round(0.25 * hz)) mouse.push(world.tick, { type: "down" });
  };
  return { source: mouse, drive };
};

describe("the hold lets go of a thing the table has taken from the hand (ruling B5573 (1))", () => {
  it("(T1) a scripted hand that goes on naming a thing the table has moved from the hand reads null on the next tick", () => {
    const bench = benchWithKeys();
    const r = take(bench, scriptFor(bench, false), true);
    say("(T1) scripted, naming", r);
    expect(r.side, "the scripted hand came to hold the keys whole").not.toBeNull();
    expect(r.whereWas).toBe("hand");
    expect(r.namedNext, "the script goes on naming the keys on N + 1").toBe(KEYS);
    expect(r.holdsNext, "the hands' slice on N + 1").toBeNull();
  });

  it("(T2) a mouse's hand whose button stays down reads null on the next tick", () => {
    const bench = benchWithKeys();
    const m = mouseFor(bench);
    const r = take(bench, m.source, true, m.drive);
    say("(T2) mouse, button down", r);
    expect(r.side, "the mouse's hand came to hold the keys whole").not.toBeNull();
    expect(r.whereWas).toBe("hand");
    expect(r.holdsNext, "the hands' slice on N + 1").toBeNull();
  });

  it("(T3) a hand that names nothing and stays shut reads null on the next tick", () => {
    const bench = benchWithKeys();
    const r = take(bench, scriptFor(bench, true), true);
    say("(T3) fingers only, shut", r);
    expect(r.side, "the hand that names nothing came to hold the keys whole").not.toBeNull();
    expect(r.whereWas).toBe("hand");
    expect(r.namedNext, "the input names nothing on N + 1").toBeUndefined();
    expect(r.holdsNext, "the hands' slice on N + 1").toBeNull();
  });

  it("(T4) a hold that is not yet whole is not ended by the same move", () => {
    const bench = benchWithKeys();
    const r = take(bench, scriptFor(bench, false), false);
    say("(T4) scripted, not yet whole", r);
    expect(r.side, "the scripted hand came to hold the keys").not.toBeNull();
    expect(r.blend).toBeLessThan(1);
    expect(r.holdsNext, "the hands' slice on N + 1").toBe(KEYS);
  });
});

describe("no hold back to a name whose hold the table ended (ruling B5622 (1))", () => {
  it("(T5) a scripted hand that goes on naming the thing is not given it again, and the thing lands", () => {
    const bench = benchWithKeys();
    const r = take(bench, scriptFor(bench, false), true);
    say("(T5) scripted, naming on", r);
    expect(r.side, "the scripted hand came to hold the keys whole").not.toBeNull();
    expect(r.namedNext, "the script goes on naming the keys on N + 1").toBe(KEYS);
    expect(r.namedSecond, "and on N + 2").toBe(KEYS);
    expect(r.holdsNext, "the hands' slice on N + 1").toBeNull();
    expect(r.heldAfter, `ticks of the ${AFTER_TICKS} after N + 1 on which the hand holds the keys again`).toBe(0);
    expect(r.heldByEnd, "the keys are held by no hand at the end").toBeNull();
    expect(r.whereEnd, "the keys have landed").toBe("table");
  });

  it("(T6) once the source has named null on one tick, the same name is given its hold again", () => {
    const bench = benchWithKeys();
    const r = take(bench, scriptFor(bench, false), true, undefined, { holds: null });
    say("(T6) scripted, null named on N + 2", r);
    expect(r.side, "the scripted hand came to hold the keys whole").not.toBeNull();
    expect(r.holdsNext, "the hands' slice on N + 1").toBeNull();
    expect(r.namedSecond, "the input on N + 2").toBeNull();
    expect(r.firstAgain, "the first tick the hand holds the keys again").toBe(r.n + 3);
  });

  it("(T7) once the source has named another thing on one tick, the same name is given its hold again", () => {
    const bench = benchWithKeys();
    const other = bench.table.put(bench.world, "keys", OTHER_AT[0], OTHER_AT[1], {}, "You").id;
    const r = take(bench, scriptFor(bench, false), true, undefined, { holds: other });
    say("(T7) scripted, another thing named on N + 2", r);
    expect(r.side, "the scripted hand came to hold the keys whole").not.toBeNull();
    expect(r.holdsNext, "the hands' slice on N + 1").toBeNull();
    expect(r.namedSecond, "the input on N + 2").toBe(other);
    expect(r.firstAgain, "the first tick the hand holds the keys again").toBe(r.n + 3);
  });
});
