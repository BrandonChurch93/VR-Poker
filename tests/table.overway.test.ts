// THE HEIGHT OF A CARD OVER WHAT STANDS UNDER ITS WAY, FROM MADE-UP WAYS (the lead's B5764 (2), Dec 10, 2026):
// the form's own words (stills/table_builder_twenty/dealdrawn.form.words.txt, commit 76d4cc0e), read on
// `heightOverWay` (src/scenes/table/overway.ts) with no night, nothing drawn and no man built.
// The way: let go at (0, 820, -500) mm, landing at (0, 740.15, 500) mm, 40 ticks, slowing as the reader's
// (1 - (1 - k/40)^2 of the way on tick k), no turn. The table's top is at 740 mm.
//   (a) nothing under it: the reader's own height on every tick, to the last bit;
//   (b) a roll (54 mm high) 120 mm short of the landing: on every tick a point of the card is over its
//       outline the card's underside is at its top or higher; never under the straight line; the ends as the
//       reader has them; no step over 60 mm;
//   (c) a bottle (280 mm high) under the first tick of the way: going over it would be a step over 60 mm, so
//       it is not gone over, alone or with the roll, and the roll still is;
//   (d) a thing that does not stand (the caller says so) is not gone over;
//   (e) a pile of twenty stacks, one on another (120 mm high), under the first tick of the way (the lead's
//       B5824 (2)): going over it would be a step over 60 mm, so the pile is left out whole: the card is not
//       drawn over its lower stacks and inside its upper ones.
import { describe, expect, it } from "vitest";
import type { Thing } from "../src/core/world";
import { STEPS } from "../src/scenes/table/handsteps";
import { kindOf } from "../src/scenes/table/kinds";
import { footprintOf } from "../src/scenes/table/landing";
import { heightOverWay, type WayAt } from "../src/scenes/table/overway";

const TICKS = 40;
const FROM = [0, 0.82, -0.5] as const;
const TO = [0, 0.74015, 0.5] as const;
const TABLE_Y = 0.74;
const at = (k: number): WayAt => {
  const u = Math.min(1, Math.max(0, k / TICKS));
  const e = 1 - (1 - u) * (1 - u);
  return { p: [FROM[0] + (TO[0] - FROM[0]) * e, FROM[1] + (TO[1] - FROM[1]) * e, FROM[2] + (TO[2] - FROM[2]) * e], yaw: 0 };
};
const thing = (id: string, kind: string, x: number, z: number): Thing =>
  ({ id, kind, p: [x, TABLE_Y + kindOf(kind).size[1] / 2, z], q: [0, 0, 0, 1], v: [0, 0, 0], w: [0, 0, 0], asleep: true, heldBy: null, where: "table", owner: null, data: {} }) as unknown as Thing;
const all = (): boolean => true;
const heights = (list: Thing[], stands: (t: Thing) => boolean = all): number[] => Array.from({ length: TICKS + 1 }, (_, k) => heightOverWay(list, stands, TICKS, at, k));
const card = kindOf("card").size;
const inside = (poly: readonly (readonly [number, number])[], x: number, z: number): boolean => {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i]!, b = poly[j]!;
    if (a[1] > z !== b[1] > z && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0]) c = !c;
  }
  return c;
};
/** The ticks on which one of the card's nine points is over the thing's outline. */
const over = (t: Thing): number[] => {
  const poly = footprintOf(t);
  const ticks: number[] = [];
  for (let k = 1; k < TICKS; k++) {
    const p = at(k).p;
    let on = false;
    for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) on ||= inside(poly, p[0] + (i * card[0]) / 2, p[2] + (j * card[2]) / 2);
    if (on) ticks.push(k);
  }
  return ticks;
};
const largestStep = (h: number[]): number => {
  let most = 0;
  for (let k = 1; k <= TICKS; k++) most = Math.max(most, Math.hypot(at(k).p[0] - at(k - 1).p[0], h[k]! - h[k - 1]!, at(k).p[2] - at(k - 1).p[2]));
  return most;
};

describe("the height of a card over what stands under its way (B5764 (2), the form)", () => {
  it("(a) nothing under the way: the reader's own height on every tick", () => {
    const h = heights([]);
    for (let k = 0; k <= TICKS; k++) expect(h[k], `tick ${k}`).toBe(at(k).p[1]);
    // A thing beside the way, further off than the card reaches, changes nothing either.
    const beside = heights([thing("roll.far", "roll", 0.2, 0.38)]);
    for (let k = 0; k <= TICKS; k++) expect(beside[k], `tick ${k}, a roll 200 mm beside`).toBe(at(k).p[1]);
  });

  it("(b) a roll 120 mm short of the landing: the card's underside at its top or higher over it, never under the line, no step over 60 mm", () => {
    const roll = thing("roll.a", "roll", 0, 0.38);
    const top = TABLE_Y + kindOf("roll").size[1];
    const on = over(roll);
    const h = heights([roll]);
    console.log(`MEASURED (b): a point over the roll on ticks ${on[0]} to ${on[on.length - 1]} (${on.length}); the height there ${on.map((k) => (h[k]! * 1000).toFixed(1)).join(" ")} mm for a top of ${(top * 1000).toFixed(1)} mm; the line's ${on.map((k) => (at(k).p[1] * 1000).toFixed(1)).join(" ")} mm; the largest step ${(largestStep(h) * 1000).toFixed(1)} mm (the line's ${(largestStep(heights([])) * 1000).toFixed(1)} mm); the fall after tick ${on[on.length - 1]}: ${Array.from({ length: TICKS - on[on.length - 1]! }, (_, i) => ((h[on[on.length - 1]! + i]! - h[on[on.length - 1]! + i + 1]!) * 1000).toFixed(1)).join(" ")} mm`);
    expect(on.length).toBeGreaterThan(2);
    for (const k of on) expect(h[k]! - card[1] / 2, `tick ${k}: the underside at the top or higher`).toBeGreaterThanOrEqual(top - 1e-12);
    for (let k = 0; k <= TICKS; k++) expect(h[k]!, `tick ${k}: never under the line`).toBeGreaterThanOrEqual(at(k).p[1]);
    expect(h[0]).toBe(at(0).p[1]);
    expect(h[TICKS]).toBe(at(TICKS).p[1]);
    expect(largestStep(h)).toBeLessThanOrEqual(STEPS.stepMostM);
    // The string is tight: between the let go and the first tick over the roll the height goes evenly with the way along the table.
    const k0 = on[on.length - 1]!;
    for (let k = 1; k < k0; k++) {
      const share = (at(k).p[2] - at(0).p[2]) / (at(k0).p[2] - at(0).p[2]);
      expect(Math.abs(h[k]! - (h[0]! + (h[k0]! - h[0]!) * share)), `tick ${k}: on the line from the let go to tick ${k0}`).toBeLessThan(1e-9);
    }
  });

  it("(c) a bottle under the first tick of the way is not gone over (a step over 60 mm); the roll still is", () => {
    const bottle = thing("bottle", "whiskey_bottle", 0, -0.43);
    const roll = thing("roll.a", "roll", 0, 0.38);
    expect(over(bottle)[0], "the bottle is under the way's first tick").toBe(1);
    const alone = heights([bottle]);
    for (let k = 0; k <= TICKS; k++) expect(alone[k], `tick ${k}, the bottle alone`).toBe(at(k).p[1]);
    const both = heights([bottle, roll]);
    const rollOnly = heights([roll]);
    for (let k = 0; k <= TICKS; k++) expect(both[k], `tick ${k}, the bottle and the roll`).toBe(rollOnly[k]);
    expect(largestStep(both)).toBeLessThanOrEqual(STEPS.stepMostM);
  });

  it("(e) a pile under the first tick of the way is left out whole, never its upper things alone", () => {
    const high = kindOf("stack").size[1];
    const pile = Array.from({ length: 20 }, (_, i) => {
      const t = thing(`stack.a.${i}`, "stack", 0.002 * (i % 3), -0.45 + 0.002 * (i % 2));
      t.p = [t.p[0], t.p[1] + i * high, t.p[2]];
      return t;
    });
    expect(over(pile[0]!)[0], "the pile is under the way's first tick").toBe(1);
    expect(TABLE_Y + 20 * high, "the pile's top is over the card's height there").toBeGreaterThan(at(1).p[1] + 0.04);
    const alone = heights(pile);
    const inPile = alone.map((y, k) => (over(pile[0]!).includes(k) && y - card[1] / 2 < TABLE_Y + 20 * high && y > at(k).p[1] ? k : -1)).filter((k) => k >= 0);
    console.log(`MEASURED (e): a pile of 20 stacks, top ${((TABLE_Y + 20 * high) * 1000).toFixed(1)} mm; the card's height on ticks 1 to 4: ${[1, 2, 3, 4].map((k) => (alone[k]! * 1000).toFixed(2)).join(" ")} mm, the reader's ${[1, 2, 3, 4].map((k) => (at(k).p[1] * 1000).toFixed(2)).join(" ")} mm; ticks on which the card is lifted and still under the pile's top: ${inPile.length}`);
    for (let k = 0; k <= TICKS; k++) expect(alone[k], `tick ${k}, the pile alone`).toBe(at(k).p[1]);
    const roll = thing("roll.a", "roll", 0, 0.38);
    const both = heights([...pile, roll]);
    const rollOnly = heights([roll]);
    for (let k = 0; k <= TICKS; k++) expect(both[k], `tick ${k}, the pile and the roll`).toBe(rollOnly[k]);
    expect(largestStep(both)).toBeLessThanOrEqual(STEPS.stepMostM);
  });

  it("(d) a thing the caller says does not stand is not gone over", () => {
    const roll = thing("roll.a", "roll", 0, 0.38);
    const h = heights([roll], () => false);
    for (let k = 0; k <= TICKS; k++) expect(h[k], `tick ${k}`).toBe(at(k).p[1]);
  });
});
