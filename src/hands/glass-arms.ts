// A bought tumbler can fit on the rail and still be inside a sleeve (B11715).
// Use the wrists the player sees, not a fixed keep-out zone on the table.
import type { HandSide, Vec3, World } from "../core/world";
import { HAND, handPoints } from "./skeleton";
import { armEnd, headLean, SLEEVE } from "./sleeve";

interface Round { p: Vec3; radius: number }
export type GlassArms = readonly Round[];

// A row of overlapping balls bounds the sleeve capsule, including the spaces
// between samples. No render objects or timing from the last frame enter play.
const sleeveM = 0.050;
const intervals = Math.ceil(SLEEVE.forearmM / 0.008);
const radius = Math.hypot(sleeveM, SLEEVE.forearmM / (2 * intervals));
// Open finger and palm skin project up to 3.13 mm beyond the index sphere.
const skin = .005;

export function glassArms(world: Readonly<World>, side: HandSide, carrying = false): GlassArms {
  const lean = headLean(world);
  const out: Round[] = [];
  for (const which of ["left", "right"] as const) {
    // During carry the active sleeve moves WITH the glass. After
    // release both sleeves stay behind, including the last tracked pose.
    if (carrying && which === side) continue;
    const hand = world.hands[which];
    const wrist = world.hands.more?.[which]?.shown ?? hand.wrist;
    const line = (elbow: Vec3) => {
      const a = wrist.p;
      for (let i = 0; i <= intervals; i++) {
        const u = i / intervals;
        out.push({ p: [a[0] + (elbow[0] - a[0]) * u, a[1] + (elbow[1] - a[1]) * u,
          a[2] + (elbow[2] - a[2]) * u], radius });
      }
    };
    // Keep the previous clearance envelope. Both live XR sleeves now follow
    // the head, even the uneased left; do not remove the seated line.
    const pose = lean ? { ...wrist, lean } : wrist;
    line(armEnd(which, pose, undefined, 0).elbow);
    if (lean && (SLEEVE.easedSides.includes(which) ||
        (world.hands.more?.bodyWithHead && lean.some(v => v !== 0))))
      line(armEnd(which, { ...pose, withHead: true }, undefined, 0).elbow);
    // The releasing fingers are in intentional contact. The idle hand isn't.
    if (which !== side) {
      const points = handPoints(which, wrist, hand.pinch, hand.curl, world.hands.more?.[which]?.around);
      out.push({ p: points.palmPoint, radius: HAND.palmRadius + skin });
      for (const p of points.tips) out.push({ p, radius: HAND.tipRadius + skin });
      for (const p of points.knuckles) out.push({ p, radius: HAND.knuckleRadius + skin });
    }
  }
  return out;
}

// Vertical extent of an upright cylinder expanded by the ball. Unlike a
// capsule around the glass axis this keeps its flat bottom and sharp rim.
function band(d2: number, r: number, h: number, s: number): number {
  if (d2 >= (r + s) * (r + s)) return 0;
  const outside = Math.max(0, Math.sqrt(d2) - r);
  return h + Math.sqrt(Math.max(0, s * s - outside * outside));
}

/** Stay on the side from which the glass came. From above it can rest
 * on the arm. From beside or below use the separating plane at the last
 * centre, so the entire tick stays outside the rounded cylinder, even
 * when the requested endpoint is beyond the other side of a finger. */
export function heldGlassPush(arms: GlassArms, from: Vec3, to: Vec3, r: number, h: number): Vec3 | null {
  let push: Vec3 | null = null, deepest = 0;
  const vx = to[0] - from[0], vz = to[2] - from[2];
  const span = vx * vx + vz * vz;
  for (const { p, radius: s } of arms) {
    if (Math.min(from[1], to[1]) >= p[1]+h+s || Math.max(from[1], to[1]) <= p[1]-h-s) continue;
    const x = from[0]-p[0], z = from[2]-p[2];
    const u = span ? Math.max(0, Math.min(1, -(x*vx+z*vz)/span)) : 0;
    const across = band((x+u*vx)**2+(z+u*vz)**2, r, h, s);
    if (!across) continue;
    const y = from[1]-p[1];
    if (y >= across-1e-7) {
      const d = p[1]+across+.0001-to[1];
      if (d > deepest) { deepest=d; push=[0,d,0]; }
      continue;
    }
    const flat = Math.hypot(x,z);
    const around = Math.max(0,flat-r);
    const above = y - Math.max(-h,Math.min(h,y));
    const n = Math.hypot(around,above);
    // Only a moving hand can already be inside. Resolve toward the
    // nearest face rather than assigning the other hand a new pose.
    const ny = n ? above/n : h-Math.abs(y) <= r-flat || !flat ? (y < 0 ? -1 : 1) : 0;
    const scale = flat ? (n ? around/n : ny ? 0 : 1)/flat : 0;
    const nx = x*scale, nz = z*scale;
    const gap = nx*(to[0]-p[0])+ny*(to[1]-p[1])+nz*(to[2]-p[2]);
    const d = s+.0001+r*Math.hypot(nx,nz)+h*Math.abs(ny)-gap;
    if (d > deepest) { deepest=d; push=[nx*d,ny*d,nz*d]; }
  }
  return push;
}

/** Lowest safe crossing at or above the ordinary table path. A blocked
 * descent rejects this place, not the whole release. */
export function glassLift(arms: GlassArms, start: Vec3, end: Vec3, y: number, r: number, h: number): number | null {
  const dx = end[0] - start[0], dz = end[2] - start[2];
  const len2 = dx * dx + dz * dz;
  // With no horizontal leg the table moves directly to the support. Test
  // the whole open interval, including a drop that starts at a tangent.
  if (!len2) {
    const lo = Math.min(start[1], end[1]), hi = Math.max(start[1], end[1]);
    for (const { p, radius: s } of arms) {
      const d = band((p[0] - start[0]) ** 2 + (p[2] - start[2]) ** 2, r, h, s);
      if (d && lo < p[1] + d && hi > p[1] - d) return null;
    }
    return y;
  }
  let ceiling = Infinity;
  const bands: [number, number][] = [];
  for (const { p, radius: s } of arms) {
    const x = p[0] - start[0], z = p[2] - start[2];
    const down = band((x - dx) ** 2 + (z - dz) ** 2, r, h, s);
    if (down && Math.abs(end[1] - p[1]) < down) return null;
    if (down && end[1] < p[1]) ceiling = Math.min(ceiling, p[1] - down);
    const up = band(x * x + z * z, r, h, s);
    if (up && start[1] <= p[1] - up) ceiling = Math.min(ceiling, p[1] - up);
    if (y > ceiling) return null;
    const u = Math.min(1, Math.max(0, (x * dx + z * dz) / len2));
    const across = band((x - u * dx) ** 2 + (z - u * dz) ** 2, r, h, s);
    if (across && y < p[1] + across + .002) bands.push([p[1] - across, p[1] + across + .002]);
  }
  // A lift over a low finger can enter an earlier, higher one. Sweep
  // bottom-up, independent of the order of the hands or sleeve samples.
  bands.sort((a, b) => a[0] - b[0]);
  for (const [lo, hi] of bands) {
    if (y <= lo) break;
    y = Math.max(y, hi);
    if (y > ceiling) return null;
  }
  return y;
}
