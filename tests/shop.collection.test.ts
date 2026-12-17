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
import { SERVE_REGRIP_TICKS, SERVE_STEP_HOLD_MOST_TICKS } from "../src/shop/buying";
import { secondsToTicks, SHOP_ITEMS, type ShopItemId } from "../src/shop/catalog";
import { oneBuy, SERVED_BY_TICKS, type Stages } from "./shop.collection-helper";

/** His body begins the take within 4 ticks of the price's row and the table's step is waited 4 ticks after it (src/shop/system.ts SAL_BODY_FOLLOWS_TICKS, not exported: STATED there); the spend's tick and the tick before the reach. */
const RESIDUAL_MOST_TICKS = 2 * 4 + 2;
const REACH_TICKS = secondsToTicks(config.shop.reachUnderSeconds, config);
const REACH_AND_SLIDE_TICKS = secondsToTicks(config.shop.reachUnderSeconds, config) + secondsToTicks(config.shop.slideAcrossSeconds, config);
const REACH_ON_MOST_TICKS = REACH_AND_SLIDE_TICKS + SERVE_STEP_HOLD_MOST_TICKS;

const SLIDE_TICKS = secondsToTicks(config.shop.slideAcrossSeconds, config);

/**
 * THE PAID ORDER, BOUNDED BY ITS OWN INTERRUPTIONS (the lead's B9767, Dec 16, 2026), read from the men's bodies and
 * the talk alone. Every fault found, in words; none on a night that holds.
 *   before the reach   one take of FINE.ticks; lines (level 1, or his own with a step of his to do) with no tick
 *                      outside their own lives; his deal; other live actions of his body; RESIDUAL_MOST_TICKS besides
 *   the reach          its own length, the shop's counted hold for a dated step (SERVE_STEP_HOLD_MOST_TICKS at the
 *                      most), each tick his hand is away IN A LIVE ACTION of his body (never idle), and one re-grip
 *                      at the most for each time it left: to the tick, nothing else
 *   the slide          its own length, and on every tick of it his hand is at the order
 */
const faultsOf = (s: Stages): string[] => {
  const out: string[] = [];
  if (s.spent.length !== 1 || s.debits !== 1) out.push(`the price spent ${s.spent.length} times, ${s.debits} debits to that tick`);
  if (s.takes.length !== 1 || s.takeTicks !== FINE.ticks) out.push(`${s.takes.length} takes of ${s.takeTicks} ticks, not one of ${FINE.ticks}`);
  for (const l of [...s.lines, ...s.ownLines]) if (l.outside.length > 0 || l.ticks > l.to - l.from + 1) out.push(`${l.id}: ${l.ticks} ticks counted to it, ${l.outside.length} outside its life ${l.from} to ${l.to}`);
  if (s.residual.length > RESIDUAL_MOST_TICKS) out.push(`${s.residual.length} ticks before the reach in no take, line or action of his, over ${RESIDUAL_MOST_TICKS}`);
  if (s.awayIdle.length > 0) out.push(`his hand away from the order with his body idle on ${s.awayIdle.join(",")}`);
  if (s.stepHeld > SERVE_STEP_HOLD_MOST_TICKS) out.push(`held ${s.stepHeld} ticks for a dated step, over ${SERVE_STEP_HOLD_MOST_TICKS}`);
  const besides = s.slide - s.reach - REACH_TICKS - s.stepHeld - s.awayTicks;
  // MEASURED over 84 nights (seeds 18, 41, 6, 166, a flare pressed every 300 ticks from 30 to 6,030): 0 on 75, -1 on 3
  // (each with a leave: this file reads his body after the step, the shop's clock in it), 2 to 16 on 6.
  if (besides < -s.awayRuns || besides > SERVE_REGRIP_TICKS * s.awayRuns) out.push(`the reach ${s.slide - s.reach} ticks: ${besides} besides its ${REACH_TICKS}, the hold ${s.stepHeld} and the ${s.awayTicks} away, against a re-grip of ${SERVE_REGRIP_TICKS} for each of ${s.awayRuns} leaves`);
  if (s.bought - s.slide !== SLIDE_TICKS) out.push(`the slide ${s.bought - s.slide} ticks, not ${SLIDE_TICKS}`);
  if (s.slideNotHis.length > 0) out.push(`the thing slides with his hand not at it on ${s.slideNotHis.length} ticks, ${s.slideNotHis[0]} to ${s.slideNotHis[s.slideNotHis.length - 1]}: his body is in ${JSON.stringify(s.slideBy)}`);
  return out;
};
/** The finite end to end, from the spend to the thing: the sum of what was seen, each part held by faultsOf. */
const ceilingOf = (s: Stages): number =>
  FINE.ticks + [...s.lines, ...s.ownLines].reduce((a, l) => a + l.ticks, 0) + s.dealTicks + Object.values(s.hisSteps).reduce((a, b) => a + b, 0) + RESIDUAL_MOST_TICKS +
  REACH_TICKS + s.stepHeld + s.awayTicks + SERVE_REGRIP_TICKS * s.awayRuns + SLIDE_TICKS;

const price = (item: ShopItemId): number => SHOP_ITEMS.find((i) => i.id === item)!.price;

describe("the collection of one price with no order before it: the take, one line at the most, the rest, the reach on (B9744)", () => {
  // Pinned nights: a seed, a thing, the tick of the one Buy. No order stands and none was served before it.
  const CASES: readonly { seed: number; item: ShopItemId; press: number }[] = [
    { seed: 166, item: "lighter", press: 4830 },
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
      expect(faultsOf(s), "the paid order by its own interruptions (B9767): no fault").toEqual([]);
      expect(s.awayTicks, "a simple night: his hand never leaves the order").toBe(0);
    }, 120_000);
  }
});

// THE SAME ONE BUY ON A BUSY TICK OF THE GAME'S: BOUNDED BY THE SUM OF ITS OWN INTERRUPTIONS (B9767). The rows above
// are the simple nights. Here steps of the game's fall between the spend and the thing. MEASURED on these nights,
// tick by tick (the shop's builder, Dec 16, 2026): before the reach, his own reply to the Buy (G1.01, 368 ticks)
// holds a step of his that is due, and the reach waits behind that step (the pot pushed, the cards gathered); in
// the reach, his hand leaves the order for a shuffle (228), a deal (288), a look at his cards (80), an ante (52),
// a draw dealt (80) and comes back, and the reach's clock stands for exactly those ticks. No tick was found with
// his hand away and his body idle. The rows hold that to the tick (faultsOf), so an idle wait fails; the take is
// one and whole, the price is spent once, the slide is its own length with his hand at the thing on every tick,
// and the thing is his inside the shop's bound from the press. The gate's own word is printed, never asserted.
describe("one Buy on a busy tick of the game's: the paid order is bounded by the sum of its own interruptions (B9744, B9767)", () => {
  const BUSY: readonly { seed: number; item: ShopItemId; press: number }[] = [
    { seed: 166, item: "flare", press: 3930 },
    { seed: 18, item: "flare", press: 2130 },
    { seed: 18, item: "flare", press: 6030 },
    { seed: 6, item: "flare", press: 4830 },
    { seed: 166, item: "flare", press: 5430 },
    { seed: 41, item: "flare", press: 2130 },
    { seed: 18, item: "flare", press: 30 },
    { seed: 41, item: "flare", press: 4230 },
    { seed: 18, item: "flare", press: 330 },
    { seed: 41, item: "flare", press: 3630 },
  ];
  for (const c of BUSY) {
    it(`seed ${c.seed}, the ${c.item} pressed on tick ${c.press}, the one Buy of the night`, () => {
      const s = oneBuy(c.seed, c.item, c.press);
      console.log(`MEASURED: seed ${c.seed}, the ${c.item} pressed on ${s.pressed}: spent on ${s.spent.join(",")}, the reach ${s.reach}, the slide ${s.slide}, his on ${s.bought} (+${s.bought - s.pressed} from the press, ${((s.bought - s.pressed) / config.clock.tickHz).toFixed(2)} s). From the spend to the reach ${s.reach - s.spent[0]!}: ${s.takes.length} take of ${s.takeTicks}; level 1 lines ${s.lines.map((l) => `${l.id} ${l.from} to ${l.to}, ${l.ticks} ticks`).join("; ") || "none"}; his deal ${s.dealTicks}; other actions of his ${JSON.stringify(s.hisSteps)}; in none of these ${s.residual.length} ticks, by the gate's word ${JSON.stringify(s.residualWhy)}. From the reach to the thing ${s.bought - s.reach} against ${REACH_AND_SLIDE_TICKS} (the most with the counted hold ${REACH_ON_MOST_TICKS}): his hand away from the order ${s.handAway} ticks, held for a dated step ${s.stepHeld}. BY HIS BODY: his own lines before a step of his ${s.ownLines.map((l) => `${l.id} ${l.from} to ${l.to}, ${l.ticks} ticks`).join("; ") || "none"}; in the reach his hand comes in ${s.comes} ticks, is away ${s.awayTicks} ticks in ${s.awayRuns} runs ${JSON.stringify(s.away)}, idle and away on ${s.awayIdle.join(",") || "none"}; the reach ${s.slide - s.reach} = ${REACH_TICKS} + held ${s.stepHeld} + away ${s.awayTicks} + ${s.slide - s.reach - REACH_TICKS - s.stepHeld - s.awayTicks}; the slide ${s.bought - s.slide}, not his on ${s.slideNotHis.join(",") || "none"}. THE OLD COMPARISON: from the spend to the thing ${s.bought - s.spent[0]!} against ${REACH_AND_SLIDE_TICKS}.`);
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
      expect(faultsOf(s), "the paid order by its own interruptions: no fault").toEqual([]);
      expect(s.bought - s.spent[0]!, "from the spend to the thing, the finite sum of what interrupted it").toBeLessThanOrEqual(ceilingOf(s));
    }, 120_000);
  }

  it("the control: the measure bites. One tick of the reach unexplained, his hand away with his body idle, a tick of the slide not his, a line's tick outside its life, a second take: each is a fault", () => {
    const s = oneBuy(18, "flare", 6030);
    expect(faultsOf(s), "the night as it is").toEqual([]);
    expect(faultsOf({ ...s, slide: s.slide + SERVE_REGRIP_TICKS * s.awayRuns + 1, bought: s.bought + SERVE_REGRIP_TICKS * s.awayRuns + 1 }), "the reach longer than its interruptions").toHaveLength(1);
    expect(faultsOf({ ...s, slide: s.slide - s.awayRuns - 1, bought: s.bought - s.awayRuns - 1 }), "the reach shorter than its own length and its interruptions").toHaveLength(1);
    expect(faultsOf({ ...s, awayTicks: s.awayTicks - 1, awayIdle: [s.reach + 80] }).some((f) => f.includes("idle")), "one tick away and idle").toBe(true);
    expect(faultsOf({ ...s, awayTicks: s.awayTicks - SERVE_REGRIP_TICKS * s.awayRuns - 1 }), "more unexplained than the re-grips").toHaveLength(1);
    expect(faultsOf({ ...s, slideNotHis: [s.slide + 3] }), "a tick of the slide with his hand elsewhere").toHaveLength(1);
    expect(faultsOf({ ...s, bought: s.bought + 1 }), "the slide a tick long").toHaveLength(1);
    expect(faultsOf({ ...s, ownLines: [{ id: "G1.01", from: 10, to: 20, ticks: 12, outside: [21] }] }), "a line's tick outside its life").toHaveLength(1);
    expect(faultsOf({ ...s, takes: [...s.takes, s.takes[0]! + 400], takeTicks: 2 * FINE.ticks }), "a second take").toHaveLength(1);
    expect(faultsOf({ ...s, residual: Array.from({ length: RESIDUAL_MOST_TICKS + 1 }, (_, n) => n) }), "an idle wait before the reach").toHaveLength(1);
    expect(faultsOf({ ...s, stepHeld: SERVE_STEP_HOLD_MOST_TICKS + 1, slide: s.slide + SERVE_STEP_HOLD_MOST_TICKS + 1 - s.stepHeld, bought: s.bought + SERVE_STEP_HOLD_MOST_TICKS + 1 - s.stepHeld }), "the counted hold over its most").toHaveLength(1);
  }, 120_000);
});

// A FAULT FOUND, KEPT RED (the lead's B9767: "never slide when the hand isn't his"). MEASURED in the same 84 nights:
// on 3 of them the thing slides while his body has gone to a step of the game's that had no date (a fold to take,
// a step held past its tick), for 4, 47 and 52 of the slide's 79 ticks. The shop holds the slide only for a DATED
// step (src/shop/buying.ts, the counted hold); a step with no date takes his body mid-slide. These rows read the
// same faultsOf as every row above and are RED on 7487d5beca: no bar is moved for them and nothing is skipped.
describe("the thing slides only with his hand at it: three nights where it does not (a fault as shipped, RED; B9767)", () => {
  const FAULTS: readonly { seed: number; item: ShopItemId; press: number }[] = [
    { seed: 18, item: "lighter", press: 1830 },
    { seed: 18, item: "flare", press: 3630 },
    { seed: 6, item: "flare", press: 1830 },
  ];
  for (const c of FAULTS) {
    it(`seed ${c.seed}, the ${c.item} pressed on tick ${c.press}, the one Buy of the night`, () => {
      const s = oneBuy(c.seed, c.item, c.press);
      console.log(`MEASURED: seed ${c.seed}, the ${c.item} pressed on ${s.pressed}: the reach ${s.reach}, the slide ${s.slide}, his on ${s.bought}; the slide's ticks with his hand not at the thing ${s.slideNotHis.length} (${s.slideNotHis[0] ?? "none"} to ${s.slideNotHis[s.slideNotHis.length - 1] ?? "none"}), his body in ${JSON.stringify(s.slideBy)}; faults: ${faultsOf(s).join(" | ") || "none"}.`);
      expect(s.bought, "the thing is his").toBeGreaterThan(0);
      expect(faultsOf(s), "the paid order by its own interruptions: no fault").toEqual([]);
    }, 120_000);
  }
});

// A THING LET GO ON THE FELT COASTS TO ITS PLACE (the lead's B9798 a, B9799 and B9810, Dec 16, 2026: "A released
// prop already on the felt can coast to the same landing; do not move the landing, drop an order, or
// double-charge"; "the safe unheld post-release controls"). The table's way of a served thing is a carry to its
// come-down (the way's downTick: there his hand lets it go) and a push from there to its place. A step of the
// game's with no date that takes his body AFTER the come-down holds nothing: the thing is on the felt, it slows to
// the place that way was given before the cut, and it is the player's on the slide's own tick. These rows hold that
// as shipped (no line of the shop, the table or the men is changed for them): they are the control beside the three
// rows above, which stay as they are (RED: every tick of the slide not his is a fault there, the carry's and the
// coast's alike), and beside what the men's side does for a carry that is cut (sal_scene_second, B9809).
const PUSH_TICKS = secondsToTicks(config.table.serve.pushSeconds, config);
/** What is wrong with a slide whose only ticks without his hand are its coast; none on a night that holds. */
const coastFaultsOf = (s: Stages): string[] => {
  const out: string[] = [];
  if (s.release < 0 || !s.restPlanned) out.push("no way of the thing was seen");
  if (s.carryNotHis.length > 0) out.push(`the thing is carried with his hand not at it on ${s.carryNotHis.length} ticks, ${s.carryNotHis[0]} to ${s.carryNotHis[s.carryNotHis.length - 1]}, before its come-down on ${s.release}`);
  if (s.coastNotHis.length > PUSH_TICKS) out.push(`${s.coastNotHis.length} ticks of coast, over the push's ${PUSH_TICKS}`);
  if (s.coastOff.length > 0) out.push(`the thing is off the felt, in a hand or gone on ${s.coastOff.join(",")} of its coast`);
  for (let n = 0; n < s.coastSteps.length; n++) {
    const d = s.coastSteps[n]!;
    // It only slows: no tick of the coast is longer than the one before (the push stops like paper on felt), and none stands before the last.
    if (!(d > 0) || (n > 0 && d > s.coastSteps[n - 1]! + 1e-12)) out.push(`the coast's tick ${s.coastNotHis[n]} moves it ${(d * 1000).toFixed(2)} mm after ${n > 0 ? (s.coastSteps[n - 1]! * 1000).toFixed(2) : "none"}`);
  }
  if (s.bought - s.slide !== SLIDE_TICKS) out.push(`the slide ${s.bought - s.slide} ticks, not ${SLIDE_TICKS}`);
  if (!s.restAt || !s.restPlanned || Math.hypot(s.restAt[0] - s.restPlanned[0], s.restAt[1] - s.restPlanned[1]) > 1e-9 || s.restWhere !== "table") out.push(`it lies at ${s.restAt ? s.restAt.map((v) => (v * 1000).toFixed(2)).join(",") : "nowhere"} (${s.restWhere}), not at the ${s.restPlanned ? s.restPlanned.map((v) => (v * 1000).toFixed(2)).join(",") : "?"} its way was given`);
  if (s.spent.length !== 1 || s.debits !== 1) out.push(`the price spent ${s.spent.length} times, ${s.debits} debits to that tick`);
  if (s.bought - s.pressed > SERVED_BY_TICKS) out.push(`his ${s.bought - s.pressed} ticks after the press, over ${SERVED_BY_TICKS}`);
  return out;
};

describe("a thing let go on the felt coasts to its place with his hand gone: the safe unheld controls (B9798 a, B9810)", () => {
  it("seed 18, the lighter pressed on tick 1830: his body goes to a fold after the come-down; the thing coasts on the felt, slowing, to the place its way was given, his on the slide's own tick, one debit", () => {
    const s = oneBuy(18, "lighter", 1830);
    console.log(`MEASURED: seed 18, the lighter pressed on 1830: the slide ${s.slide}, the come-down ${s.release}, his on ${s.bought}; the hand ${s.side === 1 ? "his left" : s.side === -1 ? "his right" : "none"}; ticks not his in the carry ${s.carryNotHis.length}, in the coast ${s.coastNotHis.length} (${s.coastNotHis.join(",")}), moving ${s.coastSteps.map((d) => (d * 1000).toFixed(2)).join(", ")} mm; his body in ${JSON.stringify(s.slideBy)}; it lies at ${s.restAt?.map((v) => (v * 1000).toFixed(1)).join(",")} (${s.restWhere}), planned ${s.restPlanned?.map((v) => (v * 1000).toFixed(1)).join(",")}.`);
    expect(s.coastNotHis.length, "the night is the case: his hand goes in the coast").toBeGreaterThan(0);
    expect(s.coastNotHis.every((t) => t >= s.release && t < s.bought), "each such tick is after the come-down and in the slide").toBe(true);
    expect(s.slideNotHis, "and they are all the slide's ticks not his").toEqual(s.coastNotHis);
    expect(coastFaultsOf(s)).toEqual([]);
  }, 120_000);

  it("the same from his right hand: seed 18, a glass pressed on tick 30 and the lighter on 3930, served to the player's left; his body goes to read a hand after the come-down and the thing coasts to its place", () => {
    const s = oneBuy(18, "lighter", 3930, [{ item: "glass", press: 30 }]);
    console.log(`MEASURED: seed 18, a glass on 30, the lighter on 3930: the slide ${s.slide}, the come-down ${s.release}, his on ${s.bought}; the hand ${s.side === 1 ? "his left" : s.side === -1 ? "his right" : "none"}; ticks not his in the carry ${s.carryNotHis.length}, in the coast ${s.coastNotHis.length} (${s.coastNotHis.join(",")}), moving ${s.coastSteps.map((d) => (d * 1000).toFixed(2)).join(", ")} mm; his body in ${JSON.stringify(s.slideBy)}; planned ${s.restPlanned?.map((v) => (v * 1000).toFixed(0)).join(",")}, lies ${s.restAt?.map((v) => (v * 1000).toFixed(0)).join(",")} (${s.restWhere}); debits ${s.debits}, ${s.debitsBefore} of them the glass's.`);
    expect(s.side, "the hand that carries it: his right").toBe(-1);
    expect(s.coastNotHis.length, "the night is the case: his hand goes in the coast").toBeGreaterThan(0);
    expect(s.slideNotHis, "and they are all the slide's ticks not his").toEqual(s.coastNotHis);
    expect(s.debitsBefore, "the glass paid for once").toBe(1);
    expect(coastFaultsOf({ ...s, debits: s.debits - s.debitsBefore })).toEqual([]);
  }, 120_000);

  it("the control, a slide that is not cut: no tick of it without his hand, the same come-down and place, nothing to coast", () => {
    const s = oneBuy(18, "flare", 30);
    expect([s.slideNotHis, s.carryNotHis, s.coastNotHis]).toEqual([[], [], []]);
    expect(s.release - s.slide, "the come-down: the slide less its push").toBe(SLIDE_TICKS - PUSH_TICKS);
    expect(coastFaultsOf(s)).toEqual([]);
  }, 120_000);

  it("the control, the measure bites: a tick of the carry not his, a coast off the felt, a coast that speeds up or stands, a place moved, a late tick, a second debit: each is a fault", () => {
    const s = oneBuy(18, "lighter", 1830);
    expect(coastFaultsOf(s), "the night as it is").toEqual([]);
    expect(coastFaultsOf({ ...s, carryNotHis: [s.release - 1] }), "a tick of the carry with his hand elsewhere").toHaveLength(1);
    expect(coastFaultsOf({ ...s, coastOff: [s.coastNotHis[0]!] }), "a tick of the coast in the air").toHaveLength(1);
    expect(coastFaultsOf({ ...s, coastSteps: [...s.coastSteps].reverse() }).length, "a coast that speeds up").toBeGreaterThan(0);
    expect(coastFaultsOf({ ...s, coastSteps: s.coastSteps.map((d, n) => (n === 0 ? 0 : d)) }).length, "a coast that stands on a tick").toBeGreaterThan(0);
    expect(coastFaultsOf({ ...s, restAt: [s.restAt![0] + 0.001, s.restAt![1]] }), "the landing a millimetre off").toHaveLength(1);
    expect(coastFaultsOf({ ...s, restWhere: "air, on a way" }), "a thing left on a way").toHaveLength(1);
    expect(coastFaultsOf({ ...s, bought: s.bought + 1 }), "the thing a tick late").toHaveLength(1);
    expect(coastFaultsOf({ ...s, debits: 2 }), "a second debit").toHaveLength(1);
    expect(coastFaultsOf({ ...s, coastNotHis: Array.from({ length: PUSH_TICKS + 1 }, (_, n) => s.release + n), coastSteps: [] }), "a coast longer than the push").toHaveLength(1);
  }, 120_000);
});

// A RIGHT-HAND SERVE CUT IN ITS CARRY BY A MUST OF THE SAME HAND, KEPT RED (the lead's B9810 and B9813, Dec 16, 2026:
// "test any right-hand serve against these musts with actual reachable right-hand landing seeds"). One Buy alone is
// never served by his right hand (MEASURED: all 18 things at the three cut moments above go to the player's right,
// his left hand; the boombox by the floor). A second Buy is: with a glass bought first the lighter's place is the
// player's left (src/scenes/table/serve-places.json, its 2nd place), and the table gives it to his RIGHT hand.
// MEASURED over 76 such nights (seeds 18, 6, 41, 166; a glass on tick 30, the lighter every 300 ticks from 630 to
// 6,030): all 76 by his right hand, 3 cut by "read a hand" (the player's hand shown, a step with no date), 2 of them
// in the carry, the thing in the air with no hand at it for 30 and 19 ticks. That must keys his right hand too
// (STATED: src/scenes/sal/puppet/actions.ts, not this unit's): one hand cannot do both. No line is changed for
// these rows and no bar is moved: a fault as shipped, beside the three above, apart from every clean row of this file.
describe("a right-hand serve cut in its carry by a must of his right hand: two nights where the thing goes on unheld (a fault as shipped, RED; B9810)", () => {
  const CUTS: readonly { seed: number; press: number }[] = [
    { seed: 18, press: 4230 },
    { seed: 41, press: 3630 },
  ];
  for (const c of CUTS) {
    it(`seed ${c.seed}, a glass pressed on tick 30 and the lighter on tick ${c.press}`, () => {
      const s = oneBuy(c.seed, "lighter", c.press, [{ item: "glass", press: 30 }]);
      console.log(`MEASURED: seed ${c.seed}, a glass on 30, the lighter on ${c.press}: the reach ${s.reach}, the slide ${s.slide}, the come-down ${s.release}, his on ${s.bought}; the hand ${s.side === 1 ? "his left" : s.side === -1 ? "his right" : "none"}, to ${s.restPlanned?.map((v) => (v * 1000).toFixed(0)).join(",")}; ticks not his in the carry ${s.carryNotHis.length} (${s.carryNotHis[0] ?? "none"} to ${s.carryNotHis[s.carryNotHis.length - 1] ?? "none"}), in the coast ${s.coastNotHis.length}; his body in ${JSON.stringify(s.slideBy)}; debits ${s.debits}, ${s.debitsBefore} of them the glass's.`);
      expect(s.bought, "the thing is his").toBeGreaterThan(0);
      expect(s.side, "the hand that carries it: his right").toBe(-1);
      expect([s.spent.length, s.debits - s.debitsBefore, s.debitsBefore], "each price spent once").toEqual([1, 1, 1]);
      expect(Object.keys(s.slideBy), "what takes his body in the slide").toEqual(["read a hand"]);
      expect(coastFaultsOf({ ...s, debits: s.debits - s.debitsBefore }), "no tick of the carry with his hand not at the thing").toEqual([]);
    }, 120_000);
  }
});
