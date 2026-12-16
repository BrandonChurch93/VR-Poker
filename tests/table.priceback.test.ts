// A PRICE THE GAME GAVE BACK IS NOT TAKEN OFF THE FELT BY A HAND AFTER THAT (owed.ts, givenBackOf).
// The shop's builder, 9:54 AM MT Dec 16, 2026 (MEASURED by him on his price-before-thing, seed 93): boombox
// pressed 30, spent 32, the player leaves on 100, the game gives the price back on 101; the table's row stayed
// and the dealer's hand still took 5 stacks on 157; the pile showed 10 where the game counts 15.
// The lead's B8259: "Preserve gameplay ledger as owner of amount, only display follows ... Maintain table totals
// always"; B8275: "Do not cause a second charge".
//
// CONSTRUCTED, the table's part only: the table's own system on an empty night, the game's happenings written as
// the game writes them (`money_spent`, `player_left`, `night_ended`), the dealer's action written by hand and a
// MADE-UP giver whose hold is at the aimed stack at the touch. No shop, no man's arm, no game is run here.
import { afterEach, describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import type { GameEvent, ManName } from "../src/game/events";
import { emptyWorld, stillInputs, type Ctx, type Thing, type Vec3, type World } from "../src/core/world";
import { system } from "../src/scenes/table";
import { forgetNoSteps, registerHandSteps, type StepsGiver } from "../src/scenes/table/handsteps";
import { owedStacksOf } from "../src/scenes/table/owed";

const clock = clockNumbers(config);
const DEALER = config.game.dealer as ManName;
const VALUE = config.game.stackValue;
const TOUCH = 21;
const LET_GO = 42;
const LEN = 300;
const madeUp: StepsGiver = (m) => {
  if ((m.kind !== "fine" && m.kind !== "purchase") || m.action !== "take the money") return null;
  const top = m.top ?? m.from;
  const touch = m.actionSince + TOUCH;
  return { touch, letGo: m.actionSince + LET_GO, holdAt: (tick) => { const u = Math.min(1, Math.max(0, (tick - touch) / (LET_GO - TOUCH))); return [top[0] + (m.to[0] - top[0]) * 0.5 * u, top[1] + 0.01 + 0.04 * u, top[2] + (m.to[2] - top[2]) * 0.5 * u] as Vec3; } };
};
const takeAway: (() => void)[] = [];
afterEach(() => {
  while (takeAway.length) takeAway.pop()!();
  forgetNoSteps();
});

const night = () => {
  const world: World = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  system.init(world, ctx);
  let tick = 0;
  const step = () => {
    world.tick = tick;
    system.step(world, stillInputs(tick, config), tick, ctx);
    // The game's happenings are one tick's: what was said is read by the table on that step and gone after it.
    world.game.happenings.length = 0;
    tick++;
  };
  for (let i = 0; i < 30; i++) step();
  takeAway.push(registerHandSteps(DEALER, madeUp));
  const say = (e: Record<string, unknown>) => world.game.happenings.push({ tick, ...e } as unknown as GameEvent);
  const man = (action: string, since: number) => {
    (world.men as Record<string, unknown>)[DEALER] = { action, variant: 0, actionSince: since, actionUntil: since + LEN, args: [], queue: [], inbox: [], awaits: [] };
  };
  /** The player's loose stacks the felt shows as his: in his pile, not gone. */
  const felt = () => world.things.list.filter((t: Thing) => t && t.kind === "stack" && t.owner === "You" && t.data.spot === "pile").length;
  const paid = () => world.things.list.filter((t: Thing) => t && t.kind === "stack" && typeof t.data.owedRow === "number").length;
  /** Steps `ticks`; the dealer begins a "take the money" every LEN ticks from `from` on. */
  const run = (ticks: number, takesFrom: number) => {
    for (let k = 0; k < ticks; k++) {
      if (tick >= takesFrom && (tick - takesFrom) % LEN === 0) man("take the money", tick);
      step();
    }
  };
  return { world, step, say, man, felt, paid, run, now: () => tick };
};
const spend = (stacks: number, what: string) => ({ kind: "money_spent", to: "house", stacks, dollars: stacks * VALUE, what });

describe("a price the game gave back is not taken off the felt by a hand after that (owed.ts, givenBackOf; B8259)", () => {
  it("1. BOUGHT, THEN HE LEAVES BEFORE THE DEALER'S HAND: with the game's giving back said, no stack leaves his pile; without it (as it was) the hand takes the price", () => {
    for (const said of [false, true]) {
      const { world, say, felt, paid, run, now } = night();
      const had = felt();
      say(spend(5, "boombox"));
      run(68, Infinity);
      expect(owedStacksOf(world.things)).toBe(5);
      if (said) {
        say({ kind: "player_left", dollars: had * VALUE, midHand: false, givenBack: 5 * VALUE });
        say({ kind: "night_ended", reason: "left", handsPlayed: 0, playerDollars: had * VALUE, givenBack: 5 * VALUE });
      }
      run(3 * LEN, now() + 2);
      console.log(`PRICEBACK 1 (CONSTRUCTED), the giving back ${said ? "said" : "NOT said (as it was)"}: his stacks on the felt ${had} then ${felt()}; stacks a hand took for a price ${paid()}; still owed ${owedStacksOf(world.things)}; struck ${world.things.made.owedBack ?? 0}, short ${world.things.made.owedBackShort ?? 0}`);
      expect(owedStacksOf(world.things)).toBe(0);
      expect(felt()).toBe(said ? had : had - 5);
      expect(paid()).toBe(said ? 0 : 5);
      expect(world.things.made.owedBackShort ?? 0).toBe(0);
    }
  });

  it("2. HIS HAND IS ON ITS WAY TO THE TOUCH WHEN THE PRICE IS GIVEN BACK: the touch takes nothing", () => {
    const { world, say, felt, paid, run, now } = night();
    const had = felt();
    say(spend(5, "boombox"));
    run(10, Infinity);
    const begins = now();
    run(TOUCH - 6, begins);
    expect(world.things.owed?.[0]?.take).not.toBeNull();
    say({ kind: "player_left", dollars: had * VALUE, midHand: false, givenBack: 5 * VALUE });
    run(2 * LEN, Infinity);
    console.log(`PRICEBACK 2 (CONSTRUCTED): his action began ${begins}, touch +${TOUCH}, given back +${now() - 2 * LEN - begins}: his stacks on the felt ${had} then ${felt()}; taken ${paid()}; still owed ${owedStacksOf(world.things)}`);
    expect(felt()).toBe(had);
    expect(paid()).toBe(0);
    expect(owedStacksOf(world.things)).toBe(0);
  });

  it("3. AN OLDER PRICE WHOSE THING WAS HANDED OVER STAYS OWED; ONLY THE NEWEST IS STRUCK; A FINE IS NEVER STRUCK; night_ended after player_left strikes nothing again", () => {
    const { world, say, felt, paid, run, now } = night();
    const had = felt();
    say(spend(3, "camera"));
    say({ kind: "money_spent", to: DEALER, stacks: 1, dollars: VALUE, what: "fine" });
    say(spend(2, "extinguisher"));
    run(20, Infinity);
    expect(owedStacksOf(world.things)).toBe(6);
    say({ kind: "player_left", dollars: (had - 4) * VALUE, midHand: false, givenBack: 2 * VALUE });
    run(2, Infinity);
    const afterLeave = (world.things.owed ?? []).map((r) => `${r.what} ${r.stacks}`).join(", ");
    say({ kind: "night_ended", reason: "left", handsPlayed: 0, playerDollars: (had - 4) * VALUE, givenBack: 2 * VALUE });
    run(2, Infinity);
    const afterEnd = (world.things.owed ?? []).map((r) => `${r.what} ${r.stacks}`).join(", ");
    run(6 * LEN, now() + 1);
    console.log(`PRICEBACK 3 (CONSTRUCTED): rows after the leave [${afterLeave}], after night_ended [${afterEnd}]; his stacks on the felt ${had} then ${felt()}; stacks a hand took ${paid()}; still owed ${owedStacksOf(world.things)}; short ${world.things.made.owedBackShort ?? 0}`);
    expect(afterLeave).toBe("camera 3, fine 1");
    expect(afterEnd).toBe("camera 3, fine 1");
    expect(felt()).toBe(had - 4);
    expect(paid()).toBe(4);
    expect(owedStacksOf(world.things)).toBe(0);
  });

  it("4. NOT BUILT, COUNTED: a price his hand had already taken off the felt before it was given back is not brought back; the number short is kept", () => {
    const { world, say, felt, paid, run, now } = night();
    const had = felt();
    say(spend(5, "boombox"));
    run(LEN + 60, now() + 5);
    const took = paid();
    expect(took).toBeGreaterThan(0);
    say({ kind: "player_left", dollars: had * VALUE, midHand: false, givenBack: 5 * VALUE });
    run(3 * LEN, now() + 2);
    console.log(`PRICEBACK 4 (CONSTRUCTED, NOT BUILT): his hand had taken ${took} of 5 before the leave; struck ${5 - took}; his stacks on the felt ${had} then ${felt()} where the game counts ${had}; short ${world.things.made.owedBackShort ?? 0}`);
    expect(paid()).toBe(took);
    expect(owedStacksOf(world.things)).toBe(0);
    expect(felt()).toBe(had - took);
    expect(world.things.made.owedBackShort ?? 0).toBe(took);
  });
});
