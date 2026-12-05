// The two generic grips of config hands.genericGrips, used for every thing in Phase 2 (the core grips
// are authored when their things are built). A grip says: where the thing sits in the hand's frame,
// how far each finger closes on it, and where the thumb's seat is. The fingers are closed onto the
// stand-in shape by search, so no finger passes into the thing it holds.
import { standIn } from "../core/parts";
import type { FiveFingers, HandSide, Pose, Vec3 } from "../core/world";
import { add, dist, len, lerp, norm, qAxis, scale, sub } from "./math";
import type { ThingShape } from "./port";
import { HAND, PINCH, fingerChain, palmPointLocal, pinchPointLocal, thumbChain } from "./skeleton";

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
    // a thin plate held between thumb and index: its face across the pinch, which in this hand is along y
    const inPlane = Math.hypot(d[0], d[2]);
    if (inPlane > shape.radius) return -1;
    return shape.halfHeight + HAND.tipRadius - Math.abs(d[1]);
  }
  return shape.radius + HAND.tipRadius - len(d);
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
    const centre = pinchPointLocal(side);
    const body = gripBody(shape);
    // A flat thing is held by its near edge, reaching out past the fingertips. A round one sits between the two tips.
    // Ranking card is gripped in its dedicated bottom margin (B397a) so no hand name or pip is covered.
    const edgeShare = shape.kind === "ranking_card" ? 0.88 : 0.6;
    const held: Vec3 = shape.flat ? add(centre, [0, 0, -body.radius * edgeShare]) : centre;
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
