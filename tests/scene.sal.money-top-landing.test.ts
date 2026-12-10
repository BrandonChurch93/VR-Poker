// B5529 (1), Dec 9, 2026 (the men's scenes' builder, on scratch): the top the lift over his money reads does
// not step where the first of several stacks on a way comes to stand.
// Found on seed 1987 at tick 81,789 (the top up of ticks 81,756 to 81,780; tests/scene.sal.body-wholestep, the
// money's rows, 5 mm): eight stacks come to his place, one every 4 ticks, each over 30 ticks (stack.Sal.41 from
// 81,758 to 81,788 ... stack.Sal.48 from 81,786 to 81,816), two piles of four, their tops 35, 35, 41, 41, 47, 47,
// 53 and 53 mm over the felt. With nothing standing each was laid by its share over the FELT (the first's 35.00
// mm the largest at 81,788); on the tick the first stood, the base became its 35 mm and each higher one was laid
// by its share over THAT (stack.Sal.45 at half its way: 35 + 12 x 0.500 = 41.00 mm): the top went 6.00 mm in
// one tick where it had gone 1.17 mm a tick, and his right hold with it (5.51 mm with the ended top up read
// back at its drawn step, 3.59 mm before; measured by a probe on both trees, Dec 9, 2026).
//   Row 1. The eight stacks of that top up as the night made them, the standing top as the tick after a path's
//          end has it: the top moves in no tick by more than the tallest's whole height over its path's ticks
//          (53 mm over 30 ticks, 1.77 mm), and never goes down.
//   Row 2. With one stack on a way and nothing standing, and with one standing and none on a way, the top is as
//          it was: the share of its height over the felt, and the standing top.
import { describe, expect, it } from "vitest";
import { moneyTopWithWay, type MoneyOnWay } from "../src/scenes/sal/built/moneyway";

const FELT = 0.74;
const OVER = 0.032; // a stack's top over where it stands (moneyway.ts `moneyTopOver`)
const PY = [0.743, 0.743, 0.749, 0.749, 0.755, 0.755, 0.761, 0.761];
const T0 = 81758;
const TICKS = 30;
const stacks = PY.map((y, i) => ({ id: `stack.Sal.${41 + i}`, y, t0: T0 + 4 * i, end: T0 + 4 * i + TICKS }));
const onWayAt = (tick: number): MoneyOnWay[] =>
  stacks
    .filter((s) => tick >= s.t0 && tick <= s.end)
    .map((s) => ({ id: s.id, kind: "stack", p: [-0.25, s.y, -0.29], q: [0, 0, 0, 1], share: (tick - s.t0) / TICKS, coming: true, t0: s.t0, end: s.end }));
/** The standing money's top as the night has it: a stack stands from the tick after its path's end; 0 with none. */
const standingAt = (tick: number): number => stacks.reduce((top, s) => (tick > s.end && s.y + OVER > top ? s.y + OVER : top), 0);
const topAt = (tick: number): number => Math.max(FELT, moneyTopWithWay(standingAt(tick), onWayAt(tick), FELT));

describe("the top the lift over his money reads where stacks on a way come to stand (B5529 (1))", () => {
  it("row 1, the eight stacks of seed 1987's top up at tick 81,756: the top moves in no tick by more than the tallest's height over its path's ticks, and never goes down", () => {
    const bar = (0.761 + OVER - FELT) / TICKS;
    let largest = 0;
    let at = -1;
    let down = 0;
    for (let tick = T0 + 1; tick <= T0 + 4 * 7 + TICKS + 2; tick++) {
      const d = topAt(tick) - topAt(tick - 1);
      if (d > largest) {
        largest = d;
        at = tick;
      }
      if (d < -1e-9) down++;
    }
    console.log(`the top's largest move in one tick: ${(largest * 1000).toFixed(2)} mm at tick ${at} (bar ${(bar * 1000).toFixed(2)} mm); ticks it went down: ${down}; at 81,788 ${((topAt(81788) - FELT) * 1000).toFixed(2)} mm, at 81,789 ${((topAt(81789) - FELT) * 1000).toFixed(2)} mm over the felt`);
    expect(largest).toBeLessThanOrEqual(bar + 1e-9);
    expect(down).toBe(0);
    expect(topAt(T0 + 4 * 7 + TICKS + 1) - FELT).toBeCloseTo(0.053, 9);
  });

  it("row 2, one stack on a way with nothing standing, and one standing with none on a way: the top as it was", () => {
    const one: MoneyOnWay = { id: "stack.Sal.41", kind: "stack", p: [-0.25, 0.743, -0.29], q: [0, 0, 0, 1], share: 0.4, coming: true, t0: 0, end: 30 };
    expect(moneyTopWithWay(0, [one], FELT)).toBeCloseTo(FELT + 0.035 * 0.4, 12);
    expect(moneyTopWithWay(0, [{ ...one, share: 0.4, coming: false }], FELT)).toBeCloseTo(FELT + 0.035 * 0.4, 12);
    expect(moneyTopWithWay(0.775, [], FELT)).toBe(0.775);
    expect(moneyTopWithWay(0, [], FELT)).toBe(0);
  });
});
