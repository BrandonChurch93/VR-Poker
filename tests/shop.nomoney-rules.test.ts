// THE RULES OF AN ORDER THAT LEAVES UNSERVED, BY WHAT HAPPENS AND NOT BY A PRESS (the lead's B9960, Dec 17, 2026).
//
// tests/shop.nomoney.test.ts pins each order by its thing, the tick it was pressed and the tick it left
// (tests/shop.nomoney.pins.json). On d17e0facf7 thirteen of its nights differ: nine pinned presses make no order
// now (the shop says buy.short at the press), two are served, and the guard takes no order off in seeds 24, 168
// and 163. Those rows stay as they are, red, with their pins (no pin is taken here, no seed put in another's
// place). The rules they held are asked again in this file of whatever order the night itself gives:
//
//   THE CAUSE read, not a press: an order is out of the line with no thing handed over, the night not over. The
//   engine's own lists say why: its list of orders that left for want of dollars, or the guard's list. The player
//   of the nights (tests/shop.nomoney-nights.ts) throws if an order is in neither list, in both, or named on
//   another tick than the one it left on.
//
//   FOR WANT OF DOLLARS (B1537, 3): the shop raises buy.short on that tick; the player's dollars are under the
//   price; the thing's plate says NO MONEY from that tick for PLATE_TICKS ticks; the engine's plate and the
//   world's are one on every one of those ticks.
//   BY EAR (B1549, 4; B1602, 2b): when the last G1.02 began fewer than LOCKOUT_TICKS ticks before the order left,
//   no line of the moment G1.m02 begins from that tick to PLATE_TICKS ticks on, and none is coming.
//   THE GUARD (B1537, 3): the plate says TABLE'S FULL from that tick for PLATE_TICKS ticks, never NO MONEY, the
//   engine's plate and the world's one; the shop's events on that tick are one buy.short for each order in the
//   engine's short list on that tick and none besides (B2381, 2).
//
// No price, no tick of a night, no count of ticks but the game's own PLATE_TICKS and LOCKOUT_TICKS is written in
// this file. A row is not empty: each night must give at least one order of its kind, and says how many it read.
//
// THE NIGHTS: the eight of the pinned rows, each with its own head (still: 18, 41, 166; looking round: 35, 22, 6,
// 7, 9), every order of the whole night; and for the guard the first two nights of seeds 1 to 36, the head still,
// in which he takes an order off on d17e0facf7 (30 and 15). Seeds 24, 168 and 163 hold no such order on
// d17e0facf7 (MEASURED, tests/shop.nomoney.pins.tool.ts) and are not read here.
import { beforeAll, describe, expect, it } from "vitest";
import { readTheList } from "../src/sound/testing/listread";
import { EAR_MOMENT, LOCKOUT_TICKS, PLATE_TICKS, playNight, type Left, type Tally } from "./shop.nomoney-nights";

const WHOLE = 100_000_000;
const ME = "tests/shop.nomoney-rules.test.ts";
const SHORT_NIGHTS: readonly { seed: number; round: boolean }[] = [
  { seed: 18, round: false },
  { seed: 41, round: false },
  { seed: 166, round: false },
  { seed: 35, round: true },
  { seed: 22, round: true },
  { seed: 6, round: true },
  { seed: 7, round: true },
  { seed: 9, round: true },
];
const GUARD_NIGHTS: readonly number[] = [30, 15];

const shown = (o: Left): string => `${o.item} in line from ${o.pressed}, left ${o.left} by ${o.by} with ${o.dollars} dollars against ${o.price}; events [${o.events.join(",")}]; the plate ${o.word} for ${o.ticksSaid} ticks, then ${o.after}, apart ${o.apart}; the last G1.02 ${o.lastG102 === null ? "never" : `${o.left - o.lastG102} ticks before`}; lines of ${EAR_MOMENT} begun [${o.earLines.join(",")}], coming on ${o.earComing} ticks`;

/** One play of a night for the file. */
const played = new Map<string, { got: Left[]; tally: Tally }>();
const nightOf = (seed: number, round: boolean): { got: Left[]; tally: Tally } => {
  const key = `${seed} ${round}`;
  const known = played.get(key);
  if (known) return known;
  const tally: Tally = { served: [], byTheGuard: -1, lastTick: -1, over: false };
  const got = playNight(seed, round, WHOLE, undefined, PLATE_TICKS, tally, ME);
  const out = { got, tally };
  played.set(key, out);
  return out;
};

/** An order that left for want of dollars: the event, the dollars, the plate. */
const shortHolds = (o: Left, name: string): void => {
  expect(o.events, `${name}: the shop's events on the tick it left`).toContain("buy.short");
  expect(o.shortsListed, `${name}: orders in the engine's short list on that tick`).toBeGreaterThanOrEqual(1);
  expect(o.events.filter((e) => e === "buy.short").length, `${name}: one buy.short for each order in the engine's short list on that tick`).toBe(o.shortsListed);
  expect(o.dollars, `${name}: his dollars under the price ${o.price}`).toBeLessThan(o.price);
  expect([o.word, o.ticksSaid], `${name}: the plate from the tick it left`).toEqual(["NO MONEY", PLATE_TICKS]);
  expect(["BUY", "ORDERED"], `${name}: the plate after its ${PLATE_TICKS} ticks`).toContain(o.after);
  expect(o.apart, `${name}: ticks the engine's plate and the world's differ`).toBe(0);
};

describe("an order that leaves for want of dollars, whatever was pressed: buy.short, NO MONEY on the plate, and no line inside G1.02's lockout (B9960), the list read", () => {
  let said = "";
  beforeAll(async () => {
    said = (await readTheList()).said;
  });

  for (const night of SHORT_NIGHTS) {
    it(`seed ${night.seed}, the head ${night.round ? "looking round" : "still"}, the whole night: every order that leaves for want of dollars has its buy.short on that tick, the player's dollars under its price, NO MONEY on its plate for ${PLATE_TICKS} ticks and the two plates one; each that leaves inside the lockout of a G1.02 begins no line of ${EAR_MOMENT}`, () => {
      expect(said, "list read").toMatch(/THE LIST READ/);
      const { got, tally } = nightOf(night.seed, night.round);
      const short = got.filter((o) => o.by === "short");
      const inside = short.filter((o) => o.lastG102 !== null && o.left - o.lastG102 < LOCKOUT_TICKS);
      console.log(`MEASURED seed ${night.seed}, the head ${night.round ? "looking round" : "still"}, the night to tick ${tally.lastTick} (over ${tally.over}), ${tally.served.length} served, ${tally.byTheGuard} taken off by the guard, ${short.length} left for want of dollars, ${inside.length} of them inside the lockout: ${got.map(shown).join(" | ")}`);
      expect(tally.over, "the night was played to its end").toBe(true);
      expect(short.length, "orders that left for want of dollars in the night").toBeGreaterThan(0);
      expect(inside.length, "of them, inside the lockout of a G1.02").toBeGreaterThan(0);
      for (const o of short) shortHolds(o, `the ${o.item} that left on ${o.left}`);
      for (const o of inside) {
        expect(o.earLines, `the ${o.item} that left on ${o.left}, ${o.left - o.lastG102!} ticks after the last G1.02: lines of ${EAR_MOMENT} begun in ${PLATE_TICKS} ticks`).toEqual([]);
        expect(o.earComing, `the ${o.item} that left on ${o.left}: ticks a line of ${EAR_MOMENT} was coming`).toBe(0);
      }
    }, 240_000);
  }
});

describe("an order the guard takes off, whatever was pressed: TABLE'S FULL on the plate and nothing raised for it (B9960), the list read", () => {
  let said = "";
  beforeAll(async () => {
    said = (await readTheList()).said;
  });

  for (const seed of GUARD_NIGHTS) {
    it(`seed ${seed}, the head still, the whole night: every order the guard takes off has TABLE'S FULL on its plate for ${PLATE_TICKS} ticks, never NO MONEY, the two plates one, and on its tick the shop raises one buy.short for each order in the engine's short list and none besides; every order of the night that leaves for want of dollars holds its own rules`, () => {
      expect(said, "list read").toMatch(/THE LIST READ/);
      const { got, tally } = nightOf(seed, false);
      const guard = got.filter((o) => o.by === "guard");
      console.log(`MEASURED seed ${seed}, the head still, the night to tick ${tally.lastTick} (over ${tally.over}), ${tally.served.length} served, ${tally.byTheGuard} taken off by the guard: ${got.map(shown).join(" | ")}`);
      expect(tally.over, "the night was played to its end").toBe(true);
      expect(guard.length, "orders the guard took off in the night").toBeGreaterThan(0);
      expect(tally.byTheGuard, "the engine's own count of them").toBe(guard.length);
      for (const o of guard) {
        const name = `the ${o.item} the guard took off on ${o.left}`;
        expect([o.word, o.ticksSaid], `${name}: the plate from that tick`).toEqual(["TABLE'S FULL", PLATE_TICKS]);
        expect(["BUY", "ORDERED"], `${name}: the plate after its ${PLATE_TICKS} ticks`).toContain(o.after);
        expect(o.apart, `${name}: ticks the engine's plate and the world's differ`).toBe(0);
        expect(o.events, `${name}: the shop's events on that tick`).toEqual(Array.from({ length: o.shortsListed }, () => "buy.short"));
      }
      for (const o of got.filter((x) => x.by === "short")) shortHolds(o, `the ${o.item} that left on ${o.left}`);
    }, 240_000);
  }
});
