// B5516 (3), Dec 9, 2026 (the men's scenes' builder, on scratch; the drawer's files are Sal's scene's builder's,
// the type's line in src/core/world.ts the joiner's to lay, the puppet's line Sal's scene's second builder's):
// an ended action is read back at the pace it was drawn at.
// Found by a count of every begin of the nights of seeds 2, 1987 and 3 on ab14c7dc (B5459, B5475, B5486): seed
// 1987, ticks 63,156 and 81,780: the game asks a top up and a call (an ante) on one step, the puppet runs them
// one after the other and gives each 24 ticks. Drawn, "sal.action.top-up-his-money.1" is squeezed into its 24
// ticks (played.ts `stepTicksOf`: 22 ticks over its 24 steps to the let go, 0.917 ticks a step) and stands at
// its step 21 on its last drawn step. Read back at the start after it (man.ts `beforeNowAt`, plan.ts the same),
// its ticks are taken as the greater of its own 24 and the game's whole window of 52 (2.083 ticks a step): step
// 9. The mix out of it begins from a pose 12 steps of the clip back: his right hold 147.90 and 147.42 mm in one
// drawn step on those two begins. The list of starts kept no end, so a cut action (which had the whole window)
// and an ended short one could not be told apart.
//   Row 1. The made state is the night's: drawn on its last step, the squeezed top up of 24 ticks is at step 21.
//   Row 2. (src/scenes/sal/built/plan.ts) The start after it, the entry of `before` and `befores` holding the 24
//          ticks it was given (`span`): the mix names the top up at the step it was drawn on.
//   Row 3. (src/scenes/sal/built/man.ts, the rough body) The same, read from what the drawer says it mixed.
//   Row 4. An entry without `span` (a slice made by hand, an old take) is read as it was: step 9.
//   Row 5. (src/scenes/sal/puppet/system.ts) The puppet writes `span` on the entry at the start after: the
//          ticks from the action's start to its `actionUntil` as it stood on its last tick.
// No bar is read here and no number is new: the steps are the clip's own.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, type Before, type Ctx, type Inputs } from "../src/core/world";
import { SAL } from "../src/scenes/sal/character";
import { headPlanAt } from "../src/scenes/sal/built/headdrawn";
import { seatSal, type BuiltSal } from "../src/scenes/sal/built/man";
import { performanceAt, type Now } from "../src/scenes/sal/built/played";
import { builtOnDisk, joinFromDisk } from "../src/scenes/sal/built/testing";
import { makeManSystem } from "../src/scenes/sal/puppet/system";
import { system as tableSystem } from "../src/scenes/table";

const there = builtOnDisk("rough");
const built = it.skipIf(!there);
const k = clockNumbers(config).tickHz / config.clock.puppetStepHz;
const TOP = "sal.action.top-up-his-money.1";
/** The ticks the run gave the top up on those begins. */
const GIVEN = 24;
/** The step it stood at on its last drawn step, and the step it was read back at. */
const DRAWN_STEP = 21;
const READ_BACK_STEP = 9;
/** What began after it on the two begins of the night. */
const AFTER: readonly string[] = ["call", "ante"];
type Kept = Before & { span?: number };

const T0 = 2000;
const longIdle: Kept = { action: "idle", variant: 0, since: 400, line: null, lineSince: -1 };
const topUp = (span: number | undefined): Kept => (span === undefined ? { action: "top up", variant: 0, since: T0, line: null, lineSince: -1 } : { action: "top up", variant: 0, since: T0, line: null, lineSince: -1, span });
/** His state while the top up runs. */
const live = (): Record<string, unknown> => ({ action: "top up", variant: 0, actionSince: T0, actionUntil: T0 + GIVEN, cut: false, cutOf: null, before: longIdle, befores: [longIdle] });
/** His state at the start after it, as the puppet writes it. */
const next = (action: string, span: number | undefined): Record<string, unknown> => ({ action, variant: 0, actionSince: T0 + GIVEN, actionUntil: T0 + 2 * GIVEN, cut: false, cutOf: null, before: topUp(span), befores: [topUp(span), longIdle] });
const topIn = (mix: { base: Now | null; chain: { pose: Now; weight: number }[] } | null): Now | undefined => (mix ? [...mix.chain.map((c) => c.pose), ...(mix.base ? [mix.base] : [])].find((p) => p.name === TOP) : undefined);

describe("B5516 (3): an ended action is read back at the pace it was drawn at (the top up of 24 ticks)", () => {
  let man: BuiltSal | null = null;
  beforeAll(async () => {
    if (!there) return;
    man = await joinFromDisk("rough");
    seatSal(man, config);
  });
  afterAll(() => man?.dispose());

  const stateOf = (over: Record<string, unknown>) => {
    const world = emptyWorld(config, 2);
    Object.assign(world.men.Sal as unknown as Record<string, unknown>, over);
    return world;
  };

  it(`row 1: drawn on its last step the top up of ${GIVEN} ticks stands at step ${DRAWN_STEP}`, () => {
    const world = stateOf(live());
    const names = new Set([TOP]);
    const seen: number[] = [];
    for (let tick = T0; tick < T0 + GIVEN; tick += k) seen.push(performanceAt(world.men.Sal, tick, k, names).step);
    console.log(`MEASURED the top up of ${GIVEN} ticks, the step at each drawn step: ${seen.join(", ")}`);
    expect(performanceAt(world.men.Sal, T0 + GIVEN - k, k, names)).toEqual({ name: TOP, step: DRAWN_STEP, as: "PLAYS" });
  });

  it(`row 2 (plan.ts): at the start after it the mix names the top up at step ${DRAWN_STEP}`, () => {
    const lines: string[] = [];
    const wrong: string[] = [];
    for (const action of AFTER) {
      const world = stateOf(next(action, GIVEN));
      const plan = headPlanAt(world.men.Sal, T0 + GIVEN, config);
      const top = topIn({ base: plan.base, chain: plan.chain });
      lines.push(`"${action}": step ${top ? top.step : "none"}`);
      if (!top || top.step !== DRAWN_STEP) wrong.push(`"${action}": the top up read back at step ${top ? top.step : "none"}, drawn at ${DRAWN_STEP}`);
    }
    console.log(`MEASURED plan.ts, the ended top up of ${GIVEN} ticks read back at the start after it: ${lines.join("; ")}`);
    expect(wrong, wrong.join("\n")).toEqual([]);
  });

  built(`row 3 (man.ts, the rough body): the same, from what the drawer says it mixed`, () => {
    const lines: string[] = [];
    const wrong: string[] = [];
    const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
    for (const action of AFTER) {
      const world = stateOf(live());
      tableSystem.init(world, ctx);
      world.tick = T0 + GIVEN - k;
      const drawn = man!.drawAt(world, world.tick).now;
      Object.assign(world.men.Sal as unknown as Record<string, unknown>, next(action, GIVEN));
      world.tick = T0 + GIVEN;
      const top = topIn(man!.drawAt(world, world.tick).mix);
      lines.push(`"${action}": drawn ${drawn.name} step ${drawn.step}, read back step ${top ? top.step : "none"}`);
      if (drawn.name !== TOP || drawn.step !== DRAWN_STEP) wrong.push(`"${action}": drawn ${drawn.name} step ${drawn.step}`);
      if (!top || top.step !== drawn.step) wrong.push(`"${action}": the top up read back at step ${top ? top.step : "none"}, drawn at ${drawn.step}`);
    }
    console.log(`MEASURED man.ts (rough), the ended top up of ${GIVEN} ticks: ${lines.join("; ")}`);
    expect(wrong, wrong.join("\n")).toEqual([]);
  });

  it(`row 4: an entry without the ticks it was given is read as it was, step ${READ_BACK_STEP}`, () => {
    const world = stateOf(next("call", undefined));
    const plan = headPlanAt(world.men.Sal, T0 + GIVEN, config);
    expect(topIn({ base: plan.base, chain: plan.chain })?.step).toBe(READ_BACK_STEP);
  });

  it("row 5 (the puppet): the entry of the action before holds the ticks that action was given", () => {
    type Slice = { action: string; actionSince: number; actionUntil: number; inbox: unknown[]; before: Kept | null; befores: Kept[] };
    const ctx: Ctx = { config, clock: clockNumbers(config), random: createRandom(7) };
    const world = emptyWorld(config, 7);
    const sys = makeManSystem(SAL, { places: false, businessMayBegin: () => false });
    sys.init?.(world, ctx);
    const s = (world.men as unknown as Record<string, Slice>).Sal!;
    const starts: { action: string; since: number; given: number }[] = [];
    const wrong: string[] = [];
    let last = -1;
    for (let tick = 0; tick < 400; tick++) {
      if (tick === 16 * k) {
        s.inbox.push({ action: "top up", args: [], must: true });
        s.inbox.push({ action: "call", args: [], must: true });
      }
      sys.step?.(world, {} as Inputs, tick, ctx);
      if (s.actionSince !== last) {
        last = s.actionSince;
        const was = starts[starts.length - 1];
        if (was && s.before && s.before.since === was.since) {
          if (s.before.span !== was.given) wrong.push(`"${was.action}" since ${was.since}, given ${was.given} ticks: the entry holds ${String(s.before.span)}`);
          if (s.befores[0]?.span !== was.given) wrong.push(`"${was.action}" since ${was.since}: the list's first entry holds ${String(s.befores[0]?.span)}`);
        }
        starts.push({ action: s.action, since: s.actionSince, given: s.actionUntil - s.actionSince });
      } else if (starts.length > 0) starts[starts.length - 1]!.given = s.actionUntil - s.actionSince;
    }
    console.log(`MEASURED the puppet, a top up and a call asked on one step: ${starts.map((st) => `"${st.action}" since ${st.since} given ${st.given}`).join("; ")}`);
    expect(starts.some((st) => st.action === "top up"), "the top up began").toBe(true);
    expect(wrong, wrong.join("\n")).toEqual([]);
  });
});
