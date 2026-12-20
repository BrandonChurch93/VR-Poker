import type { HandSide, World } from "../../core/world";
import { sameHeldFlight, valid } from "../../scenes/table/mounted/target";
import { ROCKET_FLIGHT, shopRocketOf } from "../rocket";
import { contacts } from "./flight";
import { heldContact } from "./sweep";

/** Only a named ignition heard from the hands can supply this witness.
 * The engine retires the rocket and releases its grip during syncWorld. */
export function heldLaunch(w: World, id: string): { id: string; hand: HandSide } | null {
  const t = w.things.list.find(x => x.id === id);
  if (!t || t.kind !== "bottle_rocket" || t.where !== "hand" || !t.heldBy ||
      t.owner !== "You" || t.data.bought !== id || t.data.rocketBottle !== undefined ||
      w.hands[t.heldBy].holds !== id || w.hands[t.heldBy].tracked === false ||
      !w.shop.bought.some(row => row.uid === id && row.item === "bottle_rocket")) return null;
  return { id, hand: t.heldBy };
}

export function stepHeldImpact(w: World, tick: number, hz: number, launch: ReturnType<typeof heldLaunch> = null): void {
  const s = w.shop, r = shopRocketOf(w), old = s.heldImpact;
  if (!r || r.mounted !== undefined || w.game.over || w.game.view?.nightOver || !Number.isSafeInteger(tick) ||
      !Number.isSafeInteger(r.since) || r.since < 0 || tick < r.since || tick > r.until ||
      !(hz > 0) || r.until - r.since !== Math.round(ROCKET_FLIGHT.seconds * hz) ||
      !valid(r.from.p, 3) || !valid(r.from.q, 4) || Math.abs(Math.hypot(...r.from.q) - 1) > 1e-5) {
    if (old) delete s.heldImpact;
    return;
  }
  if (launch && tick === r.since && launch.id === r.thing && s.usedUp?.includes(r.thing) &&
      s.gone.includes(r.thing) && w.hands[launch.hand].holds === null) {
    s.heldImpact = { hand: launch.hand, flight: { ...r, from: { p: [...r.from.p], q: [...r.from.q] } },
      tick, hitIds: [], pending: [] };
    return;
  }
  if (!old) return;
  if (!sameHeldFlight(old, r)) {
    delete s.heldImpact;
    return;
  }
  // Keep the old felt skitter untouched. Only the descending, still live
  // rod may transfer momentum to a settled floor prop.
  if (tick <= old.tick || tick <= r.since + Math.round(ROCKET_FLIGHT.popSeconds * hz)) return;
  const next = contacts(w, r, tick, hz, old, (flight, at, t) => heldContact(old, flight, at, t));
  if (next.hitIds.length) s.heldImpact = { ...next, hand: old.hand };
}
