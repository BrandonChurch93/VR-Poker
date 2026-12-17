// THE HAND THAT HOLDS A BOOMBOX, OR HAS JUST LET IT GO, PRESSES NONE OF ITS KEYS (the lead's B9608, B9621, Dec 16,
// 2026; src/shop/boomkeys.ts, keysPressed).
//
// What was seen (tests/shop.hands-combinations.test.ts on the branch scratch/shop_wire_builder-red-witness-on-
// dead6fa2, commit 806f88b6): the boombox carried into Sal by the hands' own toss and let go there was heard as
// "work boombox.stop" on the tick the hand opened. keyUnder reads no key of the boombox a hand holds (its fingers
// are round the handle), so on the tick the hand said it held nothing, a fingertip lying on a key "came onto a key
// it was not on the tick before", and one use was given.
//
// These rows play no night: a boombox at the room's middle, two hands, and keysPressed called tick by tick, the
// fingertip put where the row says by the hand's own measure (src/shop/touch.ts, indexTipOf).
import { describe, expect, it } from "vitest";
import type { HandSide, Quat, Vec3, World } from "../src/core/world";
import { HAND } from "../src/hands/skeleton";
import { BOOM_KEYS, keyUnder, keysPressed, newKeysOn, type BoomKey } from "../src/shop/boomkeys";
import { indexTipOf } from "../src/shop/touch";

const SIDES: readonly HandSide[] = ["left", "right"];
const other = (side: HandSide): HandSide => (side === "left" ? "right" : "left");
const NO_TURN: Quat = [0, 0, 0, 1];
const CURL: [number, number, number, number, number] = [0, 0, 0, 0, 0];
/** Where each boombox stands, upright and unturned. */
const AT: Record<string, Vec3> = { A: [0, 1, 0], B: [1, 1, 0] };
/** A fingertip's middle resting on a key's top, in the room. */
const tipOn = (box: string, key: BoomKey): Vec3 => [AT[box]![0] + BOOM_KEYS.x[key], AT[box]![1] + BOOM_KEYS.topY + BOOM_KEYS.upM + HAND.tipRadius, AT[box]![2] + BOOM_KEYS.z];
/** A hand's breadth over the same place: on no key. */
const over = (box: string, key: BoomKey): Vec3 => [tipOn(box, key)[0], tipOn(box, key)[1] + 0.08, tipOn(box, key)[2]];

/** The little of a world that keysPressed reads: two open hands far from every key, the boomboxes named, no tape playing. */
const room = (boxes: readonly string[]) => {
  const hand = () => ({ wrist: { p: [0, 3, 0] as Vec3, q: NO_TURN }, pinch: 0, curl: [...CURL], holds: null as string | null });
  const world = {
    tick: 0,
    hands: { left: hand(), right: hand() },
    things: { list: boxes.map((id) => ({ id, kind: "boombox", where: "table", p: AT[id]!, q: NO_TURN })) },
    shop: { boomboxPlaying: false },
  };
  const on = newKeysOn();
  /** Puts the hand's index fingertip at a place of the room. */
  const tipTo = (side: HandSide, at: Vec3): void => {
    const h = world.hands[side];
    const off = indexTipOf(side, { p: [0, 0, 0], q: NO_TURN }, h.pinch, h.curl as typeof CURL);
    h.wrist = { p: [at[0] - off[0], at[1] - off[1], at[2] - off[2]], q: NO_TURN };
  };
  /** One tick: what keysPressed gives, as the keys' names. */
  const tick = (): string[] => {
    world.tick++;
    return keysPressed(world as unknown as World, on).map((u) => u.kind);
  };
  /** `n` ticks with nothing moved: every use given in them. */
  const ticks = (n: number): string[] => {
    const out: string[] = [];
    for (let i = 0; i < n; i++) out.push(...tick());
    return out;
  };
  const under = (side: HandSide) => keyUnder(world as unknown as World, side);
  return { world, tipTo, tick, ticks, under };
};

describe("the hand that holds a boombox, or has just let it go, presses none of its keys (src/shop/boomkeys.ts, keysPressed)", () => {
  it.each(SIDES)("(1) the %s hand holds the boombox with its fingertip lying on stop, and lets go: no use on the tick of the let-go nor on the thirty after it, the fingertip never moved", (side) => {
    const r = room(["A"]);
    r.world.hands[side].holds = "A";
    r.tipTo(side, tipOn("A", "stop"));
    expect(r.under(side), "a hand is not read against the boombox it holds").toBeNull();
    expect(r.ticks(5), "held").toEqual([]);
    r.world.hands[side].holds = null;
    expect(r.under(side), "let go, the fingertip is on stop").toEqual({ thing: "A", key: "stop" });
    expect(r.tick(), "the tick of the let-go").toEqual([]);
    expect(r.ticks(30), "the thirty ticks after").toEqual([]);
  });

  it.each(SIDES)("(2) the frames of an opening %s hand: off every key on the tick of the let-go, on stop the tick after, on eject, off, on play, on stop again, all within six ticks: no use", (side) => {
    const r = room(["A"]);
    r.world.hands[side].holds = "A";
    r.tipTo(side, over("A", "stop"));
    expect(r.ticks(5), "held").toEqual([]);
    r.world.hands[side].holds = null;
    const got: string[] = [];
    got.push(...r.tick());
    for (const at of [tipOn("A", "stop"), tipOn("A", "eject"), over("A", "eject"), tipOn("A", "play"), tipOn("A", "stop")]) {
      r.tipTo(side, at);
      got.push(...r.tick());
    }
    expect(got).toEqual([]);
  });

  it.each(SIDES)("(3) pressed again after the %s hand is lifted: let go, the fingertip a hand's breadth over the keys for thirty ticks, then down on stop: one use, stop, once; and down on play after another lift: play, once", (side) => {
    const r = room(["A"]);
    r.world.hands[side].holds = "A";
    r.tipTo(side, tipOn("A", "stop"));
    expect(r.ticks(5), "held").toEqual([]);
    r.world.hands[side].holds = null;
    expect(r.ticks(3), "let go, lying on stop").toEqual([]);
    r.tipTo(side, over("A", "stop"));
    expect(r.ticks(30), "lifted").toEqual([]);
    r.tipTo(side, tipOn("A", "stop"));
    expect(r.ticks(10), "down on stop").toEqual(["stop"]);
    r.tipTo(side, over("A", "play"));
    expect(r.ticks(5), "lifted again").toEqual([]);
    r.tipTo(side, tipOn("A", "play"));
    expect(r.ticks(10), "down on play").toEqual(["play"]);
  });

  it.each(SIDES)("(4) the fingertip of the %s hand never leaves the keys after the let-go: slid from stop to eject sixty ticks later it gives no use; lifted and put down on eject it gives one", (side) => {
    const r = room(["A"]);
    r.world.hands[side].holds = "A";
    r.tipTo(side, tipOn("A", "stop"));
    expect(r.ticks(5), "held").toEqual([]);
    r.world.hands[side].holds = null;
    expect(r.ticks(60), "lying on stop").toEqual([]);
    r.tipTo(side, tipOn("A", "eject"));
    expect(r.ticks(5), "slid to eject, never lifted").toEqual([]);
    r.tipTo(side, over("A", "eject"));
    expect(r.ticks(2), "lifted").toEqual([]);
    r.tipTo(side, tipOn("A", "eject"));
    expect(r.ticks(5), "down on eject").toEqual(["eject"]);
  });

  it.each(SIDES)("(5) the %s hand holds the boombox and the other hand's fingertip comes down on its play, then its stop: each is one use; the holding hand then lets go with the other fingertip still on stop: no use more", (side) => {
    const r = room(["A"]);
    const by = other(side);
    r.world.hands[side].holds = "A";
    r.tipTo(side, tipOn("A", "eject"));
    r.tipTo(by, over("A", "play"));
    expect(r.ticks(5), "held, the other hand over the keys").toEqual([]);
    r.tipTo(by, tipOn("A", "play"));
    expect(r.ticks(5), "the other hand on play").toEqual(["play"]);
    r.tipTo(by, over("A", "stop"));
    expect(r.ticks(2), "lifted").toEqual([]);
    r.tipTo(by, tipOn("A", "stop"));
    expect(r.ticks(5), "the other hand on stop").toEqual(["stop"]);
    r.world.hands[side].holds = null;
    expect(r.ticks(30), "the holding hand lets go, its own fingertip on eject, the other's on stop").toEqual([]);
  });

  it.each(SIDES)("(6) the %s hand holds one boombox and presses another's stop: one use; it lets go of the first with the fingertip still on the second's key: no use more", (side) => {
    const r = room(["A", "B"]);
    r.world.hands[side].holds = "A";
    r.tipTo(side, over("B", "stop"));
    expect(r.ticks(5), "held, over the other boombox").toEqual([]);
    r.tipTo(side, tipOn("B", "stop"));
    expect(r.ticks(5), "on the other boombox's stop").toEqual(["stop"]);
    r.world.hands[side].holds = null;
    expect(r.ticks(30), "let go of the first").toEqual([]);
  });

  it.each(SIDES)("(7) the other arm: a %s hand that never held the boombox comes down on stop: one use, on the tick it comes onto the key, and none while it stays", (side) => {
    const r = room(["A"]);
    r.tipTo(side, over("A", "stop"));
    expect(r.ticks(5), "over the key").toEqual([]);
    r.tipTo(side, tipOn("A", "stop"));
    expect(r.tick(), "the tick it comes onto the key").toEqual(["stop"]);
    expect(r.ticks(30), "it stays").toEqual([]);
  });
});
