// A short, directed pour. No pointer, target, head reach or shop state enters
// the flight. Use the turned head ellipsoid the table reads for a thrown thing.
import type { Thing, Vec3, World } from "../../core/world";
import { kindOf, qTurn, qUnit } from "./kinds";
import { SIM, groundYAt } from "./things";
import { hyp2 } from "./hyp";

const MEN = ["Vince", "Donnie", "Sal"] as const;
// Only the coherent near-rim part can splash someone: at most a hand span
// horizontally and 150 ms of flight. Beyond it retain the ordinary downpour.
const SPAN = 0.22, FLIGHT = 0.15;
export const ARC_STEPS = 12;
export const fall = (seconds: number): number => 0.5 * SIM.gravity * seconds * seconds;

/** A held spill is never an implicit contact, even when no liquid clears the lip. */
export function miss(t: Thing, tick: number): void {
  t.data.deliveryTick = tick;
  t.data.deliveryMan = "";
  t.data.deliveryL = 0;
}

/** A free jet leaving the lowest lip in the lean direction. Approximate the
 * discharge speed by the gravitational head of one vessel height projected
 * onto the horizontal. No positive vertical velocity, even on a rising wrist.
 * Find the first intersection along the arc (12 chords, <=0.2 mm sag each).
 * No extra liquid is displaced: the ordinary mouth flow supplies the jet. */
export function deliver(w: Readonly<World>, t: Thing, m: Vec3, litres: number): boolean {
  if (!(litres > 0) || !Number.isFinite(litres)) return false;
  const a = qTurn(qUnit(t.q), [0, 1, 0]);
  const speed = Math.sqrt(2 * SIM.gravity * kindOf(t.kind).size[1]);
  const vx = speed * a[0], vz = speed * a[2], vy = speed * Math.min(0, a[1]);
  const horizontal = hyp2(vx, vz);
  const vertical = horizontal <= 1e-6;
  if (vertical && vy >= 0) return false;
  const duration = vertical ? FLIGHT : Math.min(FLIGHT, SPAN / horizontal);
  let first = Infinity, who = "";
  for (const man of MEN) {
    const h = w.men?.[man]?.headDrawn;
    const pose = h?.next ?? h; // Table steps before men (core/world.ts, headDrawn).
    if (!pose?.p || !pose.q || !h?.halfM) continue;
    const [rx, ry, rz] = h.halfM;
    const [x, y, z, s] = pose.q;
    const dx = m[0] - pose.p[0], dy = m[1] - pose.p[1], dz = m[2] - pose.p[2];
    const radius = Math.max(rx, ry, rz);
    // No horizontal bearing exists directly overhead or when fully inverted.
    // Only a descending jet from above can enter that way, never an upright grip.
    const overhead = dy > 0 && vy < 0 && (vertical || hyp2(dx, dz) <= 1e-6);
    if (!(rx > 0 && ry > 0 && rz > 0) || !Number.isFinite(radius + dx + dy + dz + x + y + z + s) ||
        !(x*x + y*y + z*z + s*s > 1e-12) || dy < -radius ||
        (!overhead && dx * vx + dz * vz >= 0) || hyp2(dx, dz) > radius + horizontal * duration) continue;
    // Transform the ballistic coefficients to unit sphere space once per head.
    const inv = qUnit([-x, -y, -z, s]);
    const p = qTurn(inv, [dx, dy, dz]);
    const v = qTurn(inv, [vx, vy, vz]);
    const down = qTurn(inv, [0, -1, 0]);
    let u = p[0] / rx, b = p[1] / ry, c = p[2] / rz;
    let last = 0;
    for (let i = 1; i <= ARC_STEPS && last < first; i++) {
      const end = duration * i / ARC_STEPS;
      const drop = fall(end);
      const U = (p[0] + v[0]*end + down[0]*drop) / rx;
      const B = (p[1] + v[1]*end + down[1]*drop) / ry;
      const C = (p[2] + v[2]*end + down[2]*drop) / rz;
      const du = U-u, db = B-b, dc = C-c;
      const length2 = du*du + db*db + dc*dc;
      const dot = u*du + b*db + c*dc;
      const outside = u*u + b*b + c*c - 1;
      const disc = dot*dot - length2*outside;
      const fraction = outside <= 0 ? 0 : disc >= 0 && length2 > 0 ? (-dot - Math.sqrt(disc)) / length2 : Infinity;
      if (fraction >= 0 && fraction <= 1) {
        const at = last + (end - last) * fraction;
        if (at < first) { first = at; who = man; }
        break;
      }
      u = U; b = B; c = C; last = end;
    }
  }
  if (!who) return false;
  const x = m[0] + vx*first, y = m[1] + vy*first - fall(first), z = m[2] + vz*first;
  if (y <= groundYAt(x, z)) return false;
  t.data.deliveryMan = who;
  t.data.deliveryL = litres;
  t.data.deliveryX = x;
  t.data.deliveryY = y;
  t.data.deliveryZ = z;
  t.data.deliveryDrop = fall(first);
  return true;
}
