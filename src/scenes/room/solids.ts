// The room's solids, for the table's loose things and the hands (a thing that leaves the table lands on the
// floor or a wall and stays there; a hand stops at a wall). Plain data and plain functions; no three.js.
// Every solid is a box standing square to the room, made from a row of layout.ts. A keg is its box.
import type { Vec3 } from "../../core/world";
import { door, lamp, places, shell, type SolidKind } from "./layout";

export interface Solid {
  /** The id of the row in layout.ts (`lamp.shade` for the lamp). */
  id: string;
  kind: SolidKind;
  /** The part of parts/PARTS.json it belongs to. */
  part: string;
  min: Vec3;
  max: Vec3;
}

const boxOf = (at: Readonly<Vec3>, size: Readonly<Vec3>): Pick<Solid, "min" | "max"> => ({
  min: [at[0] - size[0] / 2, at[1] - size[1] / 2, at[2] - size[2] / 2],
  max: [at[0] + size[0] / 2, at[1] + size[1] / 2, at[2] + size[2] / 2],
});

/** Every solid of the room, in the order of layout.ts, then the lamp's shade where it hangs at rest. */
export const solids: readonly Solid[] = [
  ...places.filter((p) => p.solid !== null).map((p) => ({ id: p.id, kind: p.solid as SolidKind, part: p.part as string, ...boxOf(p.at, p.size) })),
  { id: "lamp.shade", kind: "hanging" as const, part: "room.lamp", ...boxOf([lamp.pivot[0], lamp.drawn.rimY + lamp.drawn.shadeHigh / 2, lamp.pivot[2]], [lamp.drawn.shadeRadius * 2, lamp.drawn.shadeHigh, lamp.drawn.shadeRadius * 2]) },
];

/** The kinds nothing passes through. The beads (`curtain`) let a thing through; the lamp (`hanging`) gives way. */
export const BLOCKING: readonly SolidKind[] = ["floor", "wall", "ceiling", "big"];
const blocking = solids.filter((s) => BLOCKING.includes(s.kind));
const big = solids.filter((s) => s.kind === "big");

// The boxes of air a thing or a hand can be in: the room, the doorway through the back wall, and the alcove behind
// the beads, which is wider than the door to the right behind the wall (they meet in the doorway).
const alcoveBack = Math.max(...places.filter((p) => p.id === "alcove.back").map((p) => p.at[2] + p.size[2] / 2));
const air: readonly { min: Vec3; max: Vec3 }[] = [
  { min: [shell.xLeft, 0, shell.zBack], max: [shell.xRight, shell.ceiling, shell.zOutside] },
  { min: [door.x - door.width / 2, 0, alcoveBack], max: [door.x + door.width / 2, door.height, shell.zBack + shell.wallThick] },
  { min: [door.x - door.width / 2, 0, alcoveBack], max: [door.x + door.width / 2 + door.alcoveWiderRight, door.alcoveHigh, shell.zBack - shell.wallThick] },
];
const nearestInside = (point: Readonly<Vec3>, radius: number): Vec3 => {
  let best: Vec3 = [point[0], point[1], point[2]];
  let least = Infinity;
  for (const box of air) {
    const q: Vec3 = [0, 0, 0];
    for (let i = 0; i < 3; i++) {
      const lo = box.min[i] + radius;
      const hi = box.max[i] - radius;
      q[i] = lo > hi ? (lo + hi) / 2 : Math.min(hi, Math.max(lo, point[i]));
    }
    const d = Math.hypot(q[0] - point[0], q[1] - point[1], q[2] - point[2]);
    if (d < least) [best, least] = [q, d];
  }
  return best;
};

export const solidById = (id: string): Solid | undefined => solids.find((s) => s.id === id);

/** Is the point inside a solid (of the kinds given)? Returns the first it is inside, or null. */
export const solidAt = (p: Readonly<Vec3>, kinds: readonly SolidKind[] = BLOCKING): Solid | null =>
  solids.find((s) => kinds.includes(s.kind) && p[0] > s.min[0] && p[0] < s.max[0] && p[1] > s.min[1] && p[1] < s.max[1] && p[2] > s.min[2] && p[2] < s.max[2]) ?? null;

export interface Stop {
  /** Where the ball may be. */
  p: Vec3;
  /** The solids that pushed it, nearest push last; empty when nothing was touched. */
  hit: string[];
  /** The way out of the last solid touched (a unit vector), or null. A thing bounces along it; a hand slides across it. */
  normal: Vec3 | null;
}
/**
 * Keeps a ball of the given radius out of the floor, the walls, the ceiling and the big things: the nearest
 * place it may be. A hand stops at a wall with this; a thing lands with it (normal [0, 1, 0] is something to rest on).
 */
export const stopAtSolids = (point: Readonly<Vec3>, radius = 0): Stop => {
  const hit: string[] = [];
  let normal: Vec3 | null = null;
  // The shell first: the inside of the room is the box of the room and the alcove behind the beads, and a ball
  // outside both is brought to the nearest place inside one of them, however far out it was (a wall has no far side).
  const p = nearestInside(point, radius);
  const out: Vec3 = [p[0] - point[0], p[1] - point[1], p[2] - point[2]];
  const far = Math.hypot(out[0], out[1], out[2]);
  if (far > 0) {
    normal = [out[0] / far, out[1] / far, out[2] / far];
    const inAlcove = p[2] < shell.zBack;
    if (out[0] !== 0) hit.push(inAlcove ? (out[0] > 0 ? "alcove.left" : "alcove.right") : out[0] > 0 ? "wall.left" : "wall.right");
    if (out[1] !== 0) hit.push(out[1] > 0 ? "floor" : inAlcove ? "alcove.ceiling" : "ceiling");
    if (out[2] !== 0) hit.push(out[2] < 0 ? "wall.outside" : inAlcove ? "alcove.back" : p[0] < door.x ? "wall.back.left" : "wall.back.right");
  }
  for (let pass = 0; pass < 4; pass++) {
    let moved = false;
    for (const s of big) {
      const near: Vec3 = [Math.min(s.max[0], Math.max(s.min[0], p[0])), Math.min(s.max[1], Math.max(s.min[1], p[1])), Math.min(s.max[2], Math.max(s.min[2], p[2]))];
      const d: Vec3 = [p[0] - near[0], p[1] - near[1], p[2] - near[2]];
      const far = Math.hypot(d[0], d[1], d[2]);
      if (far >= radius && far > 0) continue;
      if (far > 0) {
        // The middle is outside the box and the ball overlaps it: push straight away from the nearest point.
        normal = [d[0] / far, d[1] / far, d[2] / far];
        for (let i = 0; i < 3; i++) p[i] = near[i] + normal[i] * radius;
      } else {
        // The middle is inside the box: out through the nearest face.
        let best = Infinity;
        let axis = 0;
        let sign = 1;
        for (let i = 0; i < 3; i++) {
          const toMin = p[i] - s.min[i];
          const toMax = s.max[i] - p[i];
          if (toMin < best) [best, axis, sign] = [toMin, i, -1];
          if (toMax < best) [best, axis, sign] = [toMax, i, 1];
        }
        normal = [0, 0, 0];
        normal[axis] = sign;
        p[axis] = (sign > 0 ? s.max[axis] : s.min[axis]) + sign * radius;
      }
      if (!hit.includes(s.id)) hit.push(s.id);
      moved = true;
    }
    if (!moved) break;
  }
  return { p, hit, normal };
};

/** The height of what lies under a point: the top of the highest floor or big thing below it (the floor is 0). */
export const restUnder = (p: Readonly<Vec3>): { y: number; on: string } => {
  let y = -Infinity;
  let on = "";
  for (const s of blocking) {
    if (s.kind !== "floor" && s.kind !== "big") continue;
    if (p[0] < s.min[0] || p[0] > s.max[0] || p[2] < s.min[2] || p[2] > s.max[2]) continue;
    if (s.max[1] <= p[1] + 1e-6 && s.max[1] > y) [y, on] = [s.max[1], s.id];
  }
  return { y, on };
};
