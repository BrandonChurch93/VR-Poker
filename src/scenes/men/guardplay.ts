// VINCE'S HAND ON WHAT THE PLAYER REACHED FOR (the lead's B8146/B8244, Dec 15, 2026: the physical story of
// B8.01, "Private.", and B9.07, "That's mine, I counted it."; script/lines.json detail: B9.07 "his hand lands on it").
//
// BEFORE (MEASURED, night.later, seed 1987, the hands' own take on Vince's middle card and on his top stack): the
// shop says hands.grab.cards.vince / hands.grab.money.vince once, the line is said, Vince's base move "lean in"
// plays, his cards and his money do not move, and no hand of his goes to them.
//
// Both neighbours answer on the touch, even if the table is talking. Read
// the visible object anew on every step; never move a thing or set a busy
// tick here. The table itself turns Vince's fan down. Donnie keeps his.
import type { MenSlice, ThingsSlice, Vec3 } from "../../core/world";
import { gestureAt } from "./gesture";
import type { ManName } from "../../game/events";
import { SEATS } from "../table/layout";
import { isCard, spotOf } from "../table/cards";
import { fanAimOf } from "../table/fanhold";
import { carriedGlassOf, GLASS_ID } from "../table/glasshold";
import { qTurn } from "../table/kinds";
import { isPastTheLine, moneyOf } from "../table/money";
import { halfOf } from "../table/things";
import type { LinePose } from "./lineplay";

export const GUARD_ARM = { liftM: 0.04, downOfAlong: 0.7 } as const;
const guards = {
  Vince: { cards: "B8.01", money: "B9.07", glass: "glass.vince" },
  Donnie: { cards: "B8.06", money: "B9.11", glass: "glass.donnie" },
} as const;

type GuardWorld = { readonly things?: ThingsSlice; readonly men?: MenSlice };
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
  const { men, things } = world;
  if (man === "Sal" || !men?.[man] || !things || !Array.isArray(things.list) || !Number.isFinite(tick) || !(k > 0)) return null;
  const s = men[man], g = gestureAt(s, tick, k);
  if (!g || g.share <= 0) return null;
  const ids = guards[man];
  const x = SEATS[man].facing[0];
  const aim = (at: Vec3 | null, along: Vec3, lift: number = GUARD_ARM.liftM): LinePose | null => {
    if (!at || !real(at)) return null;
    const n = Math.hypot(...along);
    return { id: g.id, step: g.step, R: { at, along: [along[0] / n, along[1] / n, along[2] / n], share: g.share, lift } };
  };
  const down: Vec3 = [x, -GUARD_ARM.downOfAlong, 0];
  if (g.id === ids.money) return aim(moneyTopOf(things, man), down);
  if (g.id === ids.cards) {
    const fan = things.list.filter(t => t && isCard(t) && t.data.seat === man &&
      t.owner === man && spotOf(t) === "fan" && t.where === "man" && !t.heldBy && !t.data.path)
      .sort((a, b) => Number(a.data.slot) - Number(b.data.slot));
    if (!fan.length) return aim(cardsTopOf(things, man), down);
    // The outward face of the middle card, away from his left grip.
    const card = fan[Math.floor(fan.length / 2)]!;
    // His grip rides on his shoulders. Keep the complete world for the
    // same turn and breath the table used when drawing this card.
    const p = fanAimOf(things.list, men, tick, k, world)(card) ?? card.p;
    return aim([p[0] + x * 0.022, p[1] + 0.015, p[2]], [0.5 * x, 0.15, -x], 0.045);
  }
  if (g.id === ids.glass) {
    const glass = things.list.find(t => t?.id === GLASS_ID[man] && t.kind === "glass");
    if (!glass || glass.heldBy || glass.where === "away" || glass.data.path) return null;
    const { p, q } = carriedGlassOf(world, glass, tick, k) ?? glass;
    // Over the near lip rather than through the drink; follow the tilt.
    const rim = qTurn(q, [-x * 0.029, 0.046, 0]);
    return aim([p[0] + rim[0], p[1] + rim[1], p[2] + rim[2]], down, 0.068);
  }
  if (man === "Vince" && (g.id === "C14.07" || g.id === "toothpick.vince")) {
    const lapel = g.id === "C14.07";
    const p = lapel ? s.own?.jacket : s.own?.toothpick;
    if (!p || !real(p)) return null;
    // Cuff outside the lapel; guard the free end, never stab at his lip.
    return lapel ? aim([p[0] + 0.022, p[1], p[2] + 0.014], [-0.42, 0.61, -0.7])
      : aim([p[0] + 0.018, p[1] - 0.006, p[2] + 0.015], [-0.38, 0.9, -0.45], 0.048);
  }
  return null;
};
