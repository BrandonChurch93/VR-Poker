// THE ARM FOR MONEY THROWN AT A MAN (C10.05, Vince; the lead's B8244, Dec 15, 2026: "own your cashCaughtOf hand cue
// and C10.05 arm in a separate cashplay.ts returning LinePose or null. I will add the one call in lineplay.ts").
//
// What the table does (src/scenes/table/cashkept.ts, keepThrownCash): on the game's spend the thrown stack is the
// man's, at his hold point; it waits there, then leaves for his own pile and lands inside shop.returnSeconds.
// What this file gives: where his right hand's index pad is for that, as the lead's LinePose is shaped
// ({ id, step, R: { at, along, share, lift } }; the shape is written out here because lineplay.ts is not in this
// tree). The hand comes onto the stack's top from the tick it is his, stays on it while it waits, lets it go on the
// tick it leaves, and goes back. A pose has no memory: every reading is from the thing's own data and the tick.
// It moves no thing, starts no move and sets no busy tick. Which pose wins over which is lineplay's.
import type { Thing, ThingsSlice, Vec3 } from "../../core/world";
import type { ManName } from "../../game/events";
import { MAN_HOLD, SEATS, TABLE } from "../table/layout";
import { halfOf } from "../table/things";

export interface CashPlace {
  at: Vec3;
  along: Vec3;
  share: number;
  lift?: number;
}
export interface CashPose {
  id: string;
  step: number;
  R: CashPlace;
}

/** Puppet steps for the hand to come onto the stack, and to go back after it let go. */
export const CASH_ARM = { inSteps: 4, outSteps: 8, liftM: 0.03, downOfAlong: 0.45 } as const;

/** The table's hold point of a seat (cards.ts, holdPointOf), written from the same two numbers. */
const HOLD = { fromSeatM: MAN_HOLD.fromSeatM, y: TABLE.feltY + MAN_HOLD.aboveFeltM } as const;
const ease = (v: number) => (v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v));
const fin = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? v : null);

/** The line the arm is named for: Vince's C10.05; another man has no line for it. */
export const cashPoseId = (man: ManName): string => (man === "Vince" ? "C10.05" : `hands.cash.${man.toLowerCase()}`);

/** The tick the caught stack leaves (or left) his hand: its own way's start, or an earlier way it was put on. */
const leavesAt = (t: Thing): number | null => {
  const kept = fin(t.data.keptLeaves);
  if (kept === null) return null;
  const now = t.data.path === true ? fin(t.data.pathT0) : null;
  return now !== null && now < kept ? now : kept;
};

/**
 * The man's arm for the stack he caught, or null: nothing caught, or his hand is back.
 * `k`: ticks a puppet step (tickHz / puppetStepHz), as lineplay's.
 */
export const cashPoseAt = (world: { readonly things?: Readonly<ThingsSlice> }, man: ManName, tick: number, k: number): CashPose | null => {
  const list = world.things && Array.isArray(world.things.list) ? world.things.list : null;
  if (!list || !Number.isFinite(tick) || !(k > 0)) return null;
  let best: Thing | null = null;
  let since = -Infinity;
  for (const t of list) {
    if (!t || !t.data || t.data.keptBy !== man) continue;
    const at = fin(t.data.keptTick);
    if (at === null || at > tick || at <= since) continue;
    best = t;
    since = at;
  }
  if (!best) return null;
  const leaves = leavesAt(best);
  if (leaves === null) return null;
  const step = Math.floor((tick - since) / k);
  const gone = tick < leaves ? 0 : Math.floor((tick - leaves) / k) + 1;
  const share = ease((step + 1) / CASH_ARM.inSteps) * ease(1 - gone / CASH_ARM.outSteps);
  if (share <= 0) return null;
  const seat = SEATS[man];
  // On the stack's top while it is in his hand; where it was let go after (the hand does not go with the toss).
  const held = tick < leaves && best.p.every(Number.isFinite);
  const hold: Vec3 = held ? [best.p[0], best.p[1], best.p[2]] : [seat.at[0] + seat.facing[0] * HOLD.fromSeatM, HOLD.y, seat.at[1] + seat.facing[1] * HOLD.fromSeatM];
  const at: Vec3 = [hold[0], hold[1] + halfOf(best), hold[2]];
  const n = Math.hypot(seat.facing[0], CASH_ARM.downOfAlong, seat.facing[1]);
  const along: Vec3 = [seat.facing[0] / n, -CASH_ARM.downOfAlong / n, seat.facing[1] / n];
  return { id: cashPoseId(man), step, R: { at, along, share, lift: CASH_ARM.liftM } };
};
