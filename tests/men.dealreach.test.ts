// SAL'S EMPTY REACH TO THE DECK BEFORE HE DEALS (the lead's B8600 and B8606, Dec 16, 2026: "Include seed 3 and seek
// a real deal.2"; "isolate any change to a carrying tick from the empty reach in its own test").
// src/scenes/sal/built/dealride.ts (`dealReachShare`) has the share, src/scenes/sal/built/man.ts (`reachDealHand`)
// draws his left arm by it. The carrying ticks after the lift are tests/men.dealride's.
//
// The reach is from his deal's first tick to the tick before a card first leaves the place it was picked at. No
// card is in his hand on it and the deck lies still. His left hold goes one straight way, an even share a body
// step, from where it stood before the deal to the pick's place; on his body's steps alone, like the rest of him.
// What it reads: src/scenes/men/dealride.tool.ts (the preset hand.deal by the engine alone, both tiers, Sal drawn
// at the world's own tick; his deal's first tick is read against the tick drawn before it). The bar is the men's
// own: 60 mm a tick (BAR_MM).
// His standing glass: the way is walked whole on every draw with the glass's and the felt's guards on each step
// (man.ts); where a step of that walk would pass the bar the reach stays the mix's own. Seed 1987's reach starts
// at his glass (a sip cut at its reach) and goes the straight way.
// Env: SEED (preset hand.deal on this tree: 1987 deals sal.action.deal.3 after a cut sip, 2 deal.2 from his rest,
// 1 and 3 deal.1), MOST_TICKS.
// MEASURED before this, the nine step mix of two poses (rough, at the world's tick): seed 2, deal.2: his left hold
// 78.8, 58.9, 107.8 and 71.8 mm on steps 2 to 5, his wrist 112.4 mm at most; seed 3, deal.1: his wrist 60.7 mm
// (63.2 film) on step 4; seed 1987, deal.3: 78.2 mm on step 7 with the way in off.
// HIS CHEST TURNED (the last rows): his chest turns to the man he looks at, on top of his pose, and his arm goes
// with it. MEASURED before (night.first, seed 2, the deal since tick 10128, his chest turned 0.159 from his
// left): the reach was read before that turn, so its first step went 99.2 mm; and the turn takes his left
// shoulder 56 mm back, so his arm was 38.7 mm short of the deck on the lift's first tick. The reach now starts
// where his hand stands with the turn on, and his collar bone turns toward the deck by what his arm is short
// (./dealride.ts, `dealCollarTurn`; 12.6 degrees at the most in that deal).
// Env for them: NIGHT_SEED, NIGHT_FROM (the first deal of night.first begun on that tick or later).
// NOT READ HERE: his skin against the felt, the rail and his glass (the mix's own guards run on the reach). A
// headset: UNKNOWN.
import { describe, expect, it, vi } from "vitest";
import { config } from "../src/core/config";
import { DEAL_TIERS, dealNight, mostOf, type DealNight } from "../src/scenes/men/dealride.tool";
import { BAR_MM } from "../src/scenes/men/nightwrists.tool";
import { DEAL_COLLAR_MOST_RAD, dealCollarTurn, dealReachShare } from "../src/scenes/sal/built/dealride";

vi.setConfig({ testTimeout: 900_000 });
const K = config.clock.tickHz / config.clock.puppetStepHz;
const SEED = Number(process.env.SEED ?? 1987);
const MOST_TICKS = Number(process.env.MOST_TICKS ?? 6000);
/** Off his body's step he stands this still, mm. */
const STILL_MOST_MM = 0.01;

const NIGHT_SEED = Number(process.env.NIGHT_SEED ?? 2);
const NIGHT_FROM = Number(process.env.NIGHT_FROM ?? 10000);

const night = (() => {
  let got: Promise<DealNight | null> | null = null;
  return () => (got ??= dealNight(SEED, MOST_TICKS));
})();
const turned = (() => {
  let got: Promise<DealNight | null> | null = null;
  return () => (got ??= dealNight(NIGHT_SEED, NIGHT_FROM + 3000, "night.first", NIGHT_FROM));
})();

/** The bars of the reach on one deal's rows; what it measured, for the print. */
const askReach = (n: DealNight, tier: (typeof DEAL_TIERS)[number], seed: number): void => {
  const rows = n.rows[tier];
  const liftRel = rows.find((r) => r.lifted)!.rel - 1;
  const reach = rows.filter((r) => r.rel >= 0 && r.rel <= liftRel);
  const onStep = reach.filter((r) => r.rel % K === 0);
  const offStep = reach.filter((r) => r.rel % K !== 0);
  const hold = mostOf(reach, (r) => r.holdMm)!;
  const wrist = mostOf(reach, (r) => r.wristMm)!;
  const card = mostOf(reach, (r) => r.cardMm)!;
  const offMost = mostOf(offStep, (r) => r.holdMm)!;
  const way = onStep.reduce((sum, r) => sum + r.holdMm, 0);
  console.log(
    `MEASURED deal reach, ${tier}, seed ${seed}, ${n.clip} since tick ${n.since}, drawn at the world's tick: the reach +0 to +${liftRel} (${onStep.length} body steps, ${reach.length} ticks); his left hold a step, mm: ${onStep.map((r) => r.holdMm.toFixed(1)).join(", ")} (${way.toFixed(1)} in all); the most ${hold.holdMm.toFixed(1)} at +${hold.rel}; his left wrist the most ${wrist.wristMm.toFixed(1)} at +${wrist.rel}; off his body's step his left hold ${offMost.holdMm.toFixed(4)} mm at the most; the deck moved ${card.cardMm.toFixed(4)} mm at the most`,
  );
  expect(n.clip.startsWith("sal.action.deal."), `the clip drawn: ${n.clip}`).toBe(true);
  expect(reach[0]!.rel, "the reach is read from his deal's first tick").toBe(0);
  expect(liftRel % K, "the lift begins on a step of his body").toBe(0);
  expect(onStep.length, "body steps of the reach").toBeGreaterThanOrEqual(6);
  expect(hold.holdMm, `his left hold's way in a tick: +${hold.rel}, step ${hold.step}`).toBeLessThanOrEqual(BAR_MM);
  expect(wrist.wristMm, `his left wrist's way in a tick: +${wrist.rel}, step ${wrist.step}`).toBeLessThanOrEqual(BAR_MM);
  expect(offMost.holdMm, `his left hold off his body's step: +${offMost.rel}`).toBeLessThanOrEqual(STILL_MOST_MM);
  expect(Math.max(...offStep.map((r) => r.rightMm)), "his right hold off his body's step, mm").toBeLessThanOrEqual(STILL_MOST_MM);
  expect(card.cardMm, `the deck lies still on the reach: +${card.rel}`).toBeLessThanOrEqual(0.001);
};

describe("Sal's empty reach to the deck before he deals (B8600, B8606)", () => {
  it("the share of the way is even by his body's steps: none on the first, all of it on the step before the lift", () => {
    expect(dealReachShare(0, 7)).toBe(0);
    expect(dealReachShare(7, 7)).toBe(1);
    expect(dealReachShare(9, 7)).toBe(1);
    for (let s = 1; s <= 8; s++) expect(dealReachShare(s, 8) - dealReachShare(s - 1, 8), `step ${s}`).toBeCloseTo(1 / 8, 12);
    expect(dealReachShare(Number.NaN, 7)).toBe(0);
  });

  it("his collar bone turns toward the deck by what his arm is short of it and no more, none where his arm reaches, the cap at the most", () => {
    const reach = 0.5428;
    // The deck within his arm's reach as he stands: no turn.
    expect(dealCollarTurn(0.293, 0.6, 0.9, reach)).toBe(0);
    // Out of it: the least turn that brings his shoulder to his arm's reach of it.
    const far = 0.75;
    const between = 0.8;
    const turn = dealCollarTurn(0.293, far, between, reach);
    expect(turn).toBeGreaterThan(0);
    expect(turn).toBeLessThan(DEAL_COLLAR_MOST_RAD);
    expect(Math.sqrt(0.293 * 0.293 + far * far - 2 * 0.293 * far * Math.cos(between - turn))).toBeCloseTo(reach, 9);
    // Further than the cap would bring it: the cap.
    expect(dealCollarTurn(0.293, 0.95, 1.4, reach)).toBe(DEAL_COLLAR_MOST_RAD);
    // Out of reach wherever his shoulder stands: no further than the place's own line.
    expect(dealCollarTurn(0.293, 2, 0.1, reach)).toBeCloseTo(0.1, 12);
    expect(dealCollarTurn(0, 1, 1, reach)).toBe(0);
    expect(dealCollarTurn(0.293, 1, Number.NaN, reach)).toBe(0);
  });

  for (const tier of DEAL_TIERS) {
    it(`${tier}, seed ${SEED}: from his deal's first tick to the lift his left hold and wrist go no further than ${BAR_MM} mm in a tick, on his body's steps alone, and the deck lies still`, async () => {
      const n = (await night())!;
      expect(n, "he deals in this night").not.toBeNull();
      askReach(n, tier, SEED);
    });
  }

  for (const tier of DEAL_TIERS) {
    it(`${tier}, night.first seed ${NIGHT_SEED}, the first deal from tick ${NIGHT_FROM} (his chest turned from his left): the same bars on the reach`, async () => {
      const n = (await turned())!;
      expect(n, "he deals in this night").not.toBeNull();
      askReach(n, tier, NIGHT_SEED);
    });
  }
});
