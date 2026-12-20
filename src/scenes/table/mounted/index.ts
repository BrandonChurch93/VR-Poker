import type { Inputs, MountedHome, Thing, Vec3, World } from "../../../core/world";
import { sight } from "../acts";
import { dieFaceOf } from "../dieface";
import { forgetFloorPickup } from "../floor-pickup";
import { KINDS, hasKind } from "../kinds";
import { groundAt, letFly } from "../things";
import { sameFlight, sameHeldFlight, stillOurs, supported, valid, type Flight } from "./target";

/** After the shop's retirements, before this step's free physics. Never
 * acknowledge by clearing shop state: the read receipt belongs to things. */
export function applyMountedImpact(w: World, tick: number): void {
  const things = w.things, event = w.shop.mountedImpact;
  if (!event?.pending.length || event.tick !== tick - 1 || things.mountedReadTick === event.tick ||
      w.game.over || w.game.view?.nightOver || event.tick <= event.flight.since || event.tick > event.flight.until ||
      !sameFlight(event.flight, (w.shop as { rocket?: Flight | null }).rocket)) return;
  apply(w, event);
}

export function applyHeldImpact(w: World, tick: number): void {
  const event = w.shop.heldImpact;
  if (!event?.pending.length || event.tick !== tick - 1 || w.things.mountedReadTick === event.tick ||
      w.game.over || w.game.view?.nightOver || !sameHeldFlight(event, (w.shop as { rocket?: Flight | null }).rocket) ||
      event.tick <= event.flight.since || event.tick > event.flight.until ||
      event.pending.some(row => row.home.where !== "floor")) return;
  apply(w, event);
}

// Only one rocket can fly. Both sources use the same consumption receipt,
// ownership checks and between-hands return; neither can repeat a kick.
function apply(w: World, event: NonNullable<World["shop"]["mountedImpact"]>): void {
  const things = w.things;
  things.mountedReadTick = event.tick;
  for (const { home, velocity } of event.pending) {
    const t = things.list.find(x => x?.id === home.id);
    if (!t || !stillOurs(w, t, home) || !supported(t) || t.where !== home.where ||
        t.p.some((v, i) => v !== home.p[i]) || t.q.some((v, i) => v !== home.q[i]) ||
        t.id === event.flight.thing || !event.hitIds.includes(t.id) ||
        !valid(velocity, 3) || !(Math.hypot(...velocity) > 0 && Math.hypot(...velocity) < 2)) continue;
    const returns = things.mountedReturns ??= [];
    if (!returns.some(h => h.id === t.id)) returns.push({ ...home, p: [...home.p], q: [...home.q] });
    letFly(t, [...velocity]);
  }
}

const distance = (p: Vec3, q: Vec3) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
const bound = (t: Thing) => Math.hypot(...KINDS[t.kind].size) / 2;

function vacant(w: World, t: Thing, home: MountedHome): boolean {
  const radius = bound(t);
  const destination = { ...t, p: home.p, q: home.q, where: home.where,
    data: { ...t.data, on: groundAt(home.p[0], home.p[2]).name } };
  if (!supported(destination)) return false;
  for (const other of w.things.list) {
    if (!other || other === t || other.where === "away") continue;
    if (!hasKind(other.kind) || !valid(other.p, 3) || distance(other.p, home.p) <= radius + bound(other)) return false;
  }
  return [w.hands.left, w.hands.right].every(h => !h.tracked || distance(h.wrist.p, home.p) > radius + 0.2);
}

/** Both eyes supplied by the existing cleanup rule must miss both poses.
 * Don't reclaim a prop that a hand, an actor or another script took over. */
export function restoreMountedProps(w: World, inputs: Inputs, tick: number): void {
  const things = w.things, homes = things.mountedReturns;
  if (!homes) return;
  const view = w.game.view, fov = inputs?.headsetField ? undefined : inputs?.desktopFovYDegrees;
  const eyes = [sight(inputs?.head, fov), sight(w.hands.head, fov)];
  const waiting = homes.filter(home => {
    const t = things.list.find(x => x?.id === home.id);
    if (!t || !stillOurs(w, t, home) || w.game.over || view?.nightOver) return false;
    if (view?.stage !== "none" || !(view.handNumber > 0) || !t.asleep || t.where === "air" ||
        tick <= (things.mountedReadTick ?? -1) + 1 ||
        !eyes.every(eye => eye && eye.outside(...t.p, bound(t)) && eye.outside(...home.p, bound(t))) ||
        !vacant(w, t, home)) return true;
    t.p = [...home.p];
    t.q = [...home.q];
    t.where = home.where;
    t.data.on = groundAt(t.p[0], t.p[2]).name;
    if (home.where === "table") delete t.data.leftTable;
    if (t.kind === "die") t.data.face = dieFaceOf(t.q);
    forgetFloorPickup(t);
    return false;
  });
  if (waiting.length) things.mountedReturns = waiting;
  else delete things.mountedReturns;
}
