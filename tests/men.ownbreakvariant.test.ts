// A PUSH ON A MAN'S OWN ROLL'S BREAK IS DRAWN AS THE VARIANT HIS EXCHANGE IS BUILT ON (sal/puppet/system.ts,
// `OWN_BREAK_VARIANT`, `ownBreakWaitsFor`). The read of the table's mark, made here; the played night is read by
// tests/table.awardride (LATEBUY=lighter SEED=2, Vince's raise sent 32675).
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs } from "../src/core/world";
import { ACTIONS } from "../src/scenes/sal/puppet/actions";
import { CHARACTERS } from "../src/scenes/sal/puppet/api";
import { makeManSystem, OWN_BREAK_VARIANT, ownBreakWaitsFor } from "../src/scenes/sal/puppet/system";
import { playedFor as salPlayed } from "../src/scenes/sal/built/played";
import salBody from "../src/scenes/sal/built/seconds.json";
import { PUSH_STEPS } from "../src/scenes/men/pushsteps";
import { playedFor as donniePlayed } from "../src/scenes/donnie/built/played";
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
  it("each variant belongs to its action and resolves to that man's own performance", () => {
    for (const [man, byAction] of Object.entries(OWN_BREAK_VARIANT)) {
      for (const [action, v] of Object.entries(byAction)) {
        const def = ACTIONS[action];
        expect(def, `${man} ${action}`).toBeDefined();
        expect(Number.isInteger(v) && v >= 0 && v < def!.variants, `${man} ${action} variant ${v} of ${def!.variants}`).toBe(true);
        // The clip his body plays for it, by his own played.ts (an action's name is not its clip's: "push a bet").
        if (man === "Sal") {
          // Sal bakes tracks from his own file. PUSH_STEPS is only for Donnie and Vince.
          const steps: Readonly<Record<string, number>> = salBody.steps;
          const clip = salPlayed(action, v, new Set(Object.keys(steps)));
          expect(clip.kind).toBe("PLAYS");
          expect(steps[clip.name ?? ""]).toBeGreaterThan(0);
          continue;
        }
        expect(["Donnie", "Vince"]).toContain(man);
        const names = new Set(Object.keys(PUSH_STEPS));
        const clip = (man === "Donnie" ? donniePlayed : vincePlayed)(action, v, names).name;
        expect(clip, `${man} ${action} ${v + 1}`).not.toBeNull();
        expect(PUSH_STEPS[clip ?? ""], `${man} ${action} ${v + 1}: ${clip}`).toBeDefined();
      }
    }
  });
  it.each([
    ["ante", 2, "sal.action.push-a-bet.3", 52],
    ["raise", 2, "sal.action.raise.3", 48],
    ["call", 0, "sal.action.call.1", 36],
  ] as const)("Sal's %s: only his pending break selects the measured clip, with one normal draw", (action, variant, clip, steps) => {
    const clock = clockNumbers(config);
    const names = new Set(Object.keys(salBody.steps));
    expect(salBody.steps[clip]).toBe(steps);
    const natural = new Set<number>();
    for (const seed of [2, 3, 5, 9, 1987]) {
      for (const mark of ["pending", "written", "someone else", "none"]) {
        const ctx = { config, clock, random: createRandom(seed), mode: "capture" as const };
        const world = emptyWorld(config, seed);
        const puppet = makeManSystem(CHARACTERS.Sal, { places: false });
        puppet.init(world, ctx);
        const k = clock.tickHz / clock.puppetStepHz;
        const first = 25 * k;
        if (mark !== "none") {
          const seat = mark === "someone else" ? "Vince" : "Sal";
          world.things.list.push({
            id: `roll.${seat}.0`, kind: "roll", where: "table", owner: seat, asleep: true, heldBy: null,
            p: [0, 0.8, 0], q: [0, 0, 0, 1], v: [0, 0, 0], w: [0, 0, 0],
            data: { mvSeat: seat, mvOwn: first, mvKind: "roll_in", ...(mark === "written" ? { mvSince: first } : {}) },
          });
        }
        const stream = ctx.random.stream("sal.variant");
        const expected = createRandom(seed).stream("sal.variant");
        expected.load(stream.save());
        const drawn = expected.int(ACTIONS[action]!.variants);
        natural.add(drawn);
        const sal = world.men.Sal;
        sal.inbox.push({ action, must: true });
        world.tick = first + k - 1;
        puppet.step(world, stillInputs(world.tick, config), world.tick, ctx);
        const want = mark === "pending" ? variant : drawn;
        expect([sal.action, sal.variant, sal.lastVariant[action]], `${seed}: ${mark}`).toEqual([action, want, want]);
        if (mark === "pending") expect(salPlayed(action, sal.variant, names).name).toBe(clip);
        expect(stream.save(), `${seed}: ${mark} must still consume exactly one draw`).toEqual(expected.save());
      }
    }
    expect(OWN_BREAK_VARIANT.Sal?.[action]).toBe(variant);
    expect(natural.size).toBeGreaterThan(1);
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
  });
});
