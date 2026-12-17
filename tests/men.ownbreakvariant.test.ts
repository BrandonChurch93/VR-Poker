// A PUSH ON A MAN'S OWN ROLL'S BREAK IS DRAWN AS THE VARIANT HIS EXCHANGE IS BUILT ON (sal/puppet/system.ts,
// `OWN_BREAK_VARIANT`, `ownBreakWaitsFor`). The read of the table's mark, made here; the played night is read by
// tests/table.awardride (LATEBUY=lighter SEED=2, Vince's raise sent 32675).
import { describe, expect, it } from "vitest";
import { ACTIONS } from "../src/scenes/sal/puppet/actions";
import { OWN_BREAK_VARIANT, ownBreakWaitsFor } from "../src/scenes/sal/puppet/system";
import { PUSH_STEPS } from "../src/scenes/men/pushsteps";

const roll = (data: Record<string, unknown>, where = "table") => ({ id: "roll.Vince.0", kind: "roll", where, data });
const own = { mvOwn: 100, mvSeat: "Vince", mvKind: "roll_in" };

describe("a man's own roll's break and the variant of his push", () => {
  it("the table's mark on a roll of his, no action written on it: it waits for his hand", () => {
    expect(ownBreakWaitsFor({ list: [roll(own)] }, "Vince")).toBe(true);
    expect(ownBreakWaitsFor({ list: [null, { kind: "stack", where: "table", data: own }, roll(own)] }, "Vince")).toBe(true);
  });
  it("no mark, another man's, the dealer's kind, written on, gone alone, away, or no things: it does not", () => {
    expect(ownBreakWaitsFor(undefined, "Vince")).toBe(false);
    expect(ownBreakWaitsFor({}, "Vince")).toBe(false);
    expect(ownBreakWaitsFor({ list: [] }, "Vince")).toBe(false);
    expect(ownBreakWaitsFor({ list: [roll({ mvSeat: "Vince", mvKind: "roll_in" })] }, "Vince")).toBe(false);
    expect(ownBreakWaitsFor({ list: [roll(own)] }, "Donnie")).toBe(false);
    expect(ownBreakWaitsFor({ list: [roll({ ...own, mvSeat: "Sal" })] }, "Vince")).toBe(false);
    expect(ownBreakWaitsFor({ list: [roll({ ...own, mvKind: "change_out" })] }, "Vince")).toBe(false);
    expect(ownBreakWaitsFor({ list: [roll({ ...own, mvSince: 101 })] }, "Vince")).toBe(false);
    expect(ownBreakWaitsFor({ list: [roll({ ...own, mvAlone: true })] }, "Vince")).toBe(false);
    expect(ownBreakWaitsFor({ list: [roll(own, "away")] }, "Vince")).toBe(false);
    expect(ownBreakWaitsFor({ list: [{ kind: "stack", where: "table", data: own }] }, "Vince")).toBe(false);
  });
  it("each variant written is one the action has, and its clip has push steps", () => {
    for (const [man, byAction] of Object.entries(OWN_BREAK_VARIANT)) {
      for (const [action, v] of Object.entries(byAction)) {
        const def = ACTIONS[action];
        expect(def, `${man} ${action}`).toBeDefined();
        expect(Number.isInteger(v) && v >= 0 && v < def!.variants, `${man} ${action} variant ${v} of ${def!.variants}`).toBe(true);
        expect(PUSH_STEPS[`${man.toLowerCase()}.action.${action}.${v + 1}`], `${man} ${action} ${v + 1}`).toBeDefined();
      }
    }
  });
});
