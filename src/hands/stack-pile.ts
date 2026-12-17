import { add, dot, rot, scale, sub, toLocal } from "./math";
import type { Quat, Vec3 } from "../core/world";
import type { ThingShape } from "./port";

type Banded = ThingShape & { flatHalf: [number, number] };
/** Where a lying stack lay across the felt, and how it was turned (table-port.ts, the stacks a hand shoved). */
export interface LainAt { x: number; z: number; q: Quat }

// Separating axes of two lying stacks' outlines, as each is turned. The
// upper rests on the lower only with its underside on the lower's top and
// with area shared: a shared edge alone carries nothing.
const restsOn = (a: Banded, b: Banded): boolean => {
  if (b.p[1] <= a.p[1] || Math.abs(b.p[1] - b.halfHeight - (a.p[1] + a.halfHeight)) > 1e-6) return false;
  const x = rot(a.q, [1, 0, 0]), z = rot(a.q, [0, 0, 1]);
  const u = rot(b.q, [1, 0, 0]), v = rot(b.q, [0, 0, 1]);
  const delta = sub(b.p, a.p);
  for (const axis of [x, z, u, v]) {
    const halfA = a.flatHalf[0] * Math.abs(dot(axis, x)) + a.flatHalf[1] * Math.abs(dot(axis, z));
    const halfB = b.flatHalf[0] * Math.abs(dot(axis, u)) + b.flatHalf[1] * Math.abs(dot(axis, v));
    if (Math.abs(dot(delta, axis)) >= halfA + halfB - 1e-9) return false;
  }
  return true;
};

// Only a stack that lies flat on the table, turned about the upright as it may be.
const lyingFlat = (s: ThingShape): s is Banded => {
  if (s.kind !== "stack" || s.where !== "table" || !s.flatHalf) return false;
  const tilt = s.q[0] ** 2 + s.q[2] ** 2;
  return Math.min(tilt, 1 - tilt) <= 1e-6;
};

/**
 * THE UNDERSIDE OF THE PILE A LYING STACK IS OF (the lead's B10419, Dec 17, 2026: "inside a continuous supported
 * pile"; "a point genuinely below the whole pile ... is still a negative"): the lowest underside of the lying
 * stacks `base` rests on, directly or through others (its own where it rests on none). Whose the stacks are is
 * not asked: a pile is what rests on what.
 */
export const pileFloor = (base: ThingShape, shapes: readonly ThingShape[]): number => {
  let floor = base.p[1] - base.halfHeight;
  if (!lyingFlat(base)) return floor;
  const pile = [base];
  for (const s of shapes.filter(lyingFlat).sort((a, b) => b.p[1] - a.p[1])) {
    if (s === base || !pile.some(upper => restsOn(s, upper))) continue;
    pile.push(s);
    floor = Math.min(floor, s.p[1] - s.halfHeight);
  }
  return floor;
};

/**
 * THE STACK A HAND COMES DOWN ON (the lead's B10380, Dec 17, 2026: "shared oriented-outline, topmost-supported
 * selection for both hands, using genuine projected grip/ray, not object name"). One question for the fingers'
 * reach (table-port.ts, the pinch's point carried straight down from the wrist's height) and the mouse's press
 * (sources/mouse.ts, the line from his eyes through the pointer), the same the photographs have (print-pile.ts).
 *
 * `base` is the lying stack the hand would take. Every lying stack that rests on it, or on one that does, is
 * walked upward (underside on the top below, outlines sharing area as they are turned: contact, not a distance
 * between middles), and the highest of them, the base among them, whose own top the line meets inside its own
 * outline is the one taken: the stack the hand touches first. A line that comes from the side or from below, or
 * that meets no top of that pile inside its outline, leaves the base.
 *
 * MEASURED before this (tests/table.award-early-pickup.test.ts, Z, the night's own two top stacks as turned): the
 * fingers' reach offered the stack UNDER first from 17 mm between the middles on, to the 67 mm (long side) and
 * 31.5 mm (short side) the table's pile rule lays one stack on another by; the mouse's press read a 31.5 mm
 * circle. A controller's hand in the night took a stack from under one lying on it 22 mm off.
 */
export const exposedStack = (
  base: ThingShape, shapes: readonly ThingShape[], from: Vec3, ray: Vec3,
  eligible: (s: ThingShape) => boolean,
  lain?: (s: ThingShape) => LainAt | undefined,
): ThingShape => {
  if (base.kind !== "stack" || ray[1] >= -1e-6) return base;
  const banded = (s: ThingShape): s is Banded => lyingFlat(s) && eligible(s);
  const covers = (s: Banded) => {
    const t = (s.p[1] + s.halfHeight - from[1]) / ray[1];
    if (t <= 0) return false;
    const at = add(from, scale(ray, t));
    const p = toLocal(s, at);
    if (Math.abs(p[0]) <= s.flatHalf[0] && Math.abs(p[2]) <= s.flatHalf[1]) return true;
    // B10440: its outline as it lay before this same hand's flat shoved it (table-port.ts, the shoved): its top
    // where it is now, its place across the felt and its turn as they were. It is still asked to be of the pile
    // as the stacks lie NOW (`connected`, below), and the hands unit measures its reach to it where it is now.
    const l = lain?.(s);
    if (!l) return false;
    const o = toLocal({ p: [l.x, s.p[1], l.z], q: l.q }, at);
    return Math.abs(o[0]) <= s.flatHalf[0] && Math.abs(o[2]) <= s.flatHalf[1];
  };
  if (!banded(base)) return base;
  const connected = [base];
  let hit = covers(base) ? base : null;
  for (const s of shapes.filter(banded).sort((a, b) => a.p[1] - b.p[1])) {
    if (s === base || !connected.some(lower => restsOn(lower, s))) continue;
    connected.push(s);
    if (covers(s)) hit = s;
  }
  return hit ?? base;
};
