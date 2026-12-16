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
import type { Thing, ThingsSlice } from "../src/core/world";
import { CHANGE_OUT, ROLL_BREAK, ROLL_HOME, ROLL_IN, makeSalRollHomeGiver, rollBreakHoldIn, rollBreakHoldOnRoll, rollBreakHomeArgs, rollBreakPotShare, rollBreakReaches, rollBreakStepsOf } from "../src/scenes/sal/built/rollbreak";
import { ACTIONS } from "../src/scenes/sal/puppet/actions";
import { STEPS, type HandMove } from "../src/scenes/table/handsteps";
import { kindOf } from "../src/scenes/table/kinds";
import { TABLE, pileSpots } from "../src/scenes/table/layout";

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
    expect(rollBreakStepsOf(move(CHANGE_OUT, "stack", [0, 0.94, -0.499], POT, 4, 5))).toBeNull();
    expect(rollBreakStepsOf(move(ROLL_IN, "roll", HOME, [0, 0.94, -0.499]))).toBeNull();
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

  // THE PART OF THE CHANGE THAT GOES ON TO THE POT IS NOT UNDER HIS HOLD AT THE LET GO (the lead's B9226 and B9237,
  // Dec 16, 2026: the dealer's exchanges first). MEASURED before, night seed 8, the break sent 22284 on the game's
  // own tick (the game: roll_broken with looseStacks 8, the player's call of 4): his hold stood over all five as
  // if they lay on the piles, 12 mm off the four that did, stack.You.17 60.4 mm from his nearest bone on 109 ticks.
  test("on the game's own tick his hold at the let go stands over the stacks that land on the player's piles, the pot's part left out", () => {
    expect(rollBreakPotShare([], 5)).toBe(0);
    expect(rollBreakPotShare(undefined, 5)).toBe(0);
    const SEED8 = [{ kind: "roll_broken", rollsLeft: 0, looseStacks: 8 }, { kind: "move", seat: "You", move: "call", stacks: 4 }, { kind: "turn_started", seat: "Vince" }];
    expect(rollBreakPotShare(SEED8, 5)).toBe(1);
    // A bet of 3 with no loose stack before the roll: three of the five (MEASURED night.first seed 2, tick 63841).
    expect(rollBreakPotShare([{ kind: "roll_broken", rollsLeft: 0, looseStacks: 5 }, { kind: "move", seat: "You", move: "bet", stacks: 3 }], 5)).toBe(3);
    expect(rollBreakPotShare([{ kind: "roll_broken", rollsLeft: 1, looseStacks: 5 }, { kind: "ante_paid", seat: "You", stacks: 1 }], 5)).toBe(1);
    // Another seat's payment, a price (no payment of the player's on the tick), no roll broken: none. Never more than the roll's.
    expect(rollBreakPotShare([{ kind: "roll_broken", rollsLeft: 0, looseStacks: 5 }, { kind: "move", seat: "Vince", move: "bet", stacks: 3 }], 5)).toBe(0);
    expect(rollBreakPotShare([{ kind: "roll_broken", rollsLeft: 0, looseStacks: 7 }], 5)).toBe(0);
    expect(rollBreakPotShare([{ kind: "move", seat: "You", move: "bet", stacks: 3 }], 5)).toBe(0);
    expect(rollBreakPotShare([{ kind: "roll_broken", rollsLeft: 0, looseStacks: 5 }, { kind: "move", seat: "You", move: "bet", stacks: 9 }], 5)).toBe(5);

    const high = kindOf("stack").size[1];
    const spots = pileSpots("You").slice(0, 2);
    const thing = (id: string, kind: string, p: Vec3): Thing =>
      ({ id, kind, p, q: [0, 0, 0, 1], v: [0, 0, 0], w: [0, 0, 0], asleep: true, heldBy: null, where: "table", owner: "You", data: { spot: "pile" } }) as unknown as Thing;
    // The player's place as the game's tick finds it: the roll, one loose stack on his first pile and two on his second.
    const lies: Thing[] = [
      thing("roll.You.0", "roll", HOME),
      thing("stack.You.3", "stack", [spots[0]!.at[0], TABLE.feltY + 0.5 * high, spots[0]!.at[1]]),
      thing("stack.You.4", "stack", [spots[1]!.at[0], TABLE.feltY + 0.5 * high, spots[1]!.at[1]]),
      thing("stack.You.5", "stack", [spots[1]!.at[0], TABLE.feltY + 1.5 * high, spots[1]!.at[1]]),
    ];
    const things = { list: lies } as unknown as ThingsSlice;
    const outOf = (happenings?: readonly unknown[]): Vec3 => fineAskOf(rollBreakHomeArgs(things, SEAT, happenings)!)!.out!;
    // The table's rule lays the five on the first, first, second, first and second pile; the last goes on to the pot
    // and the three that lay there before it: the four land three on the first pile and one on the second, from the felt.
    const one = outOf(SEED8);
    expect(one[0]).toBeCloseTo((3 * spots[0]!.at[0] + spots[1]!.at[0]) / 4 - ROLL_HOME.knuckles[0], 9);
    expect(one[2]).toBeCloseTo((3 * spots[0]!.at[1] + spots[1]!.at[1]) / 4 - ROLL_HOME.knuckles[1], 9);
    expect(one[1]).toBeCloseTo(TABLE.feltY + 3 * high + ROLL_HOME.overM, 9);
    // With no payment (a price) all five land there, on what lies: as before.
    const none = outOf(undefined);
    expect(none[0]).toBeCloseTo((3 * spots[0]!.at[0] + 2 * spots[1]!.at[0]) / 5 - ROLL_HOME.knuckles[0], 9);
    expect(none[2]).toBeCloseTo((3 * spots[0]!.at[1] + 2 * spots[1]!.at[1]) / 5 - ROLL_HOME.knuckles[1], 9);
    expect(none[1]).toBeCloseTo(TABLE.feltY + 4 * high + ROLL_HOME.overM, 9);
    expect(outOf([])).toEqual(none);
    console.log(`MEN ROLLBREAKHOME POT SHARE: his hold at the let go with 1 of 5 for the pot (${one.map((v) => (v * 1000).toFixed(1)).join(", ")}) mm; with none (${none.map((v) => (v * 1000).toFixed(1)).join(", ")}) mm; ${(Math.hypot(one[0] - none[0], one[2] - none[2]) * 1000).toFixed(1)} mm apart, flat`);
  });
});
