// `befores` IS THE HEAD OF `beforesLong` ON EVERY START, A PLAYER'S KNOCKING TOO (the lead's B2650 (2), Dec 7, 2026):
// "the long list must never be shorter than befores; a comment that says 'entry for entry' must be true. The row
// first, yours, in a men's file: a chain of starts each under 9 steps apart that reaches back past 43 steps (the
// wrist's builder's knocking case), seen failing on the settled merge."
//
// The two lists (src/core/world.ts, written by src/scenes/sal/puppet/system.ts on every start of a man's):
// `befores` keeps a start for as long as the start over it began under 9 puppet steps (BEFORES_STEPS) after it,
// the newest 16 at the most (BEFORES_MOST; Sal's wrist's builder's rule, B2622 (1)); `beforesLong` kept every
// start down to the first one 43 puppet steps (BEFORES_LONG_STEPS) or more before the new start. The built men's
// drawer (src/scenes/men/drawn.ts, `longOf`) reads the long list where `befores` is its head, entry for entry,
// and `befores` alone where it is not. On the three nights it is the head on every start
// (tests/men.pacebefore). A chain of starts each under 9 steps after the one under it that reaches back past 43
// steps is kept whole by `befores` and was cut at 43 steps by `beforesLong`: there the long list was the
// SHORTER one, and the drawer fell back.
//
// What is walked: the hands' row, as tests/scene.sal.befores-knocks walks it (tests/hands.audio-and-haptics, the
// 1,000 ticks of the player's Space and K out of turn, seed 1902): Sal starts "wave it back" again and again,
// every start under 9 steps after the one under it. The world alone is read, no drawing.
//
// What is barred, on every start of Sal's, Vince's and Donnie's in the walk:
//   (a) `beforesLong` is never shorter than `befores`, and `befores` is its head: the same `since`, `action` and
//       `variant`, entry for entry;
//   (b) `beforesLong` is the list its rule says, the rule as the lead's B2650 (2) has it: the starts newest
//       first, down to the first that is BEFORES_LONG_STEPS or more before the new start AND at which the list
//       is no shorter than `befores`. It is made here from every start of the walk, not from the state's lists.
// And the walk reaches the case, so the row reads what it says: on 1 start or more `befores` holds a start that
// lies under one 43 steps or more before the new start (where the long list's old rule ended it).
//
// SEEN FAILING FIRST, MEASURED Dec 7, 2026 on the settled merge before the line (a local merge of the join's
// upper line with Sal's wrist's 19c17709 and the men's 90e0d5e6; src/scenes/sal/puppet/system.ts blob 9ab9f699):
// starts Sal 50, Vince 2, Donnie 0; the longest `befores` 16, the longest `beforesLong` 9; `befores` goes on
// under a start 43 steps or more back on 42 of Sal's starts, the first at tick 180 (`befores` 10 starts back to
// tick 0, `beforesLong` 9); (a) shorter on 42 starts and not its head on 42, (b) not its rule's list on 42.
// With the one line in the long list's loop, in scratch (`if (long.length >= s.befores.length && T - b.since >=
// BEFORES_LONG_STEPS * k) break;`, Sal's wrist's builder's to lay): 0, 0 and 0; the longest `beforesLong` 16.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import { mouseHands, tablePort } from "../src/hands";
import { BEFORES_LONG_STEPS, BEFORES_MOST, BEFORES_STEPS } from "../src/scenes/sal/puppet/system";

const MEN = ["Sal", "Vince", "Donnie"] as const;
type Man = (typeof MEN)[number];
type Start = { since: number; action: string; variant: number };
const KNOCK_TICKS = 1000;
const same = (a: Start | undefined, b: Start | undefined): boolean =>
  !!a && !!b && a.since === b.since && a.action === b.action && a.variant === b.variant;

describe("befores is the head of beforesLong under a player's knocking (B2650 (2))", () => {
  it(`${KNOCK_TICKS} ticks of the player's knocks out of turn (seed 1902): on every start of a man's, beforesLong is no shorter than befores, befores is its head entry for entry, and it is the list its rule says`, () => {
    const k = clockNumbers(config).tickHz / config.clock.puppetStepHz;
    const set = makeSystems({ playerByHands: true });
    const engine = createEngine({ config, seed: 1902, systems: set.systems, autoplay: false });
    engine.world.ui.screen = "seated";
    const mouse = mouseHands(config, tablePort);
    engine.setSource(mouse);
    type State = { action: string; variant: number; actionSince: number; before: Start | null; befores: Start[]; beforesLong: Start[] };
    const of = (man: Man): State => engine.world.men[man] as unknown as State;
    // Every start of each man's that ended, newest first, as his `before` named it on each start; it begins as
    // the walk's first tick left his long list (his first idle, written there).
    const ended: Record<Man, Start[]> = { Sal: [], Vince: [], Donnie: [] };
    const lastSince: Record<Man, number> = { Sal: -1, Vince: -1, Donnie: -1 };
    const starts: Record<Man, number> = { Sal: 0, Vince: 0, Donnie: 0 };
    const reached: Record<Man, number> = { Sal: 0, Vince: 0, Donnie: 0 };
    const shorter: string[] = [];
    const notHead: string[] = [];
    const notRule: string[] = [];
    let longest = 0;
    let longestLong = 0;
    let firstReached = -1;
    // The walk's first 5 ticks, then the knocks, as the hands' row lays them; every tick of both is read.
    for (let i = 0; i < 5 + KNOCK_TICKS; i++) {
      if (i === 5) {
        const baseTick = engine.world.tick;
        for (let n = 0; n < KNOCK_TICKS; n += 2) {
          const code = n % 4 === 0 ? "Space" : "KeyK";
          mouse.push(baseTick + n, { type: "key", code, down: true });
          mouse.push(baseTick + n + 1, { type: "key", code, down: false });
        }
      }
      engine.step(1);
      const tick = engine.world.tick;
      for (const man of MEN) {
        const s = of(man);
        if (i === 0) {
          ended[man] = s.beforesLong.map((b) => ({ since: b.since, action: b.action, variant: b.variant }));
          lastSince[man] = s.actionSince;
          continue;
        }
        if (s.actionSince === lastSince[man]) continue;
        lastSince[man] = s.actionSince;
        starts[man]++;
        const T = s.actionSince;
        const before = s.before;
        if (before) ended[man].unshift({ since: before.since, action: before.action, variant: before.variant });
        const short = s.befores, long = s.beforesLong;
        longest = Math.max(longest, short.length);
        longestLong = Math.max(longestLong, long.length);
        const where = `${man}, tick ${tick}, ${s.action} since ${T}: befores ${short.length} starts back to tick ${short[short.length - 1]?.since ?? "none"}, beforesLong ${long.length} starts back to tick ${long[long.length - 1]?.since ?? "none"}`;
        // The case: befores goes on under a start that is 43 steps or more before this one.
        const far = short.findIndex((b) => T - b.since >= BEFORES_LONG_STEPS * k);
        if (far >= 0 && far < short.length - 1) {
          reached[man]++;
          if (firstReached < 0) firstReached = tick;
        }
        if (long.length < short.length) shorter.push(where);
        if (short.some((b, n) => !same(long[n], b))) notHead.push(where);
        const rule: Start[] = [];
        for (const b of ended[man]) {
          rule.push(b);
          if (rule.length >= short.length && T - b.since >= BEFORES_LONG_STEPS * k) break;
        }
        if (rule.length !== long.length || rule.some((b, n) => !same(long[n], b))) notRule.push(`${where}; its rule says ${rule.length} starts back to tick ${rule[rule.length - 1]?.since ?? "none"}`);
      }
    }
    console.log(
      `MEASURED ${KNOCK_TICKS} ticks of the player's knocks (seed 1902), the world alone: starts ${MEN.map((m) => `${m} ${starts[m]}`).join(", ")}; ` +
        `the longest befores ${longest} of ${BEFORES_MOST} (a start kept while the one over it began under ${BEFORES_STEPS} steps after it), the longest beforesLong ${longestLong}; ` +
        `starts on which befores goes on under a start ${BEFORES_LONG_STEPS} steps or more back: ${MEN.map((m) => `${m} ${reached[m]}`).join(", ")}${firstReached >= 0 ? ` (the first at tick ${firstReached})` : ""}; ` +
        `beforesLong shorter than befores on ${shorter.length} starts${shorter.length ? ` (the first: ${shorter[0]})` : ""}; befores not its head on ${notHead.length}; not the list its rule says on ${notRule.length}${notRule.length ? ` (the first: ${notRule[0]})` : ""}`,
    );
    expect(MEN.reduce((n, m) => n + reached[m], 0), "the walk reaches a chain that befores keeps past 43 steps, so the row reads what it says").toBeGreaterThan(0);
    expect(shorter.slice(0, 4), "starts on which beforesLong is shorter than befores").toEqual([]);
    expect(notHead.slice(0, 4), "starts on which befores is not the head of beforesLong, entry for entry").toEqual([]);
    expect(notRule.slice(0, 4), "starts on which beforesLong is not the list its rule says").toEqual([]);
  }, 60_000);
});
