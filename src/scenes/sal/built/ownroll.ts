// SAL'S OWN ROLL, BROKEN FOR A CALL OF HIS, IS HIS HAND'S MOVE (the lead's B9582 and B9589, Dec 16, 2026: "own Sal's
// call of six at 61363 ... implement the missing Sal own roll path"; "Small isolated hook in handsteps.ts").
//
// MEASURED before this (tests/table.awardride, night.first, seed 1987, no flags): roll.Sal.0 out of his money on
// tick 61363 for a call of six (his roll's five and the one stack that lay, in his second pile 119.6 mm flat from
// the roll); no own break of his was registered (table/handsteps.ts, registerOwnBreak), so the roll went to his
// hold point alone and the five were made there, 222.0 mm flat from where the roll lay. His right hold on the three
// call performances comes no nearer the roll than 46.4 mm (call.2, a knock of his knuckles), 80.1 (call.1) and
// 96.4 (call.3): no clip of his takes it.
//
// THE WAY, on his pay arm (./pay.ts: the ends of his fingers drawn on the place asked), in the order the men's
// givers have for their own rolls (men/reach.ts, `fromBreak`): THE ROLL FIRST.
//   the roll              his fingers on its top for one step of his body; it lies still and is away
//   the five              from the next step where the roll lay, one over another from one stack's height over the
//                         felt (tests/table.awardride, PLACE: inside the roll's own height), then carried over to
//                         the stack that lies (standing still over a step the pose turns his hand on)
//   the stack that lies   lies, drawn, until the five are over it: his hand's from that step
//   all six               carried from there toward where his call lets go, let go on his action's last whole step
// Each piece says its OWN place (the stack that lies the lowest, nth 0; the five over it by their nth, as the
// table lays them after the let go: table/onmove.ts, `ownPushMatesUnder`). Where the stack that lies is, the roll
// and the five read off the table's mark (HandMove `ownLieAt`). No state is kept here: every piece's steps are
// counted from its own move.
// The carries are paced by PAY.carryPerTickM (./pay.ts), whole steps of his body. Where the end would be past his
// action's last tick the giver says nothing and the table takes the break back (rollways.ts,
// revertOwnBreaksWithNoHand): the roll goes alone, as before.
// THE LET GO IS LATER than his performance's own (call.1: its call_set is 44 ticks into the action): a design choice
// of this file, there being three places for his hand where the clip has one.
// (./pay.ts reads `salOwnRollHand` of this file and this file reads PAY of that: each inside a function, none as the
// file is first read.)
import { config } from "../../../core/config";
import type { Vec3 } from "../../../core/world";
import { registerOwnBreak, type HandMove, type HandSteps, type OwnBreakShape } from "../../table/handsteps";
import { kindOf } from "../../table/kinds";
import { pileSpots } from "../../table/layout";
import { PAY } from "./pay";

/** TUNING. */
export const SAL_OWN_ROLL = {
  /** The step of his body, from his action's first, on which his fingers are on the roll (his call clips' own grab is step 5). */
  rollStep: 5,
  /** How far over the roll's top the place his fingers are asked to stands, metres (the table's touch is 30 mm from the roll's middle; its top is 27). */
  overRollM: 0.001,
  /**
   * How far under PAY.cupM over the middle of the highest of the six the ends of his fingers are asked to be,
   * metres: a stack and a half down the side of what he carries, his fingers round it.
   * MEASURED with 0 (his fingers' ends on its top; tests/table.awardride and tests/men.salpay to tick 61480, seed
   * 1987): the nearest bone of his hand 61.3 mm from the lowest of the five at its touch and 62.6 on its ride, 65.8
   * from the stack that lies at its touch (the bar of both tests 60).
   */
  gripDownM: 0.009,
  /**
   * THE PERFORMANCES OF HIS THIS WAY IS MEASURED ON, by name, each with the steps of his body (from his action's
   * first) on which the pose turns his hand: what he carries stands still over such a step, so the turn and the
   * carry are not one step of his wrist. On every other performance the giver says nothing (the roll goes alone,
   * as before).
   * MEASURED before this (tests/men.salpay to tick 61480, night.first, seed 1987, his call.1 since 61364, with no
   * step still): his wrist 79.7 mm in the tick to +36 (step 9; the bar 60), of them 44 the carry. call.2 and call.3
   * are not in that night: not measured there, not listed here.
   */
  clips: { "sal.action.call.1": { still: [9] } } as Readonly<Record<string, { still: readonly number[] }>>,
} as const;

const ROLL_HALF_HIGH = kindOf("roll").size[1] / 2;
const finite = (p: readonly number[] | undefined): p is Vec3 => !!p && p.length === 3 && p.every((v) => Number.isFinite(v));
const far = (a: Readonly<Vec3>, b: Readonly<Vec3>): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const lerp = (a: Readonly<Vec3>, b: Readonly<Vec3>, u: number): Vec3 => {
  const v = Math.min(1, Math.max(0, u));
  return [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v, a[2] + (b[2] - a[2]) * v];
};

const STACK_HIGH = kindOf("stack").size[1];
/** How many stacks a roll is worth (the game's two numbers). */
const ROLL_WORTH = Math.round(config.game.rollValue / config.game.stackValue);

/**
 * HIS CALL OF TWO OUT OF HIS ROLL (the lead's B9816 and B9885, Dec 17, 2026: "Implement specific Sal call-of-two
 * shapes 7,8 and 6").
 * MEASURED before (tests/scene.sal.mixed-call on 52e9358d3f, night.first, rough): no own break was registered for
 * either shape, so the roll went alone to his hold point and the five were made there, 222.0 mm flat from where the
 * roll lay.
 *   seed 6, the break on 43064, call variant 2 (call.3), ONE OF HIS LYING and one out of the roll: the roll seen
 *     going alone on 29 ticks, no bone of his nearer than 128.1 mm; the four of his change first seen in the air
 *     with his nearest bone 127.9 to 226.4 mm.
 *   seed 7, 42325, call variant 1 (call.2), and seed 8, 61126, call variant 2 (call.3), BOTH OUT OF THE ROLL, none
 *     lying: the two paid at their touch 92.3 and 116.7 mm from his nearest bone, the two drawn in one place.
 * THE WAY WITH ONE LYING (`salOwnCallTwoLyingTakes`). The roll's move does not say how many stacks the push is of,
 * so the roll's steps and every tick to his stack's touch are those of his call of the roll's five with the one
 * that lies (`planOf`, above), and so are the places: the roll first; all five from the next step where the roll
 * lay, one over another from one stack's height over the felt; carried over to his stack that lies, his hand's from
 * that step and the lowest of the six. What differs is what the five are and when they are let go, the order of
 * his raise with one lying (SAL_OWN_RAISE_LYING): THE ONE OF THE CALL THE LOWEST OF THE FIVE AND THE FOUR OF HIS
 * CHANGE OVER IT. All six are carried one step out; his stack that lay and the one of the call are let go there
 * (`payGo`) and are the pot's. His change is his and is not let go before: the table gives two of the four the
 * places of the pile his stack lies in until his hand has taken it (a stack is 134 by 63 mm; MEASURED with all four
 * let go a step from the roll, seed 6: stack.Sal.17 drawn 6.0 mm deep in stack.Sal.1 on 11 ticks). His hand is kept
 * at the place and the four are let go from the tick after, the lowest first, `changeGapTicks` apart, none after
 * his action's last tick.
 * THE WAY WITH NONE LYING (`salOwnCallTwoNoneTakes`): his ante's (SAL_OWN_ANTE) with two paid: the three of his
 * change the lowest, each for a pile's place of his, the two of the call over them; the change let go a step
 * toward his first pile's place, the two carried one step more and let go.
 */
export const SAL_OWN_CALL_TWO = {
  /** The stacks of the push these ways are for. */
  stacks: 2,
  /** One lying: the ticks between one of his change let go and the next over it (fewer where his action's end is nearer). */
  changeGapTicks: 2,
  /** None lying: the step of his body, from his action's first, his fingers are on the roll's top. */
  rollStep: 5,
  /**
   * How far under PAY.cupM over the middle of the highest in his hand his fingers' ends are asked to be, metres (the
   * ante's), on both ways. (One lying, MEASURED with his call of the six's 0.009 and `lyingTowardRollM` 0.035, both
   * tiers: his stack that lay 60.0 mm from his nearest bone at its touch, over the bar of 60 by under 0.05.)
   */
  gripDownM: 0.012,
  /**
   * One lying: how far toward where the roll lay, in the flat, from the middle of his stack that lies his fingers
   * are asked to come down, metres (the lead's B9923: "start with the nearer half of s1 at the roll"). MEASURED on
   * the night below: his stack that lies is turned 44 degrees about the up axis and the roll lies 15 degrees off its
   * long side (a stack is 134 by 63 mm), so the place is about 39 mm along a 67 mm half and 10 mm across a 31.5 mm
   * half: on the stack, on its half nearer the roll.
   * MEASURED on night.first seed 6 (the break on 43064, tests/scene.sal.mixed-call), his hand on the middle (0):
   * ./pay.ts `liftOver` lifts his hand on the step he comes to it (43108), 38 mm on rough and 56 on film; on that
   * tick the test prints thirteen stacks under his hand, one on another at about (-448, 755 to 827, -330) (which
   * part of his hand is over them is NOT READ);
   * his stack that lay is 96.0 (rough) and 118.0 mm (film) from his nearest bone at its touch and his wrist goes
   * 64.7 and 80.9 mm in the tick. Film, by this number: 0.020 lifted 46 mm, 0.025 43, 0.030 17, 0.035 and more none.
   */
  lyingTowardRollM: 0.04,
  /**
   * One lying: how much higher his change stands in his fingers from the tick after the two are let go, metres
   * (half a stack). MEASURED with 0: the one of the call, going out from under his change, drawn 2.4 mm deep in
   * the lowest of his change on its first tick out (43113), both tiers.
   */
  changeClearM: 0.003,
  /** How far from a pile's place of his the table may lay a stack of his change for these ways to be given, metres (the ante's). */
  pileNearM: 0.012,
  /** None lying: the performances it is measured on: the steps nothing is carried on, and the last step the two may be let go on. */
  // (His call on his own roll's break is drawn as sal.action.call.1: sal/puppet/system.ts, `OWN_BREAK_VARIANT`.)
  clips: { "sal.action.call.1": { still: [9], letGoBy: 12 } } as Readonly<Record<string, { still: readonly number[]; letGoBy: number }>>,
} as const;

/** The shape of his call of two with one lying: his one stack that lies and one of his roll's; no other of his on a way. */
export const salOwnCallTwoLyingTakes = (shape: Readonly<OwnBreakShape>): boolean =>
  shape.worth >= 2 && shape.stacks === SAL_OWN_CALL_TWO.stacks && shape.lying === 1 && shape.loose === 1 && shape.lyingAt.length === 1 && finite(shape.rollAt) && finite(shape.lyingAt[0]);

/** The shape of his call of two with none lying: two of his roll's stacks, none of his lying or on a way. */
export const salOwnCallTwoNoneTakes = (shape: Readonly<OwnBreakShape>): boolean =>
  shape.worth > SAL_OWN_CALL_TWO.stacks && shape.stacks === SAL_OWN_CALL_TWO.stacks && shape.lying === 0 && shape.loose === 0 && shape.lyingAt.length === 0 && finite(shape.rollAt);

/** The shapes of his push this file has a way for: a call of his roll's stacks and the one stack of his that lies, no other of his on a way. */
export const salOwnRollTakes = (shape: Readonly<OwnBreakShape>): boolean =>
  shape.worth >= 1 && shape.stacks === shape.worth + 1 && shape.lying === 1 && shape.loose === 1 && shape.lyingAt.length === 1 && finite(shape.rollAt) && finite(shape.lyingAt[0]);

/**
 * HIS RAISE OUT OF HIS ROLL WITH NONE OF HIS LYING (the lead's B9616 and B9635, Dec 16, 2026: "take Sal raise of four").
 * MEASURED before (tests/table.awardride SEED=5 on 89ca93237e, night.first): roll.Sal.0 out of his money on tick
 * 42863 for a raise of four, none of his stacks lying or on a way, his action "raise" variant 2 (raise.3) from 42864
 * to 42920; four of the five stamped for the raise, the fifth his change for his first pile; nothing of the break
 * his hand's move.
 * THE WAY: the roll first, his fingers on its top for one step of his body; the five from the next step where the
 * roll lay, THE CHANGE THE LOWEST, on the felt, the four of the raise over it; all five carried one step of his
 * body toward his first pile's place and the change let go there (it is his, for his pile: B9616; the table takes
 * it on to its place by its own way, on the felt, out from under the four in his fingers); the four carried one
 * step more, the way his performance's let go is from its grab, and let go. Nothing is carried on a step his
 * performance turns his hand on (`still`), and the four are let go by `letGoBy`: MEASURED on e752461d84 with the
 * way through to his action's last step (a probe, made world, raise.3): his wrist 83.7 and 63.1 mm on steps 8
 * and 9 and 62.9 mm on step 13, no bone of his within 84.3 to 101.5 mm of the four on step 13 (the bar 60).
 * Where the ticks do not reach, or the change is not for his first pile, the giver says nothing and the table
 * takes the break back.
 */
export const SAL_OWN_RAISE = {
  /** The step of his body, from his action's first, his fingers are on the roll's top. */
  rollStep: 6,
  /**
   * How far under the top of the highest of the four his fingers' ends are, metres: the change is the lowest of five
   * and goes by ticks ahead of his hand in the step it is carried. MEASURED with the call's 9 mm (a probe, made
   * world, raise.3): his nearest bone 60.2 mm from the change on the tick before his hand's step (the bar 60).
   */
  gripDownM: 0.012,
  /** How far from his first pile's place the table may lay his change for this way to be given, metres (the table turns a pile's stacks a few millimetres about its place). */
  pileNearM: 0.012,
  /** The performances this way is measured on: the steps his hand is turned on, and the last step the four may be let go on. */
  clips: { "sal.action.raise.3": { still: [8, 9], letGoBy: 11 } } as Readonly<Record<string, { still: readonly number[]; letGoBy: number }>>,
} as const;

/** The shape of his raise this file has a way for: all but one of his roll's stacks, none of his lying or on a way. */
export const salOwnRaiseTakes = (shape: Readonly<OwnBreakShape>): boolean =>
  shape.worth >= 2 && shape.stacks === shape.worth - 1 && shape.lying === 0 && shape.loose === 0 && shape.lyingAt.length === 0 && finite(shape.rollAt);

/**
 * HIS RAISE OUT OF HIS ROLL WITH ONE OF HIS LYING (the lead's B9664 and B9680, Dec 16, 2026: "continue with the seed
 * 3 raise. Keep his raise and all spent-stack ownership explicit").
 * MEASURED before (tests/table.awardride SEED=3 on d0e431a6e6, night.first): roll.Sal.0 out of his money on tick
 * 56796 for a raise of four, the table's shape stacks 4, worth 5, lying 1, loose 1, the roll at (-155, 767, -340) mm
 * and his stack that lies at (-258, 743, -285) mm, 117 mm apart on the felt; his action "raise" variant 2 (raise.3)
 * from 56800 to 56856; no way of his hand, so the break was not registered and the roll went alone.
 * THE WAY, the order of his call's (above): the roll first, his fingers on its top for one step of his body; all
 * five from the next step where the roll lay, one over another from one stack's height over the felt, THE THREE OF
 * THE RAISE THE LOWEST AND HIS CHANGE OVER THEM, under his fingers; carried over to his stack that lies, which is
 * his hand's from that step and the lowest of the six; all six carried one step the way his performance's let go
 * is from its grab. The four of the raise are let go there and are no one's, the pot's, from there. The change is
 * his, and is not let go before: its place in his second pile is where his stack lies until his hand has taken it.
 * THE HIGHEST OF HIS CHANGE STANDS IN HIS FINGERS ONE STEP LONGER than the four (`changeAfter`), carried no further;
 * one under it is let go with the four. MEASURED before on d0e431a6e6 with this file changed, tests/table.awardride
 * SEED=3: all six let go on one tick, stack.Sal.19 drawn 6.0 mm deep in stack.Sal.16 on that tick (the table holds
 * a change up by its change mates only), and stack.Sal.18/stack.Sal.19 drawn through one another; both change let
 * go one step after the four, stack.Sal.19 (the higher, the short way to his second pile) landed on +55 at 743 mm
 * while stack.Sal.18 (the lower, to his first pile) still went over that place at 751.6 mm, 57.7 mm apart in the
 * flat. So the lower goes first and is off before the higher comes down. A SHAPE WITH MORE THAN TWO OF CHANGE HAS
 * NO WAY HERE (`salOwnRaiseLyingTakes`); with one of change: NOT MEASURED.
 * Nothing is carried on a step his performance turns his hand on (`still`), and all is let go by `letGoBy`
 * (SAL_OWN_RAISE: the same performance, the same steps). The roll is a step earlier than in SAL_OWN_RAISE: the
 * steps before the turn are three, and the carry to his stack that lies takes them.
 * MEASURED for the roll's step (a probe on d0e431a6e6, tests/table.awardride SEED=5, SAL_OWN_RAISE.rollStep set to
 * 4 and to 3): the nearest bone of his hand 59.1 mm from the roll at its touch on step 4, 62.8 mm on step 3 (the
 * bar 60).
 */
export const SAL_OWN_RAISE_LYING = {
  /** The step of his body, from his action's first, his fingers are on the roll's top. */
  rollStep: 4,
  /** How far under the top of the highest of the six his fingers' ends are, metres (his call's, SAL_OWN_ROLL.gripDownM: the same six). */
  gripDownM: 0.009,
  /**
   * The steps of his body the five are carried on to his stack that lies (raise.3: 6, 7 and 10; 11 is the step out).
   * A stack that lies further than these steps of his carry from where the five stand has no way here. MEASURED
   * before on d37aef8a63 in a made world (his one stack in his first pile, 158 mm from there; three steps of his
   * carry are 132 mm): the break was taken and its way came to nothing, the roll and his change with no hand's steps.
   */
  carrySteps: 3,
  /**
   * THE FAR WAY (the lead's B9708, Dec 16, 2026: "tackle the 160 mm first pile failure in ownroll.ts without an extra
   * payout or a missing cash hop"): his one stack in his FIRST pile, 158.2 mm on the felt from where the five stand
   * (a made world, tests/table.salownraiselying). Where the whole steps do not reach, the five go on ALSO on a step
   * his hand is turned on that has a length here (`slow` of the performance), no further than this, metres.
   * MEASURED in a made world with his real body (probes, never committed; the bar 60 mm): his wrist on step 9 of
   * raise.3 with what he holds standing still 28.2 mm (step 8: 55.2 to 56.1, no length for it). TRIED AND NOT TAKEN:
   * one whole step more (the let go on step 12): no bone of his hand within 70.0 mm of his stack that lay, 64.3 of
   * the lowest of the five, 89.3 of the highest of his change; three steps of 53.6 mm: 62.5 mm from the lowest of the
   * five on its ride, his wrist 64.6 mm on step 13; the roll on step 3: his wrist 65.9 mm on step 13.
   */
  slowReachM: 0.029,
  /**
   * THE FAR WAY: the steps of his body, after the four of the raise are let go, his hand is kept at the place (the
   * highest of his change is let go there: `changeAfter` of the performance). ./pay.ts reads it from `salOwnRollHand`.
   * MEASURED before (the same probes, the roll on step 3, his hand off from the four's let go): his wrist 65.9 mm on
   * step 13.
   */
  farHandSteps: 1,
  /**
   * THE FAR WAY: the ticks after the four the lower of his change is let go (his first pile's place, where his stack
   * lay, is one step back from there). MEASURED before (the same probes, let go with the four): on the tick after,
   * drawn 61.7 mm in the flat from his stack that lay and 2.0 mm over it (4.0 mm deep in it).
   */
  farLowerAfterTicks: 1,
  /**
   * The performances this way is measured on: the steps his hand is turned on, the last step the four of the raise
   * may be let go on, and how many steps after that the highest of his change is let go (it stands in his fingers
   * that long, carried no further).
   */
  clips: { "sal.action.raise.3": { still: [8, 9], slow: { 9: 0.029 }, letGoBy: 11, changeAfter: 1 } } as Readonly<Record<string, { still: readonly number[]; slow: Readonly<Record<number, number>>; letGoBy: number; changeAfter: number }>>,
} as const;

/** How many stacks a roll is worth (table/money.ts, `stacksWorth`). */
const rollWorth = (): number => config.game.rollValue / config.game.stackValue;

/** How far `carrySteps` whole steps of his body carry at his carry's speed (./pay.ts), metres: his stack that lies further has the far way. */
const nearReachM = (k: number): number => SAL_OWN_RAISE_LYING.carrySteps * PAY.carryPerTickM * k;

/** How far his stack that lies may be from where the five stand under his fingers, metres: the whole steps and the short one (`slowReachM`). */
const lyingReachM = (): number => nearReachM(Math.max(1, Math.round(config.clock.tickHz / config.clock.puppetStepHz))) + SAL_OWN_RAISE_LYING.slowReachM;

/**
 * The shape of his raise with one lying this file has a way for: his one stack that lies, within his carry of the
 * roll, and all but one or two of his roll's stacks; no other of his on a way.
 */
export const salOwnRaiseLyingTakes = (shape: Readonly<OwnBreakShape>): boolean => {
  if (!(shape.stacks >= shape.worth - 1 && shape.stacks <= shape.worth && shape.lying === 1 && shape.loose === 1 && shape.lyingAt.length === 1)) return false;
  const roll = shape.rollAt, lies = shape.lyingAt[0];
  if (!finite(roll) || !finite(lies)) return false;
  return far([roll[0], roll[1] - ROLL_HALF_HIGH + STACK_HIGH / 2, roll[2]], lies) <= lyingReachM() + 1e-9;
};

/**
 * HIS ANTE OUT OF HIS ROLL WITH NONE OF HIS LYING (the lead's B9725, Dec 16, 2026: "prioritize seed 9 ante at 22929 ...
 * Start with the real unregistered sequence there").
 * MEASURED before (a probe, night.first seed 9 on d0e431a6e6): roll.Sal.0 out of his money on tick 22929 for an ante
 * of one, none of his stacks lying or on a way (the table's shape: stacks 1, worth 5, lying 0, loose 0); five stacks
 * made on that tick at his hold point, one stamped "ante 0/1 from his hand", the four his change with no stamp, on
 * ways of their own from +5, +9, +13, +17 to his second, first, second and first pile; his action "ante" variant 2
 * (push-a-bet.3) from 22932 to 22984; nothing of the break his hand's move.
 * THE WAY (the raise's above, the counts the other way round): the roll first, his fingers on its top for one step
 * of his body; the five from the next step where the roll lay, THE FOUR OF HIS CHANGE THE LOWEST, on the felt, the
 * one of the ante over them; all five carried one step of his body toward his first pile's place and the four let go
 * there (they are his, for his piles; the table takes each on to its place by its own way); the one carried one
 * step more, the way his performance's let go is from its grab, and let go.
 */
export const SAL_OWN_ANTE = {
  /**
   * The step of his body, from his action's first, his fingers are on the roll's top (his performance's own grab is
   * the step before). MEASURED IN THE NIGHT (probes, never committed; night.first seed 9, the break on 22929, his
   * ante.2 from 22932; the bar 60 mm): on step 4 (step 6 still) no bone of his hand within 64.6 mm of the roll on the
   * 4 ticks of its grip (tests/table.awardride SEED=9 on 8f8971cbea: the one row of this break); on step 5, 60.0 mm;
   * on step 6, 58.5 mm, his wrist 51.6 mm the most in a step from his action's first to its last (step 12), 47.7
   * and 24.4 mm on the two steps after it, his fingers' ends on the place asked from step 5 to step 9. On step 6 with
   * step 8 still: his wrist 85.5 mm on step 9.
   */
  rollStep: 6,
  /** How far under the top of the ante's stack his fingers' ends are, metres (the raise's). */
  gripDownM: 0.012,
  /** How far from a pile's place of his the table may lay a stack of his change for this way to be given, metres (the raise's). */
  pileNearM: 0.012,
  /** The performances this way is measured on: the steps nothing is carried on (none: his change is let go on step 8, the ante on step 9), and the last step the ante may be let go on (his performance's own let go). */
  clips: { "sal.action.push-a-bet.3": { still: [], letGoBy: 12 } } as Readonly<Record<string, { still: readonly number[]; letGoBy: number }>>,
} as const;

/** The shape of his ante this file has a way for: one of his roll's stacks, none of his lying or on a way. */
export const salOwnAnteTakes = (shape: Readonly<OwnBreakShape>): boolean =>
  shape.worth >= 2 && shape.stacks === 1 && shape.lying === 0 && shape.loose === 0 && shape.lyingAt.length === 0 && finite(shape.rollAt);

/**
 * HIS MATCH OF THE KEYS OUT OF HIS ROLL (the lead's B10000 and B10014, Dec 17, 2026: "implement your Sal own-roll four
 * and five ... Prioritize making contact before the break and laying change, smooth return into shuffle; no amount,
 * card, script, event or deadline changes").
 * MEASURED before (a read, a made night of seed 7 on P6 a545ef52b4, both tiers; his action "match the keys" variant
 * 0, sal.action.push-a-bet.1, 52 ticks): no own break was registered for either shape, so the roll went alone to his
 * hold point, no stamp, no steps, and the five were made there, at (0, 940, -499) mm, the roll having lain at
 * (-155, 767, -340).
 *   FOUR (the table's shape: stacks 4, worth 5, lying 0, loose 0; keys_matched on 13769): the four of the match made
 *     in one place; no bone of his within 77.9 mm of them as they rode; the one of his change first seen 171.2 mm
 *     from his nearest bone.
 *   FIVE (stacks 5, worth 5, lying 4, loose 4; 13578): his four that lay (two on each of his first two piles) and
 *     one made at his hold point; the four of his change first seen 141.3 to 231.8 mm from his nearest bone.
 * THE WAY OF THE FOUR (`salOwnKeysFourTakes`): his ante's (SAL_OWN_ANTE) with four paid: the roll first; the five from
 * the next step where the roll lay, the one of his change the lowest, the four of the match over it; all carried one
 * step toward his first pile's place and the change let go there; the four carried one step more and let go.
 * THE WAY OF THE FIVE (`salOwnKeysFiveTakes`): HIS FOUR THAT LIE FIRST, then his ante's way out of the roll. His hand
 * comes down over the middle of his first two piles (`liesStep`), his four that lie are his hand's for that step,
 * each where it lay, and are let go on its last tick; his hand goes over to the roll and is on it at `rollStepFive`;
 * the five from the next step where the roll lay, the four of his change the lowest and the one of the match over
 * them; nothing carried on a step his performance turns his hand on (`still`); all carried one step toward the
 * middle of his two piles (`towardPilesPerTickM`) and the change let go there, each for its pile's place; the one
 * carried one step more and let go.
 * TRIED AND LEFT (MEASURED, made night seed 7, rough): the roll first and the five carried over his four that lie.
 * His nearest bone stood 59.7 to 70.3 mm from the four at the touch with the five between (bar 60); asked 13 to 20 mm
 * lower it stood 56.3 to 61.4 with a bone's origin inside the highest of his change on 2 to 10 ticks; and the five
 * went up through his change as they left (7 pairs drawn in one another, 2.0 to 4.9 mm).
 * Where the ticks do not reach, or a piece is not as said, the giver says nothing and the table takes the break back.
 */
export const SAL_OWN_KEYS = {
  /** The four: the step of his body, from his action's first, his fingers are on the roll's top (his performance's own grab). */
  rollStep: 5,
  /** How far under PAY.cupM over the middle of the highest in his hand his fingers' ends are asked to be, metres (the ante's). */
  gripDownM: 0.012,
  /** How far from a pile's place of his a stack of his may lie, or the table may lay one of his change, for these ways to be given, metres (the ante's). */
  pileNearM: 0.012,
  /** The five: the step of his body his fingers are on his four that lie (his hand is asked there from a step before, ./pay.ts). */
  liesStep: 5,
  /** The five: the step of his body his fingers are on the roll's top: three steps of his hand's way from his piles (134.0 mm RECKONED from the places, 44.7 a step; bar 60 a tick). */
  rollStepFive: 8,
  /** The five: how far under PAY.cupM over the middle of the upper of his two that lie on a pile his fingers' ends are asked to be, metres. */
  liesGripDownM: 0.006,
  /**
   * The five: the share of his hand's way from his four to the roll gone on its first step. MEASURED (made night seed
   * 7, rough; the bar 60 mm a tick): a third each took his right wrist 59.9 to 61.1, 54.6, 49.9 mm (the first by where
   * his change was let go after it); 0.30 took it 55.1, 57.2, 52.3.
   */
  liesFirstShare: 0.3,
  /**
   * The five: how far his change is carried toward the middle of his two piles a tick, on the step it is let go at
   * the end of (0.037 m the step). MEASURED (the same night, his right wrist in that tick, the bar 60): PAY.carryPerTickM
   * (0.044 the step) 62.4 mm; 0.040 58.9; 0.037 56.9; 0.033 53.9; 0.031 52.3 and 0.022 46.4, both with stack.Sal.17 of
   * his change drawn in stack.Sal.18 (6.0 mm, one tick, the one going and the other landed: the table's laying); none 37.0.
   */
  towardPilesPerTickM: 0.00925,
  /**
   * The four: the steps of his body his hand is kept where the four were let go. MEASURED (the same night, rough):
   * none, his right wrist 60.9 mm in the tick to +51 on its way back (the bar 60); one, 53.7 the most to the action's end.
   */
  fourAfterGoSteps: 1,
  /** The performances these ways are measured on: the steps nothing is carried on, and the last step the match may be let go on. */
  /**
   * MEASURED for step 10 (made night seed 7, rough, the five carried a step of 44 mm on it): his right wrist went
   * 88.0 mm in that tick with his fingers' ends 35 mm from where they were asked, as on the steps beside it (his
   * hand is turned on it); a step later the same carry took his wrist 44.3 mm.
   */
  clips: { "sal.action.push-a-bet.1": { still: [10], letGoBy: 12 } } as Readonly<Record<string, { still: readonly number[]; letGoBy: number }>>,
} as const;
const KEYS_ACTION = "match the keys";
/** His first two piles' places on the felt (the two his thumb and his middle finger are on at once: table/money.ts, pushToPot). */
const feltPiles = (): [readonly [number, number], readonly [number, number]] | null => {
  const sp = pileSpots("Sal");
  return sp[0] && sp[1] ? [sp[0].at, sp[1].at] : null;
};
const nearPile = (p: Readonly<Vec3>, at: readonly [number, number]): boolean => Math.hypot(p[0] - at[0], p[2] - at[1]) <= SAL_OWN_KEYS.pileNearM;

/**
 * The table's word that a push is the keys' match (B10034: `forKeys?: true` on OwnBreakShape, set on the real
 * "keys_matched" path only, never on an ordinary call).
 */
const forKeys = (shape: Readonly<OwnBreakShape>): boolean => shape.forKeys === true;

/** The shape of his match of four: the keys' match, all but one of his roll's stacks, none of his lying or on a way. */
export const salOwnKeysFourTakes = (shape: Readonly<OwnBreakShape>): boolean =>
  forKeys(shape) && shape.worth >= 2 && shape.stacks === shape.worth - 1 && shape.lying === 0 && shape.loose === 0 && shape.lyingAt.length === 0 && finite(shape.rollAt);

/** The shape of his match of five: the keys' match, one of his roll's stacks and all of his that lie, two on each of his first two piles; no other of his on a way. */
export const salOwnKeysFiveTakes = (shape: Readonly<OwnBreakShape>): boolean => {
  if (!(forKeys(shape) && shape.worth >= 2 && shape.stacks === shape.worth && shape.lying === shape.worth - 1 && shape.loose === shape.lying && shape.lyingAt.length === shape.lying && finite(shape.rollAt))) return false;
  const piles = feltPiles();
  if (!piles || !shape.lyingAt.every((p) => finite(p))) return false;
  const on0 = shape.lyingAt.filter((p) => nearPile(p, piles[0])).length, on1 = shape.lyingAt.filter((p) => nearPile(p, piles[1])).length;
  return on0 === 2 && on1 === 2 && on0 + on1 === shape.lying;
};

/** Every shape of a "call" of his the table is to stamp as his own break (his calls, and his match of the keys where the table says it is one). */
export const salOwnCallTakes = (shape: Readonly<OwnBreakShape>): boolean =>
  salOwnRollTakes(shape) || salOwnCallTwoLyingTakes(shape) || salOwnCallTwoNoneTakes(shape) || salOwnKeysFourTakes(shape) || salOwnKeysFiveTakes(shape);

/** Registers his own breaks with the table (the scene registers it with his giver, ./handsteps.ts). Returns the function that takes them off. */
export const registerSalOwnRoll = (): (() => void) => {
  const offCall = registerOwnBreak("Sal", "call", salOwnCallTakes);
  const offRaise = registerOwnBreak("Sal", "raise", (shape) => salOwnRaiseTakes(shape) || salOwnRaiseLyingTakes(shape));
  const offAnte = registerOwnBreak("Sal", "ante", salOwnAnteTakes);
  return () => {
    offCall();
    offRaise();
    offAnte();
  };
};

const isOwnCall = (move: Readonly<HandMove>): boolean => move.action === "call" && move.ownLying === 1 && finite(move.ownLieAt);
const isOwnRaise = (move: Readonly<HandMove>): boolean => move.action === "raise" && move.ownLying === 0;
const isOwnRaiseLying = (move: Readonly<HandMove>): boolean => move.action === "raise" && move.ownLying === 1 && finite(move.ownLieAt);
const isOwnAnte = (move: Readonly<HandMove>): boolean => move.action === "ante" && move.ownLying === 0;
const isOwnCallNone = (move: Readonly<HandMove>): boolean => move.action === "call" && move.ownLying === 0;
/** His push with none of his lying: the roll's stacks alone, the change the lowest (his raise, his ante, his call of two). */
/** His match of the keys of four, none of his lying (SAL_OWN_KEYS). */
const isOwnKeysNone = (move: Readonly<HandMove>): boolean => move.action === KEYS_ACTION && move.ownLying === 0;
/** His match of the keys of five with his four lying (SAL_OWN_KEYS). */
const isOwnKeysLying = (move: Readonly<HandMove>): boolean => move.action === KEYS_ACTION && move.ownLying === ROLL_WORTH - 1 && finite(move.ownLieAt);
const isOwnNoneLying = (move: Readonly<HandMove>): boolean => isOwnRaise(move) || isOwnAnte(move) || isOwnCallNone(move) || isOwnKeysNone(move);
/**
 * His call of two with one lying: the tick a stack of his change is let go (`nth`: its nth of the roll's stacks, 1
 * the lowest): from the tick after the two of the call are let go (`payGo`), the lowest first, the ticks between
 * them SAL_OWN_CALL_TWO.changeGapTicks or as many as his action has left (`lastTick`: its last tick), none after it.
 */
const callChangeGo = (payGo: number, lastTick: number, nth: number): number => {
  const more = ROLL_WORTH - SAL_OWN_CALL_TWO.stacks;
  const gap = more < 1 ? 0 : Math.max(0, Math.min(SAL_OWN_CALL_TWO.changeGapTicks, Math.floor((lastTick - (payGo + 1)) / more)));
  return Math.max(payGo, Math.min(lastTick, payGo + 1 + (nth - 1) * gap));
};

/** Whether a move is a piece of an own break of his that this file gives the steps of. */
export const isSalOwnRollMove = (move: Readonly<HandMove>): boolean =>
  move.seat === "Sal" && typeof move.ownBreak === "number" && move.ownBreak === move.first && finite(move.ownRoll) && (isOwnCall(move) || isOwnNoneLying(move) || isOwnRaiseLying(move) || isOwnKeysLying(move));

/** The ticks and the places of the exchange, the same from every piece of it. `out`: how far, and which way, his call's let go is from its grab. */
interface Plan {
  rollTouch: number;
  five: number;
  /** His call of two with one lying: the tick the two of the call are let go, the first whole step all six have gone a step of his carry out on (no later than `last`). */
  payGo: number;
  /** His action's last tick. */
  lastTick: number;
  liesTouch: number;
  last: number;
  overRoll: Vec3;
  /** Where the lowest of the six is (the stack that lies; before its touch, the place under the five). */
  lowest(tick: number): Vec3;
}

const planOf = (move: Readonly<HandMove>, out: Readonly<Vec3>, k: number, clip: string): Plan | null => {
  const measured = Object.prototype.hasOwnProperty.call(SAL_OWN_ROLL.clips, clip) ? SAL_OWN_ROLL.clips[clip] : undefined;
  if (!measured || !isSalOwnRollMove(move) || !isOwnCall(move) || !Number.isInteger(k) || !(k >= 1) || !finite(out)) return null;
  const a = move.actionSince;
  const until = typeof move.actionUntil === "number" ? move.actionUntil : null;
  if (until === null) return null;
  const roll = move.ownRoll as Vec3, lies = move.ownLieAt as Vec3;
  const overRoll: Vec3 = [roll[0], roll[1] + ROLL_HALF_HIGH + SAL_OWN_ROLL.overRollM, roll[2]];
  // Under the five where the roll lay: the place of a stack lying on the felt there (the five stand over it, the lowest a stack's height up).
  const atRoll: Vec3 = [roll[0], roll[1] - ROLL_HALF_HIGH + STACK_HIGH / 2, roll[2]];
  const perStep = PAY.carryPerTickM * k;
  const rollTouch = a + SAL_OWN_ROLL.rollStep * k;
  const five = rollTouch + k;
  const last = a + Math.floor((until - 1 - a) / k) * k;
  // The ticks of (from, to] on which what he carries goes on: all but those of a step his hand is turned on.
  const still = (tick: number): boolean => measured.still.includes(Math.ceil((tick - a) / k));
  const going = (from: number, to: number): number => {
    let n = 0;
    for (let t = from + 1; t <= to; t++) if (!still(t)) n++;
    return n;
  };
  const need = Math.max(1, Math.ceil(far(atRoll, lies) / perStep - 1e-9)) * k;
  let liesTouch = five, gone = 0;
  while (gone < need && liesTouch < last) {
    liesTouch++;
    if (!still(liesTouch)) gone++;
  }
  if (gone < need || liesTouch % k !== a % k || last - liesTouch < k) return null;
  let payGo = liesTouch + k;
  while (payGo < last && going(liesTouch, payGo) < k) payGo += k;
  const end: Vec3 = [lies[0] + out[0], lies[1] + out[1], lies[2] + out[2]];
  const way = far(lies, end);
  const lowest = (tick: number): Vec3 => {
    if (tick <= five) return atRoll;
    if (tick <= liesTouch) return lerp(atRoll, lies, going(five, tick) / need);
    return way > 1e-9 ? lerp(lies, end, Math.min(1, (PAY.carryPerTickM * going(liesTouch, Math.min(tick, last))) / way)) : lies;
  };
  return { rollTouch, five, payGo, lastTick: until - 1, liesTouch, last, overRoll, lowest };
};

/** How far, and which way, his performance's own let go is from its grab (`base`: its steps for a payment, ./handsteps.ts). */
const outOf = (base: Readonly<HandSteps>): Vec3 | null => {
  const grab = base.holdAt(base.touch), set = base.holdAt(base.letGo);
  return finite(grab) && finite(set) ? [set[0] - grab[0], set[1] - grab[1], set[2] - grab[2]] : null;
};

/** The ticks and the places of his raise out of his roll, the same from every piece of it. */
interface RaisePlan {
  rollTouch: number;
  five: number;
  /** The tick his change is let go, a step of his body toward his first pile's place. */
  drop: number;
  /** The tick the four are let go. */
  last: number;
  overRoll: Vec3;
  /** His first pile's place on the felt: where the table lays his change. */
  pile: Vec3;
  /** Where the lowest of the five is (the change; after its let go, the place under the four). */
  lowest(tick: number): Vec3;
}

const raisePlanOf = (move: Readonly<HandMove>, base: Readonly<HandSteps> | null, k: number, clip: string): RaisePlan | null => {
  const set = isOwnAnte(move) ? SAL_OWN_ANTE : isOwnCallNone(move) ? SAL_OWN_CALL_TWO : isOwnKeysNone(move) ? SAL_OWN_KEYS : SAL_OWN_RAISE;
  const measured = Object.prototype.hasOwnProperty.call(set.clips, clip) ? set.clips[clip] : undefined;
  const out = base ? outOf(base) : null;
  if (!measured || !out || !isSalOwnRollMove(move) || !isOwnNoneLying(move) || !Number.isInteger(k) || !(k >= 1)) return null;
  const a = move.actionSince;
  const until = typeof move.actionUntil === "number" ? move.actionUntil : null;
  if (until === null) return null;
  const roll = move.ownRoll as Vec3;
  const spot = pileSpots("Sal")[0];
  if (!spot) return null;
  const felt = roll[1] - ROLL_HALF_HIGH;
  const overRoll: Vec3 = [roll[0], roll[1] + ROLL_HALF_HIGH + SAL_OWN_ROLL.overRollM, roll[2]];
  const atRoll: Vec3 = [roll[0], felt + STACK_HIGH / 2, roll[2]];
  const pile: Vec3 = [spot.at[0], felt + STACK_HIGH / 2, spot.at[1]];
  const rollTouch = a + set.rollStep * k;
  const five = rollTouch + k;
  // The ticks of (from, to] on which what he carries goes on: all but those of a step his hand is turned on.
  const still = (tick: number): boolean => measured.still.includes(Math.ceil((tick - a) / k));
  const going = (from: number, to: number): number => {
    let n = 0;
    for (let t = from + 1; t <= to; t++) if (!still(t)) n++;
    return n;
  };
  const most = Math.min(a + measured.letGoBy * k, a + Math.floor((until - 1 - a) / k) * k);
  // One step of his body going on from `from`: the tick it ends on.
  const stepOn = (from: number): number => {
    let t = from, gone = 0;
    while (gone < k && t < most) {
      t++;
      if (!still(t)) gone++;
    }
    return gone === k && (t - a) % k === 0 ? t : NaN;
  };
  const drop = stepOn(five);
  const last = stepOn(drop);
  if (!Number.isFinite(drop) || !Number.isFinite(last)) return null;
  const perStep = PAY.carryPerTickM * k;
  const toPile = far(atRoll, pile), way = far([0, 0, 0], out);
  if (!(toPile > 1e-6) || !(way > 1e-6)) return null;
  const beside = lerp(atRoll, pile, Math.min(1, perStep / toPile));
  const end: Vec3 = [beside[0] + (out[0] / way) * perStep, beside[1] + (out[1] / way) * perStep, beside[2] + (out[2] / way) * perStep];
  const lowest = (tick: number): Vec3 => {
    if (tick <= five) return atRoll;
    if (tick <= drop) return lerp(atRoll, beside, going(five, tick) / k);
    return lerp(beside, end, going(drop, Math.min(tick, last)) / k);
  };
  return { rollTouch, five, drop, last, overRoll, pile, lowest };
};

const raiseStepsOf = (move: Readonly<HandMove>, base: Readonly<HandSteps> | null, k: number, clip: string): HandSteps | null => {
  const plan = raisePlanOf(move, base, k, clip);
  if (!plan) return null;
  if (move.thingKind === "roll") {
    if (move.kind !== "roll_in" || move.fromHand === true || move.nth !== 0 || move.of !== 1) return null;
    return { touch: plan.rollTouch, letGo: plan.five - 1, holdAt: (): Vec3 => plan.overRoll };
  }
  if (move.thingKind !== "stack" || move.fromHand !== true || !Number.isInteger(move.nth) || far(move.from, move.ownRoll as Vec3) > 1e-6) return null;
  if (isOwnAnte(move) || isOwnCallNone(move) || isOwnKeysNone(move)) {
    // HIS MATCH OF THE KEYS OF FOUR (SAL_OWN_KEYS): the same with four paid, the one of his change the lowest.
    // HIS ANTE (SAL_OWN_ANTE): the four of his change the lowest, in the order the table made them (the first made is
    // the ante's, `nth` 0 of the roll's); each for a pile's place of his; the one of the ante over them.
    // HIS CALL OF TWO WITH NONE LYING (SAL_OWN_CALL_TWO): the same with two paid, the three of his change the lowest.
    const worth = ROLL_WORTH;
    const paid = isOwnAnte(move) ? 1 : isOwnKeysNone(move) ? worth - 1 : SAL_OWN_CALL_TWO.stacks;
    if ((move.kind as string) === "change_out") {
      if (move.of !== worth || move.nth < paid || move.nth >= worth) return null;
      if (!pileSpots("Sal").some((sp) => Math.hypot(move.to[0] - sp.at[0], move.to[2] - sp.at[1]) <= (isOwnAnte(move) ? SAL_OWN_ANTE.pileNearM : isOwnKeysNone(move) ? SAL_OWN_KEYS.pileNearM : SAL_OWN_CALL_TWO.pileNearM))) return null;
      const upC = STACK_HIGH * (move.nth - paid);
      return {
        touch: plan.five,
        letGo: plan.drop,
        holdAt: (tick: number): Vec3 => {
          const p = plan.lowest(Math.min(tick, plan.drop));
          return [p[0], p[1] + upC, p[2]];
        },
      };
    }
    if (move.kind !== (isOwnAnte(move) ? "ante" : "call") || move.nth < 0 || move.nth >= paid || move.of !== paid) return null;
    const upA = STACK_HIGH * (worth - paid + move.nth);
    return {
      touch: plan.five,
      letGo: plan.last,
      holdAt: (tick: number): Vec3 => {
        const p = plan.lowest(tick);
        return [p[0], p[1] + upA, p[2]];
      },
    };
  }
  if ((move.kind as string) === "change_out") {
    // His change: the lowest of the five, let go a step toward his first pile's place, where the table lays it.
    if (Math.hypot(move.to[0] - plan.pile[0], move.to[2] - plan.pile[2]) > SAL_OWN_RAISE.pileNearM) return null;
    return { touch: plan.five, letGo: plan.drop, holdAt: (tick: number): Vec3 => plan.lowest(Math.min(tick, plan.drop)) };
  }
  if (move.kind !== "raise" || move.nth < 0 || move.nth >= move.of) return null;
  const up = STACK_HIGH * (move.nth + 1);
  return {
    touch: plan.five,
    letGo: plan.last,
    holdAt: (tick: number): Vec3 => {
      const p = plan.lowest(tick);
      return [p[0], p[1] + up, p[2]];
    },
  };
};

/** The ticks and the places of his raise with one lying (SAL_OWN_RAISE_LYING), the same from every piece of it. */
const raiseLyingPlanOf = (move: Readonly<HandMove>, base: Readonly<HandSteps> | null, k: number, clip: string): (Omit<Plan, "payGo" | "lastTick"> & { changeGo: number; farWay: boolean }) | null => {
  const measured = Object.prototype.hasOwnProperty.call(SAL_OWN_RAISE_LYING.clips, clip) ? SAL_OWN_RAISE_LYING.clips[clip] : undefined;
  const out = base ? outOf(base) : null;
  if (!measured || !out || !isSalOwnRollMove(move) || !isOwnRaiseLying(move) || !Number.isInteger(k) || !(k >= 1)) return null;
  const a = move.actionSince;
  const until = typeof move.actionUntil === "number" ? move.actionUntil : null;
  if (until === null) return null;
  const roll = move.ownRoll as Vec3, lies = move.ownLieAt as Vec3;
  const overRoll: Vec3 = [roll[0], roll[1] + ROLL_HALF_HIGH + SAL_OWN_ROLL.overRollM, roll[2]];
  // Under the five where the roll lay: the place of a stack lying on the felt there (the five stand over it).
  const atRoll: Vec3 = [roll[0], roll[1] - ROLL_HALF_HIGH + STACK_HIGH / 2, roll[2]];
  const perStep = PAY.carryPerTickM * k;
  const rollTouch = a + SAL_OWN_RAISE_LYING.rollStep * k;
  const five = rollTouch + k;
  // The ticks of (from, to] on which what he carries goes on: all but those of a step his hand is turned on.
  const still = (tick: number): boolean => measured.still.includes(Math.ceil((tick - a) / k));
  const going = (from: number, to: number): number => {
    let n = 0;
    for (let t = from + 1; t <= to; t++) if (!still(t)) n++;
    return n;
  };
  const most = Math.min(a + measured.letGoBy * k, a + Math.floor((until - 1 - a) / k) * k);
  // `steps` steps of his body going on from `from`: the tick they end on.
  const stepsOn = (from: number, steps: number): number => {
    let t = from, gone = 0;
    while (gone < steps * k && t < most) {
      t++;
      if (!still(t)) gone++;
    }
    return gone === steps * k && (t - a) % k === 0 ? t : NaN;
  };
  const toLies = far(atRoll, lies);
  const need = Math.max(1, Math.ceil(toLies / perStep - 1e-9));
  let liesTouch = stepsOn(five, need);
  let last = stepsOn(liesTouch, 1);
  // How much of the way to his stack that lies the five have gone on a tick of (five, liesTouch].
  let along = (tick: number): number => going(five, tick) / (need * k);
  let farWay = false;
  if (!Number.isFinite(liesTouch) || !Number.isFinite(last)) {
    // THE FAR WAY (SAL_OWN_RAISE_LYING.slowReachM): step by step from the five's, each its own length (a whole step
    // his carry's, a step his hand is turned on its `slow` or none), until they reach; one whole step is left for the
    // step out. Every step goes the same share of its length, so the last is not a stub.
    const lens: number[] = [];
    let sum = 0;
    let s = Math.round((five - a) / k);
    while (sum < toLies - 1e-9) {
      s++;
      if (a + s * k >= most) return null;
      const len = measured.still.includes(s) ? (Object.prototype.hasOwnProperty.call(measured.slow, s) ? measured.slow[s]! : 0) : perStep;
      lens.push(len);
      sum += len;
    }
    liesTouch = a + s * k;
    last = stepsOn(liesTouch, 1);
    along = (tick: number): number => {
      const i = Math.min(lens.length - 1, Math.max(0, Math.ceil((tick - five) / k) - 1));
      let gone = (lens[i]! * Math.min(k, Math.max(0, tick - five - i * k))) / k;
      for (let j = 0; j < i; j++) gone += lens[j]!;
      return gone / sum;
    };
    farWay = true;
  }
  const way = far([0, 0, 0], out);
  if (!Number.isFinite(liesTouch) || !Number.isFinite(last) || !(way > 1e-6)) return null;
  const end: Vec3 = [lies[0] + (out[0] / way) * perStep, lies[1] + (out[1] / way) * perStep, lies[2] + (out[2] / way) * perStep];
  const lowest = (tick: number): Vec3 => {
    if (tick <= five) return atRoll;
    if (tick <= liesTouch) return lerp(atRoll, lies, along(tick));
    return lerp(lies, end, going(liesTouch, Math.min(tick, last)) / k);
  };
  const changeGo = last + measured.changeAfter * k;
  if (changeGo > a + Math.floor((until - 1 - a) / k) * k) return null;
  return { rollTouch, five, liesTouch, last, overRoll, lowest, changeGo, farWay };
};

const raiseLyingStepsOf = (move: Readonly<HandMove>, base: Readonly<HandSteps> | null, k: number, clip: string): HandSteps | null => {
  const plan = raiseLyingPlanOf(move, base, k, clip);
  if (!plan) return null;
  if (move.thingKind === "roll") {
    if (move.kind !== "roll_in" || move.fromHand === true || move.nth !== 0 || move.of !== 1) return null;
    return { touch: plan.rollTouch, letGo: plan.five - 1, holdAt: (): Vec3 => plan.overRoll };
  }
  if (move.thingKind !== "stack" || !Number.isInteger(move.nth) || !Number.isInteger(move.of)) return null;
  if (move.fromHand !== true) {
    // His stack that lies: where the table's mark says it lay, and the lowest of the six.
    if (move.kind !== "raise" || move.nth !== 0 || far(move.from, move.ownLieAt as Vec3) > 1e-6) return null;
    return { touch: plan.liesTouch, letGo: plan.last, holdAt: plan.lowest };
  }
  if (far(move.from, move.ownRoll as Vec3) > 1e-6) return null;
  // Its place over the lowest, in stacks: the raise's out of the roll by their nth (the table has his stack that
  // lies its nth 0); his change over them, by its nth of the roll's stacks (the table counts the raise's first).
  let over: number;
  let letGo = plan.last;
  if ((move.kind as string) === "change_out") {
    if (move.of !== rollWorth() || move.nth < 1 || move.nth >= move.of) return null;
    over = move.nth + 1;
    // The highest of his change stands in his fingers one step longer (`changeAfter`); one under it goes with the four.
    if (move.nth === move.of - 1) letGo = plan.changeGo;
    // THE FAR WAY: the lower of his change a tick after the four (`farLowerAfterTicks`), his hand still at the place.
    else if (plan.farWay) letGo = Math.min(plan.changeGo, plan.last + SAL_OWN_RAISE_LYING.farLowerAfterTicks);
  } else if (move.kind === "raise") {
    if (move.nth < 1 || move.nth >= move.of || move.of - 1 >= rollWorth()) return null;
    over = move.nth;
  } else return null;
  const up = STACK_HIGH * over;
  return {
    touch: plan.five,
    letGo,
    holdAt: (tick: number): Vec3 => {
      const p = plan.lowest(tick);
      return [p[0], p[1] + up, p[2]];
    },
  };
};

/** The ticks and the places of his match of five, the same from every piece of it. */
interface KeysFivePlan {
  liesTouch: number;
  liesGo: number;
  rollTouch: number;
  five: number;
  /** The tick his change is let go, a step of his body toward the middle of his two piles. */
  drop: number;
  /** The tick the one of the match is let go, and the last his hand is asked for. */
  last: number;
  overRoll: Vec3;
  /** Where the ends of his fingers are asked to be on a whole step of his body. */
  hand(step: number): Vec3;
  /** Where the lowest of the five is (the lowest of his change; after its let go, the place under the one). */
  lowest(tick: number): Vec3;
}
const keysFivePlanOf = (move: Readonly<HandMove>, base: Readonly<HandSteps> | null, k: number, clip: string): KeysFivePlan | null => {
  const measured = Object.prototype.hasOwnProperty.call(SAL_OWN_KEYS.clips, clip) ? SAL_OWN_KEYS.clips[clip] : undefined;
  const out = base ? outOf(base) : null;
  const piles = feltPiles();
  if (!measured || !out || !piles || !isSalOwnRollMove(move) || !isOwnKeysLying(move) || !Number.isInteger(k) || !(k >= 1)) return null;
  const lie = move.ownLieAt as Vec3;
  if (!nearPile(lie, piles[0]) && !nearPile(lie, piles[1])) return null;
  const a = move.actionSince;
  const until = typeof move.actionUntil === "number" ? move.actionUntil : null;
  if (until === null) return null;
  const liesTouch = a + SAL_OWN_KEYS.liesStep * k;
  const liesGo = liesTouch + k - 1;
  const rollTouch = a + SAL_OWN_KEYS.rollStepFive * k;
  const five = rollTouch + k;
  const most = Math.min(a + measured.letGoBy * k, a + Math.floor((until - 1 - a) / k) * k);
  // The end of the next step of his body from `from` on which what he carries goes on (none on a step his hand is turned on).
  const stepOn = (from: number): number => {
    let t = from + k;
    while (measured.still.includes(Math.round((t - a) / k)) && t <= most) t += k;
    return t;
  };
  const drop = stepOn(five), last = stepOn(drop);
  if (!(rollTouch > liesGo) || (five - a) % k !== 0 || last > most) return null;
  const roll = move.ownRoll as Vec3;
  const felt = roll[1] - ROLL_HALF_HIGH;
  const mid: Vec3 = [(piles[0][0] + piles[1][0]) / 2, felt + STACK_HIGH / 2, (piles[0][1] + piles[1][1]) / 2];
  const overRoll: Vec3 = [roll[0], roll[1] + ROLL_HALF_HIGH + SAL_OWN_ROLL.overRollM, roll[2]];
  // Over his four that lie: the middle of his two piles, by the upper of the two on each.
  const overLies: Vec3 = [mid[0], felt + STACK_HIGH * 1.5 + PAY.cupM - SAL_OWN_KEYS.liesGripDownM, mid[2]];
  const atRoll: Vec3 = [roll[0], felt + STACK_HIGH / 2, roll[2]];
  const perStep = PAY.carryPerTickM * k;
  const toMid = far(atRoll, mid), way = far([0, 0, 0], out);
  if (!(toMid > 1e-6) || !(way > 1e-6)) return null;
  const beside = lerp(atRoll, mid, Math.min(1, (SAL_OWN_KEYS.towardPilesPerTickM * k) / toMid));
  const end: Vec3 = [beside[0] + (out[0] / way) * perStep, beside[1] + (out[1] / way) * perStep, beside[2] + (out[2] / way) * perStep];
  const lowest = (tick: number): Vec3 => {
    if (tick <= drop - k) return atRoll;
    if (tick <= drop) return lerp(atRoll, beside, (tick - (drop - k)) / k);
    if (tick <= last - k) return beside;
    return lerp(beside, end, (Math.min(tick, last) - (last - k)) / k);
  };
  const up = STACK_HIGH * (ROLL_WORTH - 1) + PAY.cupM - SAL_OWN_KEYS.gripDownM;
  const hand = (step: number): Vec3 => {
    if (step <= liesGo) return overLies;
    if (step < rollTouch) {
      // His hand's way from his four to the roll: `liesFirstShare` of it on the first step, the rest evenly.
      const u = (step - liesTouch) / (rollTouch - liesTouch), f1 = SAL_OWN_KEYS.liesFirstShare;
      const first = k / (rollTouch - liesTouch);
      return lerp(overLies, overRoll, u <= first ? (u / first) * f1 : f1 + ((u - first) / (1 - first)) * (1 - f1));
    }
    if (step < five) return overRoll;
    const p = lowest(step);
    return [p[0], p[1] + up, p[2]];
  };
  return { liesTouch, liesGo, rollTouch, five, drop, last, overRoll, hand, lowest };
};
/** His hand's plan by the steps given for one of his four that lie (`salOwnRollHand` reads it off the steps ./pay.ts hands it). */
const KEYS_FIVE_HAND = new WeakMap<object, { plan: KeysFivePlan; mid: readonly [number, number] }>();
const keysFiveStepsOf = (move: Readonly<HandMove>, base: Readonly<HandSteps> | null, k: number, clip: string): HandSteps | null => {
  const plan = keysFivePlanOf(move, base, k, clip);
  if (!plan) return null;
  if (move.thingKind === "roll") {
    if (move.kind !== "roll_in" || move.fromHand === true || move.nth !== 0 || move.of !== 1) return null;
    return { touch: plan.rollTouch, letGo: plan.five - 1, holdAt: (): Vec3 => plan.overRoll };
  }
  if (move.thingKind !== "stack" || !Number.isInteger(move.nth) || !Number.isInteger(move.of)) return null;
  if ((move.kind as string) === "change_out") {
    // His change: the lowest four of the five, by its nth of the roll's stacks (the first made is the match's, `nth` 0), each for a pile's place of his.
    if (move.fromHand !== true || move.of !== ROLL_WORTH || move.nth < 1 || move.nth >= move.of || far(move.from, move.ownRoll as Vec3) > 1e-6) return null;
    if (!pileSpots("Sal").some((sp) => Math.hypot(move.to[0] - sp.at[0], move.to[2] - sp.at[1]) <= SAL_OWN_KEYS.pileNearM)) return null;
    const upC = STACK_HIGH * (move.nth - 1);
    return {
      touch: plan.five,
      letGo: plan.drop,
      holdAt: (tick: number): Vec3 => {
        const p = plan.lowest(Math.min(tick, plan.drop));
        return [p[0], p[1] + upC, p[2]];
      },
    };
  }
  if (move.kind !== "call" || move.of !== ROLL_WORTH) return null;
  if (move.fromHand === true) {
    // The one of the match out of the roll: the last of the five the table counts, the highest in his hand.
    if (move.nth !== move.of - 1 || far(move.from, move.ownRoll as Vec3) > 1e-6) return null;
    const upA = STACK_HIGH * (ROLL_WORTH - 1);
    return {
      touch: plan.five,
      letGo: plan.last,
      holdAt: (tick: number): Vec3 => {
        const p = plan.lowest(tick);
        return [p[0], p[1] + upA, p[2]];
      },
    };
  }
  // One of his four that lie: on one of his first two piles, his hand's for the step his fingers are on them, where it lay.
  const piles = feltPiles();
  if (move.nth < 0 || move.nth >= move.of - 1 || !piles || (!nearPile(move.from, piles[0]) && !nearPile(move.from, piles[1]))) return null;
  const from: Vec3 = [move.from[0], move.from[1], move.from[2]];
  const steps: HandSteps = { touch: plan.liesTouch, letGo: plan.liesGo, holdAt: (): Vec3 => from };
  KEYS_FIVE_HAND.set(steps, { plan, mid: [(piles[0][0] + piles[1][0]) / 2, (piles[0][1] + piles[1][1]) / 2] });
  return steps;
};

/**
 * The steps of his hand for a piece of his own break, or null: `base` is his performance's own steps for a payment
 * (its grab and its let go, ./handsteps.ts), `k` the ticks of a step of his body, `clip` the name of the
 * performance his body plays (SAL_OWN_ROLL.clips). The hold said is the piece's own
 * place (the roll's: the place over its top, where it does not move from).
 */
export const salOwnRollStepsOf = (move: Readonly<HandMove>, base: Readonly<HandSteps> | null, k: number, clip: string): HandSteps | null => {
  if (isOwnNoneLying(move)) return raiseStepsOf(move, base, k, clip);
  if (isOwnRaiseLying(move)) return raiseLyingStepsOf(move, base, k, clip);
  if (isOwnKeysLying(move)) return keysFiveStepsOf(move, base, k, clip);
  const out = base ? outOf(base) : null;
  const plan = out ? planOf(move, out, k, clip) : null;
  if (!plan) return null;
  if (move.thingKind === "roll") {
    if (move.kind !== "roll_in" || move.fromHand === true || move.nth !== 0 || move.of !== 1) return null;
    return { touch: plan.rollTouch, letGo: plan.five - 1, holdAt: (): Vec3 => plan.overRoll };
  }
  if (move.thingKind !== "stack" || !Number.isInteger(move.nth) || !Number.isInteger(move.of)) return null;
  // HIS CALL OF TWO WITH ONE LYING (SAL_OWN_CALL_TWO): the six carried no further than the step the two are let go on.
  const two = (move.kind as string) === "change_out" || move.of === SAL_OWN_CALL_TWO.stacks;
  const lowest = two ? (tick: number): Vec3 => plan.lowest(Math.min(tick, plan.payGo)) : plan.lowest;
  const letGo = two ? plan.payGo : plan.last;
  if ((move.kind as string) === "change_out") {
    // His change: over the one of the call, by its nth of the roll's stacks (the first made is the call's, `nth` 0),
    // each for a pile's place of his; let go after the two, the lowest first. (A stack of change on a call of his
    // with one lying is of no other shape: his call of the roll's five has no change.)
    if (move.fromHand !== true || move.of !== ROLL_WORTH || move.nth < 1 || move.nth >= move.of || far(move.from, move.ownRoll as Vec3) > 1e-6) return null;
    if (!pileSpots("Sal").some((sp) => Math.hypot(move.to[0] - sp.at[0], move.to[2] - sp.at[1]) <= SAL_OWN_CALL_TWO.pileNearM)) return null;
    const upC = STACK_HIGH * (move.nth + 1);
    return {
      touch: plan.five,
      letGo: callChangeGo(plan.payGo, plan.lastTick, move.nth),
      holdAt: (tick: number): Vec3 => {
        const p = lowest(tick);
        // (From the tick after the two are let go his change stands `changeClearM` higher in his fingers: clear of the one going out from under it.)
        return [p[0], p[1] + upC + (tick > plan.payGo ? SAL_OWN_CALL_TWO.changeClearM : 0), p[2]];
      },
    };
  }
  if (move.kind !== "call") return null;
  // The roll's five (`of` 6) or, of his call of two, the one out of the roll (`of` 2): no other size has a way.
  if (move.of !== ROLL_WORTH + 1 && move.of !== SAL_OWN_CALL_TWO.stacks) return null;
  if (move.fromHand === true) {
    if (move.nth < 1 || move.nth >= move.of) return null;
    const up = STACK_HIGH * move.nth;
    return {
      touch: plan.five,
      letGo,
      holdAt: (tick: number): Vec3 => {
        const p = lowest(tick);
        return [p[0], p[1] + up, p[2]];
      },
    };
  }
  // The stack that lies: where the table's mark says it lay, and the lowest of the six.
  if (move.nth !== 0 || far(move.from, move.ownLieAt as Vec3) > 1e-6) return null;
  return { touch: plan.liesTouch, letGo, holdAt: lowest };
};

/**
 * THE DRAWER'S HALF (./pay.ts, `payHoldAt`): where the ends of his fingers are asked to be through an own break of
 * his, from the steps his giver gave for its stack that lies (`steps`), or null for every other move. `since`: the
 * tick his fingers are on the roll.
 */
export const salOwnRollHand = (move: Readonly<HandMove>, steps: Readonly<HandSteps>, k: number): { since: number; at(tick: number): Vec3; until?: number } | null => {
  if (!isSalOwnRollMove(move) || move.thingKind !== "stack" || !(k >= 1)) return null;
  const roll = move.ownRoll as Vec3;
  if (isOwnNoneLying(move)) {
    // His raise (his ante) with none lying: from the steps of a stack of the push out of his hand (./pay.ts gives the lowest).
    if (move.fromHand !== true || move.kind !== (isOwnAnte(move) ? "ante" : isOwnCallNone(move) || isOwnKeysNone(move) ? "call" : "raise")) return null;
    const top: Vec3 = [roll[0], roll[1] + ROLL_HALF_HIGH + SAL_OWN_ROLL.overRollM, roll[2]];
    const over = STACK_HIGH * (move.of - 1 - move.nth) + PAY.cupM - (isOwnAnte(move) ? SAL_OWN_ANTE.gripDownM : isOwnCallNone(move) ? SAL_OWN_CALL_TWO.gripDownM : isOwnKeysNone(move) ? SAL_OWN_KEYS.gripDownM : SAL_OWN_RAISE.gripDownM);
    return {
      since: steps.touch - k,
      // His match of four: his hand is kept where the four were let go for `fourAfterGoSteps` more (SAL_OWN_KEYS).
      ...(isOwnKeysNone(move) ? { until: steps.letGo + SAL_OWN_KEYS.fourAfterGoSteps * k } : {}),
      at: (tick: number): Vec3 => {
        if (tick < steps.touch) return top;
        const p = steps.holdAt(tick);
        return [p[0], p[1] + over, p[2]];
      },
    };
  }
  if (isOwnRaiseLying(move)) {
    // His raise with one lying: from the steps of his stack that lies, the highest of the six a roll's worth over it.
    if (move.fromHand === true || move.kind !== "raise") return null;
    const sinceL = move.actionSince + SAL_OWN_RAISE_LYING.rollStep * k;
    const fiveL = sinceL + k;
    if (!(steps.touch > fiveL)) return null;
    const topL: Vec3 = [roll[0], roll[1] + ROLL_HALF_HIGH + SAL_OWN_ROLL.overRollM, roll[2]];
    const upL = STACK_HIGH * rollWorth() + PAY.cupM - SAL_OWN_RAISE_LYING.gripDownM;
    // THE FAR WAY (the same asking as the plan's): his hand is kept at the place past this stack's let go.
    const farL = far([roll[0], roll[1] - ROLL_HALF_HIGH + STACK_HIGH / 2, roll[2]], move.ownLieAt as Vec3) > nearReachM(k) + 1e-9;
    return {
      since: sinceL,
      ...(farL ? { until: steps.letGo + SAL_OWN_RAISE_LYING.farHandSteps * k } : {}),
      at: (tick: number): Vec3 => {
        if (tick < fiveL) return topL;
        const p = steps.holdAt(tick);
        return [p[0], p[1] + upL, p[2]];
      },
    };
  }
  if (isOwnKeysLying(move)) {
    // His match of five (SAL_OWN_KEYS): from the steps of one of his four that lie. ./pay.ts moves the place said by
    // how far the middle of the four lies from this one (its stacks of one payment from more than one pile), so the
    // place said here is that much the other way.
    const hand = KEYS_FIVE_HAND.get(steps);
    if (!hand || move.fromHand === true || move.kind !== "call") return null;
    const bx = hand.mid[0] - move.from[0], bz = hand.mid[1] - move.from[2];
    return {
      since: hand.plan.liesTouch,
      until: hand.plan.last,
      at: (tick: number): Vec3 => {
        const p = hand.plan.hand(tick);
        return [p[0] - bx, p[1], p[2] - bz];
      },
    };
  }
  if (move.fromHand === true) return null;
  const since = move.actionSince + SAL_OWN_ROLL.rollStep * k;
  const five = since + k;
  if (!(steps.touch > five)) return null;
  const overRoll: Vec3 = [roll[0], roll[1] + ROLL_HALF_HIGH + SAL_OWN_ROLL.overRollM, roll[2]];
  // The highest of the six a roll's worth over this stack: the roll's five, or the one of his call of two and his change over it.
  if (move.of !== ROLL_WORTH + 1 && move.of !== SAL_OWN_CALL_TWO.stacks) return null;
  const two = move.of === SAL_OWN_CALL_TWO.stacks;
  const up = STACK_HIGH * ROLL_WORTH + PAY.cupM - (two ? SAL_OWN_CALL_TWO.gripDownM : SAL_OWN_ROLL.gripDownM);
  // His call of two: his hand is kept at the place while the last of his change stands in his fingers, past this stack's let go.
  const until = two && typeof move.actionUntil === "number" ? callChangeGo(steps.letGo, move.actionUntil - 1, ROLL_WORTH - 1) : null;
  // His call of two: his fingers come down on the half of his stack that lies nearer the roll (SAL_OWN_CALL_TWO.lyingTowardRollM),
  // further that way by each step of the carry from where the roll lay; the stacks go as they did.
  const lie = move.ownLieAt as Vec3;
  const fx = roll[0] - lie[0], fz = roll[2] - lie[2], fl = Math.hypot(fx, fz);
  const toward = two && fl > 1e-9 ? SAL_OWN_CALL_TWO.lyingTowardRollM / fl : 0;
  return {
    since,
    ...(until !== null ? { until } : {}),
    at: (tick: number): Vec3 => {
      if (tick < five) return overRoll;
      const p = steps.holdAt(tick);
      const w = toward * (steps.touch > five ? Math.min(1, Math.max(0, (tick - five) / (steps.touch - five))) : 1);
      return [p[0] + fx * w, p[1] + up, p[2] + fz * w];
    },
  };
};
