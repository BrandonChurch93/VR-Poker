// SAL'S MONEY ON ITS WAY (the lead's B2905 (A), B2926 (1); Dec 7, 2026).
//
// His right hand is kept out of his money by two rules: the lift over the money's top in his stacks' place
// (man.ts, `liftBlendClearance`, by `moneyTopInSalsPlace`) and the clear of his forearm, cuff and hand out of each
// standing stack's box (sip.ts, `clearRightStandingProps`, B1344 (3)). Both read the world's things on the tick
// drawn, and a thing of the world stands or it does not: on the tick a stack landed the clear met it whole
// (MEASURED 17.61, 8.50 and 68.55 mm of his right hold in one tick: seed 2 tick 28,701, seed 1987 ticks 104,195
// and 104,207), and on the tick money left his place the lift let go whole (42.29 mm at seed 3 tick 57,555,
// 33.69 mm at seed 1987 tick 80,255; and 4 to 6 mm for one stack's height on 4, 37 and 23 ticks of seeds 2,
// 1987 and 3).
//
// The rule: a stack or roll of his is read FROM THE TICK ITS PATH BEGINS, AT THE PLACE IT WILL STAND, by a share
// that goes evenly from 0 to 1 over the path's ticks, so his hand has given way before the stack lands; and money
// that leaves his place is read where it stood by a share that goes evenly from 1 to 0 over its path's ticks, so
// the hold comes down over those ticks and not on the first.
//
// A closed form of the world's things and the tick: nothing is kept between two drawings. The place a thing will
// stand is the table's own (`pathAt` at the path's end), with the things that land before it laid first, as the
// table lays them (a stack lands on the stacks under its place).
import type { Quat, Thing, Vec3 } from "../../../core/world";
import type { World } from "../../../core/world";
import { pathAt, pathEnd } from "../../table/cards";
import { drawnOnMove } from "../../table/onmove";

/** His stacks' place on the table, in the room (man.ts, `moneyTopInSalsPlace` and `liftBlendClearance` read the same box). */
export const SALS_PLACE = { x0: -0.45, x1: -0.04, z0: -0.46, z1: -0.12 } as const;
const inPlace = (x: number, z: number): boolean => x >= SALS_PLACE.x0 && x <= SALS_PLACE.x1 && z >= SALS_PLACE.z0 && z <= SALS_PLACE.z1;
const isMoney = (kind: string): boolean => kind === "stack" || kind === "roll" || kind === "bill";
/** What `moneyTopInSalsPlace` keeps over a thing's middle, metres. */
export const moneyTopOver = (kind: string): number => (kind === "roll" ? 0.052 : 0.032);

/** A thing of his money on a way to or from his place, as it is read on a tick. */
export interface MoneyOnWay {
  id: string;
  kind: string;
  /** Where it will stand (coming) or where it stood (leaving), and how it is turned there. */
  p: Vec3;
  q: Quat;
  /** How much of it is read, 0 to 1: coming 0 at the tick its path begins and 1 at its end; leaving 1 and 0. */
  share: number;
  coming: boolean;
  /** The first and the last tick of its path. */
  t0: number;
  end: number;
}

const num = (v: unknown): number => (typeof v === "number" ? v : Number.NaN);
/**
 * A STACK OUT OF HIS HAND OF A ROLL OF HIS OWN HE BROKE FOR A PUSH (./ownroll.ts; the lead's B9635, Dec 16, 2026:
 * "the one narrowly guarded own-break exclusion ... Preserve holds and real moved stacks"). The table makes it in
 * the world where the roll lay, which is in his place, and its world way to the pot begins on a tick of its own; it
 * STOOD nowhere (the table draws it in his hand from his hand's touch), so it does not leave his place and is not
 * read where its way begins. The roll, and a stack of his that lay (not out of his hand), are read as they were.
 * MEASURED before (tests/scene.sal.body-wholestep, night.first seed 1987, his call since 61364 on 89ca93237e): his
 * right hold 5.63 mm in the off-step tick 61373 (the bar 5), on which a fifth such stack began its way.
 */
const outOfHisOwnRoll = (t: Readonly<Thing>): boolean =>
  t.kind === "stack" && t.data.mvSeat === "Sal" && t.data.mvFromHand === true && typeof t.data.mvOwn === "number";
const NONE: readonly MoneyOnWay[] = [];

/**
 * The money on a way to or from his place at `tick`. Empty (the same array) with none: the caller then draws as
 * the code stood, to the last bit. A leaving thing is read from the tick the world takes it off the table
 * (`where` no longer "table"; until then it stands and is read as standing).
 */
export const moneyOnWay = (list: readonly Thing[] | undefined, tick: number): readonly MoneyOnWay[] => {
  if (!list) return NONE;
  let coming: Thing[] | null = null;
  let out: MoneyOnWay[] | null = null;
  for (let i = 0; i < list.length; i++) {
    const t = list[i];
    if (!t || !t.data || t.data.path !== true || t.heldBy !== null || !isMoney(t.kind)) continue;
    const t0 = num(t.data.pathT0);
    const end = pathEnd(t);
    if (!(end > t0) || tick < t0 || tick > end) continue;
    if (inPlace(num(t.data.toX), num(t.data.toZ)) && t.data.pathThen !== "away") (coming ??= []).push(t);
    else if (outOfHisOwnRoll(t)) continue;
    else if (t.where !== "table" && inPlace(num(t.data.fromX), num(t.data.fromZ)) && Number.isFinite(num(t.data.fromY))) {
      const yaw = t.kind === "roll" ? 0 : Number.isFinite(num(t.data.fromYaw)) ? num(t.data.fromYaw) : 0;
      (out ??= []).push({
        id: t.id,
        kind: t.kind,
        p: [num(t.data.fromX), num(t.data.fromY), num(t.data.fromZ)],
        q: [0, Math.sin(yaw / 2), 0, Math.cos(yaw / 2)],
        share: 1 - (tick - t0) / (end - t0),
        coming: false,
        t0,
        end,
      });
    }
  }
  if (coming) {
    // Laid in the order they land: each lands on what lies under its place then.
    coming.sort((a, b) => pathEnd(a) - pathEnd(b));
    const laid = list.slice();
    for (const t of coming) {
      const end = pathEnd(t);
      const at = pathAt(laid, t, end);
      if (!Number.isFinite(at.p[0]) || !Number.isFinite(at.p[1]) || !Number.isFinite(at.p[2])) continue;
      const t0 = num(t.data.pathT0);
      (out ??= []).push({ id: t.id, kind: t.kind, p: at.p, q: at.q, share: (tick - t0) / (end - t0), coming: true, t0, end });
      const k = laid.indexOf(t);
      if (k >= 0) laid[k] = { ...t, p: at.p, q: at.q, where: "table", data: { ...t.data, path: false } };
    }
  }
  return out ?? NONE;
};

/**
 * A STACK OF HIS THAT LEAVES FROM ANYWHERE ELSE ON THE TABLE (the lead's B8075, Dec 15, 2026). The clear reads a
 * stack of his wherever it stands (sip.ts: `stack.Sal.*`), so also in the pot's heap, where his right arm is while
 * he pushes or pulls the pot. Since the dealer pushes on `pot_pushed` (B8045) the heap's pieces leave one by one
 * UNDER his arm, each on a tick of its own, and a piece that left was read no longer on that tick: the clear let
 * his arm go whole between two steps of his body (MEASURED night.first seed 1987, "push the pot" since 63,292:
 * his right hold 66.03 mm and his right elbow 265.44 mm in the one tick 63,350, on which stack.Sal.9 left the
 * heap; 51.07 and 248.47 mm at 63,383, stack.Sal.14). The same rule as for money that leaves his place, above:
 * it is read where it stood by a share that goes evenly from 1 to 0 over its path's ticks. For the CLEAR alone:
 * the lift over the top of the money in his place does not read it (it is not in his place), and `moneyOnWay`
 * is as it was.
 */
export const hisStacksLeavingElsewhere = (list: readonly Thing[] | undefined, tick: number): readonly MoneyOnWay[] => {
  if (!list) return NONE;
  let out: MoneyOnWay[] | null = null;
  for (let i = 0; i < list.length; i++) {
    const t = list[i];
    if (!t || t.kind !== "stack" || t.where === "table" || !t.data || t.data.path !== true || t.heldBy !== null || !t.id.startsWith("stack.Sal.")) continue;
    // The pot's pieces alone (the table's `mvKind`): they stood on the table where they leave from. A stack of
    // his that comes out of his hand (his top-up: `fromX`, `fromZ` are his chest's) stood nowhere and is not read.
    if (t.data.mvKind !== "pot") continue;
    const t0 = num(t.data.pathT0);
    const end = pathEnd(t);
    if (!(end > t0) || tick < t0 || tick > end) continue;
    const fx = num(t.data.fromX), fy = num(t.data.fromY), fz = num(t.data.fromZ);
    // From his place: `moneyOnWay` reads it already (and one coming to his place is read where it will stand).
    if (!Number.isFinite(fx) || !Number.isFinite(fy) || !Number.isFinite(fz) || inPlace(fx, fz)) continue;
    const yaw = Number.isFinite(num(t.data.fromYaw)) ? num(t.data.fromYaw) : 0;
    (out ??= []).push({ id: t.id, kind: t.kind, p: [fx, fy, fz], q: [0, Math.sin(yaw / 2), 0, Math.cos(yaw / 2)], share: 1 - (tick - t0) / (end - t0), coming: false, t0, end });
  }
  return out ?? NONE;
};

/**
 * THE TICKS AFTER A WAY'S FIRST ON WHICH THE WORLD SHOWS THE THING OFF THE TABLE (the lead's B8075). The table
 * takes a thing on a way off the table on the first of its steps after `pathT0` (src/scenes/table/cards.ts:
 * `tick > pathT0`), and the world drawn on a tick is the world after that tick's step: a thing that leaves stands
 * (`where` "table", at its place) on the ticks up to `pathT0 + 1` and is on its way from `pathT0 + 2`.
 * tests/men.salholdstands holds this number against a night.
 */
export const OFF_TABLE_AFTER = 2;

/**
 * A LEAVING THING THE WORLD STILL HAD STANDING ON HIS BODY'S LAST WHOLE STEP (B8075). The clear's answer for a
 * thing that stands and for the same thing on a way by a share of 1 are not one answer to the last bit (the
 * standing things are asked together, a thing on a way after them), so a thing that the world takes off the
 * table between two whole steps of his body moved his arm on that tick (MEASURED night.first seed 1987, "call"
 * since 61,792: stack.Sal.1, `pathT0` 61,807, off the table on 61,809, one tick after his whole step 61,808: his
 * right hold 23.78 mm and his right elbow 15.62 mm in that one tick). Such a thing is read as standing, where
 * it stood, until his next whole step: his arm then answers its leaving on a whole step of his body.
 */
export const stoodOnLastStep = (m: MoneyOnWay, last: number): boolean => !m.coming && last < m.t0 + OFF_TABLE_AFTER;

/**
 * A STACK COMING TO HIS PLACE THAT THE TABLE DRAWS LANDED THERE BEFORE THE WORLD HAS IT THERE (B8075). A stack he
 * pulls in is drawn by his hand's steps (src/scenes/table/onmove.ts, `drawnOnMove`: it stands, rides his hand,
 * goes, and is drawn landed), and since the dealer pushes on `pot_pushed` the world's own way for it BEGINS about
 * where the drawn one ends (MEASURED night.first seed 3, "pull in the pot" since 23,424: stack.You.8 is drawn
 * landed in his place from tick 23,484; the world's way for it is 23,483 to 23,513). His arm read the world's way,
 * so it stood in a stack drawn landed (2.81 mm deep at 23,488, 3.00 mm in stack.Vince.34 at 82,212; bar 2 mm).
 * Such a stack is read as standing where it is drawn, from his body's whole step BEFORE the tick `ahead` it is
 * drawn landed on (the caller asks for his next whole step), until the world has it at rest. With no hand's steps
 * registered (no giver: the table draws as the world has it) there is none, and all is as it was.
 * A closed form of the world's things and the tick asked.
 */
export const comingDrawnLanded = (world: Readonly<World> | null | undefined, ahead: number): readonly MoneyOnWay[] => {
  const list = world?.things?.list;
  if (!list) return NONE;
  let out: MoneyOnWay[] | null = null;
  for (let i = 0; i < list.length; i++) {
    const t = list[i];
    if (!t || t.kind !== "stack" || !t.data || t.data.path !== true || t.heldBy !== null || t.data.mvSeat !== "Sal") continue;
    if (!inPlace(num(t.data.toX), num(t.data.toZ)) || t.data.pathThen === "away") continue;
    const dr = drawnOnMove(world, t, ahead);
    if (!dr || dr.hidden || dr.part !== "landed" || !inPlace(dr.p[0], dr.p[2])) continue;
    (out ??= []).push({ id: t.id, kind: t.kind, p: [dr.p[0], dr.p[1], dr.p[2]], q: [dr.q[0], dr.q[1], dr.q[2], dr.q[3]], share: 1, coming: true, t0: num(t.data.pathT0), end: pathEnd(t) });
  }
  return out ?? NONE;
};

/**
 * A WAY'S SHARE AS HIS BODY STEPS (the lead's B3224 (2), B3246 (2); Dec 7, 2026). The clear swivels his right
 * elbow by a thing's share, and a share that goes on every tick moves his elbow on every tick (MEASURED 5.70,
 * 11.03 and 12.56 mm in one off-step tick, seeds 2, 1987 and 3: the swivel's change, the lift 0 to 0.5 mm of it).
 * His body does not move between its whole steps (B2864), so the clear reads the share as it stood on his body's
 * last whole step, and so that his arm has given way BEFORE the thing lands it reads the way as done on his last
 * whole step at or before the way's end: 0 until his first whole step after the way begins, 1 from his last
 * whole step at or before its end, evenly between (a leaving thing: 1 down to 0). It changes on his whole steps
 * alone. `last`: his body's last whole step at or before the tick drawn; `lastOfEnd`: the same for the way's
 * end. A way with no whole step of his after its first tick is read by the tick, as before.
 * A closed form of the way and the two ticks: nothing is kept between two drawings.
 */
export const moneyShareByStep = (m: MoneyOnWay, last: number, lastOfEnd: number): number => {
  if (!(lastOfEnd > m.t0)) return m.share;
  const done = Math.min(1, Math.max(0, (last - m.t0) / (lastOfEnd - m.t0)));
  return m.coming ? done : 1 - done;
};

/**
 * The top the lift reads: the standing money's top (`standing`, `moneyTopInSalsPlace`; 0 with none), or higher the
 * top of a thing on its way: one that LEFT laid by its share over what stands (over the felt, `feltY`, with
 * nothing standing), so that it lets the top down by its own height over its path's ticks; one COMING laid by
 * its share over the felt, so that it raises the top once its share of its whole height passes what stands.
 * B5529 (1), Dec 9, 2026 (on scratch): a thing coming was laid over what stands as well. The base then changed
 * in one tick where the first of several stacks on a way came to stand, and each higher one was laid by its
 * share over the new base: the top went 6.00 mm in one tick (seed 1987, tick 81,789: 35.00 to 41.00 mm, where
 * it had gone 1.17 mm a tick) and his right hold with it (tests/scene.sal.money-top-landing;
 * tests/scene.sal.body-wholestep, the money's rows). Laid over the felt, a thing at the end of its way has the
 * top it stands with, so the top does not step where it comes to stand. A thing that left is as it was: laid
 * over the felt as well, it let the top down by its whole height (his right hold 5.44 mm in a tick, seed 2,
 * tick 68,703, and 5.10 mm, seed 1987, tick 116,859).
 */
export const moneyTopWithWay = (standing: number, onWay: readonly MoneyOnWay[], feltY: number): number => {
  const base = standing > feltY ? standing : feltY;
  let top = standing;
  for (const m of onWay) {
    const under = m.coming ? feltY : base;
    const y = under + (m.p[1] + moneyTopOver(m.kind) - under) * m.share;
    if (y > base && y > top) top = y;
  }
  return top;
};

/**
 * How much of the lift over his money there is, 0 to 1: 1 with money standing in his place (`standing` over the
 * felt), and with none standing the largest share of a thing on a way, so that the room the lift keeps over his
 * money (30 mm more than over the bare felt) comes and goes over a path's ticks with the last stack to leave and
 * the first to come, and not in one tick. With nothing standing and nothing on a way it is 1 and the top is 0.
 */
export const moneyLiftShare = (standing: number, onWay: readonly MoneyOnWay[], feltY: number): number => {
  if (standing > feltY || onWay.length === 0) return 1;
  let share = 0;
  for (const m of onWay) if (m.share > share) share = m.share;
  return share;
};
