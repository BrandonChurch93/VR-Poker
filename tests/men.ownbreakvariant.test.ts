// A PUSH ON A MAN'S OWN ROLL'S BREAK IS DRAWN AS THE VARIANT HIS EXCHANGE IS BUILT ON (sal/puppet/system.ts,
// `OWN_BREAK_VARIANT`, `ownBreakWaitsFor`). The read of the table's mark, made here; the played night is read by
// tests/table.awardride (LATEBUY=lighter SEED=2, Vince's raise sent 32675).
import { describe, expect, it } from "vitest";
import { ACTIONS } from "../src/scenes/sal/puppet/actions";
import { OWN_BREAK_VARIANT, ownBreakWaitsFor } from "../src/scenes/sal/puppet/system";
import { PUSH_STEPS } from "../src/scenes/men/pushsteps";
import { playedFor as donniePlayed } from "../src/scenes/donnie/built/played";
import * as salOwn from "../src/scenes/sal/built/ownroll";
import { SAL_OWN_RAISE, SAL_OWN_ROLL } from "../src/scenes/sal/built/ownroll";
import { PART_OF as SAL_PART_OF, playedFor as salPlayed } from "../src/scenes/sal/built/played";
import { playedFor as vincePlayed } from "../src/scenes/vince/built/played";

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
        // Sal's: the performance his own played.ts gives for it is one his way is measured on (sal/built/ownroll.ts).
        if (man === "Sal") {
          // (his ante's performances are his push-a-bet's: played.ts, `PART_OF`)
          const all = new Set(Array.from({ length: def!.variants }, (_, n) => `${SAL_PART_OF[action]}.${n + 1}`));
          const name = salPlayed(action, v, all).name;
          expect(name, `${man} ${action} ${v + 1}`).not.toBeNull();
          if (action === "ante") {
            // His ante's own way (`SAL_OWN_ANTE`, the joiner's e93d277d4c) is not in every tree this pin is in:
            // where it is, the performance is one it is measured on; the performance itself is asserted below.
            const ante = (salOwn as { SAL_OWN_ANTE?: { clips: Readonly<Record<string, unknown>> } }).SAL_OWN_ANTE;
            if (ante) expect(Object.keys(ante.clips), `${man} ${action} ${v + 1}: ${name}`).toContain(name);
            continue;
          }
          expect(Object.keys(action === "raise" ? SAL_OWN_RAISE.clips : SAL_OWN_ROLL.clips), `${man} ${action} ${v + 1}: ${name}`).toContain(name);
          continue;
        }
        // The clip his body plays for it, by his own played.ts (an action's name is not its clip's: "push a bet").
        const names = new Set(Object.keys(PUSH_STEPS));
        const clip = (man === "Donnie" ? donniePlayed : vincePlayed)(action, v, names).name;
        expect(clip, `${man} ${action} ${v + 1}`).not.toBeNull();
        expect(PUSH_STEPS[clip ?? ""], `${man} ${action} ${v + 1}: ${clip}`).toBeDefined();
      }
    }
  });
  it("the clips the exchanges are built on (men/reach.ts): Vince's raise.3, Donnie's push-a-bet.3", () => {
    const names = new Set(Object.keys(PUSH_STEPS));
    expect(vincePlayed("raise", OWN_BREAK_VARIANT.Vince!.raise!, names).name).toBe("vince.action.raise.3");
    expect(donniePlayed("push a bet", OWN_BREAK_VARIANT.Donnie!["push a bet"]!, names).name).toBe("donnie.action.push-a-bet.3");
    // Vince's ante of one out of his roll: the raise's exchange on his push-a-bet.2 (its let go is step 15).
    expect(vincePlayed("ante", OWN_BREAK_VARIANT.Vince!.ante!, names).name).toBe("vince.action.push-a-bet.2");
    // His call of one out of his roll: the same, on his call.2 (the same steps, [3, 15]).
    expect(vincePlayed("call", OWN_BREAK_VARIANT.Vince!.call!, names).name).toBe("vince.action.call.2");
    expect(PUSH_STEPS["vince.action.call.2"]).toEqual(PUSH_STEPS["vince.action.push-a-bet.2"]);
    expect(PUSH_STEPS["vince.action.push-a-bet.2"]).toEqual([[3, 15]]);
    // Donnie's raise of three over one of his lying: the bet's exchange a step sooner on his raise.1 ([5, 12]).
    expect(donniePlayed("raise", OWN_BREAK_VARIANT.Donnie!.raise!, names).name).toBe("donnie.action.raise.1");
    expect(PUSH_STEPS["donnie.action.raise.1"]).toEqual([[5, 12]]);
    expect(PUSH_STEPS["donnie.action.push-a-bet.3"]).toEqual([[6, 13]]);
    // Donnie's ante of one out of his roll: his bet of one's exchange, on the same push-a-bet.3.
    expect(donniePlayed("ante", OWN_BREAK_VARIANT.Donnie!.ante!, names).name).toBe("donnie.action.push-a-bet.3");
    expect(salPlayed("call", OWN_BREAK_VARIANT.Sal!.call!, new Set(["sal.action.call.1", "sal.action.call.2", "sal.action.call.3"])).name).toBe("sal.action.call.1");
    expect(salPlayed("raise", OWN_BREAK_VARIANT.Sal!.raise!, new Set(["sal.action.raise.1", "sal.action.raise.2", "sal.action.raise.3"])).name).toBe("sal.action.raise.3");
    // Sal's ante out of his roll: his push-a-bet.3.
    expect(salPlayed("ante", OWN_BREAK_VARIANT.Sal!.ante!, new Set(["sal.action.push-a-bet.1", "sal.action.push-a-bet.2", "sal.action.push-a-bet.3"])).name).toBe("sal.action.push-a-bet.3");
  });
});
