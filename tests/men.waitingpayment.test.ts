// THE WAITING PAYMENT IS KEPT (the lead's B6772, Dec 11, 2026: a trial's row on scratch, not a test of record).
// When the game asks one man for two actions on one tick (he tops up, then he calls), the second waits in
// his queue while the first is drawn. The fault found by file (the men's builder's papers of Dec 11, 9:09 and
// 9:47 PM MT): a new order of the game that comes for Vince or Donnie before that waiting payment begins (the
// player goes all in and his stacks come back: `stacks_returned`, "take stacks back") starts at once and the
// payment that waited is thrown away (src/scenes/sal/puppet/system.ts, the line `const all = keeps ? ... : run`;
// `keeps` is false for the two of them).
// The form tried (L2): while he tops up with a payment waiting behind it, a new order waits behind the payment.
// The top-up is drawn whole, the payment begins on the tick it begins with no new order, the new order begins
// when the payment's ordered ticks are over. None is dropped.
// One man stepped by hand with his own table of drawn lengths (`clipSteps`), no night, no clock read.
// Two more cases (the lead's B6778 (3), B6796 (1)): the payment that waits as a raise; and Sal stepped, who has
// no table of drawn lengths here (as tests/men.tells.test.ts steps him) and for whom the two lines hold as well
// while config.game.orderedRowsWhole is false.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type ManState } from "../src/core/world";
import type { GameEvent } from "../src/game/events";
import { clipSteps as donnieSteps } from "../src/scenes/donnie/built/played";
import { actionOf } from "../src/scenes/sal/puppet/actions";
import { CHARACTERS } from "../src/scenes/sal/puppet/api";
import { makeManSystem } from "../src/scenes/sal/puppet/system";
import { clipSteps as vinceSteps } from "../src/scenes/vince/built/played";

const clock = clockNumbers(config);
const K = clock.tickHz / clock.puppetStepHz;
const TWO = ["Vince", "Donnie", "Sal"] as const;
type Two = (typeof TWO)[number];
const STEPS: Partial<Record<Two, (s: Readonly<ManState>, k: number) => number | null>> = { Vince: vinceSteps, Donnie: donnieSteps };
/** The payments that wait behind the top-up: the game's move, which is the name of his action too. */
const PAYS = ["call", "raise"] as const;
type Pay = (typeof PAYS)[number];
/** The tick the game says the two orders on. The men read it on the puppet step of the tick after (T = tick + 1 = 400). */
const SAID = 399;
const AFTER = 480;

interface Start {
  action: string;
  since: number;
  /** The tick the action ends for the game's orders (system.ts, `orderedUntil`: with `clipSteps` the sooner of `busyUntil` and `actionUntil`; without, `actionUntil`). */
  orderedEnd: number;
}
interface Read {
  /** His actions of the game from the tick the two were said, in the order they began. */
  game: Start[];
  /** What still waits in his queue at the end. */
  left: string[];
}

/** One man stepped by hand: `said` gives the happenings of a tick. */
const play = (man: Two, said: (tick: number) => GameEvent[]): Read => {
  const steps = STEPS[man];
  const sys = makeManSystem(CHARACTERS[man], { places: false, ...(steps ? { clipSteps: steps } : {}) });
  const world = emptyWorld(config, 2);
  const ctx = { config, clock, random: createRandom(2), mode: "capture" as const };
  sys.init(world, ctx);
  const game: Start[] = [];
  let was = "";
  for (let tick = 0; tick < SAID + AFTER; tick++) {
    world.tick = tick;
    world.game.happenings = said(tick);
    sys.step(world, stillInputs(tick, config), tick, ctx);
    const s = world.men[man];
    const now = `${s.action}|${s.actionSince}`;
    if (now !== was && tick >= SAID && actionOf(s.action).kind === "game") game.push({ action: s.action, since: s.actionSince, orderedEnd: steps ? Math.min(s.busyUntil ?? s.actionUntil, s.actionUntil) : s.actionUntil });
    was = now;
  }
  return { game, left: world.men[man].queue.map((q) => q.action) };
};

const topsUp = (man: Two, tick: number): GameEvent => ({ kind: "man_tops_up", man, dollars: 400, firstTonight: false, tick, hand: 1 });
const pays = (man: Two, pay: Pay, tick: number): GameEvent => ({ kind: "move", seat: man, round: "before_draw", move: pay, stacks: 1, dollars: 100, lastRaiseAllowed: false, allIn: false, raisedWhose: pay === "raise" ? "You" : null, foldedWhenCheckWasFree: false, stacksSlidBack: 0, why: null, tick, hand: 1 });
const comeBack = (man: Two, tick: number): GameEvent => ({ kind: "stacks_returned", seat: man, stacks: 1, dollars: 100, tick, hand: 1 });
const names = (r: Read): string[] => r.game.map((g) => g.action);
/** The first puppet step at or after a tick. */
const stepAt = (tick: number): number => Math.ceil(tick / K) * K;

describe("the waiting payment is kept (B6772, a trial's row)", () => {
  for (const man of TWO) {
   for (const pay of PAYS) {
    const alone = (): Read => play(man, (t) => (t === SAID ? [topsUp(man, t), pays(man, pay, t)] : []));

    it(`${man}, the payment a ${pay}: a new order said 8 ticks into his top-up waits behind the payment; the top-up is whole, the payment begins on its own tick, the new order after it`, () => {
      const today = alone();
      expect(names(today), `${man}, no new order: what he does`).toEqual(["top up", pay]);
      const [top, paid] = today.game as [Start, Start];
      expect(paid.since - top.since, `${man}: the new order is said inside his top-up`).toBeGreaterThan(8 + K);
      const got = play(man, (t) => (t === SAID ? [topsUp(man, t), pays(man, pay, t)] : t === SAID + 8 ? [comeBack(man, t)] : []));
      console.log(`MEASURED ${man}, no new order: ${today.game.map((g) => `${g.action} ${g.since} (ordered end ${g.orderedEnd})`).join(", ")}; with "take stacks back" said at tick ${SAID + 8}: ${got.game.map((g) => `${g.action} ${g.since} (ordered end ${g.orderedEnd})`).join(", ")}; left in his queue: ${got.left.join(", ") || "nothing"}`);
      expect(names(got), `${man}: the payment that waited begins, and the new order after it`).toEqual(["top up", pay, "take stacks back"]);
      expect(got.game[0]!.since, `${man}: his top-up begins where it begins with no new order`).toBe(top.since);
      expect(got.game[1]!.since, `${man}: the payment begins on the tick it begins with no new order`).toBe(paid.since);
      expect(got.game[2]!.since, `${man}: the new order begins on the first puppet step at or after the payment's ordered end`).toBe(stepAt(got.game[1]!.orderedEnd));
      expect(got.left, `${man}: nothing left waiting`).toEqual([]);
    });

    it(`${man}, the payment a ${pay}: a new order read on the very step the payment begins waits behind it too`, () => {
      const today = alone();
      const paid = today.game[1]!;
      // Said on the tick before the payment's first: read on the step the payment begins (T = tick + 1).
      const got = play(man, (t) => (t === SAID ? [topsUp(man, t), pays(man, pay, t)] : t === paid.since - 1 ? [comeBack(man, t)] : []));
      console.log(`MEASURED ${man}, "take stacks back" said at tick ${paid.since - 1}: ${got.game.map((g) => `${g.action} ${g.since} (ordered end ${g.orderedEnd})`).join(", ")}; left in his queue: ${got.left.join(", ") || "nothing"}`);
      expect(names(got), `${man}: the payment that waited begins, and the new order after it`).toEqual(["top up", pay, "take stacks back"]);
      expect(got.game[1]!.since, `${man}: the payment begins on the tick it begins with no new order`).toBe(paid.since);
      expect(got.left, `${man}: nothing left waiting`).toEqual([]);
    });
   }

    it(`${man}: what is not that case is cut as it is today (a top-up with nothing behind it; a payment with nothing behind it)`, () => {
      const first = stepAt(SAID + 1);
      const next = stepAt(SAID + 8 + 1);
      const top = play(man, (t) => (t === SAID ? [topsUp(man, t)] : t === SAID + 8 ? [comeBack(man, t)] : []));
      expect(top.game.map((g) => `${g.action} ${g.since}`), `${man}: a top-up alone, the new order begins on the next puppet step`).toEqual([`top up ${first}`, `take stacks back ${next}`]);
      const paid = play(man, (t) => (t === SAID ? [pays(man, "call", t)] : t === SAID + 8 ? [comeBack(man, t)] : []));
      expect(paid.game.map((g) => `${g.action} ${g.since}`), `${man}: a payment alone, the new order begins on the next puppet step`).toEqual([`call ${first}`, `take stacks back ${next}`]);
    });
  }
});
