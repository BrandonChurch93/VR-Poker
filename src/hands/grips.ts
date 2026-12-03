// The two generic grips of config hands.genericGrips, used for every thing in Phase 2 (the core grips
// are authored when their things are built). A grip says: where the thing sits in the hand's frame,
// how far each finger closes on it, and where the thumb's seat is. The fingers are closed onto the
// stand-in shape by search, so no finger passes into the thing it holds.
import { standIn } from "../core/parts";
import type { FiveFingers, HandSide, Pose, Quat, Vec3 } from "../core/world";
import { add, cross, dist, dot, len, lerp, norm, qAxis, scale, sub } from "./math";
import type { ThingShape } from "./port";
import { HAND, PINCH, THUMB_SIDE, fingerChain, palmPointLocal, pinchPointLocal, thumbChain } from "./skeleton";

export type GripName = "pinch" | "fist";
export interface Grip {
  name: GripName;
  /** Flat things on the table are taken in two stages. */
  twoStage: boolean;
  /** The thing's centre and turn in the hand's frame once held. */
  thingInHand: Pose;
  /** The curls of the settled grip, thumb first. */
  curl: FiveFingers;
  /** How closed the pinch is in the settled grip (the thing keeps thumb and index apart). */
  pinch: number;
  /** The thumb's seat on the thing, in the hand's frame. */
  thumbSeat: Vec3;
}

/** Kinds held in the whole hand; everything else is pinched. One marked list, until the core grips are authored. */
const FIST_KINDS = new Set(["glass", "whiskey_glass", "whiskey_bottle", "beer_bottle", "roll", "keys", "lighter", "bottle_opener", "can"]);
export const gripNameFor = (shape: ThingShape): GripName => (FIST_KINDS.has(shape.kind) || (!shape.flat && shape.radius > 0.024) ? "fist" : "pinch");

/** How far a fingertip of the stand-in hand is inside a thing's stand-in shape, metres (0 or less: outside). */
export const depthInThing = (tipLocal: Vec3, centreLocal: Vec3, shape: Pick<ThingShape, "radius" | "halfHeight" | "flat">): number => {
  const d = sub(tipLocal, centreLocal);
  if (shape.flat) {
    // a thin plate/disc held between thumb and index: signed distance to cylinder (radius, halfHeight)
    const dr = Math.max(0, Math.hypot(d[0], d[2]) - shape.radius);
    const dy = Math.max(0, Math.abs(d[1]) - shape.halfHeight);
    if (dr === 0 && dy === 0) return shape.halfHeight + HAND.tipRadius - Math.abs(d[1]);
    return HAND.tipRadius - Math.hypot(dr, dy);
  }
  return shape.radius + HAND.tipRadius - len(d);
};

/** Quaternion whose local +y aligns with `up` (used to seat a pinched disc squarely between thumb and index pads). */
const qFromUp = (up: Vec3): Quat => {
  const y = norm(up);
  const ref: Vec3 = Math.abs(y[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  const x = norm(cross(ref, y));
  const z = cross(x, y);
  const m00 = x[0], m01 = y[0], m02 = z[0], m10 = x[1], m11 = y[1], m12 = z[1], m20 = x[2], m21 = y[2], m22 = z[2];
  const tr = m00 + m11 + m22;
  if (tr > 0) { const s = Math.sqrt(tr + 1) * 2; return [(m21 - m12) / s, (m02 - m20) / s, (m10 - m01) / s, s / 4]; }
  if (m00 > m11 && m00 > m22) { const s = Math.sqrt(1 + m00 - m11 - m22) * 2; return [s / 4, (m01 + m10) / s, (m02 + m20) / s, (m21 - m12) / s]; }
  if (m11 > m22) { const s = Math.sqrt(1 + m11 - m00 - m22) * 2; return [(m01 + m10) / s, s / 4, (m12 + m21) / s, (m02 - m20) / s]; }
  const s = Math.sqrt(1 + m22 - m00 - m11) * 2;
  return [(m02 + m20) / s, (m12 + m21) / s, s / 4, (m10 - m01) / s];
};

const closeOnto = (chainTip: (curl: number) => Vec3, from: number, to: number, centre: Vec3, shape: Pick<ThingShape, "radius" | "halfHeight" | "flat">): number => {
  // the first curl, walking from open, at which the tip touches the thing; `to` if it never does
  let last = from;
  for (let i = 1; i <= 200; i++) {
    const c = lerp(from, to, i / 200);
    if (depthInThing(chainTip(c), centre, shape) > 0) return last;
    last = c;
  }
  return to;
};

/** The stand-in body the fingers close on: a plate for a flat thing, a ball for anything else. */
export const gripBody = (shape: Pick<ThingShape, "kind" | "radius" | "halfHeight" | "flat">) =>
  shape.flat ? { radius: shape.radius, halfHeight: shape.halfHeight, flat: true } : { radius: Math.min(shape.radius, 0.04), halfHeight: shape.halfHeight, flat: false };
/** How far each finger (thumb first) can close before it touches the thing where it is in the hand now. */
export const closeLimits = (side: HandSide, centreLocal: Vec3, shape: Pick<ThingShape, "kind" | "radius" | "halfHeight" | "flat">): FiveFingers => {
  const body = gripBody(shape);
  const out = [closeOnto((c) => thumbChain(side, c)[3], 0, 1, centreLocal, body)];
  for (let f = 1; f <= 4; f++) out.push(closeOnto((c) => fingerChain(side, f, c)[3], 0, 1, centreLocal, body));
  return out as FiveFingers;
};

/** The generic grip of a thing for one hand. */
export const gripFor = (side: HandSide, shape: ThingShape): Grip => {
  const name = gripNameFor(shape);
  standIn(name === "pinch" ? "hands.grip.pinch" : "hands.grip.fist");
  if (name === "pinch") {
    const t = THUMB_SIDE(side);
    const body = gripBody(shape);
    if (shape.kind === "fan") {
      // Fan plate sits 50 mm below the cards' middles (table-port.ts FAN_PLATE_BELOW_MIDDLES_M),
      // so place the plate near z = -80 mm, y = -39.5 mm: thumb pad presses the front face (-y)
      // without cutting any card edge, while index/middle/ring support the back face (+y) with zero air gap.
      const held: Vec3 = [t * 0.034, -0.0395, -0.084];
      const thumb = 0.66;
      const index = 0.248;
      const tip = thumbChain(side, thumb)[3];
      return {
        name,
        twoStage: true,
        thingInHand: { p: held, q: qAxis([0, 0, 1], Math.PI) },
        curl: [thumb, index, 0.216, 0.275, 0.9],
        pinch: 0,
        thumbSeat: add(tip, scale(norm(sub(held, tip)), HAND.tipRadius)),
      };
    }
    if (shape.kind === "card") {
      // Single card held between opposing pads: thumb pad on front face (-y), index pad on back face (+y),
      // kept within 20 mm of pinchPointLocal so pull-from-fan reaches cleanly within grabReachM.
      const held: Vec3 = [t * 0.046, -0.0408, -0.114];
      const thumb = 0.65;
      const index = 0.26;
      const tip = thumbChain(side, thumb)[3];
      return {
        name,
        twoStage: true,
        thingInHand: { p: held, q: qAxis([0, 0, 1], Math.PI) },
        curl: [thumb, index, 0.9, 0.9, 0.9],
        pinch: 0,
        thumbSeat: add(tip, scale(norm(sub(held, tip)), HAND.tipRadius)),
      };
    }
    if (shape.kind === "chip") {
      // Poker chip pinched cleanly face-to-face between opposing thumb and index pads,
      // extending palmar-outward (-y/-z) so all phalanges j0..j3 stay clear with zero interpenetration.
      const thumb = 0.59;
      const index = 0.45;
      const thTip = thumbChain(side, thumb)[3];
      const ixTip = fingerChain(side, 1, index)[3];
      const axis = norm(sub(ixTip, thTip));
      const mid = scale(add(thTip, ixTip), 0.5);
      const want: Vec3 = [0, -1, -0.4];
      const inPlaneOut = norm(sub(want, scale(axis, dot(want, axis))));
      const held = add(mid, scale(inPlaneOut, body.radius * 0.6));
      return {
        name,
        twoStage: true,
        thingInHand: { p: held, q: qFromUp(axis) },
        curl: [thumb, index, 0.9, 0.9, 0.9],
        pinch: 0,
        thumbSeat: add(thTip, scale(axis, HAND.tipRadius)),
      };
    }
    const centre = pinchPointLocal(side);
    // A flat thing is held by its near edge, reaching out past the fingertips. A round one sits between the two tips.
    const held: Vec3 = shape.flat ? add(centre, [0, 0, -body.radius * 0.6]) : centre;
    const thumb = closeOnto((c) => thumbChain(side, c)[3], 0, PINCH.thumb, held, body);
    const index = closeOnto((c) => fingerChain(side, 1, c)[3], 0, PINCH.index, held, body);
    // the other three fingers tuck back out of the way, and stop on the thing if they meet it
    const rest = [2, 3, 4].map((f) => (depthInThing(fingerChain(side, f, 0.9)[3], held, body) <= 0 ? 0.9 : closeOnto((c) => fingerChain(side, f, c)[3], 0, 0.9, held, body)));
    const tip = thumbChain(side, thumb)[3];
    return {
      name,
      twoStage: shape.flat,
      // a flat thing's face (its own +y) is on the palm's side (the hand's -y): palm down lays it face down
      thingInHand: { p: held, q: shape.flat ? qAxis([0, 0, 1], Math.PI) : [0, 0, 0, 1] },
      curl: [thumb, index, rest[0], rest[1], rest[2]],
      pinch: 0,
      thumbSeat: add(tip, scale(norm(sub(held, tip)), HAND.tipRadius)),
    };
  }
  const body = gripBody(shape);
  const r = body.radius;
  const centre = add(palmPointLocal(side), [0, -r * 0.55, -0.012]);
  const curls: number[] = [closeOnto((c) => thumbChain(side, c)[3], 0, 1, centre, body)];
  for (let f = 1; f <= 4; f++) curls.push(closeOnto((c) => fingerChain(side, f, c)[3], 0, 1, centre, body));
  const tip = thumbChain(side, curls[0])[3];
  return {
    name,
    twoStage: false,
    thingInHand: { p: centre, q: [0, 0, 0, 1] },
    curl: curls as FiveFingers,
    pinch: 0,
    thumbSeat: add(tip, scale(norm(sub(centre, tip)), Math.max(0, Math.min(HAND.tipRadius, dist(centre, tip) - r)))),
  };
};
