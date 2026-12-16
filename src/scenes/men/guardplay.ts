// VINCE'S HAND ON WHAT THE PLAYER REACHED FOR (the lead's B8146/B8244, Dec 15, 2026: the physical story of
// B8.01, "Private.", and B9.07, "That's mine, I counted it."; script/lines.json detail: B9.07 "his hand lands on it").
//
// BEFORE (MEASURED, night.later, seed 1987, the hands' own take on Vince's middle card and on his top stack): the
// shop says hands.grab.cards.vince / hands.grab.money.vince once, the line is said, Vince's base move "lean in"
// plays, his cards and his money do not move, and no hand of his goes to them.
//
// What this file gives, shaped as lineplay's LinePose ({ id, step, R: { at, along, share, lift } }; lineplay.ts is
// not in this tree; the call is the lead's): for as long as the line is spoken, where his right index pad is.
//   B9.07  on the top of the highest stack of his own money that lies on his side of the line.
//   B8.01  on the middle of his cards that lie in his row, at the top of the highest of them.
// A pose has no memory: the line's start and end ticks are the talk's, the place is read from the things each tick.
// It moves no thing, turns no card, starts no move and sets no busy tick. B8.01's "turns them face down" is not
// here: with his cards lying in his row they are face down already; a fan he holds is the table's to turn.
import type { ThingsSlice, Vec3 } from "../../core/world";
import type { ManName } from "../../game/events";
import { SEATS } from "../table/layout";
import { isCard, spotOf } from "../table/cards";
import { isPastTheLine, moneyOf } from "../table/money";
import { halfOf } from "../table/things";
import type { CashPose } from "./cashplay";

/** Puppet steps for the hand to land, and for it to go back before the line's end. */
export const GUARD_ARM = { inSteps: 3, outSteps: 8, liftM: 0.04, downOfAlong: 0.7 } as const;
export const GUARD_LINES = { cards: "B8.01", money: "B9.07" } as const;

type Spoken = { readonly speaker: string; readonly lineId: string; readonly startTick: number; readonly endTick: number; readonly cutTick?: number | null };
type GuardWorld = { readonly things?: Readonly<ThingsSlice>; readonly talk?: { readonly speaking?: readonly Spoken[] } };

const ease = (v: number) => (v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v));
const real = (p: readonly number[]) => p.length === 3 && p.every(Number.isFinite);

/** The top of the highest lying stack of the man's own money on his side of the line, or null. */
export const moneyTopOf = (things: Readonly<ThingsSlice>, man: ManName): Vec3 | null => {
  let best: Vec3 | null = null;
  let id = "";
  for (const t of moneyOf(things as ThingsSlice, man)) {
    if (t.kind !== "stack" || t.heldBy !== null || t.data.path === true || t.where !== "table" || !real(t.p) || isPastTheLine([t.p[0], t.p[2]])) continue;
    const top = t.p[1] + halfOf(t);
    if (!best || top > best[1] + 1e-9 || (Math.abs(top - best[1]) <= 1e-9 && t.id < id)) {
      best = [t.p[0], top, t.p[2]];
      id = t.id;
    }
  }
  return best;
};

/** The middle of the man's cards that lie in his row, at the top of the highest, or null: none lie there. */
export const cardsTopOf = (things: Readonly<ThingsSlice>, man: ManName): Vec3 | null => {
  let n = 0;
  let x = 0;
  let z = 0;
  let top = -Infinity;
  for (const t of things.list) {
    if (!t || !isCard(t) || t.data.seat !== man || spotOf(t) !== "row" || t.heldBy !== null || t.data.path === true || !real(t.p)) continue;
    n += 1;
    x += t.p[0];
    z += t.p[2];
    top = Math.max(top, t.p[1] + halfOf(t));
  }
  return n > 0 ? [x / n, top, z / n] : null;
};

/** Vince's arm for B8.01 or B9.07 while the line is spoken, or null. `k`: ticks a puppet step. */
export const guardPoseAt = (world: GuardWorld, man: ManName, tick: number, k: number): CashPose | null => {
  if (man !== "Vince" || !world.things || !Array.isArray(world.things.list) || !Number.isFinite(tick) || !(k > 0)) return null;
  const speaking = world.talk && Array.isArray(world.talk.speaking) ? world.talk.speaking : [];
  let line: Spoken | null = null;
  for (const l of speaking) {
    if (!l || l.speaker !== man || (l.lineId !== GUARD_LINES.cards && l.lineId !== GUARD_LINES.money)) continue;
    const end = l.cutTick == null ? l.endTick : Math.min(l.cutTick, l.endTick);
    if (!(l.startTick <= tick && tick < end)) continue;
    if (!line || l.startTick > line.startTick) line = l;
  }
  if (!line) return null;
  const at = line.lineId === GUARD_LINES.money ? moneyTopOf(world.things, man) : cardsTopOf(world.things, man);
  if (!at) return null;
  const end = line.cutTick == null ? line.endTick : Math.min(line.cutTick, line.endTick);
  const step = Math.floor((tick - line.startTick) / k);
  const left = Math.ceil((end - tick) / k);
  const share = ease((step + 1) / GUARD_ARM.inSteps) * ease(left / GUARD_ARM.outSteps);
  if (share <= 0) return null;
  const seat = SEATS[man];
  const n = Math.hypot(seat.facing[0], GUARD_ARM.downOfAlong, seat.facing[1]);
  return { id: line.lineId, step, R: { at, along: [seat.facing[0] / n, -GUARD_ARM.downOfAlong / n, seat.facing[1] / n], share, lift: GUARD_ARM.liftM } };
};
