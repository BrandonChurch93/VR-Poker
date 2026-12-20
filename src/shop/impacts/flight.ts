import type { Vec3, World } from "../../core/world";
import { KINDS, qTurn } from "../../scenes/table/kinds";
import { TABLE } from "../../scenes/table/layout";
import { groundAt } from "../../scenes/table/things";
import { available, sameFlight, supported, valid } from "../../scenes/table/mounted/target";
import { ROCKET_FLIGHT, rocketHeading, rocketPoseAt, shopRocketOf, type ShopRocket } from "../rocket";
import { sweptContact } from "./sweep";

/** Shop owns the deduplication ledger. No new target, no changes to the
 * flight, the spent event, the jolt bus, the table or the course of play. */
export function stepMountedImpact(w: World, tick: number, hz: number): void {
  const s = w.shop, r = shopRocketOf(w), old = s.mountedImpact;
  if (!r || r.mounted !== true || w.game.over || w.game.view?.nightOver || !Number.isSafeInteger(tick) ||
      !Number.isSafeInteger(r.since) || r.since < 0 || tick <= r.since || tick > r.until ||
      !(hz > 0) || r.until - r.since !== Math.round(ROCKET_FLIGHT.seconds * hz) ||
      !valid(r.from.p, 3) || !valid(r.from.q, 4) || Math.abs(Math.hypot(...r.from.q) - 1) > 1e-5 ||
      r.from.p[1] < TABLE.feltY + KINDS.beer_bottle.size[1] - 1e-5 ||
      r.from.p[1] > TABLE.feltY + KINDS.whiskey_bottle.size[1] + KINDS.bottle_rocket.size[0] / 2 ||
      qTurn(r.from.q, [1, 0, 0])[1] < 0.95 || groundAt(r.from.p[0], r.from.p[2]).name !== "felt") {
    if (old) delete s.mountedImpact;
    return;
  }
  const prior = old && sameFlight(old.flight, r) ? old : null;
  if (prior && prior.tick >= tick) return;
  const next = contacts(w, r, tick, hz, prior, sweptContact);
  if (next.hitIds.length) s.mountedImpact = next;
}

type Ledger = NonNullable<World["shop"]["mountedImpact"]>;
export function contacts(w: World, r: ShopRocket, tick: number, hz: number, prior: Ledger | null,
    contact: typeof sweptContact): Ledger {
  const hitIds = prior?.hitIds.slice() ?? [];
  const pending: Ledger["pending"] = [];
  for (const t of w.things.list) {
    if (!t || t.id === r.thing || hitIds.includes(t.id) || !available(w, t) ||
        !supported(t) || !contact(r, tick, t)) continue;
    const a = rocketPoseAt(r, tick - 1).p, b = rocketPoseAt(r, tick).p, h = rocketHeading(r);
    // Transfer part of the incoming momentum along the run; the support
    // redirects a fraction upward. Heavy gear moves less than a die.
    const speed = hz * Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const mass = KINDS.bottle_rocket.mass;
    const push = Math.min(1.5, speed * 1.5 * mass / (mass + KINDS[t.kind].mass));
    const velocity: Vec3 = [h[0] * push, push * 0.5, h[2] * push];
    hitIds.push(t.id);
    pending.push({ home: { id: t.id, kind: t.kind, owner: t.owner,
      order: typeof t.data.bought === "string" ? t.data.bought : null,
      where: t.where === "floor" ? "floor" : "table", p: [...t.p], q: [...t.q] }, velocity });
  }
  return { flight: prior?.flight ?? { ...r, from: { p: [...r.from.p], q: [...r.from.q] } },
    tick, hitIds, pending };
}
