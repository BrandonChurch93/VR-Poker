import type { Vec3 } from "../../core/world";
import { solids } from "../room/solids";
import { kindOf } from "./kinds";
import { FLOOR } from "./landing";
import type { FloorRect } from "./floor-pickup";
import { CRATE, SEATS, SEAT_HEIGHT_M, SIDE_TABLE, TABLE, type Flat } from "./layout";

// A ten stays flat throughout pickup; its corner, not its centre, has
// to miss the furniture. Keep a little room for the chord between ticks.
const [width, thick, depth] = kindOf("stack").size;
const reach = Math.hypot(width, depth) / 2;
const distance = (a: Flat, b: Flat) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const gap = ([x, z]: Flat, box: FloorRect) => Math.hypot(
  Math.max(0, box.x0 - x, x - box.x1), Math.max(0, box.z0 - z, z - box.z1));
const men = [SEATS.Sal, SEATS.Vince, SEATS.Donnie];

// A low freestanding room box can lie between the boards and the hand.
// Don't treat the bottom course of a tall pile as a top we can cross.
const lowBoxes = solids.filter(s => s.kind === "big" && s.min[1] <= 0 &&
  s.max[1] <= TABLE.feltY + TABLE.railRise && !solids.some(g =>
    g.kind === "big" && g.min[1] >= s.max[1] - 1e-6 &&
    g.min[0] < s.max[0] && g.max[0] > s.min[0] && g.min[2] < s.max[2] && g.max[2] > s.min[2]));

// Clip every leg, not just its endpoints, against the corner-expanded box.
// Leave a whole sample of lead: a chord that cuts across a bend can touch
// the box even where neither of its two sampled poses does.
function riseBy(route: Flat[], y: number, lead: number, high: number): number {
  for (const box of lowBoxes) {
    if (y - thick / 2 >= box.max[1]) continue;
    const pad = reach + lead;
    let walked = 0;
    for (let i = 1; i < route.length && walked < high; ++i) {
      const a = route[i - 1], b = route[i];
      let enter = 0, leave = 1;
      for (const k of [0, 1] as const) {
        const axis = k * 2, delta = b[k] - a[k];
        const lo = box.min[axis] - pad - a[k], hi = box.max[axis] + pad - a[k];
        if (delta === 0) {
          if (lo > 0 || hi < 0) { enter = 2; break; }
        } else {
          enter = Math.max(enter, (delta > 0 ? lo : hi) / delta);
          leave = Math.min(leave, (delta > 0 ? hi : lo) / delta);
        }
      }
      const leg = distance(a, b);
      if (enter <= leave) high = Math.min(high, walked + enter * leg);
      walked += leg;
    }
  }
  return high;
}

// The centre may settle outside a top while the end of the ten is
// underneath it. Slide it out on the boards first. A radial shove can
// put that same end under a neighbouring top in the narrow side gaps.
function liftBase(p: Flat): Flat {
  const room = (a: Flat) => Math.min(Math.hypot(...a) - TABLE.radius,
    gap(a, SIDE_TABLE), gap(a, CRATE), gap(a, FLOOR.chairBuilt));
  const missesMen = (a: Flat) => men.every(s => distance(a, s.at) >= s.solidRadius + reach);
  if (room(p) >= reach && missesMen(p)) return p;
  // The chair isn't a floor collider for a free throw. Even a ten at
  // its centre needs room to come out before going up.
  const chairWidth = FLOOR.chairBuilt.x1 - FLOOR.chairBuilt.x0;
  for (let d = 0.01; d <= chairWidth; d += 0.01) {
    for (let i = 0; i < 24; i++) {
      const angle = i * Math.PI / 12;
      const a: Flat = [p[0] + d * Math.cos(angle), p[1] + d * Math.sin(angle)];
      if (room(a) >= reach + 0.002 && missesMen(a)) return a;
    }
  }
  return p;
}

// Follow the two tangents and the short arc around the returning man's
// post. A straight pull from behind his chair would cross his body.
function across(a: Flat, b: Flat) {
  const seat = men.reduce((best, s) => distance(s.at, b) < distance(best.at, b) ? s : best);
  const [x, z] = seat.at, r = seat.solidRadius + reach + 0.008;
  const angle = (p: Flat) => Math.atan2(p[1] - z, p[0] - x);
  const tangent = (p: Flat) => Math.acos(Math.min(1, r / distance(p, seat.at)));
  const turn = angle(b) - angle(a);
  const short = Math.atan2(Math.sin(turn), Math.cos(turn));
  const arc = Math.abs(short) - tangent(a) - tangent(b);
  const points = [a];
  if (arc > 0) {
    const count = Math.ceil(arc / 0.15);
    for (let i = 0; i <= count; ++i) {
      const u = angle(a) + Math.sign(short) * (tangent(a) + arc * i / count);
      points.push([x + r * Math.cos(u), z + r * Math.sin(u)]);
    }
  }
  points.push(b);
  return points;
}

/** Sample the existing wait, not a new return clock. The horizontal
 * distance to a solid is a lower bound on how far along ANY route the
 * stack can first reach it. Rise before that distance, then carry over.
 * Use arc length for both legs so a short wait doesn't squash one leg
 * into a single frame. */
export function stackLiftAt(floor: Vec3, hand: Vec3, ticks: number, until: number, step: number): Vec3 {
  if (until >= 0) return hand;
  if (until <= -ticks) return floor;
  const [x, y, z] = floor;
  const a = liftBase([x, z]);
  const route = across(a, [hand[0], hand[2]]);
  let span = 0;
  for (let i = 1; i < route.length; i++) span += distance(route[i - 1], route[i]);
  const margin = reach + 0.025;
  const out = distance([x, z], a);
  // Horizontal travel plus the full rise bounds the length even when a
  // short pickup has to use all its ticks without easing.
  const lead = Math.max(step, (out + span + Math.abs(hand[1] - y)) / ticks);
  const high = riseBy(route, y, lead, Math.max(0, Math.min(Math.hypot(...a) - TABLE.radius, gap(a, SIDE_TABLE)) - margin));
  const low = Math.max(0, Math.min(gap(a, CRATE), gap(a, FLOOR.chairBuilt)) - margin);
  // A tick can straddle the turn, cutting its corner. Rise a full
  // ordinary step above the top before turning; distant throws also
  // have the horizontal lead in margin.
  const clear = thick / 2 + step + 0.01;
  const top = TABLE.feltY + TABLE.railRise + clear;
  const seat = SEAT_HEIGHT_M + clear;
  // Upper envelope of the required heights, in (distance, elevation).
  const profile: Flat[] = [[0, y]];
  if (low < high && (seat - y) * high > (top - y) * low) profile.push([low, seat]);
  const last = profile[profile.length - 1];
  if ((top - last[1]) * (span - last[0]) > (hand[1] - last[1]) * (high - last[0])) profile.push([high, top]);
  profile.push([span, hand[1]]);
  let length = out;
  for (let i = 1; i < profile.length; i++) length += distance(profile[i - 1], profile[i]);
  // Ease both ends when there is room. If even constant speed would
  // exceed the normal step, use all available ticks at that speed.
  const ramp = Math.max(0, Math.min(ticks / 6, ticks - length / (step - 1e-9)));
  const t = ticks + until;
  const travel = t < ramp ? t * t / (2 * ramp) :
    -until < ramp ? ticks - ramp - until * until / (2 * ramp) : t - ramp / 2;
  const d = length * travel / (ticks - ramp);
  if (d < out) return [x + (a[0] - x) * d / out, y, z + (a[1] - z) * d / out];
  const sample = (points: Flat[], along: number): Flat => {
    for (let i = 1; i < points.length; i++) {
      const p = points[i - 1], q = points[i], leg = distance(p, q);
      if (along < leg) return [p[0] + (q[0] - p[0]) * along / leg, p[1] + (q[1] - p[1]) * along / leg];
      along -= leg;
    }
    return points[points.length - 1];
  };
  const [along, height] = sample(profile, d - out);
  const [px, pz] = sample(route, along);
  return [px, height, pz];
}
