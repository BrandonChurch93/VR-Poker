// kit/13 §6. The cutter is the one original table prop that can provoke
// a take while still in the player's grip. It is NOT a purchase.
import type { Thing, World } from "../core/world";
import type { BallBack } from "./ballback";
import { keptAt } from "./kept";

export const CUTTER = "cigar_cutter";

// Both readers must recognise the same unique side-table object. In particular
// an order id on a different thing is never authority to take or return it.
function stock(w: Readonly<World>): Thing | undefined {
  let t: Thing | undefined;
  for (const x of w.things.list) {
    if (x?.data?.bought === CUTTER || x?.data?.made === CUTTER) return;
    if (x?.id !== CUTTER && x?.kind !== CUTTER) continue;
    if (t || x.id !== CUTTER || x.kind !== CUTTER) return;
    t = x;
  }
  if (!t || t.data?.place !== CUTTER || t.data.path || t.data.broken ||
      t.data.bought != null || t.data.made != null || (t.owner !== null && t.owner !== "You") ||
      !Array.isArray(w.shop.bought) || w.shop.bought.some(row => row?.uid === CUTTER)) return;
  return t;
}

export function heldCutter(w: Readonly<World>): Thing | undefined {
  const t = stock(w), side = t?.heldBy;
  if (!t || t.where !== "hand" || t.data.vinceCutterSince != null || (side !== "left" && side !== "right")) return;
  if (w.hands[side].tracked === true && w.hands[side].holds === CUTTER &&
      w.hands[side === "left" ? "right" : "left"].holds !== CUTTER) return t;
}

/** Only the table's acceptance of a real take sets this marker. */
export function keptCutter(w: Readonly<World>, since?: number): Thing | undefined {
  const t = stock(w);
  if (t && t.where === "away" && t.heldBy === null && Number.isSafeInteger(t.data.vinceCutterSince) &&
      Number(t.data.vinceCutterSince) >= 0 &&
      (since === undefined || t.data.vinceCutterSince === since)) return t;
}

export const cutterBack = (w: Readonly<World>) =>
  (w.shop as { back?: BallBack[] }).back?.find(row => row?.id === CUTTER);

// The table's one mesh follows Vince's hand, then rests on the rail. On
// the return tick the release row has replaced kept; physics reads it next tick.
export function cutterInFlight(w: Readonly<World>, t: Thing) {
  if (t.id !== CUTTER || keptCutter(w) !== t) return null;
  const row = w.shop.kept?.find(k => k.id === CUTTER && k.man === "Vince" && k.since === t.data.vinceCutterSince);
  const p = row ? keptAt(row, w.tick - 1) : cutterBack(w)?.p;
  return p ? { p, q: t.q } : null;
}
