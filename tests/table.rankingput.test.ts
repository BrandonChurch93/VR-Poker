// THE RANKING CARD'S PUT-DOWN (the lead's B1235, 1, Dec 5, 2026): "The place stays (0, 0.170, yaw 90) ... The
// put-down is mended so that no thing is put down on the card or under it."
//
// Two rules, one in each file:
//   queries.ts, release: the ranking card let go gently over the felt near its place lies at its place,
//     turned as it lay there (before: where the hand left it, turned as the hand held it);
//   things.ts, slipOffCard: a thing come to lie over the ranking card slides off it, and the ranking card come
//     to lie over or under a thing slides out; the thing at rest is not moved.
// Every outline here is the layout test's own (landing.ts, footprintOf and gapBetween): each thing as it lies.
// Nothing is drawn. The numbers the cases print are read from the run (MEASURED), in Node, not in a headset.
//
// THE PLACE (the lead's B1897, 2 and B1899, 2, Dec 6, 2026): "the ranking card's middle to z 0.161, the house
// card to (0.000, z) with the least z from 0.281 up that keeps 5.0 mm between them". HOME below is that place;
// it was (0, 0.17). Every case here that is laid "from its place" moves with it; no bar's number is changed.
// The cases that were measured with the house card at (0.010, 0.29) and the ashtray at (-0.150, 0.188) lay
// both there themselves and say so.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type Quat, type Thing, type ThingsSlice } from "../src/core/world";
import {
  HOME_WAY, LANDING, LET_GO, OFF_THE_CARD, RANKING_PLACE_NEAR_M, REST_CLEAR_M, ROUND_OUT, TABLE, clearOfCard, deepInCard, footprintOf, gapBetween, grabbable, halfOf, hasKind, hold, layAt, makeThing, qAxis, qLying, qMul,
  release, shapeAt, isPastLineOf, kindOf, system, thingById, wake, yawOf } from "../src/scenes/table";
import type { SeatName } from "../src/game/events";

const clock = clockNumbers();
const HOME: [number, number] = [0, 0.161];
const deg = (d: number) => (d * Math.PI) / 180;

const makeWorld = () => {
  const world = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  system.init(world, ctx);
  let tick = 0;
  const step = () => {
    world.tick = tick;
    system.step(world, stillInputs(tick, config), tick, ctx);
    tick++;
  };
  return { things: world.things, step };
};
type Made = ReturnType<typeof makeWorld>;

/** A hand has the thing at a place over the felt, turned so, and lets it go with a speed. */
const letGo = (things: ThingsSlice, t: Thing, x: number, z: number, over: number, q: Quat, v: [number, number, number] = [0, 0, 0]) => {
  expect(hold(things, t.id, "right", { p: [x, TABLE.feltY + over, z], q }), `the hand takes ${t.id}`).toBe(true);
  t.p = [x, TABLE.feltY + halfOf(t) + over, z];
  t.q = q;
  release(things, t.id, v);
};
/** Steps until the thing sleeps; the ticks it took and its longest step in one tick, seen from above and in all. */
const untilAtRest = ({ step }: Made, t: Thing, most = 900): { ticks: number; stepMm: number } => {
  let ticks = 0;
  let stepMm = 0;
  for (; ticks < most && !t.asleep; ticks++) {
    const was = [t.p[0], t.p[1], t.p[2]];
    step();
    stepMm = Math.max(stepMm, Math.hypot(t.p[0] - was[0], t.p[1] - was[1], t.p[2] - was[2]) * 1000);
  }
  return { ticks, stepMm };
};
/** The turn between two turns, degrees. */
const turnBetween = (a: Quat, b: Quat): number => (2 * Math.acos(Math.min(1, Math.abs(a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]))) * 180) / Math.PI;
/**
 * The card's way home after a let-go, read tick by tick until it lies: the ticks, its longest step and its
 * greatest turn in one tick, and the whole way and the whole turn from where the hand had it. `hand` is where
 * the hand had it when it let go: the step the let-go itself made is read too (before B1271 (2) that was the
 * whole way).
 */
type Held = { p: [number, number, number]; q: Quat };
const handAt = (t: Thing, x: number, z: number, over: number, q: Quat): Held => ({ p: [x, TABLE.feltY + halfOf(t) + over, z], q });
const wayHome = ({ step }: Made, t: Thing, hand: Held, most = 900): { ticks: number; stepMm: number; turn: number; wholeMm: number; wholeTurn: number } => {
  let ticks = 0;
  let stepMm = Math.hypot(t.p[0] - hand.p[0], t.p[1] - hand.p[1], t.p[2] - hand.p[2]) * 1000;
  let turn = turnBetween(hand.q, t.q);
  for (; ticks < most && !t.asleep; ticks++) {
    const was = { p: [t.p[0], t.p[1], t.p[2]], q: [...t.q] as Quat };
    step();
    stepMm = Math.max(stepMm, Math.hypot(t.p[0] - was.p[0]!, t.p[1] - was.p[1]!, t.p[2] - was.p[2]!) * 1000);
    turn = Math.max(turn, turnBetween(was.q, t.q));
  }
  return { ticks, stepMm, turn, wholeMm: Math.hypot(t.p[0] - hand.p[0], t.p[1] - hand.p[1], t.p[2] - hand.p[2]) * 1000, wholeTurn: turnBetween(hand.q, t.q) };
};
/**
 * The bar for a thing at rest beside the card: the rule's own gap (REST_CLEAR_M, 3 mm), read on the layout's
 * outlines (a round thing as landing.ts draws it, 16 sides around its circle: the rule reads it as wide).
 */
const CLEAR_MM = REST_CLEAR_M * 1000 - 1e-6;
const onTable = (things: ThingsSlice, but: Thing): Thing[] => things.list.filter((o) => o !== but && o.where === "table" && o.heldBy === null);
/** The least gap, seen from above, between a thing as it lies and every other thing on the table; and which. */
const leastGap = (things: ThingsSlice, t: Thing): { mm: number; id: string } => {
  const outline = footprintOf(t);
  let best = { mm: Infinity, id: "" };
  for (const o of onTable(things, t)) {
    const mm = gapBetween(outline, footprintOf(o)) * 1000;
    if (mm < best.mm) best = { mm, id: o.id };
  }
  return best;
};
/** Where each thing is, how it is turned, and whether it sleeps (to a millionth of a millimetre: a pile that woke and settled again is the same pile). */
const stateOf = (o: Thing): string => JSON.stringify([o.p.map((v) => v.toFixed(9)), o.q.map((v) => v.toFixed(9)), o.where, o.asleep]);
const placesOf = (things: ThingsSlice, but: Thing[]): Map<string, string> =>
  new Map(things.list.filter((o) => !but.includes(o)).map((o) => [o.id, stateOf(o)]));
const movedOf = (things: ThingsSlice, was: Map<string, string>, but: Thing[]): string[] =>
  things.list.filter((o) => !but.includes(o) && was.get(o.id) !== stateOf(o)).map((o) => o.id);
/** The top, over the felt, of the tallest thing under an outline. */
const topUnder = (things: ThingsSlice, but: Thing, outline: ReturnType<typeof footprintOf>): number =>
  Math.max(0, ...onTable(things, but).filter((o) => gapBetween(outline, footprintOf(o)) === 0).map((o) => o.p[1] + halfOf(o) - TABLE.feltY));
/** As a hand holds the card to read it: its top edge away from the player, tilted up to the eyes. */
const heldToRead: Quat = qMul(qLying(0, true), qAxis([1, 0, 0], deg(50)));

describe("the ranking card let go near its place lies at its place (queries.ts, B1235 1)", () => {
  it("is laid at (0, 0.161) turned 90 degrees, 5.0 mm or more from every thing, from every gentle let-go nearer than 0.15 m", () => {
    const made = makeWorld();
    const { things } = made;
    const card = thingById(things, "ranking_card")!;
    const others = placesOf(things, [card]);
    expect(RANKING_PLACE_NEAR_M).toBe(0.15);
    let cases = 0;
    let least = Infinity;
    let mostTicks = 0;
    for (const [dx, dz] of [[0, 0], [0.03, 0.03], [-0.06, 0.02], [0.1, -0.05], [-0.1, 0.1], [0, 0.149], [0, -0.149], [0.149, 0], [-0.149, 0]] as const) {
      for (const over of [0.005, 0.06, 0.25]) {
        for (const [q, v] of [[heldToRead, [0, 0, 0]], [qLying(0, true), [0.5, -0.4, 0.3]], [qLying(deg(200), true), [0, -1.49, 0]]] as const) {
          const label = `let go at [${dx}, ${dz}] from its place, ${over} m over the felt, ${Math.hypot(v[0], v[1], v[2]).toFixed(2)} m/s`;
          letGo(things, card, HOME[0] + dx, HOME[1] + dz, over, q, [v[0], v[1], v[2]]);
          // It does not jump there (B1271, 2): it goes there over the ticks of its way home (the next case reads the way).
          const way = wayHome(made, card, handAt(card, HOME[0] + dx, HOME[1] + dz, over, q));
          expect(way.ticks, `${label}: ticks of its way`).toBeGreaterThanOrEqual(HOME_WAY.leastTicks);
          mostTicks = Math.max(mostTicks, way.ticks);
          expect([card.p[0], card.p[2]], label).toEqual(HOME);
          expect((yawOf(card.q) * 180) / Math.PI, label).toBeCloseTo(90, 9);
          expect(card.p[1], label).toBeCloseTo(TABLE.feltY + halfOf(card), 9);
          expect([card.where, card.heldBy, card.asleep], label).toEqual(["table", null, true]);
          for (let i = 0; i < 30; i++) made.step();
          expect([card.p[0], card.p[2], card.asleep], `${label}: 30 ticks on`).toEqual([...HOME, true]);
          least = Math.min(least, leastGap(things, card).mm);
          cases++;
        }
      }
    }
    expect(cases).toBe(81);
    expect(least).toBeGreaterThanOrEqual(5 - 1e-6);
    expect(mostTicks, "the longest way home, ticks").toBeLessThanOrEqual(12);
    expect(movedOf(things, others, [card]), "nothing else is moved").toEqual([]);
  });

  // The lead's B1271 (2), Dec 5, 2026: "B528's 60 mm a tick DOES apply to the home rule ...: a thing the player
  // lets go does not jump. The ranking card goes home over as many ticks as it needs at 60 mm a tick or less".
  // The bar is his: no step of the card over 60 mm in a tick, from the hand's place to its place. Before this
  // rule the card was laid at its place on the tick it was let go: one step of the whole way.
  it("THE BAR (B528, B1271 2): on its way home no step of the card is over 60 mm in a tick and no turn over 30 degrees: 116 let-goes, eight of them from 0.6 m over the felt", () => {
    const made = makeWorld();
    const { things } = made;
    const card = thingById(things, "ranking_card")!;
    const others = placesOf(things, [card]);
    let cases = 0;
    const most = { stepMm: 0, turn: 0, ticks: 0, wholeMm: 0, wholeTurn: 0 };
    const least = { ticks: Infinity };
    // Higher than a hand at the table lets go, to read that the ticks grow with the way: 0.6 m over the felt.
    const lets: [number, number, number][] = [[0.149, 0, 0.6], [-0.1, 0.1, 0.6]];
    for (const [dx, dz] of [[0, 0], [0.03, 0.03], [-0.06, 0.02], [0.1, -0.05], [-0.1, 0.1], [0, 0.149], [0, -0.149], [0.149, 0], [-0.149, 0]] as const) for (const over of [0.005, 0.06, 0.25]) lets.push([dx, dz, over]);
    for (const [dx, dz, over] of lets) {
      for (const [q, v] of [[heldToRead, [0, 0, 0]], [qLying(0, true), [0.5, -0.4, 0.3]], [qLying(deg(200), true), [0, -1.49, 0]], [qMul(qLying(deg(270), true), qAxis([1, 0, 0], deg(170))), [0, 0, 0]]] as const) {
        const label = `let go at [${dx}, ${dz}] from its place, ${over} m over the felt`;
        letGo(things, card, HOME[0] + dx, HOME[1] + dz, over, q, [v[0], v[1], v[2]]);
        const state = [card.heldBy, card.where, card.data.path, card.asleep];
        const way = wayHome(made, card, handAt(card, HOME[0] + dx, HOME[1] + dz, over, q));
        expect(way.stepMm, `${label}: its longest step, mm`).toBeLessThanOrEqual(60);
        expect(way.turn, `${label}: its greatest turn in a tick, degrees`).toBeLessThanOrEqual(30);
        // Let go, it was where the hand left it and on a computed way: not free, not lying, in the air.
        expect(state, label).toEqual([null, "air", true, false]);
        // The ticks are the rule's: the eased way's fastest step under HOME_WAY.stepM, its fastest turn under HOME_WAY.turnDegrees.
        expect(way.ticks, `${label}: ticks`).toBe(Math.max(HOME_WAY.leastTicks, Math.ceil((1.5 * way.wholeMm) / 1000 / HOME_WAY.stepM), Math.ceil((1.5 * way.wholeTurn) / HOME_WAY.turnDegrees)));
        expect([card.p[0], card.p[2]], label).toEqual(HOME);
        expect((yawOf(card.q) * 180) / Math.PI, label).toBeCloseTo(90, 9);
        expect(card.p[1], label).toBeCloseTo(TABLE.feltY + halfOf(card), 9);
        expect([card.where, card.heldBy, card.asleep, card.data.path], label).toEqual(["table", null, true, false]);
        expect("homeN" in card.data || "homeK" in card.data, `${label}: the way's numbers are taken off`).toBe(false);
        most.stepMm = Math.max(most.stepMm, way.stepMm);
        most.turn = Math.max(most.turn, way.turn);
        most.ticks = Math.max(most.ticks, way.ticks);
        most.wholeMm = Math.max(most.wholeMm, way.wholeMm);
        most.wholeTurn = Math.max(most.wholeTurn, way.wholeTurn);
        least.ticks = Math.min(least.ticks, way.ticks);
        cases++;
      }
    }
    expect(cases).toBe(116);
    expect(HOME_WAY).toEqual({ stepM: 0.05, turnDegrees: 25, leastTicks: 6 });
    expect(most.wholeMm, "the longest way, mm: what was one step before").toBeGreaterThan(600);
    expect(movedOf(things, others, [card]), "nothing else is moved").toEqual([]);
    console.log(`MEASURED the ranking card's way home, ${cases} let-goes: the longest step ${most.stepMm.toFixed(1)} mm, the greatest turn in a tick ${most.turn.toFixed(1)} degrees, ${least.ticks} to ${most.ticks} ticks; the longest way ${most.wholeMm.toFixed(1)} mm and the greatest whole turn ${most.wholeTurn.toFixed(1)} degrees (each one step before)`);
  });

  it("a hand takes the card out of the air on its way home and it is held; let go again it goes home anew; thrown from its way it flies as any thing", () => {
    const made = makeWorld();
    const { things } = made;
    const card = thingById(things, "ranking_card")!;
    letGo(things, card, HOME[0] + 0.1, HOME[1] - 0.05, 0.25, heldToRead);
    for (let i = 0; i < 3; i++) made.step();
    expect([card.where, card.data.path], "on its way").toEqual(["air", true]);
    expect(grabbable(things, [card.p[0], card.p[1], card.p[2]]).some((g) => g.id === card.id), "a hand at it can take it").toBe(true);
    const at: [number, number, number] = [card.p[0], card.p[1], card.p[2]];
    expect(hold(things, card.id, "left", { p: at, q: heldToRead })).toBe(true);
    expect([card.heldBy, card.where, card.data.path, "homeN" in card.data], "taken").toEqual(["left", "hand", false, false]);
    for (let i = 0; i < 20; i++) made.step();
    expect(card.heldBy, "it stays in the hand").toBe("left");
    expect(Math.hypot(card.p[0] - HOME[0], card.p[2] - HOME[1]) * 1000, "it has not gone home from the hand, mm").toBeGreaterThan(20);
    // Let go again near its place: a new way from where the hand has it now.
    const hand: Held = { p: [card.p[0], card.p[1], card.p[2]], q: [...card.q] as Quat };
    release(things, card.id, [0, 0, 0]);
    const way = wayHome(made, card, hand);
    expect(way.stepMm).toBeLessThanOrEqual(60);
    expect([card.p[0], card.p[2], card.asleep]).toEqual([...HOME, true]);
    // Taken off its way and thrown: it is a free thing again and comes to rest somewhere, with no way's numbers left on it.
    letGo(things, card, HOME[0] + 0.05, HOME[1], 0.1, heldToRead);
    made.step();
    expect(hold(things, card.id, "right", { p: [card.p[0], card.p[1], card.p[2]], q: heldToRead })).toBe(true);
    release(things, card.id, [0, 1.5, -1.0]);
    expect([card.data.path, "homeN" in card.data, card.asleep]).toEqual([false, false, false]);
    untilAtRest(made, card);
    expect(card.asleep).toBe(true);
    expect("homeN" in card.data).toBe(false);
    // Thrown so that it would leave the felt (2.5 m/s toward the rail between Sal and Donnie; before B1295, 3 it
    // flew there as any thing). The let-go tries the hand's speed and then smaller shares of it (letgo.ts,
    // LET_GO.shares) and lets the first fall that keeps it on the felt and off what stands.
    // With the card's place at (0, 0.170) no share of this throw was let fall, and the card went a let-go's
    // computed way. With its place at (0, 0.161) (the lead's B1899, 2), 9 mm nearer the pot, MEASURED: 0.45 of
    // the throw is let fall (it leaves at (0.540, 0.675, -0.720) m/s) and the card comes to lie on the felt at
    // (0.1732, -0.0070). So the row reads both: this throw, slowed and let fall; and a throw of which no share
    // is let fall, which goes the computed way.
    letGo(things, card, HOME[0] + 0.05, HOME[1], 0.1, heldToRead);
    made.step();
    expect(hold(things, card.id, "right", { p: [card.p[0], card.p[1], card.p[2]], q: heldToRead })).toBe(true);
    release(things, card.id, [1.2, 1.5, -1.6]);
    expect([card.data.path, "homeN" in card.data, "goN" in card.data, card.asleep], "slowed and let fall").toEqual([false, false, false, false]);
    // RESTATED Dec 15, 2026. Before: "less than 2.5 * 0.5", the 0.45 measured on the lay of that day. Which share
    // is the first to keep the card on the felt and off what stands is the lay's: with Donnie's piles off his
    // resting hand (layout.ts, Dec 15) MEASURED 0.70 of this throw is let fall. What the row holds is that the
    // throw is slowed (a share under the whole) and let fall; the share and where the card lies are printed.
    const leaves = Math.hypot(card.v[0], card.v[1], card.v[2]);
    expect(leaves, "the speed it leaves with, m/s (the throw's 2.5)").toBeLessThan(2.5 * 0.99);
    expect(leaves, "the speed it leaves with, m/s").toBeGreaterThan(0);
    const itsFall = untilAtRest(made, card);
    console.log(`[rankingput] thrown at 2.5 m/s toward the rail between Sal and Donnie: let fall at ${(leaves / Math.hypot(1.2, 1.5, -1.6)).toFixed(2)} of the throw (${leaves.toFixed(3)} m/s); it comes to lie at (${card.p[0].toFixed(4)}, ${card.p[2].toFixed(4)}), ${(Math.hypot(card.p[0], card.p[2]) * 1000).toFixed(0)} mm from the table's middle (the felt's edge ${(TABLE.feltRadius * 1000).toFixed(0)})`);
    expect(itsFall.stepMm).toBeLessThanOrEqual(60);
    expect(card.asleep).toBe(true);
    expect("homeN" in card.data || "goN" in card.data).toBe(false);
    expect(Math.hypot(card.p[0], card.p[2])).toBeLessThan(TABLE.feltRadius);
    // The throw settles beyond the reach line. Follow the pickup AND the toss back:
    // a single step to a man's holding point used to move the card 330 mm.
    const landed = [...card.p];
    let back = 0, lifted = 0, longest = 0;
    for (let i = 0; i < config.shop.returnSeconds * clock.tickHz; i++) {
      const [x, y, z] = card.p;
      made.step();
      longest = Math.max(longest, 1000 * Math.hypot(card.p[0] - x, card.p[1] - y, card.p[2] - z));
      back += things.happened.filter(e => e.id === card.id && e.what === "came_back").length;
      if (card.where === "man") lifted++;
      if (card.asleep && !card.data.path && card.p[0] === HOME[0] && card.p[2] === HOME[1]) break;
    }
    expect(landed[2]).toBeLessThan(0);
    expect(longest, "the full return, mm per tick").toBeLessThanOrEqual(60);
    expect(lifted).toBeGreaterThan(1);
    expect(back).toBe(1);
    expect([card.where, card.asleep, card.p[0], card.p[2]]).toEqual(["table", true, ...HOME]);
    // Thrown at 2.1 m/s toward the player's right, at the whiskey and his glass: MEASURED no share is let fall
    // (the last, with no speed: "its outline would come within 2 mm of dice.0, which stands"). It is not asleep
    // and not on the near-place rule's way home, and it is no free thing: it goes a let-go's computed way
    // (letgo.ts) and comes to rest on the felt.
    letGo(things, card, HOME[0] + 0.05, HOME[1], 0.1, heldToRead);
    made.step();
    expect(hold(things, card.id, "right", { p: [card.p[0], card.p[1], card.p[2]], q: heldToRead })).toBe(true);
    release(things, card.id, [1.5, 1.5, 0]);
    expect([card.data.path, "homeN" in card.data, "goN" in card.data, card.asleep]).toEqual([true, false, true, false]);
    expect(String(card.data.letGoRule), "why no fall was let").toContain("no fall is let");
    const itsWay = untilAtRest(made, card);
    expect(itsWay.stepMm).toBeLessThanOrEqual(60);
    expect(card.asleep).toBe(true);
    expect("homeN" in card.data || "goN" in card.data).toBe(false);
    expect(Math.hypot(card.p[0], card.p[2])).toBeLessThan(TABLE.feltRadius);
  });
  it("is not laid there when it is thrown, let go farther off, let go over the rail, or when a thing stands in the place", () => {
    const made = makeWorld();
    const { things } = made;
    const card = thingById(things, "ranking_card")!;
    const flying = (label: string) => {
      expect(card.where, label).toBe("air");
      expect(card.asleep, label).toBe(false);
    };
    // Thrown: as fast as the fan's own bar (LAY_DOWN_SPEED, 1.5 m/s).
    letGo(things, card, 0.02, 0.2, 0.1, heldToRead, [0, 0, -1.5]);
    flying("thrown at 1.5 m/s");
    untilAtRest(made, card);
    // Farther off than 0.15 m (over free felt, toward the pot; before B1295, 3 this case let it go over the two dice).
    letGo(things, card, HOME[0], HOME[1] - 0.151, 0.05, heldToRead);
    flying("0.151 m from its place");
    expect([card.data.path, "homeN" in card.data], "on no computed way: it falls by the table's physics").toEqual([false, false]);
    untilAtRest(made, card);
    expect(Math.hypot(card.p[0] - HOME[0], card.p[2] - HOME[1]), "it lies where it was let go, not at its place").toBeGreaterThan(0.1);
    // Where it lies is the pot's place: after LET_GO.restTicks at rest there it goes on to its home (B1295, 3 iii).
    expect(Math.hypot(card.p[0], card.p[2]), "it lies on the pot's place, m from the middle").toBeLessThan(0.125 + 0.13);
    for (let i = 0; i <= LET_GO.restTicks && card.asleep; i++) made.step();
    expect([card.asleep, card.data.path], "it has set off").toEqual([false, true]);
    untilAtRest(made, card);
    expect([card.p[0], card.p[2], card.asleep], "from the pot's place it goes on to its home").toEqual([...HOME, true]);
    // Farther off than 0.15 m, over the two dice (where this case let it go before B1295, 3, and it came down
    // on them): it comes down on no thing; it is not taken by the near-place rule but goes a let-go's way (letgo.ts).
    letGo(things, card, HOME[0] + 0.151, HOME[1], 0.05, heldToRead);
    flying("0.151 m from its place, over the dice");
    expect(["homeN" in card.data, "goN" in card.data], "a let-go's way, not the near-place rule's").toEqual([false, true]);
    untilAtRest(made, card);
    expect([card.p[0], card.p[2], card.asleep]).toEqual([...HOME, true]);
    // Over the rail, 0.149 m from a place that is not there: the rule asks the felt under the hand.
    letGo(things, card, 0, TABLE.feltRadius + 0.03, 0.05, heldToRead);
    flying("over the rail");
    untilAtRest(made, card);
    // A die stands in the place while the card is in the hand.
    expect(hold(things, card.id, "right", { p: [0.3, TABLE.feltY + 0.3, 0.3], q: heldToRead })).toBe(true);
    const die = makeThing(things, "die", [0, 0, 0], { id: "die.inTheWay" });
    layAt(things, die, HOME[0] + 0.02, HOME[1] + 0.01, qLying(0));
    letGo(things, card, HOME[0] + 0.01, HOME[1], 0.03, heldToRead);
    flying("a die in its place");
  });
});

describe("no thing comes to lie on the ranking card or under it (things.ts, B1235 1)", () => {
  it("the card put down over each thing on the felt, three turns each, slides out and lies clear; nothing else is moved", () => {
    const made = makeWorld();
    const { things } = made;
    const card = thingById(things, "ranking_card")!;
    // Out of the way first, so that its own place is one of the places tried.
    const others = placesOf(things, [card]);
    const under = onTable(things, card).filter((o) => Math.hypot(o.p[0], o.p[2]) < TABLE.feltRadius - 0.08);
    expect(under.length).toBeGreaterThan(40);
    let cases = 0;
    let home = 0;
    const worst = { ticks: 0, stepMm: 0, gapMm: Infinity, what: "" };
    const kinds = new Set<string>();
    for (const o of under) {
      for (const yaw of [0, 45, 90]) {
        const label = `over ${o.id} at [${o.p[0].toFixed(3)}, ${o.p[2].toFixed(3)}], turned ${yaw}`;
        // Let go 30 mm over the tallest thing under it there (over the whole pile, not inside it).
        const over = 0.03 + topUnder(things, card, shapeAt(kindOf("ranking_card"), o.p[0], o.p[2], deg(yaw)));
        letGo(things, card, o.p[0], o.p[2], over, qLying(deg(yaw), true));
        if (card.asleep) home++;
        const { ticks, stepMm } = untilAtRest(made, card);
        expect(card.asleep, `${label}: at rest within 900 ticks`).toBe(true);
        const gap = leastGap(things, card);
        expect(gap.mm, `${label}: ${gap.mm.toFixed(2)} mm from ${gap.id}`).toBeGreaterThanOrEqual(CLEAR_MM);
        expect(stepMm, `${label}: its longest step in a tick`).toBeLessThan(60);
        if (ticks > worst.ticks) { worst.ticks = ticks; worst.what = label; }
        worst.stepMm = Math.max(worst.stepMm, stepMm);
        worst.gapMm = Math.min(worst.gapMm, gap.mm);
        kinds.add(o.kind);
        cases++;
      }
    }
    expect(movedOf(things, others, [card]), "nothing else is moved").toEqual([]);
    console.log(`the card over ${under.length} things (${[...kinds].sort().join(", ")}), ${cases} put-downs, ${home} of them laid at its place by the hand's rule: at rest in at most ${worst.ticks} ticks (${worst.what}); the longest step in a tick ${worst.stepMm.toFixed(1)} mm; the least gap at rest ${worst.gapMm.toFixed(2)} mm`);
  });
  it("a glass, a die, the lighter, the keys, a card, a stack, a bottle and the house card put down on the card slide off; the card is not moved", () => {
    const made = makeWorld();
    const { things } = made;
    const card = thingById(things, "ranking_card")!;
    const was = JSON.stringify([card.p, card.q]);
    const ids = ["glass.You", "dice.0", "lighter", "keys", "house_card"];
    const first = (pick: (t: Thing) => boolean, what: string): string => {
      const t = things.list.find((o) => o.where === "table" && pick(o));
      expect(t, what).toBeDefined();
      return t!.id;
    };
    // A card as the deal makes one, laid in the player's row (no hand is dealt at the start).
    layAt(things, makeThing(things, "card", [0, 0, 0], { id: "card.put", data: { spot: "loose", seat: "" } }), 0, 0.418, qLying(0, false));
    ids.push("card.put");
    ids.push(first((t) => t.kind === "stack" && t.owner === "You", "a stack of the player's"));
    ids.push(first((t) => t.kind === "whiskey_bottle", "the bottle"));
    let cases = 0;
    const worst = { ticks: 0, stepMm: 0, gapMm: Infinity, mostMm: 0, nearMm: 0, what: "" };
    for (const id of ids) {
      const t = thingById(things, id)!;
      expect(t, id).toBeDefined();
      // Each thing goes back to where it lay when its five are done: the table around the card is the
      // layout's own for every thing. (A table crowded by hand is the next case.)
      const own = { p: [...t.p], q: [...t.q], data: JSON.stringify(t.data) };
      for (const [dx, dz] of [[0, 0], [0.03, 0.02], [-0.05, -0.03], [0.07, 0], [0, 0.05]] as const) {
        const label = `${id} put down at [${dx}, ${dz}] from the card's middle`;
        letGo(things, t, HOME[0] + dx, HOME[1] + dz, 0.02, qLying(deg(20), true));
        const { ticks, stepMm } = untilAtRest(made, t);
        expect(t.asleep, `${label}: at rest within 900 ticks`).toBe(true);
        const gapMm = gapBetween(footprintOf(card), footprintOf(t)) * 1000;
        expect(gapMm, `${label}: the gap to the card`).toBeGreaterThanOrEqual(CLEAR_MM);
        // A die and a playing card go by the nearest way off and keep the rest gap from the nearer of the two
        // cards and no more (the lead's B1439, 1; B1461, 5). (The glass, the keys and the house card go to their
        // own places; a standing thing goes on past what stands in its way.)
        const nearMm = Math.min(gapMm, gapBetween(footprintOf(thingById(things, "house_card")!), footprintOf(t)) * 1000);
        if (id === "dice.0" || id === "card.put") expect(nearMm, `${label}: the gap to the nearer of the two cards`).toBeLessThanOrEqual(CLEAR_MM + 0.01);
        if (id !== "house_card") worst.nearMm = Math.max(worst.nearMm, nearMm);
        expect(stepMm, `${label}: its longest step in a tick`).toBeLessThan(60);
        expect(JSON.stringify([card.p, card.q]), `${label}: the card`).toBe(was);
        expect(card.asleep, `${label}: the card sleeps`).toBe(true);
        if (ticks > worst.ticks) { worst.ticks = ticks; worst.what = label; }
        worst.stepMm = Math.max(worst.stepMm, stepMm);
        worst.gapMm = Math.min(worst.gapMm, gapMm);
        worst.mostMm = Math.max(worst.mostMm, gapMm);
        cases++;
      }
      expect([t.where, t.heldBy, t.asleep], `${id} when its five are done`).toEqual(["table", null, true]);
      t.p = [own.p[0]!, own.p[1]!, own.p[2]!];
      t.q = [own.q[0]!, own.q[1]!, own.q[2]!, own.q[3]!];
      t.data = JSON.parse(own.data);
    }
    expect(cases).toBe(40);
    console.log(`${cases} put-downs of ${ids.length} things on the card: at rest in at most ${worst.ticks} ticks (${worst.what}); the longest step in a tick ${worst.stepMm.toFixed(1)} mm; the gap to the card ${worst.gapMm.toFixed(2)} to ${worst.mostMm.toFixed(2)} mm`);
  });
  // What this case does NOT hold, and why (MEASURED, and the same on the code before this rule, b4ec332b): the
  // card that falls beside a pile lands on the felt with a part of it under the pile's lowest stack; that stack
  // steps up onto the card (0.8 mm), and then lies higher than the lowest stack of the pile beside it, whose
  // outline covers its middle (stack.Donnie.2 and stack.Donnie.3 lie at one height in two piles 81 mm apart),
  // so by the pile rule (pileUnder) it comes to rest on that one, 6 mm up, and every stack over it with it.
  // Before this rule the card stayed under the pile as well. So the heights of stacks are read and printed
  // here, not held; no thing but the card is moved sideways or turned.
  it("let go beside a pile with a part of it over the pile, the card comes out from under the pile; no other thing is moved sideways or turned", () => {
    const made = makeWorld();
    const { things } = made;
    const card = thingById(things, "ranking_card")!;
    const flatOf = (o: Thing): string => JSON.stringify([o.p[0].toFixed(9), o.p[2].toFixed(9), o.q.map((v) => v.toFixed(9)), o.where]);
    const others = new Map(things.list.filter((o) => o !== card).map((o) => [o.id, flatOf(o)]));
    const heights = new Map(things.list.filter((o) => o !== card).map((o) => [o.id, o.p[1]]));
    const piles = ["stack.Donnie.0", "stack.Vince.0", "stack.You.0", "stack.Sal.0"].map((id) => thingById(things, id)!);
    let cases = 0;
    const worst = { ticks: 0, stepMm: 0, gapMm: Infinity };
    for (const pile of piles) {
      expect(pile, "a pile's lowest stack").toBeDefined();
      for (const [dx, dz, yaw] of [[-0.05, 0, 90], [0.05, 0, 90], [0, 0.04, 0], [0, -0.04, 0], [0.04, 0.04, 45]] as const) {
        const label = `let go at [${dx}, ${dz}] from ${pile.id}, turned ${yaw}`;
        const outline = shapeAt(kindOf("ranking_card"), pile.p[0] + dx, pile.p[2] + dz, deg(yaw));
        expect(gapBetween(outline, footprintOf(pile)), `${label}: a part of it is over the pile`).toBe(0);
        letGo(things, card, pile.p[0] + dx, pile.p[2] + dz, 0.03 + topUnder(things, card, outline), qLying(deg(yaw), true));
        const { ticks, stepMm } = untilAtRest(made, card);
        expect(card.asleep, `${label}: at rest within 900 ticks`).toBe(true);
        for (let i = 0; i < 60; i++) made.step();
        const gap = leastGap(things, card);
        expect(gap.mm, `${label}: ${gap.mm.toFixed(2)} mm from ${gap.id}`).toBeGreaterThanOrEqual(CLEAR_MM);
        expect(stepMm, `${label}: its longest step in a tick`).toBeLessThan(60);
        expect(things.list.filter((o) => o !== card && others.get(o.id) !== flatOf(o)).map((o) => o.id), `${label}: nothing else is moved sideways or turned`).toEqual([]);
        expect(things.list.filter((o) => !o.asleep).map((o) => o.id), `${label}: every thing sleeps 60 ticks on`).toEqual([]);
        worst.ticks = Math.max(worst.ticks, ticks);
        worst.stepMm = Math.max(worst.stepMm, stepMm);
        worst.gapMm = Math.min(worst.gapMm, gap.mm);
        cases++;
      }
    }
    expect(cases).toBe(20);
    const stepped = things.list.filter((o) => o !== card && Math.abs(o.p[1] - heights.get(o.id)!) > 1e-9);
    expect(stepped.filter((o) => o.kind !== "stack").map((o) => o.id), "only stacks of piles lie at another height").toEqual([]);
    const mostMm = Math.max(0, ...stepped.map((o) => Math.abs(o.p[1] - heights.get(o.id)!) * 1000));
    console.log(`beside a pile: ${cases} let-goes: at rest in at most ${worst.ticks} ticks; the longest step in a tick ${worst.stepMm.toFixed(1)} mm; the least gap at rest ${worst.gapMm.toFixed(2)} mm; ${stepped.length} stacks lie at another height after them, the most ${mostMm.toFixed(1)} mm`);
  });
  it("THE RULE'S LIMIT, written down: a bottle put on the card inside a ring of dice has no way out and is left on the card", () => {
    const made = makeWorld();
    const { things } = made;
    const card = thingById(things, "ranking_card")!;
    const bottle = things.list.find((o) => o.kind === "whiskey_bottle" && o.where === "table")!;
    expect(bottle).toBeDefined();
    // A square ring of dice round the card's place, one every 30 mm: nearer each other than the bottle is wide.
    const dice: Thing[] = [];
    for (let k = -4; k <= 4; k++) for (const [x, z] of [[k * 0.03, -0.135], [k * 0.03, 0.135], [-0.135, k * 0.03], [0.135, k * 0.03]] as const) {
      const die = makeThing(things, "die", [0, 0, 0], { id: `die.ring.${dice.length}` });
      layAt(things, die, HOME[0] + x, HOME[1] + z, qLying(0));
      dice.push(die);
    }
    for (const o of onTable(things, card)) if (!dice.includes(o) && Math.hypot(o.p[0] - HOME[0], o.p[2] - HOME[1]) < 0.2) o.where = "away";
    for (let i = 0; i < 120; i++) made.step();
    const was = placesOf(things, [bottle]);
    letGo(things, bottle, HOME[0], HOME[1], 0.02, qLying(0));
    const { ticks } = untilAtRest(made, bottle);
    expect(bottle.asleep, `at rest within 900 ticks (${ticks})`).toBe(true);
    expect(gapBetween(footprintOf(card), footprintOf(bottle)), "it lies on the card still").toBe(0);
    expect(Math.hypot(bottle.p[0] - HOME[0], bottle.p[2] - HOME[1]) * 1000, "where it was put").toBeLessThan(1);
    expect(movedOf(things, was, [bottle]), "no die is pushed, the card is not moved").toEqual([]);
    console.log(`the limit: the bottle inside ${dice.length} dice: at rest after ${ticks} ticks, on the card, nothing pushed`);
  });
  it("a thing that slides across the card faster than the rule's speed goes on as it went, and one let go beside the card is not touched", () => {
    const run = (rule: boolean) => {
      const made = makeWorld();
      const { things } = made;
      const card = thingById(things, "ranking_card")!;
      if (!rule) { hold(things, card.id, "left", { p: [0, 1.6, 1.2], q: qLying(0) }); card.p = [0, 1.6, 1.2]; }
      const die = thingById(things, "dice.0")!;
      // Beside the card, 4 mm from its long side (the rule's own gap is 3 mm): let go there, it lies there.
      const beside: [number, number] = [-0.03, HOME[1] - kindOf("ranking_card").size[0] / 2 - 0.004 - kindOf("die").size[0] / 2];
      letGo(things, die, beside[0], beside[1], 0.001, qLying(0));
      untilAtRest(made, die);
      const lay = [die.p[0], die.p[2]];
      // Sliding across the card at 1 m/s from its left end.
      letGo(things, die, -0.12, HOME[1], 0.001, qLying(0), [1, 0, 0]);
      const path: number[] = [];
      for (let i = 0; i < 12; i++) { made.step(); path.push(die.p[0], die.p[2]); }
      return { lay, path };
    };
    const withCard = run(true);
    const without = run(false);
    expect(withCard.lay[0]).toBeCloseTo(-0.03, 4);
    expect(withCard.lay).toEqual(without.lay);
    // Over the card the die lies 0.8 mm higher; seen from above its first 12 ticks are the same with the card there and without.
    expect(Math.max(...withCard.path.map((v, i) => Math.abs(v - without.path[i]!)))).toBeLessThan(1e-9);
    expect(withCard.path[22]! - -0.12, "it went on across").toBeGreaterThan(0.08);
  });
  it("with no clear place within 0.6 m it is left where it fell and sleeps: bills over the whole felt", () => {
    const made = makeWorld();
    const { things } = made;
    const card = thingById(things, "ranking_card")!;
    const bill = kindOf("bill").size;
    let n = 0;
    for (let x = -0.5; x <= 0.5; x += bill[0]) for (let z = -0.5; z <= 0.5; z += bill[2]) {
      if (Math.hypot(x, z) > TABLE.feltRadius - 0.07) continue;
      layAt(things, makeThing(things, "bill", [0, 0, 0], { id: `bill.wall.${n++}` }), x, z, qLying(0));
    }
    expect(n).toBeGreaterThan(60);
    expect(OFF_THE_CARD.farM).toBe(0.6);
    letGo(things, card, -0.2, -0.05, 0.03, qLying(deg(30), true));
    const { ticks, stepMm } = untilAtRest(made, card, 240);
    expect(card.asleep, `at rest within 240 ticks (${ticks})`).toBe(true);
    expect(leastGap(things, card).mm, "it lies over a bill still").toBe(0);
    expect(Math.hypot(card.p[0] - -0.2, card.p[2] - -0.05) * 1000, "where it fell").toBeLessThan(1);
    expect(stepMm).toBeLessThan(60);
    // What the rule keeps is the thing's own only while it is awake.
    expect(["offX", "offZ", "offCardM"].filter((key) => key in card.data)).toEqual([]);
    console.log(`walled in by ${n} bills: at rest after ${ticks} ticks, the longest step in a tick ${stepMm.toFixed(1)} mm`);
  });
  it("ends the same twice", () => {
    const run = () => {
      const made = makeWorld();
      const { things } = made;
      const card = thingById(things, "ranking_card")!;
      letGo(things, card, -0.21, 0.26, 0.04, qLying(deg(10), true));
      untilAtRest(made, card);
      const glass = thingById(things, "glass.You")!;
      letGo(things, glass, card.p[0] + 0.01, card.p[2], 0.02, qLying(0));
      untilAtRest(made, glass);
      return JSON.stringify(things.list.map((t) => [t.id, t.p, t.q, t.where, t.asleep]));
    };
    expect(run()).toBe(run());
  });
  it("shapeAt and the card's box: the place is whole on the felt", () => {
    // The rule reads a round thing as wide as the layout's outline draws it.
    expect(ROUND_OUT).toBe(1 / Math.cos(Math.PI / LANDING.roundSides));
    for (const corner of shapeAt(kindOf("ranking_card"), HOME[0], HOME[1], deg(90))) expect(Math.hypot(corner[0], corner[1])).toBeLessThan(TABLE.feltRadius);
  });
});

// A THING SHOVED TOWARD THE CARD STOPS AT ITS EDGE (the lead's B1342, 3, Dec 6, 2026): "keep the rule that no
// thing lies on the card or under it, and make a shoved thing stop at the card's edge instead (its speed into
// the card taken off as its rim reaches the edge). Bar, for a row of your own: after a shove no thing moves more
// than 5 mm against the shove's direction." Before (the packer's numbers, on the ashtray at 0.73 m/s): 42 mm on
// to the card in 5 ticks, then slid back 40 mm in 8 ticks.
/**
 * The lead's B1396 (2) and (3), Dec 6, 2026: "what lies low (a card, a bill, the house card, the ranking card)
 * is ridden over; no thing ends at rest on it or under it. B1342 (3)'s stop at the ranking card's edge is
 * withdrawn." The two rows that held the stop at the edge are these two, changed by that ruling: the same
 * shoves, each read against the same shove in a world with no ranking card.
 */
describe("a thing shoved at the ranking card rides over it and lies where it would with no card; the card shoved stops at what lies beside it (things.ts, B1396 3, B1342 3)", () => {
  const SPEEDS = [0.4, 0.73, 1.5, 3];
  const BACK_BAR_MM = 5;
  /** One shove, read tick by tick to its rest: the most any thing went back against the shove, and how the shoved thing lies. */
  const shove = (made: Made, t: Thing, dir: [number, number], speed: number, label: string) => {
    const { things } = made;
    const card = thingById(things, "ranking_card")!;
    const from = new Map(things.list.map((o) => [o.id, [o.p[0], o.p[2]] as [number, number]]));
    const most = new Map<string, number>();
    t.v = [dir[0] * speed, 0, dir[1] * speed];
    wake(t);
    let backMm = 0;
    let who = "";
    let ticks = 0;
    // A thing that slides on past the card and runs against another thing is turned back by that thing (the
    // solver's own bounce, as before): from the tick its outline is within 2 mm of a thing other than the card,
    // its own way back is no longer read against the bar. It is counted (`met`).
    let met = "";
    for (; ticks < 300; ticks++) {
      made.step();
      if (met === "" && t !== card) {
        const mine = footprintOf(t);
        for (const o of things.list) {
          if (o === t || o === card || !hasKind(o.kind) || o.where !== "table" || o.heldBy !== null) continue;
          if (Math.abs(o.p[0] - t.p[0]) > 0.3 || Math.abs(o.p[2] - t.p[2]) > 0.3) continue;
          if (gapBetween(mine, footprintOf(o)) < 0.002) { met = o.id; break; }
        }
      }
      for (const o of things.list) {
        const was = from.get(o.id);
        if (!was) continue;
        if (o === t && met !== "") continue;
        const along = (o.p[0] - was[0]) * dir[0] + (o.p[2] - was[1]) * dir[1];
        const top = Math.max(most.get(o.id) ?? 0, along);
        most.set(o.id, top);
        if ((top - along) * 1000 > backMm) { backMm = (top - along) * 1000; who = o.id; }
      }
      if (t.asleep && ticks > 2) break;
    }
    expect(t.asleep, `${label}: at rest within 300 ticks`).toBe(true);
    expect(backMm, `${label}: the most a thing (${who}) went back against the shove, mm`).toBeLessThanOrEqual(BACK_BAR_MM);
    const gapMm = t === card ? leastGap(things, card).mm : gapBetween(footprintOf(t), footprintOf(card)) * 1000;
    expect(gapMm, `${label}: at rest, its gap to ${t === card ? "the nearest thing" : "the card"}, mm`).toBeGreaterThanOrEqual(CLEAR_MM);
    const wentMm = (most.get(t.id) ?? 0) * 1000;
    return { backMm, gapMm, wentMm, ticks, met };
  };

  const CARD_MM = kindOf("ranking_card").size[1] * 1000;
  type Flat = [number, number];
  /** The gap seen from above between an outline and the nearer of the two cards' outlines; 0 when it is over one. */
  const gapTo = (poly: Flat[], cards: Flat[][]): number => Math.min(...cards.map((c) => gapBetween(poly, c)));
  /** What is in the way of the thing `o`, going from `from` along `head` for `far` m: a standing thing's id, "the felt's edge", or "". */
  const aheadOf = (things: ThingsSlice, o: Thing, from: Flat, head: Flat, far: number): string => {
    const wide = (t: Thing): number => Math.max(...footprintOf(t).map((p) => Math.hypot(p[0] - t.p[0], p[1] - t.p[2])));
    // A flat thing is stopped by no standing thing (things.ts, pushApart); the felt's edge stops every thing.
    for (const g of kindOf(o.kind).flat ? [] : things.list) {
      if (g === o || !hasKind(g.kind) || kindOf(g.kind).flat || g.where !== "table" || g.heldBy !== null) continue;
      const along = (g.p[0] - from[0]) * head[0] + (g.p[2] - from[1]) * head[1];
      const aside = Math.abs((g.p[0] - from[0]) * head[1] - (g.p[2] - from[1]) * head[0]);
      if (along > 0 && along < far + wide(o) + wide(g) && aside <= wide(o) + wide(g) + OFF_THE_CARD.clearM) return g.id;
    }
    return Math.hypot(from[0] + head[0] * far, from[1] + head[1] * far) + wide(o) > TABLE.feltRadius ? "the felt's edge" : "";
  };
  /** The first place of the thing `o`, from `from` along `head`, where its outline is `clearMm` from both cards'; by 0.25 mm steps, then halved. */
  const placeAlong = (o: Thing, cards: Flat[][], from: Flat, head: Flat, clearMm: number, own: Flat[] = footprintOf(o)): Flat => {
    const gapAt = (m: number): number => gapTo(own.map((p): Flat => [p[0] - o.p[0] + from[0] + head[0] * m, p[1] - o.p[2] + from[1] + head[1] * m]), cards) * 1000;
    let hi = 0;
    while (gapAt(hi) < clearMm && hi < 0.6) hi += 0.00025;
    let lo = Math.max(0, hi - 0.00025);
    for (let k = 0; k < 20; k++) {
      const mid = (lo + hi) / 2;
      if (gapAt(mid) >= clearMm) hi = mid;
      else lo = mid;
    }
    return [from[0] + head[0] * hi, from[1] + head[1] * hi];
  };
  /**
   * The lead's B1931 (3), Dec 6, 2026: "A thing that would come to rest on a card is laid back along its heading
   * at the first place 5.0 mm clear of both cards ... The code stays. Reason: 12.7 mm further back is a smaller
   * move before the player's eyes than 105 mm across the card. The row is restated so: its own arithmetic steps
   * back along the heading and finds that place without asking the code; the row prints, for each of the seven
   * kinds and each speed, how far the place lies past the first card-clear place".
   * MEASURED on the case that stopped the row (a roll shoved 35 degrees aslant at 3 m/s with the cards at
   * (0, 0.161) and (0.000, 0.281)): the roll strikes the player's glass, falls on its side and comes back at
   * the card. The rule reads a thing on its side as wide: 16 sides around the circle of half its diagonal
   * (things.ts, outlineAt), whichever way it is turned, and lays it where that circle is 5.0 mm clear; its
   * outline as it lies (landing.ts, footprintOf) is then 16.08 mm clear, 12.7 mm past the first place where
   * that outline is 5.0 mm clear. No standing thing is in it (the glass lies 100.8 mm from the roll at rest).
   * This row's arithmetic for a thing on its side: that circle, made here.
   */
  const wideOf = (o: Thing): Flat[] => {
    const [w, h, d] = kindOf(o.kind).size;
    const r = (Math.hypot(w, h, d) / 2) * ROUND_OUT;
    return Array.from({ length: 16 }, (_, i): Flat => [o.p[0] + r * Math.cos((i * Math.PI) / 8), o.p[2] + r * Math.sin((i * Math.PI) / 8)]);
  };
  /**
   * One shove in two worlds that are the same but for the ranking card and the house card, stepped together
   * to their rest. `set` gives the thing to shove in a world. Read on every tick, for every thing whose place
   * seen from above is the same in both worlds, while its outline is over a card: how far it is under the
   * card's top (it sinks), and how far its height is from its height with no card (it jumps). Read at rest,
   * for every thing: how far it lies from where it lies with no card; when that place is on a card (b), that
   * it lies 5.0 mm clear of both on its side of the line, on along its heading or back along it (B1461, 3),
   * or, where neither is free, at the nearest free place with the rest gap (B1461, 4).
   */
  const two = (set: (made: Made) => Thing, dir: [number, number], speed: number, label: string) => {
    const A = makeWorld();
    const B = makeWorld();
    for (const id of ["ranking_card", "house_card"]) B.things.list.splice(B.things.list.indexOf(thingById(B.things, id)!), 1);
    const a = set(A);
    const b = set(B);
    const cards = ["ranking_card", "house_card"].map((id) => thingById(A.things, id)!);
    const cardsWas = JSON.stringify(cards.map((c) => [c.p, c.q]));
    const polys = cards.map((c) => footprintOf(c));
    for (const t of [a, b]) { t.v = [dir[0] * speed, 0, dir[1] * speed]; wake(t); }
    const pairs = A.things.list.filter((o) => !cards.includes(o) && hasKind(o.kind)).map((o) => [o, thingById(B.things, o.id)!] as const);
    const heading = new Map<string, Flat>();
    let sinkMm = 0;
    let jumpMm = 0;
    let jumpWho = "";
    let ticks = 0;
    for (; ticks < 400; ticks++) {
      const was = pairs.map(([, o]) => [o.p[0], o.p[2]]);
      A.step();
      B.step();
      pairs.forEach(([o, n], i) => {
        const far = Math.hypot(n.p[0] - was[i]![0]!, n.p[2] - was[i]![1]!);
        if (far > 1e-6) heading.set(o.id, [(n.p[0] - was[i]![0]!) / far, (n.p[2] - was[i]![1]!) / far]);
        if (Math.hypot(o.p[0] - n.p[0], o.p[2] - n.p[2]) > 1e-9) return;
        if (Math.abs(o.p[0] - HOME[0]) > 0.4 || Math.abs(o.p[2] - HOME[1]) > 0.4) return;
        const poly = footprintOf(o);
        cards.forEach((card, k) => {
          if (gapBetween(poly, polys[k]!) !== 0) return;
          sinkMm = Math.max(sinkMm, (card.p[1] + halfOf(card) - (o.p[1] - halfOf(o))) * 1000);
          if (Math.abs(o.p[1] - n.p[1]) * 1000 > jumpMm) { jumpMm = Math.abs(o.p[1] - n.p[1]) * 1000; jumpWho = `${o.id} at tick ${ticks}`; }
        });
      });
      if (ticks > 2 && pairs.every(([o, n]) => (o.asleep || o.heldBy !== null) && (n.asleep || n.heldBy !== null))) break;
    }
    expect(ticks, `${label}: both worlds at rest within 400 ticks`).toBeLessThan(400);
    expect(JSON.stringify(cards.map((c) => [c.p, c.q])), `${label}: neither card is moved`).toBe(cardsWas);
    expect(sinkMm, `${label}: the most a thing over a card was under the card's top, mm`).toBeLessThanOrEqual(1e-3);
    expect(jumpMm, `${label}: the most the height of a thing over a card (${jumpWho}) was from its height with no card, mm`).toBeLessThanOrEqual(1 + 1e-3);
    let apartMm = 0;
    let wentOn = 0;
    let goneBack = 0;
    let turned = 0;
    let onCard = 0;
    // How far past the first place where its outline as it lies is 5.0 mm clear of both cards a thing that went back lies, the most (B1931, 3).
    let pastMm = 0;
    for (const [o, n] of pairs) {
      if (o.where !== "table" || n.where !== "table") continue;
      const mm = Math.hypot(o.p[0] - n.p[0], o.p[2] - n.p[2]) * 1000;
      const gapMm = gapTo(footprintOf(o), polys) * 1000;
      if (gapMm === 0) onCard++;
      if (gapTo(footprintOf(n), polys) === 0) {
        // (b): with no card it ends on a card's place.
        wentOn++;
        const seat = (o.owner ?? "You") as SeatName;
        const side = isPastLineOf(seat, [n.p[0], n.p[2]]);
        expect(isPastLineOf(seat, [o.p[0], o.p[2]]), `${label}: ${o.id} is on the side of ${seat}'s line where it lies with no card (past it: ${side})`).toBe(side);
        const head = heading.get(o.id) ?? [0, 0];
        const from: Flat = [n.p[0], n.p[2]];
        const on = placeAlong(o, polys, from, head, OFF_THE_CARD.headClearM * 1000);
        const back = placeAlong(o, polys, from, [-head[0], -head[1]], OFF_THE_CARD.headClearM * 1000);
        // `free` reads what stands ahead roughly and wide (aheadOf): where it says free the way is free.
        const free = (to: Flat, way: Flat) => isPastLineOf(seat, to) === side && aheadOf(A.things, o, from, way, Math.hypot(to[0] - from[0], to[1] - from[1])) === "";
        const at = (to: Flat) => isPastLineOf(seat, to) === side && Math.hypot(o.p[0] - to[0], o.p[2] - to[1]) * 1000 <= 0.05;
        // A thing on its side: the first place back along its heading where the circle the rule reads it by
        // is 5.0 mm clear of both cards (B1931, 3).
        const backWide = o.data.tip === true && !kindOf(o.kind).flat ? placeAlong(o, polys, from, [-head[0], -head[1]], OFF_THE_CARD.headClearM * 1000, wideOf(o)) : back;
        // Of the two that keep its side, the nearer to its place with no card (the lead's B1480, 2).
        const farOf = (to: Flat) => Math.hypot(to[0] - from[0], to[1] - from[1]);
        if (at(on)) {
          // On along its heading, to the first place 5.0 mm clear of both cards.
          expect(farOf(on) <= farOf(back) + 1e-6 || !free(back, [-head[0], -head[1]]), `${label}: ${o.id} went on along its heading ${(farOf(on) * 1000).toFixed(1)} mm; back along it a free place on its side lies nearer, ${(farOf(back) * 1000).toFixed(1)} mm`).toBe(true);
        } else if (at(back)) {
          goneBack++;
          expect(farOf(back) <= farOf(on) + 1e-6 || !free(on, head), `${label}: ${o.id} went back along its heading ${(farOf(back) * 1000).toFixed(1)} mm; on along it a free place on its side lies nearer, ${(farOf(on) * 1000).toFixed(1)} mm`).toBe(true);
        } else if (at(backWide)) {
          // On its side, back along its heading: where the circle the rule reads it by is 5.0 mm clear, past
          // the first place where its outline as it lies is (B1931, 3: "12.7 mm further back is a smaller
          // move before the player's eyes than 105 mm across the card").
          goneBack++;
          pastMm = Math.max(pastMm, Math.hypot(backWide[0] - back[0], backWide[1] - back[1]) * 1000);
          expect(gapMm, `${label}: ${o.id}, on its side, back along its heading: its outline's gap to the nearer card, mm`).toBeGreaterThanOrEqual(OFF_THE_CARD.headClearM * 1000 - 1e-3);
          expect(farOf(backWide) <= farOf(on) + 1e-6 || !free(on, head), `${label}: ${o.id} went back along its heading ${(farOf(backWide) * 1000).toFixed(1)} mm; on along it a free place on its side lies nearer, ${(farOf(on) * 1000).toFixed(1)} mm`).toBe(true);
        } else {
          // Neither keeps its side or is free: the nearest free place on its side, with the rest gap.
          turned++;
          expect(free(on, head) || free(back, [-head[0], -head[1]]), `${label}: ${o.id} turned from its heading: a way along it is free and keeps its side`).toBe(false);
          expect(gapMm, `${label}: ${o.id}, turned from its heading: its gap to the nearer card, mm`).toBeGreaterThanOrEqual(CLEAR_MM);
        }
      } else {
        apartMm = Math.max(apartMm, mm);
        expect(mm, `${label}: ${o.id} lies this far from where it lies with no card, mm`).toBeLessThanOrEqual(1);
      }
    }
    expect(onCard, `${label}: things at rest over a card`).toBe(0);
    return { apartMm, wentOn, goneBack, turned, sinkMm, jumpMm, ticks, pastMm, wentMm: Math.hypot(a.p[0] - b.p[0], a.p[2] - b.p[2]) * 1000 };
  };

  it("the things that lie beside the card, shoved at it as they lie: the ashtray and a die", () => {
    const rows: string[] = [];
    for (const [id, dir] of [["ashtray", [1, 0]], ["dice.0", [-1, 0]]] as [string, [number, number]][]) {
      for (const speed of SPEEDS) {
        const read = two((made) => {
          const t = thingById(made.things, id)!;
          expect(t, id).toBeDefined();
          return t;
        }, dir, speed, `${id} shoved at ${speed} m/s`);
        rows.push(`${id} at ${speed} m/s: ${read.wentOn} thing(s) would have ended on a card's place (${read.goneBack} of them went back along the heading, ${read.turned} turned from it), the shoved thing ${read.wentMm.toFixed(1)} mm from its place with no card; the others at most ${read.apartMm.toFixed(3)} mm; under the card's top ${read.sinkMm.toFixed(3)} mm, raised ${read.jumpMm.toFixed(2)} mm; ${read.ticks} ticks`);
      }
    }
    console.log(`MEASURED things beside the ranking card shoved at it, each against the same shove with no card:\n${rows.join("\n")}`);
  });

  it("seven kinds of thing put on the free felt 50 mm from the card's far side and shoved at it, straight and 35 degrees aslant", () => {
    const kinds: [string, Quat][] = [["glass", [0, 0, 0, 1]], ["ashtray", [0, 0, 0, 1]], ["roll", [0, 0, 0, 1]], ["lighter", [0, 0, 0, 1]], ["die", [0, 0, 0, 1]], ["keys", [0, 0, 0, 1]], ["card", qLying(0)]];
    let cases = 0;
    let wentOn = 0;
    let turned = 0;
    let goneBack = 0;
    let rodeOver = 0;
    const worst = { apartMm: 0, sinkMm: 0, jumpMm: 0, what: "" };
    // For each kind and speed: how far past the first place where its outline as it lies is 5.0 mm clear of
    // both cards a thing laid back along its heading lies, the most over the six shoves (B1931, 3: "the row
    // prints, for each of the seven kinds and each speed, how far the place lies past the first card-clear
    // place").
    const past = new Map<string, number>();
    const worstPast = { mm: 0, what: "" };
    for (const [kind, q] of kinds) {
      for (const dx of [-0.04, 0, 0.04]) {
        for (const slant of [0, 35]) {
          for (const speed of SPEEDS) {
            const label = `a ${kind} 50 mm from the card's far side, ${dx} m along it, shoved ${slant} degrees aslant at ${speed} m/s`;
            const dir: [number, number] = [Math.sin(deg(slant)), Math.cos(deg(slant))];
            const read = two((made) => {
              const { things } = made;
              const t = makeThing(things, kind, [0, 0, 0], { id: `${kind}.shoved` });
              // The card's far side (toward the pot) is its side at z = 0.161 - 0.0525; the thing's own reach is read from its outline.
              layAt(things, t, HOME[0] + dx, 0, q);
              const reach = Math.max(...footprintOf(t).map((p) => p[1] - t.p[2]));
              layAt(things, t, HOME[0] + dx, HOME[1] - kindOf("ranking_card").size[0] / 2 - reach - 0.05, q);
              for (let i = 0; i < 5; i++) made.step();
              expect(leastGap(things, t).mm, `${label}: it starts on free felt, its gap to the nearest thing, mm`).toBeGreaterThan(40);
              return t;
            }, dir, speed, label);
            wentOn += read.wentOn;
            turned += read.turned;
            goneBack += read.goneBack;
            past.set(`${kind} at ${speed} m/s`, Math.max(past.get(`${kind} at ${speed} m/s`) ?? 0, read.pastMm));
            if (read.pastMm > worstPast.mm) { worstPast.mm = read.pastMm; worstPast.what = label; }
            if (read.jumpMm > 0.5) rodeOver++;
            if (read.apartMm > worst.apartMm) { worst.apartMm = read.apartMm; worst.what = label; }
            worst.sinkMm = Math.max(worst.sinkMm, read.sinkMm);
            worst.jumpMm = Math.max(worst.jumpMm, read.jumpMm);
            cases++;
          }
        }
      }
    }
    expect(cases).toBe(kinds.length * 3 * 2 * SPEEDS.length);
    console.log(`MEASURED a thing laid back along its heading: how far it lies past the first place where its outline as it lies is 5.0 mm clear of both cards, mm, the most over the six shoves of each kind and speed (0.0: none lay past it): ${[...past].map(([k, mm]) => `${k} ${mm.toFixed(1)}`).join("; ")}. The worst: ${worstPast.mm.toFixed(1)} mm (${worstPast.what || "none"})`);
    // The lead's B1931 (3): "If any case lies more than 30 mm past, stop and send it to me instead of committing."
    expect(worstPast.mm, `the farthest past the first card-clear place (${worstPast.what})`).toBeLessThanOrEqual(30);
    expect(rodeOver, "shoves in which a thing rode over the card").toBeGreaterThan(cases / 3);
    console.log(`MEASURED ${cases} shoves at the ranking card from the free felt, each against the same shove with no card: in ${rodeOver} a thing rode over the card; ${wentOn} thing(s) would have ended on a card's place: ${wentOn - goneBack - turned} went on along their heading to ${OFF_THE_CARD.headClearM * 1000} mm clear of both cards, ${goneBack} back along it (on would not keep their side of the line, or a thing stands there), ${turned} turned from it (the nearest free way on their side, ${CLEAR_MM} mm or more clear); every other thing lies within ${worst.apartMm.toFixed(3)} mm of its place with no card (${worst.what}); the most under the card's top ${worst.sinkMm.toFixed(3)} mm, the most raised ${worst.jumpMm.toFixed(2)} mm`);
  });

  // The lead's B1768 (4), Dec 6, 2026: the house card goes 45 mm left, to (0.010, 0.29), and with it there this
  // shove stopped the row above: "keys.shoved turned from its heading: a way along it is free and keeps its
  // side". MEASURED on f107110d with the card there: the keys knock dice.0 on along their own heading; on the
  // tick the keys choose their way off the card (their speed 0.2846 m/s, 8.7 mm short of where they would come to
  // lie) the die is 52.7 mm ahead of them at (0.1400, 0.2560), going on at 0.825 m/s, and the way on was read as
  // barred by the die where it was on that tick. The die comes to lie at (0.1848, 0.3407), 36.05 mm clear of the
  // keys' outline at the place on along their heading. The rule: a standing thing still on its way is read
  // where it comes to lie by itself (things.ts, inAStandingThing), as the rule reads the mover itself.
  it("a standing thing still on its way bars a way off the card where it comes to lie, not where it is: the keys knock a die on along their heading and go on after it (B1768, 4)", () => {
    const kind = "keys";
    const dir: [number, number] = [Math.sin(deg(35)), Math.cos(deg(35))];
    const label = "the house card at (0.010, 0.29); a keys 50 mm from the ranking card's far side, shoved 35 degrees aslant at 1.5 m/s";
    const read = two((made) => {
      const { things } = made;
      const house = thingById(things, "house_card");
      if (house) {
        house.p[0] = 0.01;
        expect(house.asleep, "the house card lies at rest at its new place").toBe(true);
      }
      const t = makeThing(things, kind, [0, 0, 0], { id: `${kind}.shoved` });
      layAt(things, t, HOME[0], 0, [0, 0, 0, 1]);
      const reach = Math.max(...footprintOf(t).map((p) => p[1] - t.p[2]));
      layAt(things, t, HOME[0], HOME[1] - kindOf("ranking_card").size[0] / 2 - reach - 0.05, [0, 0, 0, 1]);
      return t;
    }, dir, 1.5, label);
    expect(read.wentOn, `${label}: things that with no card end on a card's place`).toBeGreaterThanOrEqual(1);
    expect(read.turned, `${label}: things turned from their heading`).toBe(0);
    expect(read.goneBack, `${label}: things gone back along their heading`).toBe(0);
    console.log(`MEASURED ${label}: ${read.wentOn} thing(s) would have ended on a card's place, ${read.wentOn - read.goneBack - read.turned} went on along the heading, ${read.goneBack} back, ${read.turned} turned; the keys lie ${read.wentMm.toFixed(1)} mm from their place with no card; at rest in ${read.ticks} ticks`);
  });

  it("the ranking card itself shoved at what lies beside it: toward the dice, the ashtray, the house card and the free felt; the house card shoved at the ranking card", () => {
    const rows: string[] = [];
    for (const [toward, dir] of [["the dice", [1, 0]], ["the ashtray", [-1, 0]], ["the house card", [0, 1]], ["the free felt", [0, -1]]] as [string, [number, number]][]) {
      for (const speed of SPEEDS) {
        const made = makeWorld();
        const card = thingById(made.things, "ranking_card")!;
        const others = placesOf(made.things, [card]);
        const read = shove(made, card, dir, speed, `the ranking card shoved toward ${toward} at ${speed} m/s`);
        expect(movedOf(made.things, others, [card]), `the ranking card shoved toward ${toward} at ${speed} m/s: nothing else is moved`).toEqual([]);
        rows.push(`toward ${toward} at ${speed} m/s: went ${read.wentMm.toFixed(1)} mm, back ${read.backMm.toFixed(2)} mm, at rest ${read.gapMm.toFixed(2)} mm from the nearest thing, ${read.ticks} ticks`);
      }
    }
    // The house card is the other of the two that lie low (B1461, 5): shoved at the ranking card it stops beside it.
    for (const speed of SPEEDS) {
      const made = makeWorld();
      const house = thingById(made.things, "house_card")!;
      const others = placesOf(made.things, [house]);
      const read = shove(made, house, [0, -1], speed, `the house card shoved toward the ranking card at ${speed} m/s`);
      expect(movedOf(made.things, others, [house]), `the house card shoved toward the ranking card at ${speed} m/s: nothing else is moved`).toEqual([]);
      rows.push(`the house card toward the ranking card at ${speed} m/s: went ${read.wentMm.toFixed(1)} mm, back ${read.backMm.toFixed(2)} mm, at rest ${read.gapMm.toFixed(2)} mm from the ranking card, ${read.ticks} ticks`);
    }
    console.log(`MEASURED the ranking card shoved, and the house card shoved at it:\n${rows.join("\n")}`);
  });
});

// THE CARD'S CORNER AGAINST A ROUND THING (the lead's B1768, 4, Dec 6, 2026: the house card goes to (0.010, 0.29)).
// MEASURED on f18eb4f9 with the card there: the ashtray at (-0.150, 0.188), its outline 6.99 mm from the card's
// outline off the card's corner, was read 0.0 mm clear of the card (clearOfCard read the round thing's reach
// along each of the card's two sides, a square about its circle), and the call that says where a thing is laid
// answered the card's own place 12.0 mm off. The rule (things.ts, clearOfCard and deepInCard): a thing read as
// a circle is read by its circle off the card's corner too. The circle is the one about the 16-sided outline
// (ROUND_OUT), so the reading is never over the outline's gap and at most 1.96 % of the radius under it.
describe("a round thing off the card's corner is read by its circle (things.ts, clearOfCard, deepInCard; B1768, 4)", () => {
  const world = () => {
    const made = makeWorld();
    const house = thingById(made.things, "house_card")!;
    const ashtray = thingById(made.things, "ashtray")!;
    house.p[0] = 0.01;
    house.p[2] = 0.29;
    // The ashtray where it lay when this was measured (its place is now (-0.152, 0.182), B2219 and B2240).
    ashtray.p[0] = -0.15;
    ashtray.p[2] = 0.188;
    return { made, house, ashtray };
  };
  it("the ashtray, its outline 6.99 mm from the house card's at (0.010, 0.29), is 5 mm clear of the card and not 7.5 mm clear of it", () => {
    const { house, ashtray } = world();
    const kind = kindOf("ashtray");
    const gapMm = gapBetween(footprintOf(house), footprintOf(ashtray)) * 1000;
    expect(gapMm, "outline to outline, mm").toBeGreaterThan(6.9);
    expect(gapMm, "outline to outline, mm").toBeLessThan(7.1);
    expect(clearOfCard(house, house.p[0], house.p[2], ashtray, kind, ashtray.p[0], ashtray.p[2], 0.005), "5 mm clear").toBe(true);
    expect(deepInCard(house, house.p[0], house.p[2], ashtray, kind, ashtray.p[0], ashtray.p[2], 0.005), "what it lacks of 5 mm").toBe(0);
    expect(clearOfCard(house, house.p[0], house.p[2], ashtray, kind, ashtray.p[0], ashtray.p[2], 0.0075), "7.5 mm clear").toBe(false);
    console.log(`MEASURED the ashtray at (${ashtray.p[0].toFixed(3)}, ${ashtray.p[2].toFixed(3)}) and the house card at (0.010, 0.290): outline to outline ${gapMm.toFixed(2)} mm`);
  });
  // The lead's B1795 (2): "the card laid there and woken lies within 1 mm of (0.010, 0.29) when it has come to rest
  // (the slide the shop's builder read at x 0.012 and 0.008)".
  it.each([0.008, 0.01, 0.012])("the house card laid at (%f, 0.29) and woken lies within 1 mm of where it was laid when it has come to rest", (x) => {
    const { made, house } = world();
    house.p[0] = x;
    wake(house);
    let ticks = 0;
    for (; ticks < 300; ticks++) {
      made.step();
      if (house.asleep && ticks > 2) break;
    }
    expect(house.asleep, "at rest within 300 ticks").toBe(true);
    const offMm = Math.hypot(house.p[0] - x, house.p[2] - 0.29) * 1000;
    console.log(`MEASURED the house card laid at (${x}, 0.29) and woken: at rest after ${ticks} ticks, ${offMm.toFixed(3)} mm from where it was laid`);
    expect(offMm, "from where it was laid, mm").toBeLessThanOrEqual(1);
  });
  it("the ashtray set at every place of a 2 mm grid about the card: where it is read clear by a gap the outlines are that far apart or more, and where it is not they are less than the gap and 1.96 % of its radius apart; what it lacks is never more than it must move", () => {
    const { house, ashtray } = world();
    const kind = kindOf("ashtray");
    const r = Math.max(kind.size[0], kind.size[2]) / 2;
    const rough = r * (ROUND_OUT - 1);
    const card = footprintOf(house);
    const own = footprintOf(ashtray).map((p): [number, number] => [p[0] - ashtray.p[0], p[1] - ashtray.p[2]]);
    const gapAt = (x: number, z: number): number => gapBetween(card, own.map((p): [number, number] => [p[0] + x, p[1] + z]));
    let read = 0;
    let clearPlaces = 0;
    let most = 0;
    let mostAt = "";
    const leastOver: Record<string, number> = {};
    for (const clear of [0.003, 0.005, 0.01]) {
      for (let x = house.p[0] - 0.2; x <= house.p[0] + 0.2 + 1e-9; x += 0.002) {
        for (let z = house.p[2] - 0.17; z <= house.p[2] + 0.17 + 1e-9; z += 0.002) {
          const gap = gapAt(x, z);
          const isClear = clearOfCard(house, house.p[0], house.p[2], ashtray, kind, x, z, clear);
          const lacks = deepInCard(house, house.p[0], house.p[2], ashtray, kind, x, z, clear);
          read++;
          expect(lacks === 0, `at (${x.toFixed(3)}, ${z.toFixed(3)}) with ${clear * 1000} mm: it lacks nothing where it is clear, and only there`).toBe(isClear);
          if (isClear) {
            clearPlaces++;
            leastOver[`${clear * 1000}`] = Math.min(leastOver[`${clear * 1000}`] ?? Infinity, gap);
            if (gap < clear - 1e-9) expect.fail(`at (${x.toFixed(3)}, ${z.toFixed(3)}) with ${clear * 1000} mm: read clear, the outlines ${(gap * 1000).toFixed(3)} mm apart`);
          } else {
            const under = gap - clear;
            if (under > most) { most = under; mostAt = `(${x.toFixed(3)}, ${z.toFixed(3)}) with ${clear * 1000} mm`; }
            // What it lacks is no more than the least it must move to be clear: no place nearer than that is read clear (8 ways).
            for (let k = 0; k < 8; k++) {
              const far = lacks * 0.98;
              if (clearOfCard(house, house.p[0], house.p[2], ashtray, kind, x + far * Math.cos((k * Math.PI) / 4), z + far * Math.sin((k * Math.PI) / 4), clear)) expect.fail(`at (${x.toFixed(3)}, ${z.toFixed(3)}) with ${clear * 1000} mm: it lacks ${(lacks * 1000).toFixed(3)} mm, and ${(far * 1000).toFixed(3)} mm off it is clear`);
            }
          }
        }
      }
    }
    expect(clearPlaces).toBeGreaterThan(read / 10);
    expect(most * 1000, `the most the outlines were apart over the gap where it was read not clear, at ${mostAt}, mm`).toBeLessThanOrEqual(rough * 1000 + 1e-6);
    for (const [mm, gap] of Object.entries(leastOver)) expect(gap * 1000, `the least the outlines were apart where it was read ${mm} mm clear, mm`).toBeGreaterThanOrEqual(Number(mm) - 1e-6);
    console.log(`MEASURED the ashtray at ${read} places about the house card (gaps 3, 5 and 10 mm), ${clearPlaces} read clear: the least the outlines were apart where it was read clear: ${Object.entries(leastOver).map(([mm, gap]) => `${(gap * 1000).toFixed(3)} mm with ${mm} mm`).join(", ")}; read clear with the outlines nearer than the gap 0 times; read not clear with the outlines at most ${(most * 1000).toFixed(3)} mm over the gap, at ${mostAt} (1.96 % of its radius is ${(rough * 1000).toFixed(3)} mm)`);
  });
});
