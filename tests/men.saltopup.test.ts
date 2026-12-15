// SAL'S TOP UP: THE MONEY IS IN HIS HAND WHILE HIS BODY DOES IT, AND THE WAD IS WHOLE (the table's builder's mail
// of Dec 15, 2026, 1:56 PM MT, 5; the lead's B8024 (4)(ii) and B8039 (2)).
//
// MEASURED before (night.later, seed 1987, rough; `npx tsx src/scenes/men/topupmoney.tool.ts --man Sal --preset
// night.later`): his top up is 24 ticks there (59,532 to 59,556). His giver counted a window of 54: the touch fell
// on 59,566, ten ticks after his body had gone on to the push, the table cut the move, and 19 stacks showed on one
// tick 197 to 202 mm from his hold with no hand: 305 stack ticks flying with no hand, 599 pair ticks through one
// another. After, with the table's 4930a5c0a3 (the move says the tick his action ends): 30 and 0; the 30 are the
// push's own one stack, which the table draws with no hand's steps for every man.
//
// What it holds, by ticks and never by a wall clock:
//  1. for a move that says its action's end, of 24, 54, 96 and 160 ticks: the touch is the first tick his body
//     (`performanceAt`) shows the step `wallet_out` is held from; the let go is inside his action;
//  2. the stacks of one top up are let go on one tick, and from the touch to it no two of them are in one
//     another (the reader's own rule: nearer than a stack's short side flat and five sixths of its thickness up);
//  3. where his action is long enough for his body to show `chips_grab`, each stack is at its own landing place on
//     the let go (the wad is put down, nothing flies); where it is not, the let go is his action's last tick;
//  4. no stack goes more than WAD.stepMostM in a tick while it rides, and that is under the table's 60 mm;
//  5. a move that does not say its action's end is counted as before (the touch 34 ticks in, the let go 52);
//  6. the night itself, where the table's move says the end on the tree this runs on: no stack that stays his
//     flies with no hand and no pair is through one another, at both of his top ups. On a tree whose table does
//     not say it yet the row prints that and holds only that he tops up.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import type { ManState, Vec3 } from "../src/core/world";
import { seatThree, type SeatedMen } from "../src/scenes/men/nightwrists.tool";
import { readTopUp } from "../src/scenes/men/topupmoney.tool";
import { WAD, bakeSalHoldTracks, registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import type { BuiltSal } from "../src/scenes/sal/built/man";
import { performanceAt } from "../src/scenes/sal/built/played";
import { STEPS, forgetNoSteps, forgetSteps, handStepsOf, type HandMove, type HandSteps } from "../src/scenes/table/handsteps";
import { kindOf } from "../src/scenes/table/kinds";
import { TABLE } from "../src/scenes/table/layout";
import { readTheList } from "../src/sound/testing/listread";

const clock = clockNumbers(config);
const K = Math.max(1, Math.round(clock.tickHz / clock.puppetStepHz));
/** The steps of sal.action.top-up-his-money.1 from which `wallet_out` and `chips_grab` are held (its keys, as his giver reads them). */
const WALLET_OUT = 16;
const CHIPS_GRAB = 24;
const far = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const size = kindOf("stack").size;
const through = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[2] - b[2]) < size[2] && Math.abs(a[1] - b[1]) < size[1] * (5 / 6);

/** The 19 stacks of a top up that stay his, as the night of seed 1987 lays them: two piles, one on another. */
const movesOf = (since: number, until: number | null): HandMove[] => {
  const out: HandMove[] = [];
  for (let nth = 1; nth <= 19; nth += 1) {
    const level = TABLE.feltY + size[1] / 2 + Math.floor((nth - 1) / 2) * size[1];
    const to: Vec3 = nth % 2 === 1 ? [-0.231, level, -0.251] : [-0.275, level, -0.33];
    const move = { seat: "Sal", kind: "top_up", thing: `stack.Sal.${since}.${nth}`, thingKind: "stack", first: since, nth, of: 20, from: [0, 0.94, -0.499], to, action: "top up", variant: 0, actionSince: since, cutAt: null, fromHand: true };
    out.push((until === null ? move : { ...move, actionUntil: until }) as unknown as HandMove);
  }
  return out;
};

describe("Sal's top up: the money in his hand while his body does it, the wad whole", () => {
  let seated: SeatedMen;
  let off: () => void;
  let names: ReadonlySet<string>;
  let holdR: readonly Vec3[];

  beforeAll(async () => {
    await readTheList();
    seated = await seatThree("rough");
    const sal = seated.men.Sal as unknown as BuiltSal;
    names = new Set(sal.clips.keys());
    holdR = bakeSalHoldTracks(sal).get("sal.action.top-up-his-money.1")!.R;
    off = registerSalHandSteps(sal, config);
  });
  afterAll(() => {
    off?.();
    forgetSteps();
    forgetNoSteps();
    seated?.leave();
  });

  let since = 1000;
  for (const span of [24, 54, 96, 160]) {
    it(`an action of ${span} ticks: the touch on the tick his body shows the money out, the wad whole and let go inside his action`, () => {
      since += 1000;
      const until = since + span;
      const state = { action: "top up", variant: 0, actionSince: since, actionUntil: until } as unknown as ManState;
      const stepAt = (tick: number) => performanceAt(state, tick, K, names);
      expect(stepAt(since).name).toBe("sal.action.top-up-his-money.1");
      const moves = movesOf(since, until);
      const steps = moves.map((m) => handStepsOf(m)) as HandSteps[];
      for (const s of steps) expect(s).not.toBeNull();
      const { touch, letGo } = steps[0]!;
      // 1. the touch: the first tick his body shows the step `wallet_out` is held from.
      expect(stepAt(touch).step).toBeGreaterThanOrEqual(WALLET_OUT);
      expect(stepAt(touch - 1).step).toBeLessThan(WALLET_OUT);
      expect(touch).toBeGreaterThanOrEqual(since);
      expect(letGo).toBeGreaterThanOrEqual(touch);
      expect(letGo).toBeLessThanOrEqual(until - 1);
      // 2. one touch and one let go for the wad; asked again, the same.
      for (let i = 0; i < moves.length; i += 1) {
        expect(steps[i]!.touch).toBe(touch);
        expect(steps[i]!.letGo).toBe(letGo);
        const again = handStepsOf(moves[i]!)!;
        expect(again.touch).toBe(touch);
        expect(again.holdAt(letGo)).toEqual(steps[i]!.holdAt(letGo));
      }
      let pairs = 0, longest = 0, behind = 0;
      for (let t = touch; t <= letGo; t += 1) {
        const at = steps.map((s) => s.holdAt(t));
        for (let i = 0; i < at.length; i += 1) for (let j = i + 1; j < at.length; j += 1) if (through(at[i]!, at[j]!)) pairs += 1;
        if (t > touch) for (let i = 0; i < at.length; i += 1) longest = Math.max(longest, far(at[i]!, steps[i]!.holdAt(t - 1)));
        // The wad's own place: a stack less its place in the wad (its landing place from his hold at `chips_grab`).
        const wad: Vec3 = [at[0]![0] - moves[0]!.to[0] + holdR[CHIPS_GRAB]![0], at[0]![1] - moves[0]!.to[1] + holdR[CHIPS_GRAB]![1], at[0]![2] - moves[0]!.to[2] + holdR[CHIPS_GRAB]![2]];
        behind = Math.max(behind, far(wad, holdR[Math.min(holdR.length - 1, stepAt(t).step)]!));
      }
      expect(pairs, "pair ticks through one another in his hand").toBe(0);
      // 4. it goes after his hold by no more than the wad's most a tick.
      expect(longest).toBeLessThanOrEqual(WAD.stepMostM + 1e-9);
      expect(WAD.stepMostM).toBeLessThan(STEPS.stepMostM);
      // On the touch the wad is at his hold.
      const first = steps[0]!.holdAt(touch);
      expect(far([first[0] - moves[0]!.to[0] + holdR[CHIPS_GRAB]![0], first[1] - moves[0]!.to[1] + holdR[CHIPS_GRAB]![1], first[2] - moves[0]!.to[2] + holdR[CHIPS_GRAB]![2]], holdR[stepAt(touch).step]!)).toBeLessThan(1e-9);
      // 3. put down where his body shows `chips_grab`; else let go on his action's last tick.
      let shown = false;
      for (let t = since; t < until; t += 1) if (stepAt(t).step >= CHIPS_GRAB) shown = true;
      let off = 0;
      for (let i = 0; i < moves.length; i += 1) off = Math.max(off, far(steps[i]!.holdAt(letGo), moves[i]!.to));
      if (shown) {
        expect(stepAt(letGo).step).toBeGreaterThanOrEqual(CHIPS_GRAB);
        expect(off, "a stack from its landing place on the let go").toBeLessThan(1e-9);
      } else expect(letGo).toBe(until - 1);
      console.info(`MEASURED Sal's top up of ${span} ticks: the touch at +${touch - since} (his body's step ${stepAt(touch).step}), the let go at +${letGo - since} (step ${stepAt(letGo).step}); his body ${shown ? "shows" : "does not show"} chips_grab; 19 stacks, pair ticks through one another ${pairs}; a stack's longest step riding ${(longest * 1000).toFixed(1)} mm; the wad behind his hold at the most ${(behind * 1000).toFixed(1)} mm; a stack from its landing place on the let go at the most ${(off * 1000).toFixed(1)} mm`);
    });
  }

  it("a move that does not say its action's end is counted as before: the touch 34 ticks in, the let go 52", () => {
    const moves = movesOf(9000, null);
    const s = handStepsOf(moves[0]!)!;
    expect(s).not.toBeNull();
    expect(s.touch - 9000).toBe(Math.floor(WALLET_OUT * ((Math.round(0.9 * clock.tickHz) - 2) / CHIPS_GRAB)));
    expect(s.letGo - 9000).toBe(Math.floor(CHIPS_GRAB * ((Math.round(0.9 * clock.tickHz) - 2) / CHIPS_GRAB)));
    if (clock.tickHz === 60) expect([s.touch - 9000, s.letGo - 9000]).toEqual([34, 52]);
  });

  it("the night (night.later, seed 1987): at both of his top ups no stack that stays his flies with no hand and none is through another", () => {
    for (const nth of [1, 2]) {
      forgetSteps();
      const r = readTopUp(seated, "Sal", 1987, nth, 60, 400_000, "night.later");
      expect(r, `Sal tops up ${nth} time(s) in night.later of seed 1987`).not.toBeNull();
      const sum = (f: (t: (typeof r & object)["ticks"][number]) => number) => r!.ticks.reduce((a, t) => a + f(t), 0);
      const flies = sum((t) => t.flies - t.fliesOwn), own = sum((t) => t.fliesOwn), pairs = sum((t) => t.through);
      const longest = Math.max(...r!.ticks.map((t) => t.stackStepMm));
      console.info(`MEASURED Sal's top up ${nth} of night.later, seed 1987, tick ${r!.tick}, 61 ticks, ${r!.brought} stacks: the table's move ${r!.saysEnd ? "says" : "DOES NOT SAY"} his action's end; stacks that stay his flying with no hand ${flies} stack ticks; the push's own ${own}; pair ticks through one another ${pairs}; a stack's longest step ${longest.toFixed(1)} mm`);
      expect(r!.brought).toBeGreaterThan(0);
      if (!r!.saysEnd) continue;
      expect(flies, "stack ticks flying with no hand").toBe(0);
      expect(pairs, "pair ticks through one another").toBe(0);
      expect(longest).toBeLessThanOrEqual(STEPS.stepMostM * 1000 + 1e-6);
    }
  }, 600_000);
});
