import type { ShopSlice, SoundEvent, ThingsSlice, Vec3 } from "../core/world";
import { ROCKET_FLIGHT, rocketPoseAt, type ShopRocket } from "../shop/rocket";

type Shop = ShopSlice & { rocket?: ShopRocket };
const same = (a: number[], b: number[]) =>
  Array.isArray(b) && b.length === a.length && a.every((v,i) => Number.isFinite(v) && v === b[i]);

// Bind once, on first sight of this unkeyed row (possibly a pre-roll).
// The order itself is retired. Only the shop's drawing record moves.
export function bindFlight(row: SoundEvent, hz: number, now: number, shop: Shop, things: ThingsSlice) {
  const r = shop?.rocket;
  if (!r || (row.id !== "rocket.launch" && row.id !== "rocket.skitter") ||
      row.source !== "bottle_rocket" || row.kind !== "sound" || row.action !== "play" || row.loop !== false || row.key !== null ||
      !Number.isSafeInteger(row.tick) || row.tick < 0 || r.since !== row.tick || !Number.isSafeInteger(r.until) ||
      !Number.isSafeInteger(now) || now <= r.since || now > r.until || !Number.isSafeInteger(hz) || hz <= 0 ||
      r.until - r.since !== Math.round(ROCKET_FLIGHT.seconds * hz) ||
      (r.mounted !== undefined && typeof r.mounted !== "boolean") || (r.mounted && row.id === "rocket.skitter") ||
      typeof r.thing !== "string" || !/^bought\.[1-9]\d*$/.test(r.thing) ||
      !Array.isArray(row.at) || row.at.length !== 3 || !same(row.at,r.from?.p) ||
      !Array.isArray(r.from.q) || r.from.q.length !== 4 || !r.from.q.every(Number.isFinite) ||
      Math.abs(Math.hypot(...r.from.q) - 1) > 1e-5 || !Array.isArray(shop.bought) || !Array.isArray(things?.list)) return null;
  const receipts = shop.bought.filter(b => b?.uid === r.thing);
  const orders = things.list.filter(t => t?.id === r.thing);
  if (receipts.length !== 1 || receipts[0].item !== "bottle_rocket" || !Number.isSafeInteger(receipts[0].tick) ||
      receipts[0].tick < 0 || receipts[0].tick > r.since || orders.length !== 1 ||
      orders[0].kind !== "bottle_rocket" || orders[0].data?.bought !== r.thing) return null;
  // On the launch step the table may not have processed the removal yet.
  // A later first read needs the retired rocket, never an unused spare.
  if (now === r.since + 1 ? !Array.isArray(shop.usedUp) || !shop.usedUp.includes(r.thing)
      : orders[0].where !== "away") return null;

  const bound: ShopRocket = { ...r, from: { p: [...r.from.p], q: [...r.from.q] } };
  let previous = now, done = false;
  return (tick: number, state: Shop): Vec3 | null => {
    const current = state?.rocket;
    if (done || !Number.isSafeInteger(tick) || tick < previous || !current ||
        current.thing !== bound.thing || current.since !== bound.since || current.until !== bound.until ||
        current.mounted !== bound.mounted || !same(bound.from.p,current.from?.p) || !same(bound.from.q,current.from?.q)) {
      done = true;
      return null;
    }
    previous = tick;
    done = tick >= bound.until;
    return rocketPoseAt(bound, Math.min(tick,bound.until)).p;
  };
}
