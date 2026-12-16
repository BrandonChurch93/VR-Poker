// VINCE'S HAND ON WHAT THE PLAYER REACHED FOR (the lead's B8146/B8244, Dec 15, 2026: the physical story of
// B8.01, "Private.", and B9.07, "That's mine, I counted it."; script/lines.json detail: B9.07 "his hand lands on it").
//
// BEFORE (MEASURED, night.later, seed 1987, the hands' own take on Vince's middle card and on his top stack): the
// shop says hands.grab.cards.vince / hands.grab.money.vince once, the line is said, Vince's base move "lean in"
// plays, his cards and his money do not move, and no hand of his goes to them.
//
// What this file gives: the place for his right index pad, through the line and the recovery.
//   B9.07  on the top of the highest stack of his own money that lies on his side of the line.
//   B8.01  on the middle of his cards that lie in his row, at the top of the highest of them.
// A pose has no memory: the line's start and end ticks are the talk's, the place is read from the things each tick.
// It moves no thing, turns no card, starts no move and sets no busy tick. B8.01's "turns them face down" is not
// here: with his cards lying in his row they are face down already; a fan he holds is the table's to turn.
import type { ManState, ThingsSlice, Vec3 } from "../../core/world";
import { gestureAt } from "./gesture";
import type { ManName } from "../../game/events";
import { SEATS } from "../table/layout";
import { isCard, spotOf } from "../table/cards";
import { isPastTheLine, moneyOf } from "../table/money";
import { halfOf } from "../table/things";
import type { LinePose } from "./lineplay";

export const GUARD_ARM = { liftM: 0.04, downOfAlong: 0.7 } as const;
export const GUARD_LINES = { cards: "B8.01", money: "B9.07" } as const;

type GuardWorld = { readonly things?: Readonly<ThingsSlice>; readonly men?: { readonly Vince: ManState } };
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

/** Start from the first free body step, not the first word. In the real deal
 * he is still reading the cards as he says "Private." A short line need not
 * cut off the recovery or pull a working arm out of a poker action. */
export const guardPoseAt = (world: GuardWorld, man: ManName, tick: number, k: number): LinePose | null => {
  if (man !== "Vince" || !world.men?.Vince || !world.things || !Array.isArray(world.things.list) || !Number.isFinite(tick) || !(k > 0)) return null;
  const g = gestureAt(world.men.Vince, tick, k);
  if (!g || (g.id !== GUARD_LINES.cards && g.id !== GUARD_LINES.money) || g.share <= 0) return null;
  const at = g.id === GUARD_LINES.money ? moneyTopOf(world.things, man) : cardsTopOf(world.things, man);
  if (!at) return null;
  const seat = SEATS[man];
  const n = Math.hypot(seat.facing[0], GUARD_ARM.downOfAlong, seat.facing[1]);
  return { id: g.id, step: g.step, R: { at, along: [seat.facing[0] / n, -GUARD_ARM.downOfAlong / n, seat.facing[1] / n], share: g.share, lift: GUARD_ARM.liftM } };
};
