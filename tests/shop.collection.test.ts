// THE COLLECTION OF A PRICE, BY THE MEN'S BODIES AND THE TALK ALONE (the lead's B9737 and B9744, Dec 16, 2026).
//
// The price before the reach (B9264, B9325): Buy is pressed, the price is spent, Sal's hand takes the stacks, and
// only then does he reach under and slide. Each row here is ONE Buy in a whole autoplayed night with NO order
// before it, and reads every stage against a number that is its own. Nothing of the shop's gate is asked
// (src/shop/system.ts computeServeGate): the take is Sal's own action, a line is the talk's own row.
//   the take          one, and FINE.ticks long (the men's, src/scenes/sal/built/fine.ts)
//   an interruption   at most ONE level 1 line outside the take, and no tick of it outside that line's own life
//                     (its startTick to its endTick or cut): a voice is not an unbounded leave
//   the rest          RESIDUAL_MOST_TICKS at the most before the reach, in no take, no line and no deal
//   the reach on      the configured reach and slide, and the shop's own counted hold at the most
//   end to end        a finite ceiling from the spend to the thing, made of the numbers above and that one line's
//                     own life; and the shop's served-by bound from the press
// The old comparison (pay at the serve: the thing 228 ticks after the spend) is printed by every row as a measure
// and held as what it now is: the reach and the slide are 228 from the REACH, and the spend is before it.
// Ticks are asserted; seconds are printed as measures (kit/05-ARCHITECTURE.md).
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { FINE } from "../src/scenes/sal/built/fine";
import { SERVE_STEP_HOLD_MOST_TICKS } from "../src/shop/buying";
import { secondsToTicks, SHOP_ITEMS, type ShopItemId } from "../src/shop/catalog";
import { oneBuy, SERVED_BY_TICKS } from "./shop.collection-helper";

/** His body begins the take within 4 ticks of the price's row and the table's step is waited 4 ticks after it (src/shop/system.ts SAL_BODY_FOLLOWS_TICKS, not exported: STATED there); the spend's tick and the tick before the reach. */
const RESIDUAL_MOST_TICKS = 2 * 4 + 2;
const REACH_AND_SLIDE_TICKS = secondsToTicks(config.shop.reachUnderSeconds, config) + secondsToTicks(config.shop.slideAcrossSeconds, config);
const REACH_ON_MOST_TICKS = REACH_AND_SLIDE_TICKS + SERVE_STEP_HOLD_MOST_TICKS;

const price = (item: ShopItemId): number => SHOP_ITEMS.find((i) => i.id === item)!.price;

describe("the collection of one price with no order before it: the take, one line at the most, the rest, the reach on (B9744)", () => {
  // Pinned nights: a seed, a thing, the tick of the one Buy. No order stands and none was served before it.
  const CASES: readonly { seed: number; item: ShopItemId; press: number }[] = [
    { seed: 18, item: "lighter", press: 1830 },
    { seed: 41, item: "flare", press: 3030 },
    { seed: 166, item: "clippers", press: 1830 },
    { seed: 41, item: "boombox", press: 4830 },
    { seed: 18, item: "flare", press: 5430 },
  ];
  for (const c of CASES) {
    it(`seed ${c.seed}, the ${c.item} (${price(c.item)} dollars) pressed on tick ${c.press}, the one Buy of the night`, () => {
      const s = oneBuy(c.seed, c.item, c.press);
      const line = s.lines[0];
      const lineLife = line ? line.to - line.from : 0;
      const ceiling = FINE.ticks + RESIDUAL_MOST_TICKS + lineLife + REACH_ON_MOST_TICKS;
      console.log(`MEASURED seed ${c.seed}, the ${c.item} pressed on ${s.pressed}: in line on ${s.ordered}, spent on ${s.spent.join(",")}, the reach ${s.reach}, the slide ${s.slide}, his on ${s.bought} (+${s.bought - s.pressed} from the press, ${((s.bought - s.pressed) / config.clock.tickHz).toFixed(2)} s). From the spend to the reach ${s.reach - s.spent[0]!}: ${s.takes.length} take(s) begun on ${s.takes.join(",")} of ${s.takeTicks} ticks; level 1 lines outside it ${s.lines.map((l) => `${l.id} ${l.from} to ${l.to}, ${l.ticks} ticks`).join("; ") || "none"}; his deal outside both ${s.dealTicks}; other actions of his ${JSON.stringify(s.hisSteps)}; in none of these on ${s.residual.join(",") || "none"}. From the reach to the thing ${s.bought - s.reach} (the reach and the slide ${REACH_AND_SLIDE_TICKS}, the most ${REACH_ON_MOST_TICKS}). THE OLD COMPARISON: from the spend to the thing ${s.bought - s.spent[0]!} ticks against ${REACH_AND_SLIDE_TICKS}; this row's ceiling ${ceiling}.`);
      expect(s.ordersBefore, "no order stood and none was served before the press").toBe(0);
      expect(s.bought, `the thing is his within ${SERVED_BY_TICKS} ticks of the press`).toBeGreaterThan(0);
      expect(s.bought - s.pressed, "from the press, the shop's bound for a served order").toBeLessThanOrEqual(SERVED_BY_TICKS);
      expect(s.spent, "the price is spent once").toHaveLength(1);
      expect(s.debits, "and it is the night's one debit to that tick").toBe(1);
      expect(s.spent[0], "the price before the reach").toBeLessThan(s.reach);
      // the take
      expect(s.takes, "one take of his for the price").toHaveLength(1);
      expect(s.takeTicks, "one whole take").toBe(FINE.ticks);
      // an interruption: one real line at the most, no tick of it outside that line's own life
      expect(s.lines.length, "level 1 lines spoken outside the take, from the spend to the reach").toBeLessThanOrEqual(1);
      for (const l of s.lines) {
        expect(l.outside, `${l.id}: ticks counted to it outside its own life (${l.from} to ${l.to})`).toEqual([]);
        expect(l.ticks, `${l.id}: its ticks are no more than its life`).toBeLessThanOrEqual(l.to - l.from + 1);
      }
      expect(s.dealTicks, "his deal outside the take and the line").toBe(0);
      expect(s.hisSteps, "no other action of his body from the spend to the reach: a simple night").toEqual({});
      // the rest
      expect(s.residual.length, `ticks in no take, no line and no deal (${s.residual.join(",")})`).toBeLessThanOrEqual(RESIDUAL_MOST_TICKS);
      // the reach on
      expect(s.slide, "the slide after the reach").toBeGreaterThan(s.reach);
      expect(s.bought - s.reach, "from the reach to the thing, at the least the reach and the slide").toBeGreaterThanOrEqual(REACH_AND_SLIDE_TICKS);
      expect(s.bought - s.reach, "from the reach to the thing, the shop's counted hold at the most").toBeLessThanOrEqual(REACH_ON_MOST_TICKS);
      // end to end, finite: the take, the rest, that one line's own life, the reach on
      expect(s.bought - s.spent[0]!, "from the spend to the thing").toBeLessThanOrEqual(ceiling);
      // the old comparison, as it now stands: the spend is no longer the reach's first tick
      expect(s.bought - s.spent[0]!, "the old comparison: the thing is not 228 ticks after the spend, the take is between").toBeGreaterThanOrEqual(REACH_AND_SLIDE_TICKS + FINE.ticks);
    }, 120_000);
  }
});

// THE SAME ONE BUY ON A BUSY TICK OF THE GAME'S: MEASURED, AND HELD ONLY TO WHAT HOLDS ON EVERY NIGHT. The rows
// above are the simple nights. Here a step of the game's falls between the spend and the thing (the pot pushed and
// the cards gathered, a shuffle and a deal, a line of Sal's own): the take is still one and whole, the price is
// spent once, a line's ticks lie inside its own life and the thing is his inside the shop's bound from the press.
// What else these nights give is PRINTED with the gate's own word for it and has NO bar here: it is reported to
// the lead as measured (the ticks the table waits on him with his body idle; the reach held with his hand away).
describe("one Buy on a busy tick of the game's: what holds on every night is asserted, the rest is printed (B9744)", () => {
  const BUSY: readonly { seed: number; item: ShopItemId; press: number }[] = [
    { seed: 166, item: "flare", press: 3930 },
    { seed: 18, item: "flare", press: 2130 },
    { seed: 18, item: "flare", press: 6030 },
    { seed: 6, item: "flare", press: 4830 },
  ];
  for (const c of BUSY) {
    it(`seed ${c.seed}, the ${c.item} pressed on tick ${c.press}, the one Buy of the night`, () => {
      const s = oneBuy(c.seed, c.item, c.press);
      console.log(`MEASURED, no bar set: seed ${c.seed}, the ${c.item} pressed on ${s.pressed}: spent on ${s.spent.join(",")}, the reach ${s.reach}, the slide ${s.slide}, his on ${s.bought} (+${s.bought - s.pressed} from the press, ${((s.bought - s.pressed) / config.clock.tickHz).toFixed(2)} s). From the spend to the reach ${s.reach - s.spent[0]!}: ${s.takes.length} take of ${s.takeTicks}; level 1 lines ${s.lines.map((l) => `${l.id} ${l.from} to ${l.to}, ${l.ticks} ticks`).join("; ") || "none"}; his deal ${s.dealTicks}; other actions of his ${JSON.stringify(s.hisSteps)}; in none of these ${s.residual.length} ticks, by the gate's word ${JSON.stringify(s.residualWhy)}. From the reach to the thing ${s.bought - s.reach} against ${REACH_AND_SLIDE_TICKS} (the most with the counted hold ${REACH_ON_MOST_TICKS}): his hand away from the order ${s.handAway} ticks, held for a dated step ${s.stepHeld}. THE OLD COMPARISON: from the spend to the thing ${s.bought - s.spent[0]!} against ${REACH_AND_SLIDE_TICKS}.`);
      expect(s.ordersBefore, "no order stood and none was served before the press").toBe(0);
      expect(s.bought, `the thing is his within ${SERVED_BY_TICKS} ticks of the press`).toBeGreaterThan(0);
      expect(s.bought - s.pressed, "from the press, the shop's bound for a served order").toBeLessThanOrEqual(SERVED_BY_TICKS);
      expect(s.spent, "the price is spent once").toHaveLength(1);
      expect(s.debits, "and it is the night's one debit to that tick").toBe(1);
      expect(s.spent[0], "the price before the reach").toBeLessThan(s.reach);
      expect(s.takes, "one take of his for the price").toHaveLength(1);
      expect(s.takeTicks, "one whole take").toBe(FINE.ticks);
      for (const l of s.lines) expect(l.outside, `${l.id}: ticks counted to it outside its own life (${l.from} to ${l.to})`).toEqual([]);
      expect(s.bought - s.reach, "from the reach to the thing, at the least the reach and the slide").toBeGreaterThanOrEqual(REACH_AND_SLIDE_TICKS);
    }, 120_000);
  }
});
