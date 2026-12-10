// A PIECE OF THE POT IN THE PLAYER'S HAND GOES BACK (the lead's B5542 (4), Dec 9, 2026; the script's B9: "The
// money always goes back where it was, so the game cannot be broken. The fun is in getting caught.").
// What was there (MEASURED Dec 9 on the line's code, night.first seed 2, the world alone, tool zz_potgrab,
// stills/table_builder_twenty b5484.3.potgrab.09c7bcdb.raw.txt): the player's hand takes a piece of the pot
// and nothing is told of it; let go, it falls where the hand is and lies there as the pot's (4,521 ticks at
// (0, 383) mm, 223 mm outside the betting line's ring) until the pot is pushed; kept, it leaves the hand by
// itself on the tick after pot_pushed, on a way, with nothing told.
// The bars, written as words before the build (the lead's B5542 (4) on my P1 to P8 of 6:05 PM):
//   P1. on the tick the player's hand takes a piece of the pot, one row in world.things.happened: what
//       "grabbed", the piece's id, on "pot"; none on any other tick it is held;
//   P2. he can take it; on his let go it goes back to the heap place it was taken from on the table's way,
//       no step over the table's first step of a thing that goes alone (STEPS.goFirstStepM), and it never
//       rests outside the ring as the pot's;
//   P3. no piece of the pot goes on a way while a hand holds it: if he still holds it when the pot is pushed,
//       the table ends the hold on one tick and tells it in one row (what "came_back", the piece's id, on
//       "pot"), and the way begins on the tick after;
//   P5. the table's dollars of every seat are the game's own at the hand's end.
// P4 (the nights of seeds 1, 2, 1987, 3 and 5 the same as before), P6 (the tick's cost) and P7 (the group) are
// read by tools and the group, not here. No browser, nothing rendered, no man built.
import { describe, expect, it } from "vitest";
import type { Thing, Vec3 } from "../src/core/world";
import { startNight } from "../src/capture/worldtake";
import { STEPS } from "../src/scenes/table/handsteps";
import { LINE } from "../src/scenes/table/layout";
import { dollarsWorth, moneyOf, potOf } from "../src/scenes/table/money";
import { carry, hold, release } from "../src/scenes/table/queries";

const SEATS = ["You", "Sal", "Vince", "Donnie"] as const;
/** The pot holds this many pieces or more, all at rest, when the hand takes one. */
const POT_MIN = 6;
/** Back at its place: nearer than this across the felt, metres. */
const BACK_M = 0.0005;
/** A step is over the bar by more than this, metres. */
const STEP_EPS_M = 0.000001;
/** How long he keeps it before he lets it go, ticks. */
const KEEP = 40;

const flat = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[2] - b[2]);
const far = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** The night of seed 2 played to the first tick the pot holds POT_MIN pieces at rest; the hand takes the piece nearest the seat. */
const taken = () => {
  const n = startNight({ preset: "night.first", seed: 2, mode: "capture", autoplay: true });
  const world = n.engine.world;
  const things = world.things;
  for (let i = 0; i < 100000 && !world.game.over; i++) {
    n.engine.step(1);
    const pot = potOf(things);
    if (pot.length < POT_MIN || pot.some((t) => t.where !== "table" || t.data.path === true || !t.asleep)) continue;
    if ((things.list as Thing[]).some((t) => t && t.kind === "keys" && t.data?.spot === "pot")) continue;
    const piece = pot.slice().sort((a, b) => b.p[2] - a.p[2] || (a.id < b.id ? -1 : 1))[0]!;
    const lay: Vec3 = [piece.p[0], piece.p[1], piece.p[2]];
    const grip = { p: [0, lay[1] + 0.15, 0.25] as Vec3, q: [0, 0, 0, 1] as [number, number, number, number] };
    const took = hold(things, piece.id, "right", grip);
    const told = things.happened.filter((h) => h.id === piece.id).map((h) => `${h.what} on ${h.on}`);
    return { n, world, things, piece, lay, grip, took, told, at: world.tick };
  }
  throw new Error("no pot of that many pieces at rest in the night");
};
const dollars = (things: Parameters<typeof moneyOf>[0]) => Object.fromEntries(SEATS.map((s) => [s, moneyOf(things, s).reduce((sum, t) => sum + dollarsWorth(t), 0)]));

describe("a piece of the pot in the player's hand goes back where it was (B5542, 4)", () => {
  it("night.first, seed 2, the world alone: taken, it is told once as grabbed on the pot; let go 40 ticks later, standing still, it goes back to the heap place it was taken from, no step over 50 mm, never at rest outside the ring; the seats' dollars are the game's at the hand's end", () => {
    const { n, world, things, piece, lay, grip, took, told, at } = taken();
    expect(took, "P2: he can take it").toBe(true);
    expect.soft(told, "P1: one row on the tick it is taken").toEqual(["grabbed on pot"]);
    const toldLater: string[] = [];
    const steps: string[] = [];
    const outside: string[] = [];
    let was: Vec3 = [piece.p[0], piece.p[1], piece.p[2]];
    let largest = 0;
    let letGo = -1, rest = -1, end: Record<string, number> | null = null;
    for (let i = 0; i < 100000 && !world.game.over && end === null; i++) {
      if (letGo < 0 && world.tick === at + KEEP) {
        release(things, piece.id, [0, 0, 0]);
        letGo = world.tick;
      }
      n.engine.step(1);
      const tick = world.tick;
      if (letGo < 0) carry(things, piece.id, "right", grip);
      for (const h of things.happened) if (h.id === piece.id && h.what === "grabbed") toldLater.push(`tick ${tick}: grabbed on ${h.on}`);
      if (letGo >= 0 && rest < 0) {
        const step = far(piece.p, was);
        if (step > largest) largest = step;
        if (step > STEPS.goFirstStepM + STEP_EPS_M) steps.push(`tick ${tick}: ${(step * 1000).toFixed(2)} mm`);
        if (piece.where === "table" && piece.asleep && piece.data.path !== true) rest = tick;
      }
      was = [piece.p[0], piece.p[1], piece.p[2]];
      if (letGo >= 0 && piece.data.spot === "pot" && piece.where === "table" && piece.asleep && piece.data.path !== true && Math.hypot(piece.p[0], piece.p[2]) > LINE.radius) {
        if (outside.length < 5) outside.push(`tick ${tick}: at rest as the pot's at (${(piece.p[0] * 1000).toFixed(1)}, ${(piece.p[2] * 1000).toFixed(1)}) mm`);
      }
      for (const h of world.game.happenings as { kind: string; dollarsAfter?: Record<string, number> }[]) if (h.kind === "hand_ended") end = h.dollarsAfter ?? {};
      if (rest >= 0 && rest === tick) {
        console.log(`POTHAND let go: taken on tick ${at} from (${(lay[0] * 1000).toFixed(1)}, ${(lay[2] * 1000).toFixed(1)}) mm, let go on ${letGo}, at rest on ${rest} at (${(piece.p[0] * 1000).toFixed(1)}, ${(piece.p[2] * 1000).toFixed(1)}) mm, ${(flat(piece.p, lay) * 1000).toFixed(2)} mm from its place; the largest step ${(largest * 1000).toFixed(2)} mm; spot ${String(piece.data.spot)}, owner ${String(piece.owner)}`);
        expect.soft(flat(piece.p, lay), "P2: at rest at the heap place it was taken from").toBeLessThan(BACK_M);
        expect(piece.data.spot, "P2: still the pot's").toBe("pot");
        expect(piece.owner, "P2: still no seat's").toBe(null);
      }
    }
    expect(letGo, "he let it go").toBeGreaterThan(0);
    expect(rest, "P2: it came to rest").toBeGreaterThan(0);
    expect.soft(toldLater, "P1: no row on any other tick").toEqual([]);
    expect.soft(steps, "P2: no step over the table's first step of a thing that goes alone").toEqual([]);
    expect.soft(outside, "P2: never at rest outside the ring as the pot's").toEqual([]);
    expect(end, "the hand ended").not.toBe(null);
    expect(dollars(things), "P5: the table's dollars of every seat are the game's at the hand's end").toEqual(end);
  });

  it("night.first, seed 2, the world alone: kept until the pot is pushed, the table ends the hold on one tick and tells it in one row, and the piece's way begins on the tick after; no piece of the pot is on a way while a hand holds it; the seats' dollars are the game's at the hand's end", () => {
    const { n, world, things, piece, grip, took, told, at } = taken();
    expect(took, "P2: he can take it").toBe(true);
    expect.soft(told, "P1: one row on the tick it is taken").toEqual(["grabbed on pot"]);
    const heldOnWay: string[] = [];
    let pushed = -1, ended = -1, endRows: string[] = [], onWayAtEnd = false, onWayAfter = false, end: Record<string, number> | null = null;
    for (let i = 0; i < 100000 && !world.game.over && end === null; i++) {
      n.engine.step(1);
      const tick = world.tick;
      for (const h of world.game.happenings as { kind: string; dollarsAfter?: Record<string, number> }[]) {
        if (h.kind === "pot_pushed" && pushed < 0) pushed = tick;
        if (h.kind === "hand_ended") end = h.dollarsAfter ?? {};
      }
      for (const t of potOf(things)) if (t.heldBy !== null && t.data.path === true && heldOnWay.length < 5) heldOnWay.push(`tick ${tick}: ${t.id}`);
      if (piece.heldBy !== null && piece.data.path === true && heldOnWay.length < 5) heldOnWay.push(`tick ${tick}: ${piece.id}`);
      if (ended < 0 && piece.heldBy === null) {
        ended = tick;
        endRows = things.happened.filter((h) => h.id === piece.id).map((h) => `${h.what} on ${h.on}`);
        onWayAtEnd = piece.data.path === true;
      } else if (ended >= 0 && tick === ended + 1) onWayAfter = piece.data.path === true;
      if (ended < 0) carry(things, piece.id, "right", grip);
    }
    console.log(`POTHAND kept: taken on tick ${at}, pot_pushed shown on tick ${pushed}, the hold ended on tick ${ended} (on a way on that tick ${onWayAtEnd}, on the tick after ${onWayAfter}), rows told of it on that tick: ${JSON.stringify(endRows)}; at the hand's end owner ${String(piece.owner)}, spot ${String(piece.data.spot)}`);
    expect(pushed, "the pot was pushed").toBeGreaterThan(at);
    expect(ended, "P3: the hold was ended by the table").toBeGreaterThan(at);
    expect.soft(heldOnWay, "P3: no piece of the pot on a way while a hand holds it").toEqual([]);
    expect.soft(endRows, "P3: the end of the hold is told in one row").toEqual(["came_back on pot"]);
    expect.soft(onWayAtEnd, "P3: not on a way on the tick the hold ends").toBe(false);
    expect.soft(onWayAfter, "P3: its way begins on the tick after").toBe(true);
    expect(piece.data.spot, "the piece went with the pot to the winner's pile").toBe("pile");
    expect(end, "the hand ended").not.toBe(null);
    expect(dollars(things), "P5: the table's dollars of every seat are the game's at the hand's end").toEqual(end);
  });
});
