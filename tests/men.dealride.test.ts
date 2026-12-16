// THE DECK STAYS IN SAL'S LEFT HAND WHILE HE DEALS: THE CARRYING TICKS (the lead's B8572, B8585, B8600 and B8606,
// Dec 16, 2026: "Keep the 60 mm limit, release, landing, working activation and card count. Need drawn contact,
// not a delay that leaves 145 mm behind"; "interpolating the actual drawn deck hand to the table's existing tick,
// neither late steps nor shifting card release and landings"; "Keep face and rest of the puppet step"; "use the
// tick actually drawn"; "isolate any change to a carrying tick from the empty reach in its own test").
// src/scenes/sal/built/dealride.ts has the window, src/scenes/sal/built/man.ts moves his left arm by it.
// The empty reach before the lift is tests/men.dealreach's.
//
// What it reads: src/scenes/men/dealride.tool.ts (the preset hand.deal by the engine alone, both tiers, Sal drawn
// at the world's own tick on every tick of his deal). The carrying ticks are from the tick before a card first
// leaves the place it was picked at (his hand is on the lying deck) to the last card's let go. The bars are the
// table's own: 60 mm a tick (STEPS.stepMostM; nightwrists.tool, BAR_MM).
// Env: SEED (preset hand.deal on this tree: 1987 deals sal.action.deal.3, 2 deal.2, 1 and 3 deal.1), MOST_TICKS.
// MEASURED before the ride (rough, seed 1987, sal.action.deal.3): his left hold went 202.4 mm in the one tick of
// step 8, 6 ticks over 60 mm; a riding card's place from his drawn hold changed by up to 155.1 mm in a tick.
// The cards' own places are the table's and read no drawn man: their let go ticks are asked against the clip's keys.
// NOT ASKED HERE, printed: his RIGHT hold's steps (the file's own; it takes the cards off the deck), and his left
// hold's steps after the last let go (no card is in his hand).
// NOT READ HERE: his skin against the cards (the table's second has that measure). A headset: UNKNOWN.
import { describe, expect, it, vi } from "vitest";
import { config } from "../src/core/config";
import { DEAL_TIERS, dealNight, mostOf, type DealNight } from "../src/scenes/men/dealride.tool";
import { BAR_MM } from "../src/scenes/men/nightwrists.tool";
import { DEAL_RIDE_OUT_STEPS, dealRideHeld, dealRideShare, dealRideWindow } from "../src/scenes/sal/built/dealride";
import { STEPS } from "../src/scenes/table/handsteps";

vi.setConfig({ testTimeout: 900_000 });
const K = config.clock.tickHz / config.clock.puppetStepHz;
const SEED = Number(process.env.SEED ?? 1987);
const MOST_TICKS = Number(process.env.MOST_TICKS ?? 6000);
/** The furthest a riding card's place may change against his drawn hold in a tick, mm: it sits in his hand. */
const IN_HAND_MOST_MM = 0.1;
/** Off his body's step nothing but his left arm goes: his right hold and his head stand this still, mm. */
const STILL_MOST_MM = 0.01;

const NIGHT_SEED = Number(process.env.NIGHT_SEED ?? 2);
const NIGHT_FROM = Number(process.env.NIGHT_FROM ?? 10000);

const night = (() => {
  let got: Promise<DealNight | null> | null = null;
  return () => (got ??= dealNight(SEED, MOST_TICKS));
})();
/** A deal begun with his chest turned from his left (tests/men.dealreach has what was measured before). */
const turned = (() => {
  let got: Promise<DealNight | null> | null = null;
  return () => (got ??= dealNight(NIGHT_SEED, NIGHT_FROM + 3000, "night.first", NIGHT_FROM));
})();

describe("the deck in Sal's left hand while he deals: the carrying ticks (B8572, B8585, B8600)", () => {
  it("the window is the clip's own keys: from deck_pick to the last card's leaf, and a tick's share is the table's own", () => {
    expect(dealRideWindow("sal.action.deal.1")).toEqual({ from: 5, to: 38 });
    expect(dealRideWindow("sal.action.deal.2")).toEqual({ from: 5, to: 40 });
    expect(dealRideWindow("sal.action.deal.3")).toEqual({ from: 5, to: 28 });
    expect(dealRideWindow("sal.action.deal-the-draw.1")).toBeNull();
    for (const [tick, share] of [[100 + 7 * K, 0], [100 + 7 * K + 1, 1 / K], [100 + 8 * K - 1, (K - 1) / K]] as const) expect(dealRideShare("sal.action.deal.3", 7, tick, 100, K)).toBeCloseTo(share, 12);
    expect(dealRideShare("sal.action.deal.3", 4, 100 + 4 * K + 1, 100, K), "before the pick his hold goes on his body's steps").toBe(0);
    expect(dealRideShare("sal.action.deal.3", 28, 100 + 28 * K + 1, 100, K), "from the last leaf on his hold goes on his body's steps").toBe(0);
    expect(dealRideShare("sal.action.deal.3", 9, 100 + 8 * K + 1, 100, K), "a step that is not the tick's own").toBe(0);
    expect(dealRideHeld("sal.action.deal.3", 0, 7)).toBe(0);
    expect(dealRideHeld("sal.action.deal.3", 7, 7)).toBe(1);
    expect(dealRideHeld("sal.action.deal.3", 28, 7)).toBe(1);
    expect(dealRideHeld("sal.action.deal.3", 28 + DEAL_RIDE_OUT_STEPS, 7)).toBe(0);
  });

  for (const tier of DEAL_TIERS) {
    it(`${tier}, seed ${SEED}: from the deck's lift to the last let go every riding card keeps its place in his drawn left hold, and his hold and wrist go no further than ${BAR_MM} mm in a tick`, async () => {
      const n = (await night())!;
      expect(n, "he deals in this night").not.toBeNull();
      const rows = n.rows[tier];
      const win = dealRideWindow(n.clip)!;
      const firstLifted = rows.find((r) => r.lifted)!;
      // The tick before the first card moves: the deck lies at the pick's place and his hand is to be on it.
      const liftRel = firstLifted.rel - 1;
      const carried = rows.filter((r) => r.rel > liftRel && r.rel <= win.to * K);
      const ride = rows.filter((r) => r.riding > 0);
      const hold = mostOf(carried, (r) => r.holdMm)!;
      const wrist = mostOf(carried, (r) => r.wristMm)!;
      const drift = mostOf(carried.filter((r) => r.riding > 0), (r) => r.driftMm)!;
      const card = mostOf(ride, (r) => r.cardMm)!;
      const right = mostOf(rows.filter((r) => r.rel >= 0), (r) => r.rightMm)!;
      const after = mostOf(rows.filter((r) => r.rel > win.to * K), (r) => r.holdMm);
      console.log(
        `MEASURED deal carry, ${tier}, seed ${SEED}, ${n.clip} since tick ${n.since}, drawn at the world's tick: ${rows.filter((r) => r.rel >= 0).length} ticks of the deal, a card riding on ${ride.length}, ${ride[0]?.riding} cards at first, the lift after +${liftRel} (step ${Math.floor(liftRel / K)}), carrying ticks ${carried.length}; a riding card against his DRAWN left hold, the most change in a tick ${drift.driftMm.toFixed(3)} mm (+${drift.rel}); his left hold in a tick, the most ${hold.holdMm.toFixed(1)} mm (+${hold.rel}, step ${hold.step}); his left wrist ${wrist.wristMm.toFixed(1)} mm (+${wrist.rel}, step ${wrist.step}); a riding card's own way in a tick, the most ${card.cardMm.toFixed(1)} mm; cards let go ${n.leaves.length}, the first +${n.leaves[0]}, the last +${n.leaves[n.leaves.length - 1]} (the clip's last leaf: step ${win.to}). NOT ASKED: his right hold in a tick, the most ${right.rightMm.toFixed(1)} mm (+${right.rel}, step ${right.step}); his left hold after the last let go, the most ${after ? `${after.holdMm.toFixed(1)} mm (+${after.rel}, step ${after.step})` : "none read"}.`,
      );
      expect(n.clip.startsWith("sal.action.deal."), `the clip drawn: ${n.clip}`).toBe(true);
      expect(ride[0]!.riding, "cards in his hand at first").toBe(20);
      expect(carried.length, "carrying ticks").toBeGreaterThan(40);
      expect(drift.driftMm, `a riding card left its place in his drawn hold: +${drift.rel}, step ${drift.step}`).toBeLessThanOrEqual(IN_HAND_MOST_MM);
      expect(hold.holdMm, `his left hold's way in a tick: +${hold.rel}, step ${hold.step}`).toBeLessThanOrEqual(BAR_MM);
      expect(wrist.wristMm, `his left wrist's way in a tick: +${wrist.rel}, step ${wrist.step}`).toBeLessThanOrEqual(BAR_MM);
      expect(card.cardMm, `a riding card's own way in a tick: +${card.rel}`).toBeLessThanOrEqual(STEPS.stepMostM * 1000);
      expect(n.leaves.length, "cards let go: the count the deal gives").toBe(20);
      expect(n.leaves.every((t) => t >= win.from * K && t <= win.to * K), `every card is let go inside the clip's keys: ${n.leaves.join(" ")}`).toBe(true);
      expect(n.leaves[n.leaves.length - 1], "the last card's let go: the clip's last leaf").toBe(win.to * K);
    });

    it(`${tier}, seed ${SEED}: off his body's step only his left arm goes, and only from the lift to the last let go`, async () => {
      const n = (await night())!;
      const rows = n.rows[tier].filter((r) => r.rel >= 0);
      const win = dealRideWindow(n.clip)!;
      const liftRel = rows.find((r) => r.lifted)!.rel - 1;
      const offStep = rows.filter((r) => r.rel % K !== 0);
      const outside = offStep.filter((r) => r.rel < liftRel || r.rel > win.to * K);
      const inside = offStep.filter((r) => r.rel > liftRel && r.rel < win.to * K);
      expect(offStep.length, "off-step ticks read").toBeGreaterThan(150);
      expect(outside.length, "off-step ticks outside the carry").toBeGreaterThan(30);
      expect(Math.max(...outside.map((r) => r.holdMm)), "his left hold off his body's step outside the carry, mm").toBeLessThanOrEqual(STILL_MOST_MM);
      expect(Math.max(...offStep.map((r) => r.rightMm)), "his right hold off his body's step, mm").toBeLessThanOrEqual(STILL_MOST_MM);
      expect(Math.max(...offStep.map((r) => r.headMm)), "his head off his body's step, mm").toBeLessThanOrEqual(STILL_MOST_MM);
      expect(inside.filter((r) => r.holdMm > STILL_MOST_MM).length, "off-step ticks of the carry his left hold went on").toBeGreaterThan(20);
    });
  }

  for (const tier of DEAL_TIERS) {
    it(`${tier}, night.first seed ${NIGHT_SEED}, the first deal from tick ${NIGHT_FROM} (his chest turned from his left): his arm reaches the deck at the lift and every riding card keeps its place in his drawn left hold`, async () => {
      const n = (await turned())!;
      expect(n, "he deals in this night").not.toBeNull();
      const rows = n.rows[tier];
      const win = dealRideWindow(n.clip)!;
      const liftRel = rows.find((r) => r.lifted)!.rel - 1;
      const carried = rows.filter((r) => r.rel > liftRel && r.rel <= win.to * K);
      const drift = mostOf(carried.filter((r) => r.riding > 0), (r) => r.driftMm)!;
      const hold = mostOf(carried, (r) => r.holdMm)!;
      const wrist = mostOf(carried, (r) => r.wristMm)!;
      console.log(
        `MEASURED deal carry, ${tier}, night.first seed ${NIGHT_SEED}, ${n.clip} since tick ${n.since}, drawn at the world's tick: ${carried.length} carrying ticks from +${liftRel + 1}; a riding card against his drawn hold at the most ${drift.driftMm.toFixed(4)} mm (+${drift.rel}); his left hold the most ${hold.holdMm.toFixed(1)} mm (+${hold.rel}), his left wrist ${wrist.wristMm.toFixed(1)} mm (+${wrist.rel}); ${n.leaves.length} cards let go`,
      );
      expect(carried.length, "carrying ticks").toBeGreaterThan(40);
      expect(drift.driftMm, `a riding card left its place in his drawn hold: +${drift.rel}, step ${drift.step}`).toBeLessThanOrEqual(IN_HAND_MOST_MM);
      expect(hold.holdMm, `his left hold's way in a tick: +${hold.rel}, step ${hold.step}`).toBeLessThanOrEqual(BAR_MM);
      expect(wrist.wristMm, `his left wrist's way in a tick: +${wrist.rel}, step ${wrist.step}`).toBeLessThanOrEqual(BAR_MM);
      expect(n.leaves.length, "cards let go: the count the deal gives").toBe(20);
    });
  }
});
