import type { MountedHome, Thing, World } from "../../../core/world";
import { ROOM } from "../layout";
import { groundAt, halfOf, insideASolid, isFree, radiusOf } from "../things";

// Deliberately opt in. No glass, fuel, fuse, personal property, course of play or money.
// Boxes have their real three dimensions; the pink ball has a spherical contact surface.
const loose = new Set(["die", "ball", "camera", "clippers", "boombox"]);
export const valid = (v: unknown, n: number): v is number[] =>
  Array.isArray(v) && v.length === n && v.every(Number.isFinite) && Number.isFinite(Math.hypot(...v));

export type Flight = NonNullable<World["shop"]["mountedImpact"]>["flight"];
export const sameFlight = (a: Flight, b: Flight | null | undefined) =>
  !!b && b.mounted === true && a.mounted === true && a.thing === b.thing &&
  a.since === b.since && a.until === b.until && valid(b.from?.p, 3) && valid(b.from?.q, 4) &&
  a.from.p.every((v, i) => v === b.from.p[i]) && a.from.q.every((v, i) => v === b.from.q[i]);

/** No inference from a flat pose. Only the ledger of a witnessed grip
 * supplies the launch to compare against the still-visible flight. */
export type HeldImpact = NonNullable<World["shop"]["heldImpact"]>;
export const sameHeldFlight = (event: HeldImpact, b: Flight | null | undefined) => {
  const a = event.flight;
  return (event.hand === "left" || event.hand === "right") && !!a && !!b &&
    a.mounted === undefined && b.mounted === undefined && a.thing === b.thing &&
    a.since === b.since && a.until === b.until &&
    valid(a.from?.p, 3) && valid(a.from?.q, 4) && valid(b.from?.p, 3) && valid(b.from?.q, 4) &&
    a.from.p.every((v, i) => v === b.from.p[i]) && a.from.q.every((v, i) => v === b.from.q[i]);
};

/** A new claim or a missing purchase cancels the pending kick AND any later tidy. */
export function available(w: Readonly<World>, t: Thing): boolean {
  if (!t || !loose.has(t.kind) || !t.id || !t.data || !isFree(t) || t.data.broken || t.data.script ||
      t.data.scripted || t.data.takeSince != null || t.data.jolt != null || t.data.rocketBottle != null ||
      (t.owner !== null && t.owner !== "You") || !valid(t.p, 3) || !valid(t.q, 4) ||
      Math.abs(Math.hypot(...t.q) - 1) > 1e-5 || !valid(t.v, 3) || !valid(t.w, 3) ||
      w.hands.left.holds === t.id || w.hands.right.holds === t.id ||
      w.things.list.filter(x => x?.id === t.id).length !== 1) return false;
  const s = w.shop, order = t.data.bought;
  const retired = (id: string) => s.gone.includes(id) || s.usedUp?.includes(id) || s.taken?.includes(id) ||
    s.takeOff?.thing === id || s.kept?.some(x => x.id === id) || s.ballHeld?.some(x => x.id === id) ||
    s.serve?.uid === id || s.held.some(x => x.uid === id);
  if (retired(t.id)) return false;
  if (order === undefined) return !t.id.startsWith("bought.") && !t.data.item;
  if (typeof order !== "string" || !order || retired(order) || t.owner !== "You" ||
      (t.id !== order && !(t.kind === "die" && t.id === order + ".2"))) return false;
  const rows = s.bought.filter(x => x.uid === order);
  return rows.length === 1 && rows[0].item === t.data.item && t.data.item === (t.kind === "die" ? "dice" : t.kind);
}

// These are resting targets. Use the solid seat posts all the way to the
// ceiling, rather than opening up space above a seated man's shoulders.
export const supported = (t: Thing): boolean => {
  const [x, y, z] = t.p, g = groundAt(x, z), r = radiusOf(t), h = halfOf(t);
  return t.asleep && t.v.every(v => v === 0) && t.w.every(v => v === 0) &&
    t.where === (g.name === "floor" ? "floor" : "table") && t.data.on === g.name &&
    Math.abs(y - h - g.y) < 1e-6 && x >= ROOM.x0 + r && x <= ROOM.x1 - r &&
    z >= ROOM.z0 + r && z <= ROOM.z1 - r && !insideASolid(t.p, h, r);
};

export const stillOurs = (w: Readonly<World>, t: Thing, home: MountedHome): boolean =>
  available(w, t) && t.id === home.id && t.kind === home.kind && t.owner === home.owner &&
  (t.data.bought ?? null) === home.order;
