// THE TAKE-OFF (the lead's ruling B930, 2; src/shop/takeoff.ts): when the table is full and the head sees every
// bought thing, the shop names one thing in world.shop.takeOff for Sal's hand to take off the table.
//
// The table's own `mayTakeOff(list, thing)` is not written yet. Every test here sets a STAND-IN for it on the
// engine, and a stand-in for the table's part (the named thing's row says "away" at since + 196). Outside a test
// the engine has no function and names nothing: that is held here too.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { emptyWorld, type Thing, type World } from "../src/core/world";
import { setPictureT } from "../src/scenes/table";
import { stepBought } from "../src/scenes/table/bought";
import { stepPaths } from "../src/scenes/table/cards";
import { guardClockTicks, nonPotDollars, type ServeGate } from "../src/shop/buying";
import { SHOP_CAP, SHOP_CAP_VIEW_DEGREES, SHOP_FULL_PLATE_SECONDS, SHOP_WAIT_LIMIT_SECONDS } from "../src/shop/cap";
import { SHOP_ITEMS, secondsToTicks, type ShopItemId } from "../src/shop/catalog";
import { createShopEngine } from "../src/shop/engine";
import { plateFromWorld, plateText } from "../src/shop/plate";
import { TAKE_OFF, createTakeOffState, stepTakeOff, takeOffChoice, takeOffChoices, takeOffSet, type TakeOffAsk, type TakeOffThing } from "../src/shop/takeoff";

// The ruling's numbers, written out: a test fails by its count if the code's numbers move.
const WAIT = 600;
const TOUCH = 48;
const LIFT = 60;
const AWAY = 196;
const REST = 228;
const GIVE_UP = 600;
const AGAIN = 60;
const LIMIT = 1_800;

const isBought = (t: Thing): boolean => !!t && t.where !== "away" && typeof t.data?.bought === "string";
const headQ = (yawDeg: number, pitchDeg: number): [number, number, number, number] => {
  const y = (yawDeg * Math.PI) / 360;
  const p = (pitchDeg * Math.PI) / 360;
  return [Math.cos(y) * Math.sin(p), Math.sin(y) * Math.cos(p), -Math.sin(y) * Math.sin(p), Math.cos(y) * Math.cos(p)];
};
const degreesOff = (head: { p: readonly number[]; q: readonly number[] }, at: readonly number[]): number => {
  const [x, y, z, w] = head.q;
  const f = [-(2 * (x * z + w * y)), -(2 * (y * z - w * x)), -(1 - 2 * (x * x + y * y))];
  const d = [at[0] - head.p[0], at[1] - head.p[1], at[2] - head.p[2]];
  return (Math.acos((f[0] * d[0] + f[1] * d[1] + f[2] * d[2]) / Math.hypot(d[0], d[1], d[2])) * 180) / Math.PI;
};

// ---- the rule on its own rows ----

const row = (n: number, more: Partial<{ where: string; heldBy: unknown; path: boolean; id: string; bought: string | null }> = {}): TakeOffThing => ({
  id: more.id ?? `bought.${n}`,
  where: more.where ?? "table",
  heldBy: more.heldBy ?? null,
  data: more.bought === null ? {} : { bought: more.bought ?? `bought.${n}`, ...(more.path ? { path: true } : {}) },
});
const eightRows = (): TakeOffThing[] => [1, 2, 3, 4, 5, 6, 7, 8].map((n) => row(n, [3, 4, 8].includes(n) ? { where: "floor" } : {}));
/** An ask on which a thing is named: the first order waiting since tick 100, pressed on 99, everything else open. */
const ask = (tick: number, over: Partial<TakeOffAsk> = {}): TakeOffAsk => ({
  tick,
  first: { orderId: "order.9", orderedAtTick: 99, waiting: true, waitingSinceTick: 100 },
  cap: { waits: true },
  serveRuns: false,
  gateOpen: true,
  limitTicks: LIMIT,
  list: eightRows(),
  mayTakeOff: () => true,
  ...over,
});

describe("the take-off (B930, 2): the rule", () => {
  it(`the numbers: a wait of ${WAIT} ticks, the touch at ${TOUCH}, no move before ${LIFT}, away at ${AWAY}, the hand at rest at ${REST}, given up at ${GIVE_UP}, named again no sooner than ${AGAIN} ticks after the player took the thing; the guard's limit ${LIMIT}`, () => {
    expect(TAKE_OFF).toEqual({ waitTicks: WAIT, touchTicks: TOUCH, liftTicks: LIFT, awayTicks: AWAY, restTicks: REST, giveUpTicks: GIVE_UP, againAfterTicks: AGAIN });
    expect(secondsToTicks(SHOP_WAIT_LIMIT_SECONDS, config)).toBe(LIMIT);
    expect(TOUCH).toBeLessThan(LIFT);
    expect(LIFT).toBeLessThan(AWAY);
    expect(AWAY).toBeLessThan(REST);
    // a thing named on the first tick it can be is away before the guard's limit, with room for a second and a third
    expect(1 + WAIT + 3 * (REST + 1)).toBeLessThan(LIMIT);
  });

  it("which thing: the oldest bought thing on the table the table says yes for; never one by the floor, in a hand, with a man, on its way, away, or not bought; with no function, none", () => {
    const yes = (): boolean => true;
    expect(takeOffChoice(eightRows(), yes)?.id).toBe("bought.1");
    // the table says no for the oldest: the next oldest on the table
    expect(takeOffChoice(eightRows(), (_l, t) => t.id !== "bought.1")?.id).toBe("bought.2");
    // the oldest three on the table refused: the next is not bought.3 or bought.4 (by the floor) but bought.6
    expect(takeOffChoice(eightRows(), (_l, t) => !["bought.1", "bought.2", "bought.5"].includes(t.id))?.id).toBe("bought.6");
    expect(takeOffChoice(eightRows(), () => false)).toBeNull();
    expect(takeOffChoice(eightRows(), null)).toBeNull();
    expect(takeOffChoice(null, yes)).toBeNull();
    // oldest by the order's number, not by the list's order, and 10 after 9
    expect(takeOffChoice([row(10), row(9), row(12)], yes)?.id).toBe("bought.9");
    // two things of one order: by id
    expect(takeOffChoice([row(4, { id: "bought.4.b" }), row(4, { id: "bought.4.a" })], yes)?.id).toBe("bought.4.a");
    // each of these is passed over, and the function is not even asked about it
    const asked: string[] = [];
    const list = [row(1, { where: "floor" }), row(2, { where: "hand" }), row(3, { heldBy: "R" }), row(4, { where: "man" }), row(5, { where: "away" }), row(6, { path: true }), row(7, { bought: null }), row(8, { where: "air" }), row(9)];
    expect(takeOffChoice(list, (_l, t) => { asked.push(t.id); return true; })?.id).toBe("bought.9");
    expect(asked).toEqual(["bought.9"]);
    // the function is given the whole list and the row itself
    const whole = eightRows();
    takeOffChoice(whole, (l, t) => { expect(l).toBe(whole); expect(whole).toContain(t); return false; });
  });

  it("B1470 (2b): the oldest thing that can go goes first, and a thing handed over later goes only when the older ones gone do not make the room: over every room one need makes, every room any one thing of some makes, and every room a count makes, of five things", () => {
    const things = [1, 2, 5, 6, 9].map((n) => row(n));
    const ids = (set: readonly TakeOffThing[]): string => set.map((t) => t.id).join(",");
    type Cap = NonNullable<TakeOffAsk["capWithout"]>;
    const caps: { name: string; cap: Cap }[] = [];
    for (let mask = 1; mask < 32; mask++) {
      const some = things.filter((_t, i) => (mask >> i) & 1);
      caps.push({ name: `room when ${ids(some)} are all gone`, cap: (gone) => ({ waits: !some.every((t) => gone.includes(t)) }) });
      caps.push({ name: `room when any one of ${ids(some)} is gone`, cap: (gone) => ({ waits: !some.some((t) => gone.includes(t)) }) });
    }
    for (let k = 1; k <= 5; k++) caps.push({ name: `room when ${k} are gone`, cap: (gone) => ({ waits: gone.length < k }) });
    expect(caps).toHaveLength(67);
    for (const { name, cap } of caps) {
      const set = takeOffSet(things, { waits: true }, cap);
      expect(set.length, `${name}: a set is found`).toBeGreaterThan(0);
      expect(cap(set).waits, `${name}: the set ${ids(set)} makes the room`).toBe(false);
      // each thing of the set: with every older thing gone the order would still wait
      for (const t of set) expect(cap(things.slice(0, things.indexOf(t))).waits, `${name}: ${t.id} is in the set ${ids(set)}; the things older than it, all gone`).toBe(true);
      // no thing of the set can be put back
      for (const t of set) expect(cap(set.filter((x) => x !== t)).waits, `${name}: the set ${ids(set)} without ${t.id}`).toBe(true);
      // the oldest of the set is the one named
      const s = createTakeOffState();
      expect(stepTakeOff(s, ask(700, { list: things, capWithout: cap })), name).toBe("named");
      expect(s.field?.thing, `${name}: named first of ${ids(set)}`).toBe(set[0].id);
    }
    // the row of the camera and the flare (tests/shop.takeoff-table.test.ts, case (2), tick 4,776): the hairspray and
    // the beer, handed over long before, and the camera, handed over 601 ticks before. Only the camera gone makes
    // the room: the camera is named. Were either of the older ones enough, it would be named and the camera stand.
    const three = [row(5), row(6), row(9)];
    expect(ids(takeOffSet(three, { waits: true }, (gone) => ({ waits: !gone.includes(three[2]) })))).toBe("bought.9");
    expect(ids(takeOffSet(three, { waits: true }, (gone) => ({ waits: gone.length === 0 })))).toBe("bought.5");
    expect(ids(takeOffSet(three, { waits: true }, (gone) => ({ waits: !gone.includes(three[1]) && !gone.includes(three[2]) })))).toBe("bought.6");
  });

  it("B1470 (2c): a thing of an order of which a piece is in a hand does not go while another thing can: it stands behind every other thing the table says yes for, whatever its age, and is named only when the others gone do not make the room", () => {
    const yes = (): boolean => true;
    // the darts are the oldest order: one dart in the right hand, two on the felt; a glass and a ball came later
    const darts = (): TakeOffThing[] => [row(1, { where: "hand", heldBy: "right" }), row(1, { id: "bought.1.2" }), row(1, { id: "bought.1.3" }), row(2), row(3)];
    expect(takeOffChoices(darts(), yes).map((t) => t.id)).toEqual(["bought.2", "bought.3", "bought.1.2", "bought.1.3"]);
    expect(takeOffChoice(darts(), yes)?.id).toBe("bought.2");
    // a piece held on the table (heldBy alone) or in a hand (where alone) counts the same; a piece with a man too
    for (const more of [{ heldBy: "left" }, { where: "hand" }, { where: "man" }]) expect(takeOffChoices([row(1, more), row(1, { id: "bought.1.2" }), row(2)], yes).map((t) => t.id), JSON.stringify(more)).toEqual(["bought.2", "bought.1.2"]);
    // no piece in a hand: by age, as before
    expect(takeOffChoices([row(1), row(1, { id: "bought.1.2" }), row(1, { id: "bought.1.3" }), row(2), row(3)], yes).map((t) => t.id)).toEqual(["bought.1", "bought.1.2", "bought.1.3", "bought.2", "bought.3"]);
    // two orders with a piece in a hand: the oldest of them first, behind every other thing
    expect(takeOffChoices([row(1, { where: "hand", heldBy: "left" }), row(1, { id: "bought.1.2" }), row(2), row(3, { where: "hand", heldBy: "right" }), row(3, { id: "bought.3.2" }), row(4)], yes).map((t) => t.id)).toEqual(["bought.2", "bought.4", "bought.1.2", "bought.3.2"]);
    // the table says yes for the darts alone: a dart is the choice
    expect(takeOffChoice(darts(), (_l, t) => t.id.startsWith("bought.1."))?.id).toBe("bought.1.2");
    // any one thing gone makes the room: the glass is named, not the older dart
    const any = createTakeOffState();
    expect(stepTakeOff(any, ask(700, { list: darts(), capWithout: (gone) => ({ waits: gone.length === 0 }) }))).toBe("named");
    expect(any.field?.thing).toBe("bought.2");
    // two things gone make the room: the glass, then the ball; no dart
    const two = darts();
    expect(takeOffSet(takeOffChoices(two, yes), { waits: true }, (gone) => ({ waits: gone.length < 2 })).map((t) => t.id)).toEqual(["bought.2", "bought.3"]);
    // only a dart gone makes the room (case (5) of tests/shop.takeoff-table.test.ts: the camera gone, the darts still wait): the dart is named
    const only = createTakeOffState();
    expect(stepTakeOff(only, ask(700, { list: darts(), capWithout: (gone) => ({ waits: !gone.some((t) => t.id.startsWith("bought.1.")) }) }))).toBe("named");
    expect(only.field?.thing).toBe("bought.1.2");
  });

  it(`when: on the first tick the first order has waited ${WAIT} ticks, and not a tick sooner; never while the cap has room, the room cannot be made by take-offs (B1029, 3), a serve runs, the gate is shut, no thing passes, or the thing could not be away before the guard's limit`, () => {
    // waiting since tick 100: not on tick 699, on tick 700
    const s = createTakeOffState();
    for (let t = 100; t < 100 + WAIT; t++) expect(stepTakeOff(s, ask(t)), `tick ${t}`).toBe("none");
    expect(s.field).toBeNull();
    expect(stepTakeOff(s, ask(100 + WAIT))).toBe("named");
    expect(s.field).toEqual({ thing: "bought.1", since: 100 + WAIT });
    expect(s.forOrder).toBe("order.9");
    // each of these alone stops it on that same tick
    const stops: [string, Partial<TakeOffAsk>][] = [
      ["no order", { first: null }],
      ["the first order is queued, not waiting", { first: { orderId: "order.9", orderedAtTick: 99, waiting: false, waitingSinceTick: 100 } }],
      ["the cap has room", { cap: { waits: false } }],
      ["the missing room is the floor's", { cap: { waits: true, floor: true } }],
      ["a serve runs", { serveRuns: true }],
      ["the gate is shut", { gateOpen: false }],
      ["no function", { mayTakeOff: null }],
      ["no thing passes", { mayTakeOff: () => false }],
      ["no list", { list: null }],
      ["no bought thing on the table", { list: eightRows().map((r) => ({ ...r, where: "floor" })) }],
      ["with every thing gone that may be taken off the order would still wait for the floor's room", { capWithout: () => ({ waits: true, floor: true }) }],
      ["too few things may be taken off: with every one of them gone the count is still over", { capWithout: () => ({ waits: true }) }],
      ["the order needs three things gone and the table says yes for two", { mayTakeOff: (_l, t) => t.id === "bought.1" || t.id === "bought.2", capWithout: (gone) => ({ waits: gone.length < 3 }) }],
      ["the player's dollars do not cover the order's price on this tick (B1077, 1)", { covered: false }],
    ];
    for (const [why, over] of stops) {
      const st = createTakeOffState();
      expect(stepTakeOff(st, ask(100 + WAIT, over)), why).toBe("none");
      expect(st.field, why).toBeNull();
    }
    // B1029, 3. With one thing gone the order still waits, with two it does not (an order of two things): the
    // oldest is named. The cap is asked with the oldest one, then the oldest two, and no further.
    // THE CLAIM CHANGED HERE (the lead's B1041, 1 and B1070, 1). Up to 0cd74f2b this test said: "with the thing
    // gone the order still waits for the count (an order of two things): it is named", whatever more things gone
    // would do. Now a thing is named only when the things that may go make room: here two gone make it. The old
    // claim's other half is the stop above, "too few things may be taken off", and the count's case (b) below:
    // when the order would wait for the count even with every such thing gone, nothing is named.
    const two = createTakeOffState();
    const asked: string[] = [];
    expect(stepTakeOff(two, ask(100 + WAIT, { capWithout: (gone) => { asked.push(gone.map((t) => t.id).join("+")); return { waits: gone.length < 2 }; } }))).toBe("named");
    expect(two.field).toEqual({ thing: "bought.1", since: 100 + WAIT });
    // THE CLAIM CHANGED HERE AGAIN (the lead's B1094, 3). Up to ddab8c53 this line said the cap is asked with the
    // oldest one, then the oldest two, "and no further". Now each taken thing but the newest is asked about once
    // more, the newest first: is there still room with it put back? Here one more ask, with bought.2 alone gone.
    expect(asked).toEqual(["bought.1", "bought.1+bought.2", "bought.2"]);
    // The missing room is the floor's today and with one and two things gone; with three gone the cap no longer
    // waits (three darts at a table of eight, three orders by the floor): the oldest is named.
    const three = createTakeOffState();
    const floorUntilThree = (gone: readonly TakeOffThing[]) => (gone.length < 3 ? { waits: true, floor: true } : { waits: false });
    expect(stepTakeOff(three, ask(100 + WAIT, { cap: { waits: true, floor: true }, capWithout: floorUntilThree }))).toBe("named");
    expect(three.field).toEqual({ thing: "bought.1", since: 100 + WAIT });
    // The things gone are the ones the table says yes for, the oldest first: bought.1 refused, they are 2, 5 and 6.
    const refused = createTakeOffState();
    const askedOf: string[] = [];
    expect(stepTakeOff(refused, ask(100 + WAIT, { mayTakeOff: (_l, t) => t.id !== "bought.1", capWithout: (gone) => { askedOf.push(gone.map((t) => t.id).join("+")); return floorUntilThree(gone); } }))).toBe("named");
    expect(refused.field).toEqual({ thing: "bought.2", since: 100 + WAIT });
    // (B1094, 3: then bought.5 put back, then bought.2 put back; neither leaves room, so the three stay.)
    expect(askedOf).toEqual(["bought.2", "bought.2+bought.5", "bought.2+bought.5+bought.6", "bought.2+bought.6", "bought.5+bought.6"]);
    // B1094, 3. A thing is put back when there is still room without it: the room is made by bought.1, bought.2
    // and bought.7 gone and by no fewer. Oldest first reaches room at all five; bought.6 is put back, then
    // bought.5; bought.2 and bought.1 are not. The cap is asked 5 + 4 = 9 times, under twice the felt's five.
    const fewer = createTakeOffState();
    const askedFewer: string[] = [];
    const roomBy127 = (gone: readonly TakeOffThing[]) => {
      askedFewer.push(gone.map((t) => t.id.replace("bought.", "")).join("+"));
      return ["bought.1", "bought.2", "bought.7"].every((id) => gone.some((t) => t.id === id)) ? { waits: false } : { waits: true, floor: true };
    };
    expect(takeOffSet(takeOffChoices(eightRows(), () => true), { waits: true, floor: true }, roomBy127).map((t) => t.id)).toEqual(["bought.1", "bought.2", "bought.7"]);
    expect(askedFewer).toEqual(["1", "1+2", "1+2+5", "1+2+5+6", "1+2+5+6+7", "1+2+5+7", "1+2+7", "1+7", "2+7"]);
    askedFewer.length = 0;
    expect(stepTakeOff(fewer, ask(100 + WAIT, { cap: { waits: true, floor: true }, capWithout: roomBy127 }))).toBe("named");
    expect(fewer.field).toEqual({ thing: "bought.1", since: 100 + WAIT });
    expect(askedFewer.length).toBeLessThan(2 * 5);
    // An order that needs three: the last of the three must be away before the limit, so the first is named no
    // later than 2 x (REST + 1) ticks before the last tick of an order that needs one.
    {
      const lastOfThree = 99 + LIMIT - AWAY - 1 - 2 * (REST + 1);
      const lateOrder = { orderId: "order.9", orderedAtTick: 99, waiting: true, waitingSinceTick: 100 };
      const ok = createTakeOffState();
      expect(stepTakeOff(ok, ask(lastOfThree, { first: lateOrder, capWithout: floorUntilThree }))).toBe("named");
      const no = createTakeOffState();
      expect(stepTakeOff(no, ask(lastOfThree + 1, { first: lateOrder, capWithout: floorUntilThree }))).toBe("none");
      expect(no.field).toBeNull();
    }
    // the guard's limit: pressed on tick 99, the limit is tick 1,899. The last tick a thing is named is the one
    // from which it is away a tick before the limit; on the next tick nothing is named.
    const lastTick = 99 + LIMIT - AWAY - 1;
    const late = { orderId: "order.9", orderedAtTick: 99, waiting: true, waitingSinceTick: 100 };
    const a = createTakeOffState();
    expect(stepTakeOff(a, ask(lastTick, { first: late }))).toBe("named");
    expect(a.field!.since + AWAY).toBe(99 + LIMIT - 1);
    const b = createTakeOffState();
    expect(stepTakeOff(b, ask(lastTick + 1, { first: late }))).toBe("none");
    expect(b.field).toBeNull();
  });

  it(`before the touch the thing is the player's: on the tick a hand holds it, or it is no longer on the table, the field is null and nothing is named for ${AGAIN} ticks; from the touch on a hand changes nothing`, () => {
    for (const age of [0, 1, 20, TOUCH - 1]) {
      for (const taken of [{ heldBy: "R" }, { where: "hand" }, { where: "man" }, { where: "floor" }, { where: "away" }, "gone"] as const) {
        const s = createTakeOffState();
        expect(stepTakeOff(s, ask(700))).toBe("named");
        for (let t = 701; t < 700 + age; t++) expect(stepTakeOff(s, ask(t)), `tick ${t}`).toBe("runs");
        const at = 700 + Math.max(1, age);
        const list = taken === "gone" ? eightRows().filter((r) => r.id !== "bought.1") : eightRows().map((r) => (r.id === "bought.1" ? { ...r, ...taken } : r));
        expect(stepTakeOff(s, ask(at, { list })), `age ${age}, ${JSON.stringify(taken)}`).toBe("taken_by_player");
        expect(s.field).toBeNull();
        expect(s.notBefore).toBe(at + AGAIN);
        // nothing for AGAIN ticks; then the next oldest on the table (the one taken is in a hand, by the floor, away or gone)
        for (let t = at + 1; t < at + AGAIN; t++) expect(stepTakeOff(s, ask(t, { list })), `tick ${t}`).toBe("none");
        expect(stepTakeOff(s, ask(at + AGAIN, { list }))).toBe("named");
        expect(s.field).toEqual({ thing: "bought.2", since: at + AGAIN });
      }
    }
    // on the tick of the touch and after it: the thing is Sal's
    for (const age of [TOUCH, TOUCH + 1, LIFT, AWAY - 1]) {
      const s = createTakeOffState();
      stepTakeOff(s, ask(700));
      const list = eightRows().map((r) => (r.id === "bought.1" ? { ...r, heldBy: "R", where: "hand" } : r));
      expect(stepTakeOff(s, ask(700 + age, { list })), `age ${age}`).toBe("runs");
      expect(s.field).toEqual({ thing: "bought.1", since: 700 });
    }
  });

  it(`it runs its own length: the gate shutting, a serve's flag or the cap's answer when no room is said changes nothing once a thing is named; the field is null on the first tick from ${REST} on which the thing is away, not at ${AWAY}; an order that left the queue before the touch ends it`, () => {
    const s = createTakeOffState();
    stepTakeOff(s, ask(700));
    const awayList = eightRows().map((r) => (r.id === "bought.1" ? { ...r, where: "away" } : r));
    for (let t = 701; t < 700 + REST; t++) {
      const over: Partial<TakeOffAsk> = { gateOpen: t % 2 === 0, cap: { waits: t < 700 + AWAY }, list: t >= 700 + AWAY ? awayList : eightRows() };
      expect(stepTakeOff(s, ask(t, over)), `tick ${t}`).toBe("runs");
      expect(s.field, `tick ${t}`).toEqual({ thing: "bought.1", since: 700 });
    }
    expect(stepTakeOff(s, ask(700 + REST, { list: awayList, cap: { waits: false } }))).toBe("done");
    expect(s.field).toBeNull();
    expect(s.notBefore).toBe(0);
    expect(s.gaveUpFor).toBeNull();
    // away late (at 300 after the naming): null on that tick
    const l = createTakeOffState();
    stepTakeOff(l, ask(700));
    for (let t = 701; t < 1000; t++) expect(stepTakeOff(l, ask(t)), `tick ${t}`).toBe("runs");
    expect(stepTakeOff(l, ask(1000, { list: awayList }))).toBe("done");
    // the order left before the touch (dropped, or the night over): Sal has not touched the thing
    const o = createTakeOffState();
    stepTakeOff(o, ask(700));
    expect(stepTakeOff(o, ask(700 + TOUCH - 1, { first: null }))).toBe("order_left");
    expect(o.field).toBeNull();
    expect(o.notBefore).toBe(0);
    // after the touch the order's leaving changes nothing
    const p = createTakeOffState();
    stepTakeOff(p, ask(700));
    expect(stepTakeOff(p, ask(700 + TOUCH, { first: null }))).toBe("runs");
    expect(p.field).toEqual({ thing: "bought.1", since: 700 });
  });

  // B1470 (2a): a thing does not leave for nothing. MEASURED before this rule on the night of eight (tests/
  // shop.takeoff-table.test.ts, case 1): the lighter was named on the tick the head began to turn away, the cap then
  // had room by the floor with the lighter still standing, and the lighter left all the same: 7 things stood.
  it(`before the touch the naming is called off on the tick the cap makes room without the thing: the field is null, the order may begin on that tick, nothing is held back; from the touch (${TOUCH}) on the thing is Sal's and the cap changes nothing`, () => {
    for (const age of [1, 20, TOUCH - 1]) {
      const s = createTakeOffState();
      expect(stepTakeOff(s, ask(700))).toBe("named");
      for (let t = 701; t < 700 + age; t++) expect(stepTakeOff(s, ask(t, { roomWithoutIt: false })), `tick ${t}`).toBe("runs");
      expect(stepTakeOff(s, ask(700 + age, { roomWithoutIt: true })), `age ${age}`).toBe("called_off");
      expect(s.field).toBeNull();
      expect(s.forOrder).toBeNull();
      expect(s.notBefore).toBe(0);
      expect(s.gaveUpFor).toBeNull();
      // the room gone again and the order still first and waiting: a thing is named again, the same oldest one
      expect(stepTakeOff(s, ask(700 + age + 1))).toBe("named");
      expect(s.field).toEqual({ thing: "bought.1", since: 700 + age + 1 });
    }
    for (const age of [TOUCH, TOUCH + 1, LIFT, AWAY - 1]) {
      const s = createTakeOffState();
      stepTakeOff(s, ask(700));
      expect(stepTakeOff(s, ask(700 + age, { roomWithoutIt: true })), `age ${age}`).toBe("runs");
      expect(s.field).toEqual({ thing: "bought.1", since: 700 });
    }
    // the player's hand on it and the order's leaving are read before the cap, as they were
    const h = createTakeOffState();
    stepTakeOff(h, ask(700));
    expect(stepTakeOff(h, ask(710, { roomWithoutIt: true, list: eightRows().map((r) => (r.id === "bought.1" ? { ...r, heldBy: "R" } : r)) }))).toBe("taken_by_player");
    const o = createTakeOffState();
    stepTakeOff(o, ask(700));
    expect(stepTakeOff(o, ask(710, { roomWithoutIt: true, first: null }))).toBe("order_left");
  });

  it("B9675: only an actual deal before contact interrupts the reach; retry on the first free tick", () => {
    for (const age of [1, 8, TOUCH - 1, TOUCH, TOUCH + 1, AWAY - 1]) {
      const s = createTakeOffState();
      expect(stepTakeOff(s, ask(700, { dealing: true }))).toBe("none");
      expect(stepTakeOff(s, ask(701))).toBe("named");
      const tick = 701 + age;
      const result = stepTakeOff(s, ask(tick, { gateOpen: false, dealing: true }));
      if (age < TOUCH) {
        expect(result).toBe("called_off");
        expect(s).toEqual(createTakeOffState());
        expect(stepTakeOff(s, ask(tick + 1, { dealing: true }))).toBe("none");
        expect(stepTakeOff(s, ask(tick + 2))).toBe("named");
        expect(s.field).toEqual({ thing: "bought.1", since: tick + 2 });
      } else {
        expect(result).toBe("runs");
        expect(s.field).toEqual({ thing: "bought.1", since: 701 });
      }
    }
  });

  it("B9671: losing the price calls off only an untouched removal, with hand and order priority intact", () => {
    const reach = () => {
      const s = createTakeOffState();
      expect(stepTakeOff(s, ask(700, { covered: true }))).toBe("named");
      return s;
    };
    for (const age of [1, 11, TOUCH - 1]) {
      const s = reach();
      expect(stepTakeOff(s, ask(700 + age, { covered: false }))).toBe("called_off");
      expect(s).toEqual(createTakeOffState());
      expect(stepTakeOff(s, ask(701 + age, { covered: false }))).toBe("none");
      expect(stepTakeOff(s, ask(702 + age, { covered: true }))).toBe("named");
      expect(s.field).toEqual({ thing: "bought.1", since: 702 + age });
    }
    for (const age of [TOUCH, LIFT, AWAY - 1]) {
      const s = reach();
      expect(stepTakeOff(s, ask(700 + age, { covered: false }))).toBe("runs");
      expect(s.field).toEqual({ thing: "bought.1", since: 700 });
    }
    const a = reach();
    const ante = { covered: false, coveredButForAnte: true };
    expect(stepTakeOff(a, ask(711, ante))).toBe("called_off");
    expect(stepTakeOff(a, ask(712, ante))).toBe("price");
    expect(a.field).toBeNull();
    expect(stepTakeOff(reach(), ask(711, { covered: false, first: null }))).toBe("order_left");
    const held = [row(1, { heldBy: "R" }), ...eightRows().slice(1)];
    expect(stepTakeOff(reach(), ask(711, { covered: false, list: held }))).toBe("taken_by_player");
  });

  it(`a thing that still stands at ${GIVE_UP} ticks: the field is null on that tick, nothing more is named for that order, and a later order is served the rule again`, () => {
    const s = createTakeOffState();
    stepTakeOff(s, ask(700));
    for (let t = 701; t < 700 + GIVE_UP; t++) expect(stepTakeOff(s, ask(t)), `tick ${t}`).toBe("runs");
    expect(stepTakeOff(s, ask(700 + GIVE_UP))).toBe("gave_up");
    expect(s.field).toBeNull();
    expect(s.gaveUpFor).toBe("order.9");
    for (let t = 700 + GIVE_UP + 1; t < 99 + LIMIT; t++) expect(stepTakeOff(s, ask(t)), `tick ${t}`).toBe("none");
    const next = { orderId: "order.10", orderedAtTick: 1_900, waiting: true, waitingSinceTick: 1_901 };
    expect(stepTakeOff(s, ask(1_901 + WAIT - 1, { first: next }))).toBe("none");
    expect(stepTakeOff(s, ask(1_901 + WAIT, { first: next }))).toBe("named");
    expect(s.forOrder).toBe("order.10");
  });
});

// ---- through the shop's engine and the table's own serve ----

/**
 * A night of eight things (by default eight single ones) in a seeing head's view (as tests/shop.cap.test.ts), with a stand-in for the
 * table's part of a take-off: on the tick world.shop.takeOff's thing is `AWAY` ticks old its row says "away",
 * unless `tableTakesIt` is false.
 */
const EIGHT: readonly ShopItemId[] = ["lighter", "glass", "whiskey_bottle", "peanuts", "hairspray", "beer", "ball", "quarters"];
const EIGHT_STAND: readonly string[] = ["bought.1:table", "bought.2:table", "bought.3:floor", "bought.4:floor", "bought.5:table", "bought.6:table", "bought.7:table", "bought.8:floor"];
/**
 * Eight things in seven orders, one order by the floor: an order of three more can come once three are off the felt.
 * The lead's B1029, 3 (c) asked for a night with TWO orders by the floor (B1070, 5): tried and not reached with
 * eight single things. Every list of eight single things tried put five on the felt and three orders by the
 * floor, as EIGHT does; this night, with the dice as one order of two things, has one order by the floor.
 */
const ONE_BY_FLOOR: readonly ShopItemId[] = ["lighter", "glass", "hairspray", "beer", "ball", "dice", "quarters"];
const ONE_BY_FLOOR_STAND: readonly string[] = ["bought.1:table", "bought.2:table", "bought.3:table", "bought.4:table", "bought.5:table", "bought.6:table", "bought.6:table", "bought.7:floor"];
const nightOfEight = (mayTakeOff: ((list: readonly Thing[], thing: Thing) => boolean) | null, eight: readonly ShopItemId[] = EIGHT, stand: readonly string[] = EIGHT_STAND) => {
  const shop = createShopEngine({ wallet: { looseStacks: 4_000, rolls: 0, potDollars: 0 } });
  shop.mayTakeOff = mayTakeOff;
  const w: World = emptyWorld(config, config.seed);
  setPictureT(w.things);
  const clock = clockNumbers();
  const seeing = { p: [0.1, 2.6, 2.4], q: headQ(0, -47.7) };
  const opts = { tableTakesIt: true };
  let tick = 0;
  let heard = 0;
  const fields: ({ thing: string; since: number } | null)[] = [];
  const step = (gate?: ServeGate): void => {
    tick += 1;
    w.sound.events.length = 0;
    w.things.happened.length = 0;
    stepBought(w, tick, clock);
    stepPaths(w.things, tick);
    // The stand-in for the table: the thing named is out of the room `AWAY` ticks after it was named.
    const named = w.shop.takeOff;
    if (opts.tableTakesIt && named && tick >= named.since + AWAY) {
      const t = w.things.list.find((x) => x.id === named.thing);
      if (t && t.where !== "away") t.where = "away";
    }
    w.hands.head = seeing as World["hands"]["head"];
    shop.readWorld(w);
    shop.step(gate);
    heard = shop.syncWorld(w, heard);
    fields[tick] = w.shop.takeOff ? { ...w.shop.takeOff } : null;
    expect(w.things.list.filter(isBought).length, `tick ${tick}: bought things in the room`).toBeLessThanOrEqual(SHOP_CAP.things);
    expect(w.shop.gone, `tick ${tick}: the cap names nothing, the head sees every thing`).toEqual([]);
    expect(w.shop.serve !== null && w.shop.takeOff !== null, `tick ${tick}: a serve and a take-off at once`).toBe(false);
  };
  const idle = (): boolean => w.shop.serve === null && w.shop.orders.length === 0 && shop.buying.queue.length === 0;
  for (const item of eight) {
    expect(shop.buyDirect(item).order, item).not.toBeNull();
    let ran = 0;
    do { step(); ran += 1; } while (!idle() && ran < 4000);
    expect(idle(), `${item} is served`).toBe(true);
  }
  for (let i = 0; i < 400; i++) step();
  const standing = w.things.list.filter(isBought);
  expect(standing.map((t) => `${t.data.bought}:${t.where}`)).toEqual(stand);
  for (const t of standing) expect(degreesOff(seeing, t.p), `${t.id} from straight ahead`).toBeLessThan(SHOP_CAP_VIEW_DEGREES - 10);
  expect(fields.every((f) => f === null), "no take-off while the eight are bought").toBe(true);
  const thing = (id: string): Thing => w.things.list.find((t) => t.id === id)!;
  const standingNow = (): string[] => w.things.list.filter(isBought).map((t) => String(t.data.bought));
  return { shop, w, step, opts, fields, thing, standingNow, get tick() { return tick; } };
};
const yes = (): boolean => true;

describe("the take-off (B930, 2): through the shop's engine and the table's serve, the table's part a stand-in", () => {
  it(`a ninth order that comes on the felt, the head seeing all eight: it waits ${WAIT} ticks unpaid; on the next tick the oldest thing on the table is named; no serve for ${REST} ticks; the thing is away at ${AWAY}; on tick ${REST} the field is null and the reach begins, paid once; nine were bought, eight stand, and the cap named nothing`, () => {
    const night = nightOfEight(yes);
    const { shop, w, step, fields } = night;
    const stacksBefore = shop.wallet.looseStacks;
    const pressed = night.tick;
    const order = shop.buyDirect("lighter").order!;
    expect(order).not.toBeNull();
    const waitFrom = pressed + 1;
    for (let i = 0; i < WAIT; i++) {
      step();
      const mine = shop.buying.queue.find((o) => o.uid === order.uid)!;
      expect(mine.phase, `tick ${night.tick}`).toBe("waiting");
      expect(mine.phaseSinceTick).toBe(waitFrom);
      expect(w.shop.takeOff, `tick ${night.tick}: ${night.tick - waitFrom} ticks waited, nothing named`).toBeNull();
    }
    step();
    const since = night.tick;
    expect(since).toBe(waitFrom + WAIT);
    expect(w.shop.takeOff).toEqual({ thing: "bought.1", since });
    expect(night.thing("bought.1").kind).toBe("lighter");
    // the take-off's own length: no serve, the order waits unpaid, the pile untouched
    for (let age = 1; age < REST; age++) {
      step();
      expect(w.shop.takeOff, `age ${age}`).toEqual({ thing: "bought.1", since });
      expect(w.shop.serve, `age ${age}: no serve`).toBeNull();
      const mine = shop.buying.queue.find((o) => o.uid === order.uid)!;
      expect(mine.phase, `age ${age}`).toBe("waiting");
      expect(mine.paid, `age ${age}`).toBe(false);
      expect(shop.wallet.looseStacks, `age ${age}`).toBe(stacksBefore);
      expect(night.thing("bought.1").where, `age ${age}: the thing`).toBe(age < AWAY ? "table" : "away");
      expect(night.standingNow().length, `age ${age}: standing`).toBe(age < AWAY ? 8 : 7);
    }
    step();
    expect(night.tick).toBe(since + REST);
    expect(w.shop.takeOff, "the hand at rest: the field is null").toBeNull();
    expect(w.shop.serve, "and the reach begins on the same tick").toEqual({ uid: order.uid, item: "lighter", phase: "reaching_under", since: since + REST });
    expect(shop.buying.queue.find((o) => o.uid === order.uid)!.paid).toBe(true);
    expect(shop.wallet.looseStacks).toBe(stacksBefore - order.paidStacks);
    let ran = 0;
    while ((w.shop.serve !== null || shop.buying.queue.length > 0) && ran < 2000) { step(); ran += 1; expect(w.shop.takeOff, `tick ${night.tick}: nothing more is named`).toBeNull(); }
    for (let i = 0; i < 400; i++) { step(); expect(w.shop.takeOff).toBeNull(); }
    expect(w.shop.bought.map((b) => b.uid)).toEqual(["bought.1", "bought.2", "bought.3", "bought.4", "bought.5", "bought.6", "bought.7", "bought.8", order.uid]);
    expect(night.standingNow()).toEqual(["bought.2", "bought.3", "bought.4", "bought.5", "bought.6", "bought.7", "bought.8", order.uid]);
    expect(shop.wallet.looseStacks).toBe(stacksBefore - order.paidStacks);
    expect(shop.fullOrders).toEqual([]);
    expect(shop.takeOffLog.map((l) => `${l.did}@${l.tick - since}:${l.thing}`)).toEqual(["named@0:bought.1", `done@${REST}:bought.1`]);
    expect(fields.filter((f) => f !== null).length, "ticks the field was set").toBe(REST);
    console.log(`MEASURED a take-off (stand-in table): the ninth order (a lighter) pressed on tick ${pressed}, waiting from ${waitFrom}; bought.1 (${night.thing("bought.1").kind}) named on tick ${since} (${since - waitFrom} ticks waited); the field set for ${fields.filter((f) => f !== null).length} ticks; away at since + ${AWAY}; the reach begun on since + ${REST}; from the press to the reach ${since + REST - pressed} ticks; the cap named 0; standing at the end ${night.standingNow().length}`);
  }, 60_000);

  it(`with no function (the engine as it is built outside a test today) nothing is ever named: the same ninth order waits to the guard's limit and leaves the queue ${LIMIT} ticks after its press`, () => {
    const night = nightOfEight(null);
    const { shop, w, step, fields } = night;
    const pressed = night.tick;
    const order = shop.buyDirect("lighter").order!;
    let droppedAt = 0;
    for (let i = 0; i < LIMIT + 300 && droppedAt === 0; i++) {
      step();
      expect(w.shop.takeOff, `tick ${night.tick}`).toBeNull();
      if (!shop.buying.queue.some((o) => o.uid === order.uid)) droppedAt = night.tick;
    }
    expect(droppedAt - pressed).toBe(LIMIT);
    expect(shop.fullOrders.map((f) => f.uid)).toEqual([order.uid]);
    expect(shop.takeOffLog).toEqual([]);
    expect(fields.every((f) => f === null)).toBe(true);
    expect(night.standingNow()).toHaveLength(8);
  }, 60_000);

  it(`the missing room is the floor's whatever leaves the felt (B930, 2: point i, as restated in B1029, 3): a ninth order of a thing that stands by the floor alone (the boombox), where three orders lie, names nothing though the table says yes for every thing; it leaves the queue ${LIMIT} ticks after its press`, () => {
    const night = nightOfEight(yes);
    const { shop, w, step } = night;
    const pressed = night.tick;
    const order = shop.buyDirect("boombox").order!;
    let droppedAt = 0;
    for (let i = 0; i < LIMIT + 300 && droppedAt === 0; i++) {
      step();
      expect(w.shop.takeOff, `tick ${night.tick}`).toBeNull();
      if (!shop.buying.queue.some((o) => o.uid === order.uid)) droppedAt = night.tick;
    }
    expect(droppedAt - pressed).toBe(LIMIT);
    expect(shop.takeOffLog).toEqual([]);
    expect(night.standingNow()).toEqual(["bought.1", "bought.2", "bought.3", "bought.4", "bought.5", "bought.6", "bought.7", "bought.8"]);
  }, 60_000);

  it(`the player takes the named thing before the touch: the field is null on that tick, not at ${GIVE_UP}; ${AGAIN} ticks later the next oldest on the table is named, and the order is served with nine in the room never`, () => {
    const night = nightOfEight(yes);
    const { shop, w, step } = night;
    const order = shop.buyDirect("lighter").order!;
    for (let i = 0; i <= WAIT; i++) step();
    const since = night.tick;
    expect(w.shop.takeOff).toEqual({ thing: "bought.1", since });
    for (let age = 1; age < 20; age++) step();
    // the player's hand takes the lighter (a stand-in for the hands: the table's row says so)
    const lighter = night.thing("bought.1");
    lighter.heldBy = "right";
    lighter.where = "hand";
    step();
    const takenAt = night.tick;
    expect(takenAt - since).toBe(20);
    expect(w.shop.takeOff, "null on the tick the hand has it").toBeNull();
    for (let i = 1; i < AGAIN; i++) { step(); expect(w.shop.takeOff, `${i} ticks after`).toBeNull(); expect(w.shop.serve).toBeNull(); }
    step();
    expect(night.tick).toBe(takenAt + AGAIN);
    expect(w.shop.takeOff).toEqual({ thing: "bought.2", since: takenAt + AGAIN });
    for (let age = 1; age < REST; age++) { step(); expect(w.shop.takeOff, `age ${age}`).toEqual({ thing: "bought.2", since: takenAt + AGAIN }); }
    step();
    expect(w.shop.takeOff).toBeNull();
    expect(w.shop.serve).toEqual({ uid: order.uid, item: "lighter", phase: "reaching_under", since: takenAt + AGAIN + REST });
    let ran = 0;
    while ((w.shop.serve !== null || shop.buying.queue.length > 0) && ran < 2000) { step(); ran += 1; }
    expect(night.standingNow()).toEqual(["bought.1", "bought.3", "bought.4", "bought.5", "bought.6", "bought.7", "bought.8", order.uid]);
    expect(shop.takeOffLog.map((l) => `${l.did}@${l.tick - since}:${l.thing}`)).toEqual(["named@0:bought.1", "taken_by_player@20:bought.1", `named@${20 + AGAIN}:bought.2`, `done@${20 + AGAIN + REST}:bought.2`]);
    expect(shop.fullOrders).toEqual([]);
  }, 60_000);

  it(`the thing still stands at ${GIVE_UP} ticks (the table's stand-in takes nothing): the field is null on that tick, nothing more is named, and the order's wait runs on to the guard, ${LIMIT} ticks after its press`, () => {
    const night = nightOfEight(yes);
    const { shop, w, step, opts } = night;
    opts.tableTakesIt = false;
    const pressed = night.tick;
    const order = shop.buyDirect("lighter").order!;
    for (let i = 0; i <= WAIT; i++) step();
    const since = night.tick;
    expect(w.shop.takeOff).toEqual({ thing: "bought.1", since });
    for (let age = 1; age < GIVE_UP; age++) { step(); expect(w.shop.takeOff, `age ${age}`).toEqual({ thing: "bought.1", since }); expect(w.shop.serve).toBeNull(); }
    step();
    expect(w.shop.takeOff, `null at ${GIVE_UP}`).toBeNull();
    let droppedAt = 0;
    while (droppedAt === 0 && night.tick < pressed + LIMIT + 300) {
      step();
      expect(w.shop.takeOff, `tick ${night.tick}: nothing more is named for it`).toBeNull();
      if (!shop.buying.queue.some((o) => o.uid === order.uid)) droppedAt = night.tick;
    }
    expect(droppedAt - pressed).toBe(LIMIT);
    expect(shop.fullOrders.map((f) => f.uid)).toEqual([order.uid]);
    expect(shop.takeOffLog.map((l) => `${l.did}@${l.tick - since}`)).toEqual(["named@0", `gave_up@${GIVE_UP}`]);
    expect(night.standingNow()).toHaveLength(8);
  }, 60_000);

  it(`an order of two things (the dice) needs two off: the oldest is named, then on the tick after its ${REST} the next oldest; the reach begins when the second hand is at rest; eight stand`, () => {
    const night = nightOfEight(yes);
    const { shop, w, step } = night;
    const order = shop.buyDirect("dice").order!;
    for (let i = 0; i <= WAIT; i++) step();
    const since = night.tick;
    expect(w.shop.takeOff).toEqual({ thing: "bought.1", since });
    for (let age = 1; age < REST; age++) step();
    step();
    expect(w.shop.takeOff, "the first is done; the order still waits for one more").toBeNull();
    expect(w.shop.serve).toBeNull();
    step();
    const second = night.tick;
    expect(second).toBe(since + REST + 1);
    expect(w.shop.takeOff).toEqual({ thing: "bought.2", since: second });
    for (let age = 1; age < REST; age++) { step(); expect(w.shop.serve).toBeNull(); }
    step();
    expect(w.shop.takeOff).toBeNull();
    expect(w.shop.serve).toEqual({ uid: order.uid, item: "dice", phase: "reaching_under", since: second + REST });
    let ran = 0;
    while ((w.shop.serve !== null || shop.buying.queue.length > 0) && ran < 2000) { step(); ran += 1; }
    for (let i = 0; i < 400; i++) step();
    expect(night.standingNow()).toEqual(["bought.3", "bought.4", "bought.5", "bought.6", "bought.7", "bought.8", order.uid, order.uid]);
    expect(shop.takeOffLog.map((l) => `${l.did}:${l.thing}`)).toEqual(["named:bought.1", "done:bought.1", "named:bought.2", "done:bought.2"]);
  }, 60_000);

  it(`at ${WAIT} the gate holds new removals; a line alone never stops one and a deal interrupts only before contact`, () => {
    for (const shut of [{ level1TalkActive: true, salDealing: false }, { level1TalkActive: false, salDealing: true }, { level1TalkActive: false, salDealing: false, nightOver: true }] as ServeGate[]) {
      const night = nightOfEight(yes);
      const { shop, w, step } = night;
      shop.buyDirect("lighter");
      // the order is "waiting" from the first tick the gate is open for it: one open tick, then shut
      step();
      const waitFrom = night.tick;
      expect(shop.buying.queue[0].phase).toBe("waiting");
      for (let i = 1; i < WAIT + 100; i++) { step(shut); expect(w.shop.takeOff, `tick ${night.tick}: the gate is shut`).toBeNull(); }
      if (shut.nightOver) continue;
      step();
      let since = night.tick;
      expect(since).toBe(waitFrom + WAIT + 100);
      expect(w.shop.takeOff).toEqual({ thing: "bought.1", since });
      if (shut.salDealing) {
        step(shut);
        expect(w.shop.takeOff).toBeNull();
        expect(night.thing("bought.1").where).toBe("table");
        expect(shop.takeOffLog.map(l => l.did)).toEqual(["named", "called_off"]);
        expect(shop.buying.queue).toHaveLength(1);
        step();
        since = night.tick;
        expect(w.shop.takeOff).toEqual({ thing: "bought.1", since });
      }
      for (let age = 1; age < REST; age++) {
        step(shut.salDealing && age < TOUCH ? undefined : shut);
        expect(w.shop.takeOff, `age ${age}`).toEqual({ thing: "bought.1", since });
      }
      step(shut);
      expect(w.shop.takeOff).toBeNull();
      // the serve's own gate is shut: no reach yet; on the first open tick it begins
      expect(w.shop.serve).toBeNull();
      step();
      expect(w.shop.serve?.phase).toBe("reaching_under");
    }
  }, 60_000);

  it("a new night: the field and what the take-off remembers are cleared", () => {
    const night = nightOfEight(yes);
    const { shop, w, step } = night;
    shop.buyDirect("lighter");
    for (let i = 0; i <= WAIT + 10; i++) step();
    expect(w.shop.takeOff).not.toBeNull();
    shop.onNewNight();
    expect(shop.takeOff).toEqual(createTakeOffState());
    expect(shop.takeOffLog).toEqual([]);
    const heard = shop.syncWorld(w, shop.sounds.length);
    expect(heard).toBe(shop.sounds.length);
    expect(w.shop.takeOff).toBeNull();
  }, 60_000);
});

// ---- the guard's clock (the lead's ruling B993, 3) ----

describe("the guard's clock (B993, 3): it counts the ticks in which an order is itself first in line", () => {
  it(`the rule: a thing is named for an order pressed over ${LIMIT} ticks ago when the ticks it stood behind an earlier order bring its own clock under the limit, and not otherwise`, () => {
    // Pressed on 99, first in line and waiting since 1,500: on tick 2,100 it has waited WAIT for room.
    const late = { orderId: "order.9", orderedAtTick: 99, waiting: true, waitingSinceTick: 1_500 };
    const state = createTakeOffState();
    expect(stepTakeOff(state, ask(2_100, { first: late })), "no ticks behind: the limit is past").toBe("none");
    // 2,100 + AWAY = 2,296 against 99 + behind + 1,800: behind must be over 397.
    expect(stepTakeOff(state, ask(2_100, { first: { ...late, behindTicks: 397 } })), "the thing would be away on the limit's tick").toBe("none");
    expect(stepTakeOff(state, ask(2_100, { first: { ...late, behindTicks: 398 } }))).toBe("named");
    expect(state.field).toEqual({ thing: "bought.1", since: 2_100 });
  });

  it(`an order of three things (the darts) behind an order with two take-offs (the dice) is served: its reach begins over ${LIMIT} ticks after its press, its own clock under ${LIMIT}; five things are taken off by hand, the guard drops nothing, eight stand`, () => {
    const night = nightOfEight(yes, ONE_BY_FLOOR, ONE_BY_FLOOR_STAND);
    const { shop, w, step } = night;
    const pressed = night.tick;
    const dice = shop.buyDirect("dice").order!;
    const darts = shop.buyDirect("darts").order!;
    let dartsFirstFrom = 0;
    let dartsReach = 0;
    let clockAtReach = -1;
    let ran = 0;
    while ((w.shop.serve !== null || shop.buying.queue.length > 0) && ran < 6_000) {
      step();
      ran += 1;
      const o = shop.buying.queue.find((x) => x.orderId === darts.orderId);
      if (o && dartsFirstFrom === 0 && shop.buying.queue[0] === o) dartsFirstFrom = night.tick;
      if (o && dartsReach === 0 && o.phase === "reaching_under") { dartsReach = night.tick; clockAtReach = guardClockTicks(o, night.tick); }
      // while the dice stand before them, the darts' clock stands still
      if (o && shop.buying.queue[0] !== o) expect(guardClockTicks(o, night.tick), `tick ${night.tick}: the darts' clock behind the dice`).toBe(0);
    }
    expect(shop.fullOrders, "the guard dropped nothing").toEqual([]);
    expect(dartsFirstFrom - pressed, "the darts are first in line only after the dice's wait, two take-offs and serve").toBeGreaterThan(WAIT + 2 * REST);
    expect(dartsReach, "the darts' reach began").toBeGreaterThan(0);
    expect(dartsReach - pressed, "later than the limit after the press: on a clock from the press they were dropped").toBeGreaterThan(LIMIT);
    // `dartsFirstFrom` is the tick on which the dice left the line: the darts' own ticks are the ones after it.
    expect(clockAtReach, "their own clock").toBe(dartsReach - dartsFirstFrom);
    expect(clockAtReach).toBeLessThan(LIMIT);
    for (let i = 0; i < 400; i++) step();
    expect(shop.takeOffLog.map((l) => `${l.did}:${l.thing}:${l.orderId}`)).toEqual([
      ...["bought.1", "bought.2"].flatMap((t) => [`named:${t}:${dice.orderId}`, `done:${t}:${dice.orderId}`]),
      ...["bought.3", "bought.4", "bought.5"].flatMap((t) => [`named:${t}:${darts.orderId}`, `done:${t}:${darts.orderId}`]),
    ]);
    expect(night.standingNow()).toEqual(["bought.6", "bought.6", "bought.7", dice.uid, dice.uid, darts.uid, darts.uid, darts.uid]);
  }, 60_000);

  it(`B1029, 3 (a): the same two orders at the night of eight single things, three orders by the floor. With one thing off the felt the darts would still come by the floor, which is full; with three off they come on the felt. Three things are named for them, one at a time, the oldest first, each on the tick after the one before is done; the darts are served, the guard drops nothing, eight stand`, () => {
    const night = nightOfEight(yes);
    const { shop, w, step } = night;
    const pressed = night.tick;
    const dice = shop.buyDirect("dice").order!;
    const darts = shop.buyDirect("darts").order!;
    let dartsFirstFrom = 0;
    let dartsReach = 0;
    let ran = 0;
    while ((w.shop.serve !== null || shop.buying.queue.length > 0) && ran < 6_000) {
      step();
      ran += 1;
      const o = shop.buying.queue.find((x) => x.orderId === darts.orderId);
      if (o && dartsFirstFrom === 0 && shop.buying.queue[0] === o) dartsFirstFrom = night.tick;
      if (o && dartsReach === 0 && o.phase === "reaching_under") dartsReach = night.tick;
    }
    expect(shop.fullOrders, "the guard dropped nothing").toEqual([]);
    const log = shop.takeOffLog;
    expect(log.map((l) => `${l.did}:${l.thing}:${l.orderId}`)).toEqual([
      ...["bought.1", "bought.2"].flatMap((t) => [`named:${t}:${dice.orderId}`, `done:${t}:${dice.orderId}`]),
      ...["bought.5", "bought.6", "bought.7"].flatMap((t) => [`named:${t}:${darts.orderId}`, `done:${t}:${darts.orderId}`]),
    ]);
    // the darts' three: the first after their own wait, each next on the tick after the one before is done
    const ofDarts = log.filter((l) => l.orderId === darts.orderId);
    expect(ofDarts[0].tick - dartsFirstFrom, "the darts' own wait first").toBe(WAIT + 1);
    expect(ofDarts.map((l) => l.tick - ofDarts[0].tick)).toEqual([0, REST, REST + 1, 2 * REST + 1, 2 * REST + 2, 3 * REST + 2]);
    expect(dartsReach, "the reach begins on the tick the third is done").toBe(ofDarts[5].tick);
    expect(dartsReach - pressed).toBeGreaterThan(LIMIT);
    for (let i = 0; i < 400; i++) step();
    expect(night.standingNow()).toEqual(["bought.3", "bought.4", "bought.8", dice.uid, dice.uid, darts.uid, darts.uid, darts.uid]);
    expect(w.things.list.filter(isBought).filter((t) => t.data.bought === darts.uid).map((t) => t.where)).toEqual(["table", "table", "table"]);
  }, 60_000);

  it(`B1029, 3 (b): the room cannot be made. Three darts at the night of eight, the table saying yes for two things only: nothing is named, nothing leaves the felt, and the darts are dropped ${LIMIT} ticks after they are first in line`, () => {
    const night = nightOfEight((_l, t) => t.id === "bought.1" || t.id === "bought.2");
    const { shop, w, step } = night;
    const pressed = night.tick;
    const darts = shop.buyDirect("darts").order!;
    let left = 0;
    for (let i = 0; i < LIMIT + 300 && left === 0; i++) {
      step();
      expect(w.shop.takeOff, `tick ${night.tick}`).toBeNull();
      expect(w.shop.serve, `tick ${night.tick}`).toBeNull();
      if (!shop.buying.queue.some((o) => o.orderId === darts.orderId)) left = night.tick;
    }
    expect(left - pressed, "first in line from its press").toBe(LIMIT);
    expect(shop.fullOrders.map((f) => `${f.orderId}:${f.itemId}`)).toEqual([`${darts.orderId}:darts`]);
    expect(shop.takeOffLog).toEqual([]);
    expect(night.standingNow()).toEqual(["bought.1", "bought.2", "bought.3", "bought.4", "bought.5", "bought.6", "bought.7", "bought.8"]);
    expect(w.things.list.filter(isBought).map((t) => t.where)).toEqual(["table", "table", "floor", "floor", "table", "table", "table", "floor"]);
  }, 60_000);

  it(`B1029, 3 (b), the count's case: the night with one order by the floor, the table saying yes for two things only. Three darts need three things gone; with the two gone the count would still be over. Nothing is named, nothing leaves the felt, and the darts are dropped ${LIMIT} ticks after they are first in line`, () => {
    const night = nightOfEight((_l, t) => t.id === "bought.1" || t.id === "bought.2", ONE_BY_FLOOR, ONE_BY_FLOOR_STAND);
    const { shop, w, step } = night;
    const pressed = night.tick;
    const darts = shop.buyDirect("darts").order!;
    let left = 0;
    for (let i = 0; i < LIMIT + 300 && left === 0; i++) {
      step();
      expect(w.shop.takeOff, `tick ${night.tick}`).toBeNull();
      expect(w.shop.serve, `tick ${night.tick}`).toBeNull();
      if (!shop.buying.queue.some((o) => o.orderId === darts.orderId)) left = night.tick;
    }
    expect(left - pressed, "first in line from its press").toBe(LIMIT);
    expect(shop.fullOrders.map((f) => `${f.orderId}:${f.itemId}`)).toEqual([`${darts.orderId}:darts`]);
    expect(shop.takeOffLog).toEqual([]);
    expect(w.things.list.filter(isBought).map((t) => `${t.data.bought}:${t.where}`)).toEqual(ONE_BY_FLOOR_STAND);
  }, 60_000);

  // THE CLAIM CHANGED HERE (the lead's B1094, 3). Up to ddab8c53 this test said: "Five things are named for it, the
  // oldest first, each on the tick after the one before is done, the fifth done WAIT + 1 + 5 x REST + 4 ticks after
  // the press; the camera is served on the felt and four things stand". MEASURED then by trying every set of the
  // five felt things: no one thing and no pair makes room; the lighter, the glass and the ball do. Now oldest first
  // until there is room, then each taken thing, the newest first, is put back if there is still room without it:
  // the hairspray and the beer bottle stay.
  it(`B1029, 3 and B1094, 3, the camera as the ninth order at the night of eight single things: with one, two, three or four of the oldest things off the felt it would still come by the floor, where three orders lie; with the lighter, the glass and the ball off it comes on the felt. Those three are named for it, the oldest first, each on the tick after the one before is done, the third done ${WAIT + 1 + 3 * REST + 2} ticks after the press; the hairspray and the beer bottle are never named; the camera is served on the felt and six things stand`, () => {
    const night = nightOfEight(yes);
    const { shop, w, step } = night;
    const pressed = night.tick;
    const camera = shop.buyDirect("camera").order!;
    let reach = 0;
    let ran = 0;
    while ((w.shop.serve !== null || shop.buying.queue.length > 0) && ran < 4_000) {
      step();
      ran += 1;
      if (reach === 0 && w.shop.serve?.phase === "reaching_under") reach = night.tick;
    }
    for (let i = 0; i < 400; i++) step();
    expect(shop.fullOrders, "the guard dropped nothing").toEqual([]);
    const at = (n: number): number => WAIT + 1 + n * (REST + 1);
    expect(shop.takeOffLog.map((l) => `${l.did}@${l.tick - pressed}:${l.thing}:${l.orderId}`)).toEqual(
      ["bought.1", "bought.2", "bought.7"].flatMap((t, n) => [`named@${at(n)}:${t}:${camera.orderId}`, `done@${at(n) + REST}:${t}:${camera.orderId}`]),
    );
    expect(reach - pressed, "the reach begins on the tick the third is done, under the guard's limit").toBe(at(2) + REST);
    expect(reach - pressed).toBeLessThan(LIMIT);
    expect(w.things.list.filter(isBought).map((t) => `${t.data.bought}:${t.where}`)).toEqual(["bought.3:floor", "bought.4:floor", "bought.5:table", "bought.6:table", "bought.8:floor", `${camera.uid}:table`]);
  }, 60_000);

  it(`the price (B1077, 1): the ninth order pressed, the player's dollars then one stack under its price. On the tick a thing would be named (${WAIT} ticks waited) nothing is named, and on no tick after while the dollars are under the price; all eight stand. On the tick the dollars are at the price again the oldest thing is named, and the order is served as any other`, () => {
    const night = nightOfEight(yes);
    const { shop, w, step, fields } = night;
    const pressed = night.tick;
    const order = shop.buyDirect("lighter").order!;
    const had = shop.wallet.looseStacks;
    const priceStacks = order.paidStacks;
    // the money goes after the press (lost at cards): one stack short of the price
    shop.wallet.looseStacks = priceStacks - 1;
    for (let i = 0; i < WAIT + 300; i++) {
      step();
      expect(w.shop.takeOff, `tick ${night.tick}: ${night.tick - pressed - 1} ticks waited, the dollars under the price`).toBeNull();
    }
    expect(shop.takeOffLog).toEqual([]);
    expect(shop.buying.queue.map((o) => `${o.orderId}:${o.phase}:${o.paid}`), "it keeps its place in the line").toEqual([`${order.orderId}:waiting:false`]);
    expect(night.standingNow()).toEqual(EIGHT.map((_x, i) => `bought.${i + 1}`));
    // the dollars are at the price again: a thing is named on that tick
    shop.wallet.looseStacks = priceStacks;
    step();
    const since = night.tick;
    expect(fields[since]).toEqual({ thing: "bought.1", since });
    let reach = 0;
    let ran = 0;
    while ((w.shop.serve !== null || shop.buying.queue.length > 0) && ran < 2_000) {
      step();
      ran += 1;
      if (reach === 0 && w.shop.serve?.phase === "reaching_under") reach = night.tick;
    }
    for (let i = 0; i < 300; i++) step();
    expect(reach, "the reach begins on the tick his hand is at rest").toBe(since + REST);
    expect(shop.fullOrders, "the guard dropped nothing").toEqual([]);
    expect(shop.takeOffLog.map((l) => `${l.did}@${l.tick - since}:${l.thing}:${l.orderId}`)).toEqual([`named@0:bought.1:${order.orderId}`, `done@${REST}:bought.1:${order.orderId}`]);
    expect(shop.wallet.looseStacks, "the price is taken once, at the reach").toBe(0);
    expect(had).toBeGreaterThan(priceStacks);
    expect(night.standingNow()).toEqual([...EIGHT.slice(1).map((_x, i) => `bought.${i + 2}`), order.uid]);
  }, 60_000);

  it("B9671: a bet 11 ticks into the reach leaves all eight things and the original order in place, then one payment if the money returns", () => {
    // A glass may need more than one free place. Compare with the same crowded table, uninterrupted.
    const control = nightOfEight(yes);
    const straight = control.shop.buyDirect("glass").order!;
    control.shop.wallet.looseStacks = straight.paidStacks;
    for (let i = 0; i < 2_000 && control.shop.buying.queue.length; i++) control.step();
    expect(control.shop.buying.purchaseHistory.filter((h) => h.uid === straight.uid)).toHaveLength(1);
    expect(control.shop.wallet.looseStacks).toBe(0);
    const night = nightOfEight(yes);
    const { shop, w, step } = night;
    const order = shop.buyDirect("glass").order!;
    shop.wallet.looseStacks = order.paidStacks;
    for (let i = 0; i <= WAIT; i++) step();
    const since = night.tick;
    const selected = w.shop.takeOff?.thing;
    expect(night.standingNow()).toContain(selected);
    expect(w.shop.takeOff?.since).toBe(since);
    for (let age = 1; age < 11; age++) step();
    shop.wallet.looseStacks = 0;
    step();
    expect(w.shop.takeOff).toBeNull();
    expect(shop.takeOffLog.map((l) => [l.did, l.tick - since])).toEqual([["named", 0], ["called_off", 11]]);
    while (night.tick <= since + REST) step();
    expect(night.standingNow()).toEqual(EIGHT.map((_x, i) => `bought.${i + 1}`));
    expect(shop.buying.queue.map((o) => [o.orderId, o.paid])).toEqual([[order.orderId, false]]);
    shop.wallet.looseStacks = order.paidStacks;
    step();
    expect(w.shop.takeOff).toEqual({ thing: selected, since: night.tick });
    for (let i = 0; i < 2_000 && shop.buying.queue.length; i++) step();
    expect(shop.takeOffLog.slice(2).map((l) => [l.did, l.thing])).toEqual(
      control.shop.takeOffLog.map((l) => [l.did, l.thing]),
    );
    expect(night.standingNow()).toEqual(control.standingNow());
    expect(shop.buying.purchaseHistory.filter((h) => h.uid === order.uid)).toHaveLength(1);
    expect(shop.wallet.looseStacks).toBe(0);
    expect(shop.fullOrders).toEqual([]);
    expect(shop.shortOrders).toEqual([]);
  }, 60_000);

  it(`the price (B1077, 1), the dollars never back: nothing is named, nothing leaves the felt, and the order is dropped by the guard ${LIMIT} ticks after its press as an order with no take-off is`, () => {
    const night = nightOfEight(yes);
    const { shop, w, step } = night;
    const pressed = night.tick;
    const order = shop.buyDirect("lighter").order!;
    shop.wallet.looseStacks = 0;
    let left = 0;
    for (let i = 0; i < LIMIT + 400; i++) {
      step();
      expect(w.shop.takeOff, `tick ${night.tick}`).toBeNull();
      if (left === 0 && shop.buying.queue.length === 0) left = night.tick;
    }
    expect(shop.takeOffLog).toEqual([]);
    expect(left - pressed).toBe(LIMIT);
    expect(shop.fullOrders.map((f) => f.orderId)).toEqual([order.orderId]);
    expect(night.standingNow()).toEqual(EIGHT.map((_x, i) => `bought.${i + 1}`));
  }, 60_000);

  it(`the price and an ante called (B8742, B8838): the ninth order pressed, the player's dollars at its price, an ante called and never put in. Nothing is named for ${WAIT} ticks; on the tick a thing would be named the price is taken instead, once, and all eight stand; on the next tick the oldest thing is named for an order paid for; the order is served, nothing dropped by the guard, the price taken once`, () => {
    // BEFORE e98237df (MEASURED Dec 16, 2026, seed 9 of tests/shop.takeoff-table with the prices taken together): 40
    // dollars, a camera at 40, the ante called 588 ticks before the naming; two things went by Sal's hand, the
    // ante took 10 and the order left for want of dollars. With e98237df nothing was named while a called ante
    // would leave the price short, and an ante never put in then held the order until the guard dropped it
    // (MEASURED, tests/shop.takeoff-table row (6): 50 dollars, a boombox at 50, TABLE'S FULL, no dollar asked).
    // NOW (the lead's B8838: "the money on the felt, not the unposted ante, is spendable ... prefer collecting
    // before an irreversible cap removal over guessing whether an ante will arrive"): the price first.
    const night = nightOfEight(yes);
    const { shop, w, step, fields } = night;
    const pressed = night.tick;
    const order = shop.buyDirect("lighter").order!;
    const waitFrom = pressed + 1;
    const anteStacks = config.game.anteStacks;
    const owed: ServeGate = { level1TalkActive: false, salDealing: false, anteOwedDollars: anteStacks * config.game.stackValue };
    expect(owed.anteOwedDollars).toBeGreaterThan(0);
    shop.wallet.looseStacks = order.paidStacks;
    for (let i = 0; i < WAIT; i++) {
      step(owed);
      expect(w.shop.takeOff, `tick ${night.tick}: the dollars at the price, the ante owed`).toBeNull();
      expect(shop.wallet.looseStacks, `tick ${night.tick}: nothing asked yet`).toBe(order.paidStacks);
    }
    expect(shop.buying.queue.map((o) => `${o.orderId}:${o.phase}:${o.paid}`), "it keeps its place in the line").toEqual([`${order.orderId}:waiting:false`]);
    // the tick a thing would be named with no ante called (the first row of this file): the price, and no thing
    step(owed);
    expect(night.tick).toBe(waitFrom + WAIT);
    expect(w.shop.takeOff, "nothing is named on the tick the price is taken").toBeNull();
    expect(shop.wallet.looseStacks, "the price is taken").toBe(0);
    expect(shop.buying.queue.map((o) => `${o.orderId}:${o.phase}:${o.paid}:${o.phaseSinceTick}`), "paid, it waits for room since the tick it first waited").toEqual([`${order.orderId}:waiting:true:${waitFrom}`]);
    expect(night.standingNow()).toEqual(EIGHT.map((_x, i) => `bought.${i + 1}`));
    expect(shop.takeOffLog).toEqual([]);
    // the next tick: a thing is named for the order paid for
    step(owed);
    const since = night.tick;
    expect(since).toBe(waitFrom + WAIT + 1);
    expect(fields[since]).toEqual({ thing: "bought.1", since });
    let ran = 0;
    while ((w.shop.serve !== null || shop.buying.queue.length > 0) && ran < 2_000) { step(owed); ran += 1; }
    expect(shop.fullOrders, "the guard dropped nothing").toEqual([]);
    expect(shop.shortOrders, "no order left for want of dollars").toEqual([]);
    expect(shop.takeOffLog.map((l) => `${l.did}@${l.tick - since}:${l.thing}:${l.orderId}`)).toEqual([`named@0:bought.1:${order.orderId}`, `done@${REST}:bought.1:${order.orderId}`]);
    expect(shop.wallet.looseStacks, "the price is taken once").toBe(0);
    expect(shop.givenBack, "nothing is given back").toEqual([]);
    expect(night.standingNow()).toEqual([...EIGHT.slice(1).map((_x, i) => `bought.${i + 2}`), order.uid]);
  }, 60_000);

  it(`the ante put in on the last tick before a thing would be named (B8838): the dollars fall under the price; no price is asked, nothing is named, all eight stand, and the order, unpaid, is dropped by the guard at its limit of ${LIMIT} ticks: no dollar taken for it and no thing gone`, () => {
    const night = nightOfEight(yes);
    const { shop, w, step } = night;
    const pressed = night.tick;
    const order = shop.buyDirect("lighter").order!;
    const anteStacks = config.game.anteStacks;
    const owed: ServeGate = { level1TalkActive: false, salDealing: false, anteOwedDollars: anteStacks * config.game.stackValue };
    const put: ServeGate = { level1TalkActive: false, salDealing: false, anteOwedDollars: 0 };
    shop.wallet.looseStacks = order.paidStacks;
    for (let i = 0; i < WAIT - 1; i++) step(owed);
    // the ante is put in: the game takes its stacks, and no ante is owed from this tick
    shop.wallet.looseStacks = Math.max(0, order.paidStacks - anteStacks);
    const left = shop.wallet.looseStacks;
    let ran = 0;
    while (shop.buying.queue.length > 0 && ran < LIMIT + 10) {
      step(put);
      ran += 1;
      expect(w.shop.takeOff, `tick ${night.tick}: nothing named for an order he cannot pay for`).toBeNull();
      expect(shop.wallet.looseStacks, `tick ${night.tick}: no dollar asked`).toBe(left);
    }
    expect(shop.buying.queue, "the order has left").toEqual([]);
    expect(shop.fullOrders.map((f) => `${f.itemId}@${f.tick - pressed}`), "dropped by the guard at its limit").toEqual([`lighter@${LIMIT}`]);
    expect(shop.takeOffLog).toEqual([]);
    expect(shop.givenBack).toEqual([]);
    expect(night.standingNow()).toEqual(EIGHT.map((_x, i) => `bought.${i + 1}`));
    expect(w.shop.bought.map((b) => b.uid)).not.toContain(order.uid);
  }, 60_000);

  it(`the ante put in on the very tick the price would be asked (B8838): the dollars are under the price on that tick, so no price is asked and nothing is named; and with the ante put in one tick later, after the price was taken, the order is served and the price is taken once`, () => {
    const anteStacks = config.game.anteStacks;
    const owed: ServeGate = { level1TalkActive: false, salDealing: false, anteOwedDollars: anteStacks * config.game.stackValue };
    const put: ServeGate = { level1TalkActive: false, salDealing: false, anteOwedDollars: 0 };
    // (a) on the very tick: the game steps before the shop, so the shop reads the dollars with the ante gone
    {
      const night = nightOfEight(yes);
      const { shop, w, step } = night;
      const order = shop.buyDirect("lighter").order!;
      shop.wallet.looseStacks = order.paidStacks;
      for (let i = 0; i < WAIT; i++) step(owed);
      shop.wallet.looseStacks = Math.max(0, order.paidStacks - anteStacks);
      const left = shop.wallet.looseStacks;
      for (let i = 0; i < 300; i++) {
        step(put);
        expect(w.shop.takeOff, `tick ${night.tick}`).toBeNull();
        expect(shop.wallet.looseStacks, `tick ${night.tick}`).toBe(left);
      }
      expect(shop.buying.queue.map((o) => `${o.phase}:${o.paid}`)).toEqual(["waiting:false"]);
      expect(night.standingNow()).toEqual(EIGHT.map((_x, i) => `bought.${i + 1}`));
    }
    // (b) one tick later: the price was taken first; the ante finds what is left (here nothing: the game's own
    // rule for a player out of money at his ante, not the shop's)
    {
      const night = nightOfEight(yes);
      const { shop, w, step } = night;
      const order = shop.buyDirect("lighter").order!;
      shop.wallet.looseStacks = order.paidStacks;
      for (let i = 0; i < WAIT + 1; i++) step(owed);
      expect(shop.wallet.looseStacks, "the price is taken").toBe(0);
      let ran = 0;
      while ((w.shop.serve !== null || shop.buying.queue.length > 0) && ran < 2_000) { step(put); ran += 1; }
      expect(shop.wallet.looseStacks, "the price is taken once").toBe(0);
      expect(shop.fullOrders).toEqual([]);
      expect(shop.shortOrders).toEqual([]);
      expect(shop.givenBack).toEqual([]);
      expect(shop.takeOffLog.map((l) => `${l.did}:${l.thing}`)).toEqual(["named:bought.1", "done:bought.1"]);
      expect(night.standingNow()).toEqual([...EIGHT.slice(1).map((_x, i) => `bought.${i + 2}`), order.uid]);
    }
  }, 120_000);

  it(`RECORDED, an ante NOT yet called (B8742): the same ninth order, the dollars at its price, no ante in wait. The shop sets nothing aside for a step the game has not called: a thing is named on the tick the wait is ${WAIT}, the order is served, and the player is at 0 dollars when the ante is then called`, () => {
    const night = nightOfEight(yes);
    const { shop, w, step, fields } = night;
    const pressed = night.tick;
    const order = shop.buyDirect("lighter").order!;
    shop.wallet.looseStacks = order.paidStacks;
    const notCalled: ServeGate = { level1TalkActive: false, salDealing: false, anteOwedDollars: 0 };
    let since = 0;
    let ran = 0;
    while ((w.shop.serve !== null || shop.buying.queue.length > 0) && ran < 3_000) {
      step(notCalled);
      ran += 1;
      if (since === 0 && w.shop.takeOff) since = night.tick;
    }
    expect(fields[since]).toEqual({ thing: "bought.1", since });
    expect(since - pressed - 1, "ticks waited when the thing is named").toBe(WAIT);
    expect(shop.takeOffLog.map((l) => `${l.did}:${l.thing}`)).toEqual(["named:bought.1", "done:bought.1"]);
    expect(nonPotDollars(shop.wallet, config), "the dollars left when the next ante is called").toBe(0);
    console.log(
      `RECORDED (not a rule of the shop's): with no ante in wait the order is served for the player's last ${order.paidDollars} dollars; ` +
        `an ante called after it finds 0 dollars before him, and what the game then does is the game's own (src/game/game.ts playerAntes: ` +
        `the ante asked is the lesser of the ante and his stacks). Whether a night reaches this: UNKNOWN.`,
    );
  }, 60_000);

  it(`an order first in line for which no thing can be named still drops ${LIMIT} ticks after its press; the order pressed with it, behind it, drops ${LIMIT} ticks after that and not with it`, () => {
    const night = nightOfEight(() => false);
    const { shop, w, step } = night;
    const pressed = night.tick;
    const first = shop.buyDirect("lighter").order!;
    const behind = shop.buyDirect("beer").order!;
    const leftAt = new Map<string, number>();
    for (let i = 0; i < 2 * LIMIT + 300 && leftAt.size < 2; i++) {
      step();
      expect(w.shop.takeOff, `tick ${night.tick}`).toBeNull();
      expect(w.shop.serve, `tick ${night.tick}`).toBeNull();
      for (const o of [first, behind]) if (!leftAt.has(o.orderId) && !shop.buying.queue.some((x) => x.orderId === o.orderId)) leftAt.set(o.orderId, night.tick);
    }
    expect(leftAt.get(first.orderId)! - pressed).toBe(LIMIT);
    expect(leftAt.get(behind.orderId)! - pressed).toBe(2 * LIMIT);
    expect(shop.fullOrders.map((f) => `${f.orderId}:${f.itemId}`)).toEqual([`${first.orderId}:lighter`, `${behind.orderId}:beer`]);
    expect(shop.takeOffLog).toEqual([]);
    expect(night.standingNow()).toHaveLength(8);
  }, 60_000);

  // THE GUARD'S ORDER WITH DOLLARS OVER ITS PRICE (the lead's B2166 (4), Dec 6, 2026). Until the table's 051005be
  // a whole night held this case: seed 88 with the head still, where the guard took the hairspray off while the
  // player held 120 dollars against its 20 (tests/shop.nomoney.test.ts). With 051005be no night of the 240 played
  // holds it (every order the guard takes off there finds the player with 0 dollars), so the case is held here
  // with no night: the shop's engine, a room of eight things of which the table lets none go, and a wallet far
  // over the price. The guard takes the order off; the word is TABLE'S FULL and not NO MONEY; no dollars move.
  it(`a full room, no thing the table lets go, and dollars over the price: the guard takes the order off ${LIMIT} ticks after its press; its plate says ORDERED until then, TABLE'S FULL from that tick for ${secondsToTicks(SHOP_FULL_PLATE_SECONDS, config)} ticks, then BUY, and never NO MONEY; no buy.short is raised and no order is listed as left for want of dollars; the wallet is on every tick what it was at the press`, () => {
    const FULL = secondsToTicks(SHOP_FULL_PLATE_SECONDS, config);
    expect(FULL).toBe(180);
    const night = nightOfEight(() => false);
    const { shop, w, step } = night;
    const price = SHOP_ITEMS.find((i) => i.id === "lighter")!.price;
    const wallet = { ...shop.wallet };
    const dollars = nonPotDollars(shop.wallet, config);
    expect(dollars, "the player's dollars at the press").toBeGreaterThan(price);
    const raisedBefore = shop.raisedEvents.length;
    const pressed = night.tick;
    const order = shop.buyDirect("lighter").order!;
    const words: [string, number][] = [];
    let left = 0;
    for (let i = 0; i < LIMIT + FULL + 20; i++) {
      step();
      if (left === 0 && !shop.buying.queue.some((o) => o.orderId === order.orderId)) left = night.tick;
      expect(shop.plate("lighter"), `tick ${night.tick}: the engine's plate and the world's`).toEqual(plateFromWorld(w.shop, "lighter"));
      const word = plateText(plateFromWorld(w.shop, "lighter"));
      if (words.length > 0 && words[words.length - 1][0] === word) words[words.length - 1][1] += 1;
      else words.push([word, 1]);
      expect({ ...shop.wallet }, `tick ${night.tick}: the wallet`).toEqual(wallet);
      expect(w.shop.short, `tick ${night.tick}: orders the world lists as left for want of dollars`).toEqual([]);
    }
    console.log(`MEASURED a full room, the table lets nothing go, ${dollars} dollars against ${price}: the lighter pressed on tick ${pressed} leaves on ${left} (${left - pressed} ticks); its plate: ${words.map(([word, n]) => `${word} ${n} ticks`).join(", ")}; by the guard ${shop.fullOrders.length}, for want of dollars ${shop.shortOrders.length}; events raised since the press: ${shop.raisedEvents.slice(raisedBefore).map((e) => e.event).join(", ") || "none"}; dollars at the end ${nonPotDollars(shop.wallet, config)}`);
    expect(left - pressed).toBe(LIMIT);
    expect(words).toEqual([["ORDERED", LIMIT - 1], ["TABLE'S FULL", FULL], ["BUY", 21]]);
    expect(shop.fullOrders.map((f) => `${f.orderId}:${f.itemId}`)).toEqual([`${order.orderId}:lighter`]);
    expect(shop.shortOrders).toEqual([]);
    expect(shop.raisedEvents.slice(raisedBefore).filter((e) => e.event === "buy.short")).toEqual([]);
    expect(nonPotDollars(shop.wallet, config), "the player's dollars at the end").toBe(dollars);
    expect(shop.takeOffLog).toEqual([]);
    expect(night.standingNow()).toHaveLength(8);
  }, 60_000);
});
