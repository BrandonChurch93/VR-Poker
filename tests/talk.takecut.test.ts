// B9591 / B9629: SAL'S TAKE OF A PRICE THAT CUTS AN ACTION OF HIS (src/scenes/sal/built/finerig.ts `fineSeamOf`,
// fine.ts `FineStep.seam`, man.ts block 1c). Tests only: nothing here is read by the build.
//
// The night: night.later, seed 1987, a ball bought 150 ticks in (the stampunread night with a later buy). The
// shop's price is taken by his hand while he is still calling the antes, so "take the money" cuts that call.
// Before B9591 his right wrist went 233.8 mm and then 151.3 mm in one body step and his left 78.7 mm (MEASURED,
// both tiers). Nothing below names a tick of his: the take, what it cut, its steps and its touch are read from
// his state and from the table as they happen. The one number given is the tick of the player's own press.
//
// The bars are the table's own (src/scenes/table/handsteps.ts STEPS: 60 mm a step, 30 mm at a touch) and the
// 1 mm of tests/men.salfine.test.ts (BARS.holdLeftM) for his hold on the place its step names.
import { Vector3, type Object3D } from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import type { InputSource, Vec3, World } from "../src/core/world";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { seatThree } from "../src/scenes/men/nightwrists.tool";
import { CASH_IN_STEPS_AFTER_CUT } from "../src/scenes/sal/built/cashreach";
import { FINE, FINE_PIVOTS, TAKE_ACTION, fineAskOf, fineRoom, fineStepAt, fineStepsOf } from "../src/scenes/sal/built/fine";
import { fineSeamOf } from "../src/scenes/sal/built/finerig";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import type { BuiltSal } from "../src/scenes/sal/built/man";
import { STEPS } from "../src/scenes/table/handsteps";
import { presetOfGag } from "../src/shop/gags";
import { readTheList } from "../src/sound/testing/listread";

const clock = clockNumbers();
const K = clock.tickHz / clock.puppetStepHz;
const wp = (o: Object3D): Vec3 => o.getWorldPosition(new Vector3()).toArray() as Vec3;
const far = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);
const mm = (m: number): string => (m * 1000).toFixed(2);
/** His hold from the place its step names: the bar of tests/men.salfine.test.ts (BARS.holdLeftM). */
const HOLD_ON_ITS_STEP_M = 0.001;
/** The player's press, ticks into the night. The scenario's one given number: a press, not a tick of Sal's. */
const BUY_AFTER = 150;
/** A cap, not a pin: the take has come by then or the test fails. */
const TAKE_BY = 1200;

type Before = { action: string; since: number; span?: number } | null | undefined;

describe("the share of a take's first steps (fineSeamOf): his state and the step alone", () => {
  const ticks = FINE.ticks;
  const cut = { action: TAKE_ACTION, actionSince: 196, before: { action: "call the ante", since: 124, span: 132 } };
  it("a take that cut an action: a straight share over cashreach's own steps after a cut, none on its first step or after", () => {
    expect(fineSeamOf(cut, 0, ticks, K)).toBeUndefined();
    for (let j = 1; j < CASH_IN_STEPS_AFTER_CUT; j++) expect(fineSeamOf(cut, j, ticks, K)).toBe(j / CASH_IN_STEPS_AFTER_CUT);
    for (let j = CASH_IN_STEPS_AFTER_CUT; j < fineStepsOf(ticks, K).steps; j++) expect(fineSeamOf(cut, j, ticks, K)).toBeUndefined();
    // The share is over before the step that lays his hold on the stack.
    expect(CASH_IN_STEPS_AFTER_CUT).toBeLessThan(fineStepsOf(ticks, K).touch);
  });
  it("his own ante, call or raise can end exactly as the take starts and still need the handoff", () => {
    const atEnd = (action: string, delta: number, j: number) => fineSeamOf({
      action: TAKE_ACTION, actionSince: 1188, before: { action, since: 1136 + delta, span: 52 },
    }, j, ticks, K);
    for (let j = 0; j < fineStepsOf(ticks, K).steps; j++) {
      for (const action of ["ante", "call", "raise"]) {
        expect(atEnd(action, 0, j)).toBe(fineSeamOf(cut, j, ticks, K));
        expect(atEnd(action, -1, j)).toBeUndefined();
      }
      expect(atEnd("call the ante", 0, j)).toBeUndefined();
    }
    expect(atEnd("ante", 0, 1)).toBe(1 / CASH_IN_STEPS_AFTER_CUT);
  });
  it("no share from idle, from a completed call for antes, with no before, or in another action", () => {
    const all = (s: { action: string; actionSince: number; before?: Before }) =>
      Array.from({ length: fineStepsOf(ticks, K).steps }, (_, j) => fineSeamOf(s as never, j, ticks, K)).filter((x) => x !== undefined);
    expect(all({ ...cut, before: { action: "idle", since: 124, span: 132 } })).toEqual([]);
    // Ran out on the very tick the take began: not a cut. One tick left: a cut.
    expect(all({ ...cut, before: { action: "call the ante", since: 64, span: 132 } })).toEqual([]);
    expect(all({ ...cut, before: { action: "call the ante", since: 65, span: 132 } }).length).toBe(CASH_IN_STEPS_AFTER_CUT - 1);
    expect(all({ ...cut, before: { action: "call the ante", since: 124 } })).toEqual([]);
    expect(all({ ...cut, before: null })).toEqual([]);
    expect(all({ action: cut.action, actionSince: cut.actionSince })).toEqual([]);
    expect(all({ ...cut, action: "break a roll" })).toEqual([]);
    expect(all({ ...cut, action: "serve" })).toEqual([]);
  });
  it("a shorter take is eased in its own steps before its touch, and one too short is not eased at all", () => {
    // The fewest ticks whose touch still leaves the whole of cashreach's steps, and one puppet step fewer.
    let whole = ticks;
    while (fineStepsOf(whole - K, K).touch - 1 >= CASH_IN_STEPS_AFTER_CUT) whole -= K;
    expect(fineSeamOf(cut, 1, whole, K)).toBe(1 / CASH_IN_STEPS_AFTER_CUT);
    let short = whole;
    while (fineStepsOf(short, K).touch - 1 >= CASH_IN_STEPS_AFTER_CUT) short -= K;
    const steps = fineStepsOf(short, K).touch - 1;
    expect(steps).toBeLessThan(CASH_IN_STEPS_AFTER_CUT);
    if (steps > 2) {
      expect(fineSeamOf(cut, 1, short, K)).toBe(1 / steps);
      expect(fineSeamOf(cut, steps, short, K)).toBeUndefined();
    }
    let none = short;
    while (none > K && fineStepsOf(none, K).touch - 1 > 2) none -= K;
    for (let j = 0; j < 4; j++) expect(fineSeamOf(cut, j, none, K)).toBeUndefined();
  });
});

describe("the take that cuts his call of the antes, as drawn", () => {
  for (const tier of ["rough", "film"] as const) {
    it(`${tier}: no wrist jumps where the take begins, his hold is on its step's place from the last eased step on, and the touch is where and when it was`, async () => {
      await readTheList();
      const seats = await seatThree(tier, true);
      const sal = seats.men.Sal as unknown as BuiltSal;
      const off = registerSalHandSteps(sal, config);
      try {
        const night = startNight({ preset: "night.later", seed: 1987 });
        const hands = scriptedHands(config, tablePort, night.engine.ctx.random);
        const when = night.engine.world.tick + BUY_AFTER;
        const source: InputSource & { gripBlend: number } = {
          name: "scripted", gripBlend: 1,
          at(tick, world) {
            const input = hands.at(tick, world);
            if (tick === when) input.presses.push("shop.buy:ball");
            return input;
          },
        };
        night.setSource(source);
        const world = night.engine.world as World;
        const root = sal.root;
        const seat = { at: wp(root), forward: [0, 0, 1] as Vec3 };
        const rest = fineRoom(FINE_PIVOTS.holdRest, seat.at, seat.forward);
        let take: { since: number; until: number; ask: NonNullable<ReturnType<typeof fineAskOf>>; before: NonNullable<Before> } | null = null;
        let prev: { R: Vec3; L: Vec3 } | null = null;
        let takenAt = -1;
        const m = { R: 0, RAt: -1, L: 0, LAt: -1, RStart: 0, LStart: 0, hold: 0, holdAt: -1, atTouch: -1, atLetGo: -1, eased: 0, gapFirst: -1, gapLast: -1, leftGapFirst: -1 };
        const gaps: string[] = [];
        let end = when + TAKE_BY;
        while (world.tick < end) {
          night.engine.step(1);
          const tick = world.tick;
          const s = world.men.Sal;
          if (!take && s.action === TAKE_ACTION) {
            take = { since: s.actionSince, until: s.actionUntil, ask: fineAskOf(s.args)!, before: (s as { before?: Before }).before! };
            end = s.actionUntil;
          }
          if (take && takenAt < 0 && world.things.owedTaken && world.things.owedTaken.tick >= take.since) takenAt = world.things.owedTaken.tick;
          if (tick < when) continue;
          sal.stepped = false;
          sal.drawAt(world, tick);
          root.updateMatrixWorld(true);
          const now = { R: wp(seats.bones.Sal.R), L: wp(seats.bones.Sal.L) };
          const hold = wp(sal.body.holds.R);
          if (prev && take && tick >= take.since && tick < take.until) {
            const dR = far(now.R, prev.R), dL = far(now.L, prev.L);
            if (dR > m.R) [m.R, m.RAt] = [dR, tick];
            if (dL > m.L) [m.L, m.LAt] = [dL, tick];
            const span = take.until - take.since;
            const st = fineStepsOf(span, K);
            const j = Math.floor((tick - take.since) / K);
            const step = fineStepAt(j, span, K, take.ask, rest, seat);
            const share = fineSeamOf(s as never, j, span, K);
            if (j < CASH_IN_STEPS_AFTER_CUT) { m.RStart = Math.max(m.RStart, dR); m.LStart = Math.max(m.LStart, dL); }
            if (share !== undefined) {
              if ((tick - take.since) % K === 0) {
                m.eased++;
                const gap = far(hold, step.hold);
                gaps.push(mm(gap));
                if (m.gapFirst < 0) m.gapFirst = gap;
                m.gapLast = gap;
              }
            } else if (step.arm >= 1) {
              const d = far(hold, step.hold);
              if (d > m.hold) [m.hold, m.holdAt] = [d, tick];
            }
            if (tick === take.since + st.touch * K) m.atTouch = far(hold, [take.ask.top[0], take.ask.top[1], take.ask.top[2]]);
            if (tick === take.since + st.letGo * K) m.atLetGo = far(hold, [take.ask.to[0], take.ask.to[1], take.ask.to[2]]);
          }
          prev = now;
        }
        expect(take, `"${TAKE_ACTION}" begun within ${TAKE_BY} ticks of the press`).not.toBeNull();
        const t = take!;
        const st = fineStepsOf(t.until - t.since, K);
        console.log(
          `MEASURED ${tier}, night.later seed 1987, ball pressed ${BUY_AFTER} ticks in (tick ${when}): "${TAKE_ACTION}" ${t.since} to ${t.until}, cutting "${t.before.action}" (since ${t.before.since}, span ${t.before.span}); ` +
            `in the take a wrist's longest step in one tick: right ${mm(m.R)} mm (tick ${m.RAt}), left ${mm(m.L)} mm (tick ${m.LAt}); in its first ${CASH_IN_STEPS_AFTER_CUT} steps right ${mm(m.RStart)}, left ${mm(m.LStart)}; ` +
            `${m.eased} eased steps, his hold from its step's place on them ${gaps.join(", ")} mm; after them at the most ${mm(m.hold)} mm (tick ${m.holdAt}); ` +
            `hold from the stack's top at the touch ${mm(m.atTouch)} mm, from its place at the let go ${mm(m.atLetGo)} mm; the table's take on tick ${takenAt} (his touch ${t.since + st.touch * K}).`,
        );
        // The scenario is the one meant: a take of the whole span that cut an action of his, not an idle, before it ran out.
        expect(t.until - t.since).toBe(FINE.ticks);
        expect(t.before.action).not.toBe("idle");
        expect(typeof t.before.span).toBe("number");
        expect(t.before.since + t.before.span!).toBeGreaterThan(t.since);
        expect(m.eased).toBe(CASH_IN_STEPS_AFTER_CUT - 1);
        // Continuity: neither wrist goes further than the table's bar in one tick, anywhere in the take.
        expect(m.R, `his right wrist's longest step, metres (tick ${m.RAt})`).toBeLessThanOrEqual(STEPS.stepMostM);
        expect(m.L, `his left wrist's longest step, metres (tick ${m.LAt})`).toBeLessThanOrEqual(STEPS.stepMostM);
        // The cut hand's places: off its step's place while eased, nearer on the last eased step than on the first.
        expect(m.gapFirst).toBeGreaterThan(HOLD_ON_ITS_STEP_M);
        expect(m.gapLast).toBeLessThan(m.gapFirst);
        // From the first step with no share on, his hold is on the place its step names: the take's own, whole.
        expect(m.holdAt, "a step after the eased ones was drawn").toBeGreaterThan(0);
        expect(m.hold, `his hold from its step's place after the eased steps, metres (tick ${m.holdAt})`).toBeLessThanOrEqual(HOLD_ON_ITS_STEP_M);
        // The touch is where and when it was: his palm on the stack on the take's touch step, the table's take on that tick.
        expect(m.atTouch).toBeGreaterThanOrEqual(0);
        expect(m.atTouch).toBeLessThanOrEqual(STEPS.touchMostM);
        expect(m.atLetGo).toBeGreaterThanOrEqual(0);
        expect(m.atLetGo).toBeLessThanOrEqual(STEPS.stepMostM);
        expect(takenAt).toBe(t.since + st.touch * K);
      } finally {
        off();
        seats.leave();
      }
    }, 600_000);
  }
});

describe("the control: a take begun from rest is not eased", () => {
  it("rough, the gag temper.sal.3: no share on any step, and his hold is on its step's place from the take's second step on", async () => {
    await readTheList();
    const seats = await seatThree("rough", true);
    const sal = seats.men.Sal as unknown as BuiltSal;
    try {
      const night = startNight({ preset: presetOfGag("temper.sal.3") });
      const world = night.engine.world as World;
      const root = sal.root;
      const seat = { at: wp(root), forward: [0, 0, 1] as Vec3 };
      const rest = fineRoom(FINE_PIVOTS.holdRest, seat.at, seat.forward);
      let since = -1, until = -1, shares = 0, hold = 0, holdAt = -1, whole = 0;
      let before: Before;
      while (world.tick < 3000 && (since < 0 || world.tick < since + (CASH_IN_STEPS_AFTER_CUT + 2) * K)) {
        night.engine.step(1);
        const s = world.men.Sal;
        if (since < 0 && s.action === TAKE_ACTION) { since = s.actionSince; until = s.actionUntil; before = (s as { before?: Before }).before; }
        if (since < 0) continue;
        const tick = world.tick;
        const j = Math.floor((tick - since) / K);
        if (fineSeamOf(s as never, j, until - since, K) !== undefined) shares++;
        sal.stepped = false;
        sal.drawAt(world, tick);
        root.updateMatrixWorld(true);
        const step = fineStepAt(j, until - since, K, fineAskOf(s.args)!, rest, seat);
        if (step.arm >= 1) {
          whole++;
          const d = far(wp(sal.body.holds.R), step.hold);
          if (d > hold) [hold, holdAt] = [d, tick];
        }
      }
      console.log(`MEASURED rough, temper.sal.3: "${TAKE_ACTION}" from ${since}, before it ${before ? `"${before.action}" since ${before.since} span ${before.span}` : "nothing"}; steps with a share ${shares}; his hold from its step's place ${mm(hold)} mm at the most (tick ${holdAt}) over ${whole} ticks.`);
      expect(since).toBeGreaterThan(0);
      // Not a cut: nothing before it, an idle, or an action that had run out.
      expect(!before || before.action === "idle" || typeof before.span !== "number" || before.since + before.span <= since).toBe(true);
      expect(shares).toBe(0);
      expect(whole).toBeGreaterThan(0);
      expect(hold).toBeLessThanOrEqual(HOLD_ON_ITS_STEP_M);
    } finally {
      seats.leave();
    }
  }, 600_000);
});
