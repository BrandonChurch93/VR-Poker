// kit/13 §5: frost what the horn hits. This is a mark, never a work action:
// sweeping across a row of things must not spend, hiss or provoke a man again.
import type { ShowcaseConfig } from "../core/config";
import type { ShopSlice, Thing, Vec3, World } from "../core/world";
import { add, dot, len, norm, qConj, rot, scale, sub } from "../hands/math";
import { hasKind, KINDS } from "../scenes/table/kinds";
import { insideASolid } from "../scenes/table/things";
import { secondsToTicks } from "./catalog";
import type { WorkMemory } from "./hears";
import { nozzleOf, STREAM, streamRead } from "./stream";
import { boughtUidOf, heldThing, inTheRoom, itemOfThing } from "./things";

type Mark = NonNullable<ShopSlice["propFrost"]>[number];
const stock = new Set(["die", "whiskey_bottle", "beer_bottle", "glass", "lighter", "ashtray", "cigar_box", "peanut_bowl"]);
const ordinary = new Set([...stock, "ball", "camera", "clippers", "boombox", "hairspray", "tonic"]);

function physical(t: Thing): boolean {
  return inTheRoom(t) && hasKind(t.kind) && t.where !== "shards" && !!t.data && !t.data.broken &&
    Array.isArray(t.q) && t.q.length === 4 && Math.abs(Math.hypot(...t.q) - 1) < 1e-5;
}

// A hand may pick up a frosted thing. Do not make a NEW hit on a carried
// thing, a man's property, a sale in transit, a wager, a card or a fuse.
function present(w: Readonly<World>, t: Thing): boolean {
  if (!physical(t) || !ordinary.has(t.kind) || t.where === "man" || (t.owner !== null && t.owner !== "You") ||
      t.data.path || t.data.script || t.data.scripted || t.data.takeSince != null || t.data.rocketBottle != null ||
      w.things.list.filter(other => other.id === t.id).length !== 1) return false;
  const uid = boughtUidOf(t), s = w.shop;
  if (!uid) return stock.has(t.kind) && !t.id.startsWith("bought.") && !t.data.item && !t.data.made;
  return (uid === t.id || (t.kind === "die" && t.id === uid + ".2")) &&
    s.bought.some(b => b.uid === uid && b.item === t.data.item && b.item === itemOfThing(t)) &&
    !s.gone.includes(uid) && !s.usedUp?.includes(t.id) && !s.taken?.includes(t.id) &&
    s.takeOff?.thing !== t.id && !s.kept?.some(k => k.id === t.id) && !s.ballHeld?.some(k => k.id === t.id) &&
    s.serve?.uid !== uid && !s.held.some(h => h.uid === uid);
}

// Entry into the table's oriented shape, measured along a unit ray. Clip
// the upright discs against their round sides too; a ball has no flat caps.
function entry(t: Thing, from: Vec3, dir: Vec3) {
  const q = qConj(t.q), p = rot(q, sub(from, t.p)), d = rot(q, dir);
  const { size, shape } = KINDS[t.kind], h = scale(size, .5);
  const ball = t.kind === "ball", round = shape === "disc" && h[0] === h[2];
  let near = -Infinity, far = Infinity;
  const normal: Vec3 = [0, 0, 0];
  for (let i = 0; i < 3; i++) {
    if (ball || (round && i !== 1)) continue;
    if (Math.abs(d[i]) < 1e-10) {
      if (Math.abs(p[i]) > h[i]) return null;
      continue;
    }
    const a = (-h[i] - p[i]) / d[i], b = (h[i] - p[i]) / d[i];
    if (Math.min(a, b) > near) {
      near = Math.min(a, b);
      normal.fill(0);
      normal[i] = -Math.sign(d[i]);
    }
    far = Math.min(far, Math.max(a, b));
  }
  if (round) {
    const v: Vec3 = [d[0], ball ? d[1] : 0, d[2]], u: Vec3 = [p[0], ball ? p[1] : 0, p[2]];
    const a = dot(v, v), b = dot(u, v), c = dot(u, u) - h[0] ** 2;
    const det = b * b - a * c;
    if (det < 0 || (a < 1e-12 && c > 0)) return null;
    if (a >= 1e-12) {
      const side = (-b - Math.sqrt(det)) / a;
      if (side > near) {
        near = side;
        normal.fill(0);
      }
      far = Math.min(far, (-b + Math.sqrt(det)) / a);
    }
  }
  if (near > far || far <= 0) return null;
  const distance = Math.max(0, near), at = add(p, scale(d, distance));
  return { distance, at, normal: len(normal) ? normal : norm([at[0], ball ? at[1] : 0, at[2]]) };
}

/** A witness on the axis, or a ray to a centre inside the existing 8° stream.
 * Nearest surface wins even if protected. Never reach through the felt, rail,
 * a head or a stack covering the patch. No effect from the lingering cloud. */
export function firstProp(w: Readonly<World>, horn: Pick<Thing, "id" | "kind" | "p" | "q">) {
  const nozzle = nozzleOf(horn);
  if (!nozzle || horn.kind !== "extinguisher") return null;
  const { from, along } = nozzle, { rangeM, halfDeg } = STREAM.extinguisher;
  const widen = Math.tan(halfDeg * Math.PI / 180);
  let limit = rangeM;
  for (const row of streamRead(w, horn)) if (row.inside) limit = Math.min(limit, row.alongM);
  const things = w.things.list.filter(t => t.id !== horn.id && physical(t));
  let best: { t: Thing; dir: Vec3; distance: number; at: Vec3; normal: Vec3 } | undefined;
  for (const t of things) {
    const v = sub(t.p, from), z = dot(v, along);
    if (!(z > 0 && z <= rangeM)) continue;
    let dir = along, hit = entry(t, from, dir);
    if (!hit && len(sub(v, scale(along, z))) <= z * widen) {
      dir = norm(v);
      hit = entry(t, from, dir);
    }
    if (!hit || hit.distance * dot(dir, along) >= limit) continue;
    limit = hit.distance * dot(dir, along);
    best = { t, dir, ...hit };
  }
  if (!best || !best.distance) return null;
  const { t, dir, distance, at, normal } = best;
  if (t.heldBy !== null || t.where === "hand" || w.hands.left.holds === t.id || w.hands.right.holds === t.id ||
      !present(w, t)) return null;
  for (const other of things) {
    if (other !== t && (entry(other, from, dir)?.distance ?? Infinity) <= distance) return null;
  }
  for (let s = 0; s < distance; s += .005) if (insideASolid(add(from, scale(dir, s)), 0)) return null;
  return { id: t.id, kind: t.kind, at, normal };
}

export function stepPropFrost(w: World, tick: number, squeezing: WorkMemory["squeezing"], c: ShowcaseConfig) {
  const shop = w.shop;
  const live = shop.blast?.until === null && shop.blast.since <= tick;
  if (!shop.propFrost && !live) return;
  const next: Mark[] = (shop.propFrost ?? []).filter(m => tick < m.until &&
    w.things.list.some(t => t.id === m.id && t.kind === m.kind && present(w, t)));
  if (live) for (const side of ["left", "right"] as const) {
    const source = heldThing(w, side);
    if (!source || squeezing[side]?.id !== source.id) continue;
    const pose = w.hands.more?.[side]?.thing ?? source;
    const hit = firstProp(w, { id: source.id, kind: source.kind, p: pose.p, q: pose.q });
    if (!hit) continue;
    const index = next.findIndex(m => m.id === hit.id);
    next[index < 0 ? next.length : index] = { ...hit, until: tick + secondsToTicks(c.shop.frostThawSeconds, c) };
  }
  if (next.length) shop.propFrost = next;
  else delete shop.propFrost;
}
