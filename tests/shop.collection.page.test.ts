// THE CUT SLIDE ON THE PAGE'S OWN NIGHT (the lead's B9822, Dec 16, 2026: "a small fresh scan for real cuts with
// await readTheList() before startNight, as on the actual page ... Separate test file for page timing and keep
// silent controls").
//
// The page reads the sound's list before a night (src/main.ts, start; SOUND_IS_SHIPPED true), so a line lasts its
// voice file's length and the night has other ticks than Node's silent night. tests/shop.collection.test.ts is the
// silent night and stays as it is, its RED rows RED. This file reads the list first (src/sound/testing/listread.ts,
// from public/ on disk; no fetch, no sound played) and asks the same of the same helper.
//
// MEASURED with the list read, night.later, autoplay, seeds 18, 6, 41, 166:
//   84 nights of one Buy (the flare every 300 ticks from 30 to 6,030): all by his left hand, 1 slide cut;
//   76 nights of two (a glass on tick 30, the lighter every 300 ticks from 630): all by his RIGHT hand, 7 cut in
//   the carry (5 serves: two pairs of presses come to the same serve). Silent: 3 of 84 and 3 of 76.
// What cuts: "take a fold" and "read a hand" (a man's move with no date), and "deal the draw" (the player's cards
// swapped). Every night: one take of FINE.ticks, one debit a thing, the thing his, at the place its way was given.
// The rows of a cut carry are RED as shipped: nothing is moved for them, and they are apart from the clean rows.
// Ticks are asserted; nothing here is a wall second.
import { beforeAll, describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { FINE } from "../src/scenes/sal/built/fine";
import { secondsToTicks, type ShopItemId } from "../src/shop/catalog";
import { LIST_READ, readTheList } from "../src/sound/testing/listread";
import { oneBuy, type Stages } from "./shop.collection-page-helper";

const SLIDE_TICKS = secondsToTicks(config.shop.slideAcrossSeconds, config);
const PUSH_TICKS = secondsToTicks(config.table.serve.pushSeconds, config);

beforeAll(async () => {
  const read = await readTheList();
  console.log(`MEASURED: ${read.said}`);
  expect(read.timed).toBe(LIST_READ);
});

interface Night { seed: number; item: ShopItemId; press: number; first?: ShopItemId; side: 1 | -1; by?: string }
const nightOf = (c: Night): Stages => oneBuy(c.seed, c.item, c.press, c.first ? [{ item: c.first, press: 30 }] : []);
const nameOf = (c: Night): string => `seed ${c.seed}, ${c.first ? `a ${c.first} pressed on tick 30 and ` : ""}the ${c.item} on tick ${c.press}`;
const mm = (v: readonly number[] | null | undefined): string => (v ? v.map((x) => (x * 1000).toFixed(0)).join(",") : "none");
/** The slide's ticks around the first one not his: the tick before, that tick, the tick after. */
const aroundCut = (s: Stages): string => {
  const cut = s.slideNotHis[0];
  if (cut === undefined) return "no cut";
  return s.slideTrace.filter((r) => Math.abs(r.tick - cut) <= 1).map((r) => `${r.tick}: his body in "${r.action}"${r.his ? " for the order" : ""}, the thing at ${mm(r.at)} mm, ${(r.up * 1000).toFixed(0)} mm over its rest, ${r.where}, ${r.heldBy === null ? "in no hand" : `in ${r.heldBy}`}`).join(" | ");
};
const say = (c: Night, s: Stages): void => console.log(`MEASURED, the list read: ${nameOf(c)}: spent ${s.spent.join(",")}, the reach ${s.reach}, the slide ${s.slide}, the come-down ${s.release}, his on ${s.bought}; the hand ${s.side === 1 ? "his left" : s.side === -1 ? "his right" : "none"}, to ${mm(s.restPlanned)}, lies ${mm(s.restAt)} (${s.restWhere}); ticks not his in the carry ${s.carryNotHis.length} (${s.carryNotHis[0] ?? "none"} to ${s.carryNotHis[s.carryNotHis.length - 1] ?? "none"}), in the coast ${s.coastNotHis.length}; his body in ${JSON.stringify(s.slideBy)}; takes ${s.takes.length} of ${s.takeTicks} ticks; debits ${s.debits}, ${s.debitsBefore} before. AROUND THE CUT: ${aroundCut(s)}.`);
/** What holds on every night, cut or not: the money, the take, the slide's own length, the place. */
const holds = (c: Night, s: Stages): void => {
  expect(s.bought, "the thing is his").toBeGreaterThan(0);
  expect(s.side, "the hand that carries it").toBe(c.side);
  expect([s.spent.length, s.debits - s.debitsBefore, s.debitsBefore], "each price spent once").toEqual([1, 1, c.first ? 1 : 0]);
  expect([s.takes.length, s.takeTicks], "one take of the price, whole").toEqual([1, FINE.ticks]);
  expect(s.bought - s.slide, "the slide its own length").toBe(SLIDE_TICKS);
  expect(s.release - s.slide, "the come-down: the slide less its push").toBe(SLIDE_TICKS - PUSH_TICKS);
  expect(s.restWhere, "it lies on the table").toBe("table");
  expect(Math.hypot(s.restAt![0] - s.restPlanned![0], s.restAt![1] - s.restPlanned![1]), "at the place its way was given").toBeLessThan(1e-9);
};

describe("the page's night, the list read: slides that are not cut (clean rows)", () => {
  const CLEAN: readonly Night[] = [
    // The two flares that are cut on the silent night (tests/shop.collection.test.ts, RED there) are not cut on the page's.
    { seed: 18, item: "flare", press: 3630, side: 1 },
    { seed: 6, item: "flare", press: 1830, side: 1 },
    { seed: 18, item: "lighter", press: 630, first: "glass", side: -1 },
  ];
  for (const c of CLEAN) {
    it(nameOf(c), () => {
      const s = nightOf(c);
      say(c, s);
      holds(c, s);
      expect([s.slideNotHis, s.carryNotHis, s.coastNotHis], "no tick of the slide without his hand").toEqual([[], [], []]);
    }, 120_000);
  }
});

describe("the page's night, the list read: the carry cut by a step with no date, the thing unheld in the air (a fault as shipped, RED; B9822)", () => {
  const CUT: readonly Night[] = [
    { seed: 166, item: "flare", press: 3330, side: 1, by: "take a fold" },
    { seed: 18, item: "lighter", press: 2130, first: "glass", side: -1, by: "take a fold" },
    { seed: 6, item: "lighter", press: 2130, first: "glass", side: -1, by: "take a fold" },
    { seed: 41, item: "lighter", press: 3630, first: "glass", side: -1, by: "read a hand" },
    { seed: 166, item: "lighter", press: 3630, first: "glass", side: -1, by: "read a hand" },
    { seed: 18, item: "lighter", press: 3330, first: "glass", side: -1, by: "deal the draw" },
  ];
  for (const c of CUT) {
    it(`${nameOf(c)}: his ${c.side === 1 ? "left" : "right"} hand, cut by "${c.by}"`, () => {
      const s = nightOf(c);
      say(c, s);
      holds(c, s);
      expect(Object.keys(s.slideBy), "what takes his body in the slide").toEqual([c.by]);
      expect(s.carryNotHis, "no tick of the carry with his hand not at the thing").toEqual([]);
    }, 120_000);
  }
});
