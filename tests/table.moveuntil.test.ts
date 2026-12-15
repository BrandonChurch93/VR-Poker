// THE MOVE SAYS WHEN HIS ACTION ENDS (asked for by the men's builder, Dec 15, 2026, 2:13 PM MT). A giver may not
// read `cutAt`, and the action's length was not in the move: Sal's top up of 24 ticks (night.later, seed 1987,
// 59,532 to 59,556, his measure) was counted as 54 by its giver, so its touch fell after his body had gone on
// and the 19 stacks went alone from where they were made. The table writes the tick the action ends, as
// world.men has it when the action is written on the stamp (`mvUntil`), and `moveOf` gives it as `actionUntil`.
// Made things and made men: the stamp and the reader alone. Asserted by ticks.
import { describe, expect, it } from "vitest";
import { clockNumbers } from "../src/core/config";
import type { Thing } from "../src/core/world";
import { moveOf, stampMen, stampMove, unstampMove } from "../src/scenes/table/handsteps";

const clock = clockNumbers();
const WAIT = 4;
const aThing = (id: string, where = "table"): Thing => ({ id, kind: "stack", p: [0.1, 0.75, 0.1], q: [0, 0, 0, 1], v: [0, 0, 0], w: [0, 0, 0], where, heldBy: null, owner: null, asleep: false, data: {} }) as unknown as Thing;
const man = (action: string, variant: number, actionSince: number, actionUntil?: number) => ({ Sal: { action, variant, actionSince, ...(actionUntil === undefined ? {} : { actionUntil }) } }) as never;

describe("the move carries the tick its man's action ends (HandMove.actionUntil)", () => {
  it("a top up: the end he had when the action was written, 24 ticks on, and the move gives it", () => {
    const stack = aThing("stack.Sal.31", "man");
    stampMove(stack, { seat: "Sal", kind: "top_up", nth: 0, of: 19 }, 59532);
    stampMen([stack], man("top up", 0, 59532, 59556), 59532, clock.tickHz, WAIT);
    expect([stack.data.mvSince, stack.data.mvUntil]).toEqual([59532, 59556]);
    const move = moveOf(stack, [0, 0.75, -0.3]);
    expect([move?.actionSince, move?.actionUntil, move?.fromHand]).toEqual([59532, 59556, true]);
    // His next action cuts it as before; the end written is not rewritten by a later action's.
    stampMen([stack], man("push the pot", 1, 59556, 59700), 59556, clock.tickHz, WAIT);
    expect([stack.data.mvCut, stack.data.mvUntil]).toEqual([59556, 59556]);
  });
  it("a move written by its own name: with him doing it, his action's end; with him not doing it, none", () => {
    const doing = aThing("stack.You.3");
    stampMove(doing, { seat: "Sal", kind: "pot", nth: 0, of: 2 }, 2000);
    stampMen([doing], man("pull in the pot", 2, 1970, 2090), 2000, clock.tickHz, WAIT);
    expect(moveOf(doing, [0, 0.75, -0.3])?.actionUntil).toBe(2090);
    const alone = aThing("stack.You.4");
    stampMove(alone, { seat: "Sal", kind: "pot", nth: 1, of: 2 }, 3000);
    stampMen([alone], man("puff his cigar", 2, 2990, 3200), 3000 + WAIT, clock.tickHz, WAIT);
    expect([alone.data.mvAlone, alone.data.mvUntil]).toEqual([true, undefined]);
    expect("actionUntil" in moveOf(alone, [0, 0.75, -0.3])!).toBe(false);
  });
  it("a man with no end written (a made-up state): no key on the thing, none in the move; and the stamp taken off takes the end off", () => {
    const stack = aThing("stack.Sal.3");
    stampMove(stack, { seat: "Sal", kind: "raise", nth: 0, of: 1 }, 4000);
    stampMen([stack], man("raise", 1, 4000), 4000, clock.tickHz, WAIT);
    expect("mvUntil" in stack.data).toBe(false);
    expect("actionUntil" in moveOf(stack, [0, 0.75, -0.3])!).toBe(false);
    const other = aThing("stack.Sal.4");
    stampMove(other, { seat: "Sal", kind: "raise", nth: 0, of: 1 }, 5000);
    stampMen([other], man("raise", 1, 5000, 5060), 5000, clock.tickHz, WAIT);
    expect(other.data.mvUntil).toBe(5060);
    unstampMove(other);
    expect("mvUntil" in other.data).toBe(false);
    // Stamped again for a new move, the old end is not carried over.
    stampMove(other, { seat: "Sal", kind: "raise", nth: 0, of: 1 }, 6000);
    expect("mvUntil" in other.data).toBe(false);
  });
});
