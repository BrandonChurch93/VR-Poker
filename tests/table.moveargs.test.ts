// THE MOVE SAYS HIS ACTION'S ARGS (asked for by the men's builder, Dec 15, 2026, 4:06 PM MT). Sal's "push the
// pot" has three performances, and which one plays hangs on who wins (the action's args[0]); his body has the
// args, his giver had only the move. The table writes the args as world.men has them when the action is written
// on the stamp (`mvArgs`, JSON text: thing.data holds no list), and `moveOf` gives them as `args`.
// Made things and made men: the stamp and the reader alone. Asserted by ticks.
import { describe, expect, it } from "vitest";
import { clockNumbers } from "../src/core/config";
import type { Thing } from "../src/core/world";
import { MOVE_GIVES_ARGS, handStepsOf, moveOf, registerHandSteps, stampMen, stampMove, unstampMove } from "../src/scenes/table/handsteps";

const clock = clockNumbers();
const WAIT = 4;
const aThing = (id: string, where = "table"): Thing => ({ id, kind: "stack", p: [0.1, 0.75, 0.1], q: [0, 0, 0, 1], v: [0, 0, 0], w: [0, 0, 0], where, heldBy: null, owner: null, asleep: false, data: {} }) as unknown as Thing;
const man = (action: string, variant: number, actionSince: number, args?: (string | number)[], actionUntil = actionSince + 90) =>
  ({ Sal: { action, variant, actionSince, actionUntil, ...(args === undefined ? {} : { args }) } }) as never;

describe("the move carries its man's action's args (HandMove.args)", () => {
  it("says by one word that this tree gives them", () => {
    expect(MOVE_GIVES_ARGS).toBe(true);
  });
  it("a pot pushed: the args he had when the action was written, a copy, the same list for every stack of it", () => {
    const args: (string | number)[] = ["Donnie", 2];
    const a = aThing("stack.pot.1");
    const b = aThing("stack.pot.2");
    stampMove(a, { seat: "Sal", kind: "pot", nth: 0, of: 2 }, 7000);
    stampMove(b, { seat: "Sal", kind: "pot", nth: 1, of: 2 }, 7000);
    stampMen([a, b], man("pull in the pot", 2, 6990, args), 7000, clock.tickHz, WAIT);
    expect(a.data.mvArgs).toBe('["Donnie",2]');
    const ma = moveOf(a, [0.3, 0.75, -0.2])!;
    const mb = moveOf(b, [0.3, 0.75, -0.2])!;
    expect(ma.args).toEqual(["Donnie", 2]);
    expect(mb.args).toBe(ma.args);
    // A copy: what his state does after is not in the move, and no giver can write in the move's list.
    args[0] = "Vince";
    expect(moveOf(a, [0.3, 0.75, -0.2])!.args).toEqual(["Donnie", 2]);
    expect(Object.isFrozen(ma.args)).toBe(true);
    // His next action cuts the move as before and does not rewrite the args.
    stampMen([a, b], man("deal", 1, 7090, ["all"]), 7090, clock.tickHz, WAIT);
    expect([a.data.mvCut, a.data.mvArgs]).toEqual([7090, '["Donnie",2]']);
  });
  it("two moves that differ only by their args are asked of the giver apart", () => {
    const asked: string[] = [];
    const off = registerHandSteps("Sal", (move) => {
      asked.push((move.args ?? []).join(","));
      return null;
    });
    try {
      for (const who of ["You", "Vince"]) {
        const t = aThing("stack.pot.9");
        stampMove(t, { seat: "Sal", kind: "pot", nth: 0, of: 1 }, 8000);
        stampMen([t], man("pull in the pot", 1, 8000, [who]), 8000, clock.tickHz, WAIT);
        handStepsOf(moveOf(t, [0, 0.75, 0.3])!);
      }
      expect(asked).toEqual(["You", "Vince"]);
    } finally {
      off();
    }
  });
  it("a move written with him not doing it, or a man with no args written: no key on the thing, none in the move; the stamp taken off takes them off", () => {
    const alone = aThing("stack.You.4");
    stampMove(alone, { seat: "Sal", kind: "pot", nth: 0, of: 1 }, 3000);
    stampMen([alone], man("puff his cigar", 2, 2990, ["long"]), 3000 + WAIT, clock.tickHz, WAIT);
    expect([alone.data.mvAlone, "mvArgs" in alone.data]).toEqual([true, false]);
    expect("args" in moveOf(alone, [0, 0.75, -0.3])!).toBe(false);
    // RESTATED Dec 15, 2026, 10:42 PM MT by the second table's builder (the lead's B8157: "confirm moveargs
    // checks the new dealer"). It was: "a pot stack is the move of "pull in the pot" alone: with him doing "push
    // the pot" it is written with no hand at it, and so with no args" ([ "pull in the pot", true, false ]), true
    // of the tree it was written on. Since the lead's B8026 (4 iii) and B8045 the dealer who pushes the pot to
    // its winner is doing the pot's own action (handsteps.ts, NAMED.pot.own): the stamp is written by "push the
    // pot", with his hand at it and with his args, and the move gives the args (who wins is args[0]: which of
    // his three performances plays hangs on it, the reason this file was asked for).
    const pushed = aThing("stack.pot.5");
    stampMove(pushed, { seat: "Sal", kind: "pot", nth: 0, of: 1 }, 3500);
    stampMen([pushed], man("push the pot", 1, 3490, ["You"]), 3500 + WAIT, clock.tickHz, WAIT);
    expect([pushed.data.mvAction, pushed.data.mvAlone, pushed.data.mvArgs, pushed.data.mvSince, pushed.data.mvVariant]).toEqual(["push the pot", undefined, '["You"]', 3490, 1]);
    expect(moveOf(pushed, [0, 0.75, 0.3])!.args).toEqual(["You"]);
    // And a pot stamped while he does something that is not the pot's goes alone under the pot's own name, with no args.
    const idle = aThing("stack.pot.6");
    stampMove(idle, { seat: "Sal", kind: "pot", nth: 0, of: 1 }, 3600);
    stampMen([idle], man("puff his cigar", 1, 3590, ["You"]), 3600 + WAIT, clock.tickHz, WAIT);
    expect([idle.data.mvAction, idle.data.mvAlone, "mvArgs" in idle.data]).toEqual(["pull in the pot", true, false]);
    const bare = aThing("stack.Sal.3");
    stampMove(bare, { seat: "Sal", kind: "raise", nth: 0, of: 1 }, 4000);
    stampMen([bare], man("raise", 1, 4000), 4000, clock.tickHz, WAIT);
    expect("args" in moveOf(bare, [0, 0.75, -0.3])!).toBe(false);
    const other = aThing("stack.Sal.4");
    stampMove(other, { seat: "Sal", kind: "raise", nth: 0, of: 1 }, 5000);
    stampMen([other], man("raise", 1, 5000, [40]), 5000, clock.tickHz, WAIT);
    expect(other.data.mvArgs).toBe("[40]");
    unstampMove(other);
    expect("mvArgs" in other.data).toBe(false);
  });
});
