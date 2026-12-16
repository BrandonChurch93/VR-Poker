// SAL STANDS FOR A ROLL BROKEN AT THE PLAYER'S PLACE (the lead's B8773, B8783 and B8812, Dec 16, 2026).
//
// A roll that lies at the player's own place (-165, 292 mm) is out of his seated reach. When money is owed to
// his hand on the break's tick his "break a roll" is the one his standing body lays (built/fine.ts, the take's
// body): out to the roll, in with it, back out with the change, which he sets down where it lies. Rows here,
// all from the closed forms (no night, no drawn body):
//   - the steps are his script's shares of the action
//   - the roll is in his hand from the touch to the step at his money; the hold is on it at the touch
//   - each stack of the change is at its own landing place on the let go: nothing goes on after it
//   - his hold stands between his whole steps and no step of it is over the table's 60 mm
//   - he stands from the touch to the let go and his arm has its length on every step of it
//   - a roll that does not lie where the arguments have his hold, and a stack that lands off his hand: no steps
// What is NOT here: the drawn body (tests/table.awardride, MOUSEBUY, on a tree with the table's stamps), the
// serve after it (the shop's order), closed fingers, a headset.
import { describe, expect, test } from "vitest";
import { config } from "../src/core/config";
import type { Vec3 } from "../src/core/world";
import { FINE, FINE_PIVOTS, ROLL_ACTION, fineAskOf, fineBendFor, fineHoldAt, fineOn, fineOwn, fineRollArgs, fineRollStepsOf, fineRoom, fineStepAt } from "../src/scenes/sal/built/fine";
import { CHANGE_OUT, ROLL_BREAK, ROLL_HOME, ROLL_IN, makeSalRollHomeGiver, rollBreakHoldIn, rollBreakHoldOnRoll, rollBreakReaches, rollBreakStepsOf } from "../src/scenes/sal/built/rollbreak";
import { ACTIONS } from "../src/scenes/sal/puppet/actions";
import { STEPS, type HandMove } from "../src/scenes/table/handsteps";

const far = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);
const K = 4;
const SINCE = 6148;
const UNTIL = SINCE + FINE.rollTicks;
const SEAT = { at: [-0.0018, 0, -0.8591] as Vec3, forward: [0, 0, 1] as Vec3 };
const REST = fineRoom(FINE_PIVOTS.holdRest, SEAT.at, SEAT.forward);
/** The roll at the player's place and the change's landings, MEASURED night.first seed 1987 by the mouse (tick 6144). */
const HOME: Vec3 = [-0.165, 0.767, 0.292];
const LANDS: Vec3[] = [[-0.328, 0.743, 0.284], [-0.271, 0.743, 0.346], [-0.326, 0.748, 0.284], [-0.271, 0.748, 0.346], [-0.326, 0.754, 0.284]];
const ON = rollBreakHoldOnRoll(HOME);
const OUT: Vec3 = [
  LANDS.reduce((s, p) => s + p[0] / LANDS.length, 0) - ROLL_HOME.knuckles[0],
  Math.max(...LANDS.map((p) => p[1])) + 0.0027 + ROLL_HOME.overM,
  LANDS.reduce((s, p) => s + p[2] / LANDS.length, 0) - ROLL_HOME.knuckles[1],
];
const ARGS = fineRollArgs(5, ON, rollBreakHoldIn(), [OUT[0], OUT[1] + ROLL_HOME.downM, OUT[2]], OUT) as (string | number)[];
const ASK = fineAskOf(ARGS)!;

const move = (kind: string, thingKind: string, from: Vec3, to: Vec3, nth = 0, of = 1, more: Partial<HandMove> = {}): HandMove =>
  ({ seat: "Sal", kind, thing: `${thingKind}.You.${nth}`, thingKind, first: SINCE - 3, nth, of, from, to, action: ROLL_ACTION, variant: 0, actionSince: SINCE, actionUntil: UNTIL, cutAt: null, args: ARGS, ...(kind === CHANGE_OUT ? { fromHand: true } : {}), ...more }) as unknown as HandMove;

describe("Sal stands for a roll broken at the player's place: the closed forms", () => {
  test("its steps are his script's shares of the action", () => {
    const keys = (ACTIONS as unknown as Record<string, { keys: () => { at: number }[] }>)[ROLL_ACTION]!.keys();
    expect(keys.map((k) => k.at)).toEqual([FINE.rollTouchShare, FINE.rollMoneyShare, FINE.rollLetGoShare]);
    expect(fineRollStepsOf(FINE.rollTicks, K)).toEqual({ steps: 100, touch: 30, money: 55, letGo: 82 });
    expect(ASK.kind).toBe("roll");
    // The roll is out of his seated reach and within his standing one.
    expect(rollBreakReaches(HOME)).toBe(false);
    expect(fineBendFor(fineOwn(ON, SEAT.at, SEAT.forward), 1, 1)).not.toBeNull();
    expect(fineBendFor(fineOwn(OUT, SEAT.at, SEAT.forward), 1, 1)).not.toBeNull();
    // His state names it only as "break a roll" with these arguments.
    expect(fineOn({ action: ROLL_ACTION, actionSince: SINCE, actionUntil: UNTIL, args: ARGS }, SINCE + 8, K)?.j).toBe(2);
    expect(fineOn({ action: ROLL_ACTION, actionSince: SINCE, actionUntil: SINCE + 52, args: [] }, SINCE + 8, K)).toBeNull();
  });

  test("the roll is in his hand from the touch to the step at his money; each stack of the change is at its own place on the let go", () => {
    const giver = makeSalRollHomeGiver(config, SEAT);
    const roll = giver(move(ROLL_IN, "roll", HOME, [0, 0.94, -0.499]))!;
    expect([roll.touch - SINCE, roll.letGo - SINCE]).toEqual([120, 220]);
    expect(far(roll.holdAt(roll.touch), ON)).toBeLessThan(1e-9);
    expect(far(roll.holdAt(roll.touch), HOME)).toBeLessThanOrEqual(STEPS.touchMostM);
    expect(far(roll.holdAt(roll.letGo), rollBreakHoldIn())).toBeLessThan(1e-9);
    // A roll that lies elsewhere than the arguments have his hold, and a move with no such arguments: nothing.
    expect(giver(move(ROLL_IN, "roll", [-0.115, 0.773, 0.04], [0, 0.94, -0.499]))).toBeNull();
    expect(giver(move(ROLL_IN, "roll", HOME, [0, 0.94, -0.499], 0, 1, { args: [] }))).toBeNull();
    let mostStep = 0;
    let offStep = 0;
    LANDS.forEach((to, nth) => {
      const st = giver(move(CHANGE_OUT, "stack", [0, 0.94, -0.499], to, nth, LANDS.length))!;
      expect([st.touch - SINCE, st.letGo - SINCE], `stack ${nth}`).toEqual([220, 328]);
      expect(far(st.holdAt(st.letGo), to), `stack ${nth} at its landing on the let go`).toBeLessThan(1e-9);
      // It rides as it will lie: against his hold it stands where it stands at the let go, on every tick.
      for (let t = st.touch; t <= st.letGo; t++) {
        const h = fineHoldAt(Math.floor((t - SINCE) / K), FINE.rollTicks, K, ASK, REST).hold;
        const p = st.holdAt(t);
        expect(far([p[0] - h[0], p[1] - h[1], p[2] - h[2]], [to[0] - OUT[0], to[1] - OUT[1], to[2] - OUT[2]])).toBeLessThan(1e-9);
        if (t > st.touch) {
          const d = far(p, st.holdAt(t - 1));
          mostStep = Math.max(mostStep, d);
          if ((t - SINCE) % K !== 0 && d > 1e-9) offStep++;
        }
      }
      // Its place is under his hand: within `apartMostM` of the middle his knuckles stand over.
      expect(Math.hypot(to[0] - (OUT[0] + ROLL_HOME.knuckles[0]), to[2] - (OUT[2] + ROLL_HOME.knuckles[1]))).toBeLessThanOrEqual(ROLL_HOME.apartMostM);
    });
    expect(offStep, "ticks between his whole steps a stack moves on").toBe(0);
    expect(mostStep).toBeLessThanOrEqual(STEPS.stepMostM);
    // A stack that lands off his hand (a reserve pile on the rail) is not his hand's.
    expect(giver(move(CHANGE_OUT, "stack", [0, 0.94, -0.499], [-0.6, 0.743, 0.3], 0, 5))).toBeNull();
    // IN PLAY (the lead's B8953): the stack of the change that lands in the pot (MEASURED seed 1987, (-35, -72) mm)
    // is his hand's too: in it from the change's touch, let go on a whole step of the carry, the one on which his
    // hand is the nearest that landing (a step after the touch: a hand has held what it lets go), and no step of
    // it over the table's bar.
    const POT: Vec3 = [-0.035, 0.77, -0.072];
    const pot = giver(move(CHANGE_OUT, "stack", [0, 0.94, -0.499], POT, 4, 5))!;
    expect(pot).not.toBeNull();
    expect(pot.touch - SINCE).toBe(220);
    expect(pot.letGo).toBeGreaterThan(pot.touch);
    expect(pot.letGo - SINCE).toBeLessThanOrEqual(328);
    expect((pot.letGo - SINCE) % K).toBe(0);
    const flat = (t: number): number => Math.hypot(pot.holdAt(t)[0] - POT[0], pot.holdAt(t)[2] - POT[2]);
    for (let t = pot.touch + K; t <= SINCE + 328; t += K) expect(flat(pot.letGo), `tick +${t - SINCE}`).toBeLessThanOrEqual(flat(Math.min(t, pot.letGo)) + 1e-9);
    for (let t = pot.touch + 1; t <= pot.letGo; t++) expect(far(pot.holdAt(t), pot.holdAt(t - 1))).toBeLessThanOrEqual(STEPS.stepMostM);
    // After the let go the place given stands (the table has it go on from there).
    expect(far(pot.holdAt(pot.letGo + 40), pot.holdAt(pot.letGo))).toBeLessThan(1e-9);
    // The seated plan has no step of a break he stands for.
    expect(rollBreakStepsOf(move(CHANGE_OUT, "stack", [0, 0.94, -0.499], POT, 4, 5), K)).toBeNull();
    expect(rollBreakStepsOf(move(ROLL_IN, "roll", HOME, [0, 0.94, -0.499]), K)).toBeNull();
  });

  test("his hold's steps are under the table's 60 mm; he stands from the touch to the let go, his arm at its length on every step", () => {
    const { steps, touch, money, letGo } = fineRollStepsOf(FINE.rollTicks, K);
    const at = (j: number) => fineStepAt(j, FINE.rollTicks, K, ASK, REST, SEAT);
    let most = 0;
    let mostAt = 0;
    for (let j = 1; j <= steps; j++) {
      const d = far(at(j).hold, at(j - 1).hold);
      if (d > most) [most, mostAt] = [d, j];
    }
    console.log(`MEASURED the stood break's hold: longest step ${(most * 1000).toFixed(1)} mm on step ${mostAt} of ${steps}; way out ${(far(REST, ON) * 1000).toFixed(0)} mm, in ${(far(ON, rollBreakHoldIn()) * 1000).toFixed(0)} mm, out with the change ${(far(rollBreakHoldIn(), OUT) * 1000).toFixed(0)} mm, home ${(far(OUT, REST) * 1000).toFixed(0)} mm`);
    expect(most).toBeLessThanOrEqual(STEPS.stepMostM);
    expect(at(0).hold).toEqual(REST);
    expect(at(steps).hold).toEqual(REST);
    expect([at(0).up, at(0).bend, at(steps).up, at(steps).bend]).toEqual([0, 0, 0, 0]);
    expect(far(at(touch).hold, ON)).toBeLessThan(1e-9);
    expect(far(at(money).hold, rollBreakHoldIn())).toBeLessThan(1e-9);
    expect(far(at(letGo).hold, OUT)).toBeLessThan(1e-9);
    for (let j = touch; j <= letGo; j++) {
      const s = at(j);
      expect([s.up, s.forward, s.arm], `step ${j}`).toEqual([1, 1, 1]);
      expect(fineBendFor(fineOwn(s.hold, SEAT.at, SEAT.forward), 1, 1), `step ${j}: the bend that leaves his arm its length`).not.toBeNull();
    }
    // The seated plan's reach is not asked more of: its bound stands.
    expect(ROLL_BREAK.reachMostM).toBe(0.95);
  });

  test("three of five for the pot (the lead's B8845, B8863): he sets each down lying at its landing on his way, then the player's two at theirs", () => {
    // MEASURED night.first seed 2, the break of tick 63841 (a bet the roll was broken for): the landings as the
    // world has them once his hand has laid them in this order; stack 19 lies on 17.
    const HIGH = 0.006;
    const RAIL: { nth: number; land: Vec3 }[] = [{ nth: 0, land: [-0.3284, 0.743, 0.284] }, { nth: 1, land: [-0.3263, 0.749, 0.2847] }];
    const POT: { nth: number; land: Vec3 }[] = [{ nth: 3, land: [0.04851, 0.767, -0.05115] }, { nth: 2, land: [0.02091, 0.761, 0.05926] }, { nth: 4, land: [0.03399, 0.767, 0.05982] }];
    const out: Vec3 = [(RAIL[0]!.land[0] + RAIL[1]!.land[0]) / 2 - ROLL_HOME.knuckles[0], RAIL[1]!.land[1] + HIGH / 2 + ROLL_HOME.overM, (RAIL[0]!.land[2] + RAIL[1]!.land[2]) / 2 - ROLL_HOME.knuckles[1]];
    const low = RAIL[0]!.land[1] - HIGH / 2;
    const pots = POT.map((p, i) => ({
      nth: p.nth,
      land: p.land,
      hold: [p.land[0] - ROLL_HOME.knuckles[0] + (POT.length - 1 - i) * ROLL_HOME.potFanM, p.land[1] + out[1] - low + ROLL_HOME.potClearM + (POT.length - 1 - i + 0.5) * HIGH, p.land[2] - ROLL_HOME.knuckles[1]] as Vec3,
    }));
    const args = fineRollArgs(5, ON, rollBreakHoldIn(), [out[0], out[1] + ROLL_HOME.downM, out[2]], out, pots) as (string | number)[];
    expect(fineAskOf(args)!.pots).toEqual(pots);
    const giver = makeSalRollHomeGiver(config, SEAT);
    const FROM: Vec3 = [0, 0.94, -0.499];
    const st = fineRollStepsOf(FINE.rollTicks, K);
    const laid = POT.map((p) => giver(move(CHANGE_OUT, "stack", FROM, p.land, p.nth, 5, { args }))!);
    const kept = RAIL.map((p) => giver(move(CHANGE_OUT, "stack", FROM, p.land, p.nth, 5, { args }))!);
    let before = SINCE + st.money * K;
    laid.forEach((s, i) => {
      expect(s, `pot stack ${i}`).not.toBeNull();
      expect(s.touch - SINCE).toBe(st.money * K);
      // Set down one after another, each at least two whole steps after the one before, before the push at the player's place.
      expect((s.letGo - SINCE) % K, `pot stack ${i} on a whole step`).toBe(0);
      expect(s.letGo - before, `pot stack ${i} after the one before`).toBeGreaterThanOrEqual(2 * K);
      expect(s.letGo).toBeLessThanOrEqual(SINCE + (st.letGo - FINE.rollPushSteps) * K);
      before = s.letGo;
      // Lying on its let go: nothing goes on after it.
      expect(far(s.holdAt(s.letGo), POT[i]!.land), `pot stack ${i} at its landing on the let go`).toBeLessThan(1e-9);
      expect(far(s.holdAt(s.letGo + 40), POT[i]!.land)).toBeLessThan(1e-9);
    });
    kept.forEach((s, i) => {
      expect([s.touch - SINCE, s.letGo - SINCE], `player's stack ${i}`).toEqual([st.money * K, st.letGo * K]);
      expect(far(s.holdAt(s.letGo), RAIL[i]!.land), `player's stack ${i} at its landing on the let go`).toBeLessThan(1e-9);
    });
    // No step of any over the table's bar, none between his whole steps; and on every whole step no stack is in
    // another: two whose outlines meet (134 by 63 mm, as they lie) stand a whole stack apart in height.
    const all = [...laid.map((s, i) => ({ s, land: POT[i]!.land })), ...kept.map((s, i) => ({ s, land: RAIL[i]!.land }))];
    const at = (x: (typeof all)[number], t: number): Vec3 => (t >= x.s.letGo ? x.land : x.s.holdAt(t));
    let most = 0;
    let offStep = 0;
    let inside = 0;
    let least = Infinity;
    for (let t = SINCE + st.money * K; t <= SINCE + st.letGo * K; t++) {
      for (const x of all) {
        if (t === SINCE + st.money * K) continue;
        const d = far(at(x, t), at(x, t - 1));
        most = Math.max(most, d);
        if ((t - SINCE) % K !== 0 && d > 1e-9) offStep++;
      }
      for (let i = 0; i < all.length; i++) {
        for (let j = i + 1; j < all.length; j++) {
          const a = at(all[i]!, t);
          const b = at(all[j]!, t);
          if (Math.abs(a[0] - b[0]) >= 0.134 || Math.abs(a[2] - b[2]) >= 0.063) continue;
          least = Math.min(least, Math.abs(a[1] - b[1]));
          if (Math.abs(a[1] - b[1]) < HIGH - 1e-9) inside++;
        }
      }
    }
    console.log(`MEASURED the pot's part set down: let goes +${laid.map((s) => s.letGo - SINCE).join(", +")}, the player's +${kept[0]!.letGo - SINCE}; longest step of a stack ${(most * 1000).toFixed(1)} mm; least height between two stacks over one another ${(least * 1000).toFixed(1)} mm`);
    expect(offStep, "ticks between his whole steps a stack moves on").toBe(0);
    expect(most).toBeLessThanOrEqual(STEPS.stepMostM);
    expect(inside, "ticks two stacks stand in one another").toBe(0);
    // His hold's own steps with the set-downs on the way, and his arm's length on each.
    for (let j = 1; j <= st.steps; j++) expect(far(fineStepAt(j, FINE.rollTicks, K, fineAskOf(args)!, REST, SEAT).hold, fineStepAt(j - 1, FINE.rollTicks, K, fineAskOf(args)!, REST, SEAT).hold), `step ${j}`).toBeLessThanOrEqual(STEPS.stepMostM);
    for (const p of pots) expect(fineBendFor(fineOwn(p.hold, SEAT.at, SEAT.forward), 1, 1)).not.toBeNull();
    // The table's landing of one may stand a stack higher or lower until it has read his steps (what lies under
    // it follows from his order): it is the named one by its count and its place on the felt, and lies where he reads it.
    const early = giver(move(CHANGE_OUT, "stack", FROM, [POT[2]!.land[0], POT[2]!.land[1] - HIGH, POT[2]!.land[2]], 4, 5, { args }))!;
    expect(early.letGo).toBe(laid[2]!.letGo);
    expect(far(early.holdAt(early.letGo), POT[2]!.land)).toBeLessThan(1e-9);
    // One of the pot's that is not named (another count) is let go as before: on the step his hand is nearest its landing.
    const other = giver(move(CHANGE_OUT, "stack", FROM, POT[0]!.land, 1, 5, { args }))!;
    expect(other).not.toBeNull();
    expect((other.letGo - SINCE) % K).toBe(0);
  });
});
