// A PAYING ACTION THE GAME ORDERED IS BEGUN (the lead's B7837 6 and B7839 1 (b), Dec 14, 2026; the men's
// builder's PAPER.B7826.30 and PAPER.B7837.32). A MADE CASE, not a night: a night played by name cannot show
// it, because the made-up player moves no sooner than 72 ticks after his step and the window is 24 to 28.
//
// The game asks a man on one tick to top up and to call (src/scenes/sal/puppet/system.ts, "Two of them on one
// step ... are done one after the other"): the top up starts and the call waits in his queue. If the player is
// then all in for less inside that wait, the game says `stacks_returned` to the man and his answer is a must,
// "take stacks back" (src/scenes/sal/puppet/respond.ts). This file counts the actions he BEGINS, with the
// tick of each, for Vince and for Donnie, with and without the stacks' coming back.
//
// The happenings are written by hand in the shape of tests/men.tells.test.ts ("a tell taken off part way").
// The man's system is the plain one (no `clipSteps`, `places` off): the queue is the same code for both.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type World } from "../src/core/world";
import type { ManName } from "../src/game/events";
import { CHARACTERS } from "../src/scenes/sal/puppet/api";
import { makeManSystem } from "../src/scenes/sal/puppet/system";

const clock = clockNumbers(config);
/** The ticks each case is stepped. */
const TICKS = 240;
/** The tick the game orders the top up and the call: answered on puppet step 4. */
const ORDER_AT = 3;
/** The tick his stacks come back: answered on puppet step 12, 8 ticks into the top up. */
const BACK_AT = 11;

type Happenings = World["game"]["happenings"];
interface Begun {
  action: string;
  at: number;
}

const play = (man: ManName, stacksBack: boolean): Begun[] => {
  const sys = makeManSystem(CHARACTERS[man], { places: false });
  const world = emptyWorld(config, 2);
  const ctx = { config, clock, random: createRandom(2), mode: "capture" as const };
  sys.init(world, ctx);
  const begun: Begun[] = [];
  let was = { action: world.men[man].action, since: world.men[man].actionSince };
  for (let tick = 0; tick < TICKS; tick++) {
    const happenings: unknown[] = [];
    if (tick === ORDER_AT) {
      happenings.push({ kind: "man_tops_up", man, dollars: 200, firstTonight: false, tick, hand: 1 });
      happenings.push({ kind: "move", seat: man, round: "first", move: "call", stacks: 1, dollars: 20, lastRaiseAllowed: false, allIn: false, tick, hand: 1 });
    }
    if (stacksBack && tick === BACK_AT) happenings.push({ kind: "stacks_returned", seat: man, stacks: 1, dollars: 20, tick, hand: 1 });
    world.tick = tick;
    world.game.happenings = happenings as unknown as Happenings;
    sys.step(world, stillInputs(tick, config), tick, ctx);
    const s = world.men[man];
    if (s.action !== was.action || s.actionSince !== was.since) {
      begun.push({ action: s.action, at: s.actionSince });
      was = { action: s.action, since: s.actionSince };
    }
  }
  return begun;
};

const said = (begun: Begun[]): string => begun.map((b) => `${b.action} at ${b.at}`).join(", ");

describe("a paying action the game ordered is begun", () => {
  for (const man of ["Vince", "Donnie"] as const) {
    it(`${man}, the control: asked on one tick to top up and to call, he begins the call after the top up`, () => {
      const begun = play(man, false);
      console.log(`${man}, the control: he begins ${said(begun)}`);
      const names = begun.map((b) => b.action);
      expect(names.indexOf("top up"), `${man}: "top up" begun`).toBeGreaterThanOrEqual(0);
      expect(names.indexOf("call"), `${man}: "call" begun after "top up"`).toBeGreaterThan(names.indexOf("top up"));
    });

    it(`${man}: his stacks come back 8 ticks into the top up, and the call that waited is begun`, () => {
      const begun = play(man, true);
      const calls = begun.filter((b) => b.action === "call").length;
      console.log(`${man}, the stacks come back: he begins ${said(begun)}; "call" begun ${calls} of 1`);
      expect(begun.map((b) => b.action), `${man}: "take stacks back" begun`).toContain("take stacks back");
      expect(calls, `${man}: the call that waited behind the top up`).toBe(1);
    });
  }
});
