// THE TAKEN KEYS' PLACE ASKED AGAIN (the lead's B6039 (5), Dec 10, 2026: way A). A row of its own, on scratch.
//
// What was there (MEASURED Dec 10 on 7ed25e2f, night.first, the made-up player, the world alone): the place
// for the lost keys is found once, on the tick keys_lost is shown. Asked as if on 281 ticks of eight nights
// (the tick keys_lost is shown and every 2,000th tick) the place found stood 60 mm or more clear of all money
// on 280; on one (seed 14, tick 6,000) gathered cards lifted on their way lay at the usual place on that very
// tick, the search stepped aside toward the dealer's money, and the place found was 36.8 mm from a roll of his.
//
// The bars, written on paper before any number (kit/notes/table-keysask.b6039.md). AS IF: the night itself is
// not touched. On the asked tick a copy of the keys is laid as staked in a list of the table's things made for
// the row, and the table's own `keysLost` is called on it; then on each tick of a "take the keys" of the
// dealer's, made up with one of the two timings measured on the six lost nights, the table's own
// `stepKeysTaken` is called. Read on the tick the copy's way begins, for the keys' outline at the place the
// way goes to:
//   A-1  seed 14, tick 6,000, that night's own timing: 60 mm or more to every piece of money lying off the pot.
//   A-2  the same on every asked tick of the eight nights, with both timings.
// Printed with no bar: on how many asks the place kept on the asked tick is not the place the way goes to, and
// the least distance there to a card or the deck and to the felt's edge.
// No browser, nothing rendered, no man built.
import { describe, expect, it } from "vitest";
import type { ManState, Thing, ThingsSlice } from "../src/core/world";
import type { ManName } from "../src/game/events";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { readTheList } from "../src/sound/testing/listread";
import { keysLost, stepKeysTaken } from "../src/scenes/table/keysend";
import { footprintOf, gapBetween } from "../src/scenes/table/landing";
import { TABLE } from "../src/scenes/table/layout";

const DEALER = config.game.dealer as ManName;
/** The stand-in for the hand's room about the keys, in metres (tests/table.keysplace.test.ts, K-A). */
const HAND_ROOM_M = 0.06;
const EPS_M = 0.000001;
const MONEY = new Set(["stack", "roll"]);
const ASK_EVERY_TICKS = 2000;
/**
 * The dealer's "take the keys" as MEASURED on the six lost nights (seeds 3, 7, 11, 12, 13, 14; 3df37f29): it
 * begins 1 to 3 ticks after keys_lost is shown and is 72 ticks long (four nights), or begins 42 or 43 ticks
 * after and is 28 ticks long (two nights, seed 14 one of them).
 */
const TIMINGS = [
  { after: 42, long: 28 },
  { after: 2, long: 72 },
] as const;
type Timing = (typeof TIMINGS)[number];
const mm = (x: number) => (Number.isFinite(x) ? (x * 1000).toFixed(1) : "none");
const lying = (t: Readonly<Thing>) => t.where === "table" && t.heldBy === null && t.data.path !== true;
const shown = (world: { game: { happenings: readonly unknown[] } }, kind: string) => (world.game.happenings as { kind: string }[]).some((h) => h.kind === kind);

interface AsIf {
  asked: number;
  timing: Timing;
  copy: Thing;
  /** The place kept on the asked tick, or null if none was found. */
  kept: [number, number] | null;
}
interface Read {
  asked: number;
  timing: Timing;
  began: number;
  to: [number, number];
  moved: number;
  money: number;
  moneyId: string;
  card: number;
  edge: number;
}

/** A list of the table's things with the keys' place taken by the copy; nothing of the night is written. */
const listWith = (things: ThingsSlice, copy: Thing): ThingsSlice => ({ ...things, list: things.list.map((t) => (t && t.kind === "keys" ? copy : t)), made: { ...things.made }, happened: [] });

/** One night stepped whole or to `lastTick`; the asks are the ticks `asksAt` says. */
const readNight = async (seed: number, asksAt: (tick: number, lostNow: boolean) => boolean, timings: readonly Timing[], lastTick = Infinity): Promise<{ reads: Read[]; asks: number; none: number; lost: number; end: number }> => {
  await readTheList();
  const n = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
  const world = n.engine.world;
  const clock = clockNumbers();
  const open: AsIf[] = [];
  const reads: Read[] = [];
  let lost = -1, asks = 0, none = 0;
  for (let i = 0; i < 400_000 && !world.game.over && world.tick < lastTick; i++) {
    n.engine.step(1);
    const things = world.things;
    const real = things.list.find((t) => t && t.kind === "keys")!;
    const lostNow = lost < 0 && shown(world, "keys_lost");
    if (lostNow) lost = world.tick;
    if (asksAt(world.tick, lostNow)) {
      asks += 1;
      for (const timing of timings) {
        const data = { ...real.data, spot: "pot", toX: real.p[0], toZ: real.p[2] } as Thing["data"];
        for (const key of ["path", "letGo", "takeX", "takeZ"]) delete data[key];
        const copy = { ...real, p: [...real.p], q: [...real.q], data, owner: null, where: "table", heldBy: null } as Thing;
        keysLost(listWith(things, copy), DEALER);
        const kept: [number, number] | null = typeof copy.data.takeX === "number" && typeof copy.data.takeZ === "number" ? [copy.data.takeX, copy.data.takeZ] : null;
        if (!kept) none += 1;
        else open.push({ asked: world.tick, timing, copy, kept });
      }
    }
    for (let o = open.length - 1; o >= 0; o--) {
      const a = open[o]!;
      const since = a.asked + a.timing.after;
      // The table steps tick T as the world goes to T + 1 (keysend.ts, LEAVES_AFTER_TICKS).
      const tableTick = world.tick - 1;
      if (tableTick < since) continue;
      if (tableTick >= since + a.timing.long) {
        open.splice(o, 1);
        none += 1;
        continue;
      }
      const sal = { ...world.men[DEALER], action: "take the keys", variant: 0, args: [], actionSince: since, actionUntil: since + a.timing.long, busyUntil: since + a.timing.long } as unknown as ManState;
      stepKeysTaken(listWith(things, a.copy), sal, DEALER, tableTick, clock);
      if (a.copy.data.path !== true) continue;
      open.splice(o, 1);
      const to: [number, number] = [Number(a.copy.data.toX), Number(a.copy.data.toZ)];
      const own = footprintOf({ ...a.copy, p: [to[0], a.copy.p[1], to[1]] } as Thing);
      let money = Infinity, moneyId = "", card = Infinity;
      for (const t of things.list) {
        if (!t || t.kind === "keys" || !lying(t)) continue;
        if (MONEY.has(t.kind) && t.data.spot !== "pot") {
          const g = gapBetween(own, footprintOf(t));
          if (g < money) { money = g; moneyId = t.id; }
        } else if (t.kind === "card" || t.kind === "deck") card = Math.min(card, gapBetween(own, footprintOf(t)));
      }
      let edge = Infinity;
      for (const c of own as unknown as number[][]) edge = Math.min(edge, TABLE.feltRadius - Math.hypot(c[0]!, c[1]!));
      reads.push({ asked: a.asked, timing: a.timing, began: world.tick, to, moved: Math.hypot(to[0] - a.kept![0], to[1] - a.kept![1]), money, moneyId, card, edge });
    }
  }
  return { reads, asks, none: none + open.length, lost, end: world.tick };
};

describe("the taken keys' place is asked again through the dealer's \"take the keys\" (B6039 (5), way A)", () => {
  it("A-1, AS IF, night.first, seed 14, tick 6,000, his action 42 ticks after and 28 long: the place the keys' way goes to is 60 mm or more from every piece of money lying off the pot", async () => {
    const r = await readNight(14, (tick) => tick === 6000, [TIMINGS[0]], 6100);
    expect(r.reads.length, "the copy's way began").toBe(1);
    const one = r.reads[0]!;
    console.log(`MEASURED seed 14, as if keys_lost on tick ${one.asked}: the way begins on tick ${one.began} to (${mm(one.to[0])}, ${mm(one.to[1])}), ${mm(one.moved)} mm from the place kept on the asked tick; money ${mm(one.money)} mm (${one.moneyId}); a card or the deck ${mm(one.card)} mm; the felt's edge ${mm(one.edge)} mm`);
    expect(one.money, `money from the keys' outline at the place the way goes to, m (${one.moneyId})`).toBeGreaterThanOrEqual(HAND_ROOM_M - EPS_M);
  }, 60000);

  for (const seed of [1987, 2, 3, 7, 11, 12, 13, 14]) {
    it(`A-2, AS IF, night.first, seed ${seed}, the tick keys_lost is shown and every 2,000th tick, both timings of his action: the place the keys' way goes to is 60 mm or more from every piece of money lying off the pot`, async () => {
      const r = await readNight(seed, (tick, lostNow) => lostNow || tick % ASK_EVERY_TICKS === 0, TIMINGS);
      let least = Infinity, leastAt = "", under = 0, moved = 0, farthest = 0, card = Infinity, edge = Infinity;
      const underAt: string[] = [];
      for (const x of r.reads) {
        const at = `tick ${x.asked}, his action ${x.timing.after} after and ${x.timing.long} long, ${x.moneyId}`;
        if (x.money < least) { least = x.money; leastAt = at; }
        if (x.money < HAND_ROOM_M - EPS_M) { under += 1; underAt.push(`${mm(x.money)} mm (${at})`); }
        if (x.moved > EPS_M) moved += 1;
        farthest = Math.max(farthest, x.moved);
        card = Math.min(card, x.card);
        edge = Math.min(edge, x.edge);
      }
      console.log(`MEASURED seed ${seed}, to tick ${r.end}, keys_lost ${r.lost < 0 ? "never" : `on tick ${r.lost}`}: ${r.asks} asks, ${r.reads.length} ways begun of ${r.asks * TIMINGS.length}, none begun ${r.none}; money under 60 mm on ${under}${under ? ` [${underAt.join("; ")}]` : ""}, the least ${mm(least)} mm (${leastAt}); the place moved after the asked tick on ${moved}, at the most ${mm(farthest)} mm; no bar: a card or the deck at the least ${mm(card)} mm, the felt's edge ${mm(edge)} mm`);
      expect(r.asks, "asks").toBeGreaterThan(0);
      expect(r.none, "asks whose way did not begin").toBe(0);
      expect(under, `ways that go to a place under 60 mm from money: ${underAt.join("; ")}`).toBe(0);
    }, 240000);
  }
});
