// The hands system (slot "hands"): from the inputs of a tick to the clay hands of world.hands.
// The same code serves tracked hands, controllers, mouse hands and scripted hands: all four are
// Inputs (src/core/world.ts). It decides what each hand holds, moves the fingers into the grip over
// hands.checks.blendInSeconds, keeps the clay hand out of the table, the walls and the men, reads a
// knock and the watch, and says where the held thing is and how fast the real hand moves, so the
// table can carry it and throw it.
import type { Ctx, FiveFingers, FrameInfo, HandInput, HandSide, HandState, Inputs, Pose, Quat, System, Vec3, World } from "../core/world";
import { HAND_SIDES } from "../core/world";
import { helpOnWrist, helpSheetAt } from "../ui/help";
import { eggDepth } from "./egg";
import { fingerDepthInFlat, highRollSeat, LAMP_CHAIN_HANDLE, onExtinguisher, padHalf, skinPoints } from "./grips";
import { glassArms, type GlassArms } from "./glass-arms";
import { glassPush, outlineOf, outlinesMeet, stackLift, type GlassClearance, type StackClearance } from "./felt-outline";
import { READ_CARD_HOLDS, aimedTurn, closeOnReadCard, bodyTurnInto, chainGripFor, closeLimits, closeLimitsHeld, facesOut, fistOn, flatMidY, isAimed, flatTurnInto, genericGripFor, gripFor, heldAs, isFistOutlined, isFlatCore, isPadded, isPinchOutlined, isWrapped, LEVEL_WAY, levelWayOf, onLevelWay, turnInto, wrapAxis, type Grip } from "./grips";
import { add, clamp01, copyPose, cross, dist, dot, len, lerp, lerp3, norm, qAxis, qConj, qMul, qSafe, qSlerp, rot, scale, smooth, sub, tidy, tidy3, tidyQ, toLocal, toRoom } from "./math";
import type { Solid, TablePort, ThingShape } from "./port";
import { HAND, handPoints, JOINT, jointPlace, palmPointLocal, pinchPointLocal, shownCurls } from "./skeleton";
import { releaseHold } from "./release";
import { emptyHandsMore, type HandMore, type HandsMore, type HeldBackBy, type ManPart } from "./state";
import { farFromSpot, touchedSpot, watchSpots } from "./watch";
import { watchWrist } from "./watch-seat";
import { landPad, lyingCards, overThing, struckThing } from "./bare";
import { handsTuning as T } from "./tuning";
import { BOUND, REACH, STROKE_BACK, isBodied } from "./reach";
import { headLean, shoulderOf, SLEEVE, xrArmPose } from "./sleeve";

export const moreOf = (world: Readonly<World>): HandsMore => world.hands.more;
const ticksOf = (seconds: number, ctx: Ctx) => Math.max(1, Math.round(seconds * ctx.clock.tickHz));

export interface TableRail {
  feltRadius: number;
  railRise: number;
}

/** A thing asked back by the table's slide is not asked again by the same hand before this many ticks after its way's end. */
const SLIDE_AGAIN_TICKS = 30;
/** The most the closing fingers put the solid hand up from the real one in one tick, metres (the lead's B1382, 7: the bar is 5 mm a tick). */
const CLOSE_RISE_M = 0.004;

/** The way out of an ellipsoid, written by eggDepth and read at once. */
const EGG_OUT: Vec3 = [0, 0, 1];
const finiteEgg = (q: Quat, half: Vec3): boolean =>
  Number.isFinite(q[0]) && Number.isFinite(q[1]) && Number.isFinite(q[2]) && Number.isFinite(q[3]) && half[0] > 0 && half[1] > 0 && half[2] > 0 && Number.isFinite(half[0] + half[1] + half[2]);

/** The catch-up's step made shorter (system, B8337): this share of the catch-up's own, so that what keeps it out again has room. */
const CATCH_UP_SHORTER = 0.98;
/** What the catch-up's step is held under its bar by, metres: the wrist is written in rounded numbers (math.ts, tidy). */
const CATCH_UP_ROOM_M = 1e-6;

const chainUpright = (real: Quat, grip: Pose): Quat => {
  const up = rot(real, rot(grip.q, [0, 1, 0]));
  const axis = cross(up, [0, 1, 0]);
  const sin = len(axis);
  return sin > 1e-9 ? qMul(qAxis(norm(axis), Math.atan2(sin, up[1])), real) : up[1] > 0 ? real : qMul(qAxis([1, 0, 0], Math.PI), real);
};

// The controller reaches the handle but the shortest upright turn can leave the
// wrist beyond the arm. Intersect its horizontal circle with the arm sphere once
// at take. Yaw preserves the seat, the cord axis and the height the room reads.
const chainArm = SLEEVE.upperArmM + SLEEVE.forearmM;
const chainTurnOnArm = (q: Quat, grip: Vec3, handle: Vec3, shoulder: Vec3): Quat => {
  const [x, y, z] = sub(handle, shoulder);
  const [gx, gy, gz] = rot(q, grip);
  if (Math.hypot(x - gx, y - gy, z - gz) <= chainArm) return q;
  const span = 2 * Math.hypot(x, z) * Math.hypot(gx, gz);
  if (span < 1e-12) return q;
  const reach = chainArm - CATCH_UP_ROOM_M;
  const cosine = (x * x + z * z + gx * gx + gz * gz + (y - gy) ** 2 - reach * reach) / span;
  if (cosine > 1) return q;
  const toward = Math.atan2(x * gz - z * gx, x * gx + z * gz);
  const yaw = toward - Math.sign(toward) * Math.acos(Math.max(-1, cosine));
  return qMul(qAxis([0, 1, 0], yaw), q);
};

// The chord to that turned seat runs through the index knuckle. Approach
// from the wrist side along the horizontal tangent of the outstretched arm.
// One projection of the two pinching fingers against the enclosing cylinder,
// not a pose search. Leave the last step to the seated grip itself.
const chainApproach = (side: HandSide, curl: FiveFingers, handle: Vec3, shoulder: Vec3,
  before: Vec3, at: Vec3, q: Quat, target: Vec3, steps: number, most: number): Vec3 => {
  const tangent = cross([0, 1, 0], sub(target, shoulder));
  const out = scale(norm(tangent), Math.sign(dot(tangent, sub(target, handle))));
  if (!len(out)) return at;
  let shift = 0;
  for (const f of [0, 1]) for (const point of skinPoints(side, f, curl[f], 0)) {
    const d = sub(add(at, rot(q, point.at)), handle);
    if (d[1] < -LAMP_CHAIN_HANDLE.halfHeight - point.skin) continue;
    const across = d[0] * out[2] - d[2] * out[0];
    const radius = LAMP_CHAIN_HANDLE.radius + point.skin;
    if (Math.abs(across) < radius)
      shift = Math.max(shift, Math.sqrt(radius * radius - across * across) - dot(d, out));
  }
  if (!shift) return at;
  const next = add(at, scale(out, shift));
  return dist(next, shoulder) <= chainArm - CATCH_UP_ROOM_M && dist(next, before) <= most - CATCH_UP_ROOM_M &&
    dist(next, target) <= steps * most - CATCH_UP_ROOM_M ? next : at;
};

type HandOffset = { d: Vec3; r: number; floorOnly?: true; below?: number; stack?: StackClearance; glass?: GlassClearance; dieLift?: (wrist: Vec3) => number };

// Only the empty clay hand. Reuse its skin samples when keepOut slides the
// wrist sideways or retries a shortened step. The measured hand never moves.
const clearDice = (offsets: HandOffset[], dice: ThingShape[], side: HandSide, q: Quat, pinch: number, curl: FiveFingers, around: number) => {
  if (!dice.length) return;
  let fingers: { d: Vec3; r: number }[] | undefined;
  offsets[0]!.dieLift = wrist => {
    let lift = 0;
    for (const die of dice) {
      // The longest straight finger, palm and skin fit within 20 cm.
      if (dist(wrist, die.p) > 0.2 + len(padHalf(die))) continue;
      fingers ??= shownCurls(pinch, curl).flatMap((c, i) =>
        skinPoints(side, i, c, around).map(point => ({ d: rot(q, point.at), r: point.skin + CATCH_UP_ROOM_M })));
      const half = padHalf(die);
      for (const { d, r } of fingers) {
        const top = die.p[1] + die.halfHeight - (wrist[1] + d[1]);
        if (top + r <= lift) continue;
        // A settled cube has one axis vertical, whichever face is up.
        // Project onto its middle plane: that local component vanishes.
        const local = toLocal(die, [wrist[0] + d[0], die.p[1], wrist[2] + d[2]]);
        let square = r * r;
        for (let i = 0; i < 3; i++) square -= Math.max(0, Math.abs(local[i]!) - half[i]!) ** 2;
        if (square > 0) lift = Math.max(lift, top + Math.sqrt(square));
      }
    }
    return lift;
  };
};

/** Pushes a wrist place out of every solid, given the hand's points relative to the wrist. Returns the new place and whether it moved. */
export const keepOut = (
  wrist: Vec3,
  offsets: HandOffset[],
  feltY: number,
  tableRadius: number,
  solids: Solid[],
  rail?: TableRail,
): { p: Vec3; moved: boolean; by?: { name: string; at: Vec3 } } => {
  if (!Number.isFinite(wrist[0]) || !Number.isFinite(wrist[1]) || !Number.isFinite(wrist[2])) {
    return { p: [0, Number.isFinite(feltY) ? feltY + 0.15 : 0.9, 0.3], moved: true };
  }
  let p = wrist;
  let moved = false;
  // `by`: the solid that pushed the hand the farthest in one pass, and the middle of the hand's point it pushed
  // (the table and its rail have no name here)
  let by: { name: string; at: Vec3 } | undefined;
  let byDepth = 0;
  for (let pass = 0; pass < 8; pass++) {
    let deepest = offsets[0]?.dieLift?.(p) ?? 0;
    let push: Vec3 = [0, deepest, 0];
    let pusher: { name: string; at: Vec3 } | undefined;
    for (const o of offsets) {
      if (!Number.isFinite(o.d[0]) || !Number.isFinite(o.d[1]) || !Number.isFinite(o.d[2]) || !Number.isFinite(o.r)) continue;
      const c = add(p, o.d);
      const below = o.below ?? o.r;
      const r = Math.hypot(c[0], c[2]);
      // the table: a round slab under the felt, plus the raised leather rail ring (feltRadius < r <= tableRadius)
      if (r <= tableRadius) {
        const surfaceY = rail && r > rail.feltRadius ? feltY + rail.railRise : feltY;
        if (c[1] - below < surfaceY) {
          const depth = surfaceY - (c[1] - below);
          if (depth > deepest) {
            deepest = depth;
            push = [0, depth, 0];
            pusher = undefined;
          }
        }
      }
      // During a pinch the actual stack is between its pickup pose and the grip.
      // The point used to choose a grip is not its centre. Recheck the support
      // after each sideways correction, lifting the clay wrist and cash together.
      if (o.stack || o.glass) {
        const correction = o.glass && glassPush(c, o.glass);
        const depth = correction ? len(correction) : o.stack ? stackLift(c, o.stack) : 0;
        if (depth > deepest) {
          deepest = depth;
          push = correction || [0, depth, 0];
          pusher = undefined;
        }
      }
      if (o.floorOnly) continue;
      for (const s of solids) {
        if (s.kind === "ball") {
          if (!Number.isFinite(s.c[0]) || !Number.isFinite(s.c[1]) || !Number.isFinite(s.c[2]) || !Number.isFinite(s.r)) continue;
          if (s.q && s.half) {
            // a head as drawn: an ellipsoid (the lead's B2948), not a ball
            if (!finiteEgg(s.q, s.half)) continue;
            const depth = eggDepth(s.c, s.q, s.half, c, o.r, EGG_OUT);
            if (depth > deepest) {
              deepest = depth;
              push = scale(EGG_OUT, depth);
              pusher = { name: s.name, at: c };
            }
            continue;
          }
          const away = sub(c, s.c);
          const depth = s.r + o.r - len(away);
          if (depth > deepest) {
            deepest = depth;
            push = scale(len(away) > 1e-9 ? norm(away) : [0, 0, 1], depth);
            pusher = { name: s.name, at: c };
          }
        } else {
          for (let a = 0; a < 3; a++) {
            if (!Number.isFinite(s.min[a]) || !Number.isFinite(s.max[a])) continue;
            const low = s.min[a] + (a === 1 ? below : o.r) - c[a];
            const high = c[a] + o.r - s.max[a];
            if (low > deepest) {
              deepest = low;
              push = [a === 0 ? low : 0, a === 1 ? low : 0, a === 2 ? low : 0];
              pusher = { name: s.name, at: c };
            }
            if (high > deepest) {
              deepest = high;
              push = [a === 0 ? -high : 0, a === 1 ? -high : 0, a === 2 ? -high : 0];
              pusher = { name: s.name, at: c };
            }
          }
        }
      }
    }
    if (deepest <= 1e-9) break;
    if (pusher && deepest > byDepth) {
      by = pusher;
      byDepth = deepest;
    }
    p = add(p, push);
    moved = true;
  }
  return by ? { p, moved, by } : { p, moved };
};

/** A hand's point this far up from a man's head's level, as a share of the way to straight over it, is on his crown. */
const CROWN_UP = 0.6;
/** The same for his body's ball: above it the hand is on his shoulder (the ball's middle is 0.35 m under his eyes). */
const SHOULDER_UP = 0.35;
/** Within this of straight in front of his body (the cosine of 60 degrees) the hand is on his chest. */
const CHEST_FRONT = 0.5;
/**
 * WHICH MAN AND WHICH PART OF HIM HOLDS A HAND BACK (the lead's B2816, 2). The table's port gives each man as two
 * solids (table-port.ts, solids: "<man>.head", his head as drawn, and "<man>.body", 0.22 m, 0.35 m under his eyes).
 * `by` is the ball that pushed the hand farthest this tick and the middle of the hand's point it pushed; the part
 * is read from where that point stands on the ball, the man's front being the way from him to the table's middle:
 *   head ball: over CROWN_UP "hair" (his crown, whether or not hair grows on it); else on his front half "face";
 *              else "head" (the sides behind his ears and the back).
 *   body ball: over SHOULDER_UP "shoulder"; else within 60 degrees of his front "chest"; else "arm" (his upper arm
 *              at his side, and what is behind it).
 * "hand" is in the list and is never given today: the port has no solid for a man's forearm or hand, so a hand
 * that goes to them is not held back and has no row. Null: no such ball (the table, the rail, a wall).
 */
export const heldBackBy = (by: { name: string; at: Vec3 } | undefined, solids: Solid[]): { man: HeldBackBy["man"]; part: ManPart } | null => {
  if (!by) return null;
  const [man, which] = by.name.split(".");
  if ((man !== "Sal" && man !== "Vince" && man !== "Donnie") || (which !== "head" && which !== "body")) return null;
  const ball = solids.find((s) => s.name === by.name);
  if (!ball || ball.kind !== "ball") return null;
  const out = sub(by.at, ball.c);
  const u = len(out) > 1e-9 ? norm(out) : ([0, 1, 0] as Vec3);
  const flat = Math.hypot(ball.c[0], ball.c[2]);
  const front: Vec3 = flat > 1e-9 ? [-ball.c[0] / flat, 0, -ball.c[2] / flat] : [0, 0, 1];
  const ahead = dot(u, front);
  if (which === "head") return { man, part: u[1] >= CROWN_UP ? "hair" : ahead >= 0 ? "face" : "head" };
  return { man, part: u[1] >= SHOULDER_UP ? "shoulder" : ahead >= CHEST_FRONT ? "chest" : "arm" };
};

/**
 * A MAN'S OWN THING (the lead's B2843, 2; kit/13-SHOP.md, section 6: "He holds on, pulls back or covers them"): a
 * thing whose owner, as the port says it from world.things, is one of the three men. The player's hand is never
 * given the hold of it, whether the source names it (the scripted hand, the mouse) or only closes on it (a tracked
 * hand, a controller): this is asked in the one place a hold is given. The fingers close as they are asked and
 * `closedAt` is set as for any closing, which is what the shop hears as a hand on the man's thing.
 */
const mansOwn = (s: ThingShape): boolean => s.owner === "Donnie" || s.owner === "Vince" || s.owner === "Sal";

const fistOf = (curl: FiveFingers) => (curl[2] + curl[3] + curl[4]) / 3;
/** How far short of the last three fingers' curl the index may be and still be curled in with them. A controller's full squeeze leaves it 0.2 short; a pinch with the rest curled in, 0.6. */
const FIST_INDEX_SHORT = 0.25;
/** A fist: the last three fingers closed and the index curled in with them. A pinch, whose index stays out on the thumb, is not one. */
export const isFist = (h: Pick<HandInput, "curl">) => fistOf(h.curl) >= T.grabFist && h.curl[1] >= fistOf(h.curl) - FIST_INDEX_SHORT;
/**
 * A hand given by its joints whose index tip lies this near the palm's middle, metres, or nearer, does not pinch: it
 * is a fist, whose thumb's tip lies by its index's tip, so that a tracked hand's source reads a pinch on it (ruling
 * B3462). MEASURED on the hands' own joints, shut: a whole fist 34.6 mm (pinch read 0.83), a pinch with the rest loose
 * and one with the rest curled in 48.9 mm each; the bar lies midway. A hand with no joints (a controller) is not asked.
 * It binds only where a pinch alone takes (a card out of the fan the other hand holds). On the way shut a fist passes
 * through a half-closed hand that is a loose pinch (63.5 mm against 67.0 mm at half): that hand is not told apart.
 * A real hand's sizes on a headset: UNKNOWN.
 */
const PINCH_INDEX_OUT_M = 0.0417;
const indexInAtPalm = (side: HandSide, h: Pick<HandInput, "wrist" | "joints">): boolean =>
  h.joints !== null && h.joints.length >= 25 * 7 && dist(jointPlace(h.joints, JOINT["index-finger-tip"]), toRoom(h.wrist, palmPointLocal(side))) <= PINCH_INDEX_OUT_M;
export const isClosed = (h: Pick<HandInput, "pinch" | "curl">) => h.pinch >= T.grabPinch || fistOf(h.curl) >= T.grabFist;
export const isOpen = (h: Pick<HandInput, "pinch" | "curl">) => h.pinch <= T.releasePinch && fistOf(h.curl) <= T.releaseFist;

const same3 = (a: Vec3, b: Vec3) => a[0] === b[0] && a[1] === b[1] && a[2] === b[2];
const samePose = (a: Pose, b: Pose) => same3(a.p, b.p) && a.q[0] === b.q[0] && a.q[1] === b.q[1] && a.q[2] === b.q[2] && a.q[3] === b.q[3];
const still3 = (v: Vec3) => v[0] === 0 && v[1] === 0 && v[2] === 0;
export interface HandsOptions {
  /** False: every hand is stepped whole on every tick (for the test that the skip changes nothing). */
  skipStill?: boolean;
  /** Told each time a hand's step is skipped. */
  onSkip?: (side: HandSide, tick: number) => void;
}

export interface HandsSystem extends System {
  /** Disposes any built hand GPU resources and clears cached grips. Safe to call repeatedly. */
  dispose(): void;
}

const MAX_VALID_TICK = 1e9;
const MAX_HAND_SPEED = 50;
const TELEPORT_STEP_M = 2.0;

const finiteBounded3 = (v: Vec3 | undefined): v is Vec3 =>
  Array.isArray(v) &&
  Number.isFinite(v[0]) &&
  Number.isFinite(v[1]) &&
  Number.isFinite(v[2]) &&
  Math.abs(v[0]) <= 1e6 &&
  Math.abs(v[1]) <= 1e6 &&
  Math.abs(v[2]) <= 1e6;

/** How far under an aimed can's round its two end balls are kept (handColliderOffsets), metres. */
const AIMED_FLOOR_SLACK_M = 0.0005;
/** The small ball at the lowest point of each end's rim of an aimed can, metres. */
const AIMED_RIM_BALL_M = 0.005;
const handColliderOffsets = (
  side: HandSide,
  q: Pose["q"],
  pinch: number,
  curl: FiveFingers,
  heldShape: ThingShape | null,
  thingInHand: Pose | null,
  around = 0,
  supports?: readonly ThingShape[],
  arms?: GlassArms,
): HandOffset[] => {
  const local = handPoints(side, { p: [0, 0, 0], q }, pinch, curl, around);
  const offsets: HandOffset[] = [
    { d: [0, 0, 0], r: HAND.wristRadius },
    { d: rot(q, HAND.palmCollider), r: HAND.palmRadius },
    ...local.tips.map((d) => ({ d, r: HAND.tipRadius })),
    ...local.knuckles.map((d) => ({ d, r: HAND.knuckleRadius })),
  ];
  if (side === "left") {
    for (const wc of HAND.watchColliders) offsets.push({ d: rot(q, wc.at), r: wc.r });
  }
  if (heldShape && thingInHand) {
    // Match the underside used by the table both while closing the fingers at
    // floor level and when carrying a box over the rail. Its narrow side is
    // still the clearance against people and walls (B9773).
    const held = { d: rot(q, thingInHand.p), r: heldShape.flat ? heldShape.halfHeight : Math.min(heldShape.radius, heldShape.halfHeight) };
    if (supports?.length && heldShape.kind === "stack") {
      offsets.push({ ...held, stack: { turn: qMul(q, thingInHand.q), shape: heldShape, supports } });
    } else if (heldShape.kind === "glass") {
      // A 39 mm ball misses the bottom 3.5 mm of a standing glass.
      // Constrain the clay wrist, not the controller or its throw history.
      offsets.push({ ...held, below: heldShape.halfHeight, glass: { shape: heldShape, supports: supports ?? [], arms } });
    } else offsets.push(heldShape.kind === "boombox" ? { ...held, below: heldShape.halfHeight } : held);
    // Lift the wrist WITH the fan as the outside card nears the felt or rail. The table still owns
    // the separate route around a man's head. A small allowance covers rounding of the wrist pose.
    if (heldShape.floorCorners) {
      const mid = rot(q, thingInHand.p), turn = qMul(q, thingInHand.q);
      for (const c of heldShape.floorCorners) offsets.push({ d: add(mid, rot(turn, c)), r: 0.00002, floorOnly: true });
    }
    // THE HAND'S FLOOR FOR AN AIMED CAN (the lead's B8425; gates' find on 550921fe2: a led wrist turned the
    // extinguisher's body 14 mm into the felt). The one ball at its middle does not reach the ends of a tall thing
    // that is turned in the hand, so a spray can and the extinguisher (grips.ts, isAimed) carry more: a ball of the
    // round at each end of its axis (for a man's head and the walls), and a small one at the lowest point of each
    // end's rim (for the felt, which is flat: the round's own lowest point, exactly). The wrist is then kept where
    // the whole body is out of them, for every source. Half a millimetre under the round, so a can standing on
    // the felt is not pushed as it is taken.
    if (isAimed(heldShape) && heldShape.halfHeight > heldShape.radius) {
      const mid = rot(q, thingInHand.p);
      const axis = rot(q, rot(thingInHand.q, [0, 1, 0]));
      const along = scale(axis, heldShape.halfHeight - heldShape.radius);
      const r = heldShape.radius - AIMED_FLOOR_SLACK_M;
      offsets.push({ d: add(mid, along), r }, { d: sub(mid, along), r });
      // down, less its part along the axis: the way to the lowest point of a rim
      const down: Vec3 = [axis[1] * axis[0], axis[1] * axis[1] - 1, axis[1] * axis[2]];
      const out = len(down) > 1e-6 ? scale(norm(down), heldShape.radius) : ([0, 0, 0] as Vec3);
      for (const end of [1, -1]) {
        const rim = add(add(mid, scale(axis, end * heldShape.halfHeight)), out);
        offsets.push({ d: [rim[0], rim[1] + AIMED_RIM_BALL_M, rim[2]], r: AIMED_RIM_BALL_M - AIMED_FLOOR_SLACK_M });
      }
    }
  }
  return offsets;
};

/** A fist is striking the felt from this far above it, metres (the tallest thing on the table is the whiskey bottle, 0.28). */
const STRIKE_FROM_M = 0.3;
/** A thing the whole hand takes is where the palm faces when it is within this of the palm's own direction (cosine; 60 degrees). */
const PALM_FACES = 0.5;

/** A thing is taken in its whole-hand core grip when its own axis is within this of lying across the palm, radians. */
const WRAP_WITHIN = Math.PI / 3;

/**
 * Whether a thing the whole hand takes is where this hand can close on it. From the palm's grip point to the nearest
 * point of the thing's own axis (its +y, bottom to top): inside the thing's round, or within PALM_FACES of the way
 * the palm faces. That is the strict reading: a fist made palm down beside the player's glass is not a hand on the
 * glass. A thing a core grip goes round (a glass, a bottle, a roll) is in the fingers' way as well as the palm's when
 * the palm is turned from the felt to it, or when its axis lies across the palm: it has then only to be on the palm's side.
 */
const palmFacesThing = (side: HandSide, clay: Pose, s: ThingShape): boolean => {
  const palmAt = toRoom(clay, palmPointLocal(side));
  const axis = norm(rot(qSafe(s.q), [0, 1, 0]));
  const along = Math.max(-s.halfHeight, Math.min(s.halfHeight, dot(sub(palmAt, s.p), axis)));
  const to = sub(add(s.p, scale(axis, along)), palmAt);
  const far = len(to);
  if (far <= s.radius) return true;
  const faces = rot(clay.q, [0, -1, 0]);
  const round = isWrapped(s) && (-faces[1] < PALM_FACES || wrapAxis(side, qMul(qConj(clay.q), qSafe(s.q))).angle <= WRAP_WITHIN);
  return dot(faces, to) >= (round ? 0 : PALM_FACES) * far;
};

/** Evidence for a disputed empty close only. A standing wrap beside the little finger
 * can be pushed without being eligible for this grip. Never infer missing pads. */
export const indexClearOfWrap = (side: HandSide, clay: Pose, input: HandInput, s: ThingShape): Vec3 | null => {
  const j = input.joints;
  if (!input.tracked || input.holds !== undefined || !j || j.length !== 25 * 7 ||
      !(input.pinch >= T.grabPinch) || isFist(input) || indexInAtPalm(side, input) ||
      !isWrapped(s) || rot(qSafe(s.q), [0, 1, 0])[1] < 1 - 1e-6 || palmFacesThing(side, clay, s)) return null;
  // Keep the measured pads on the legal wrist. A vertical separating plane must put the
  // entire wrist/thumb/index triangle on the far side of the padded standing cylinder.
  const pad = (k: number) => toRoom(clay, toLocal(input.wrist, jointPlace(j, k)));
  const index = pad(JOINT["index-finger-tip"]), thumb = pad(JOINT["thumb-tip"]);
  const line = sub(index, clay.p);
  line[1] = 0;
  const length2 = dot(line, line);
  if (!(length2 > 0)) return null;
  const t = clamp01(dot(sub(s.p, clay.p), line) / length2);
  const near = lerp3(clay.p, index, t);
  const away = norm([near[0] - s.p[0], 0, near[2] - s.p[2]]);
  const clear = (p: Vec3, radius: number) => dot(sub(p, s.p), away) > s.radius + radius;
  return clear(index, HAND.tipRadius) && clear(thumb, HAND.tipRadius) && clear(clay.p, HAND.wristRadius) ? index : null;
};

/** The thumb starts to get ready when the thing is this far from its place in the grip, and is ready at the second distance, metres. */
/**
 * A CARD THAT IS READ COMES INTO ITS HOLD THE WAY A HAND TAKES ONE (the lead's B8425: the grip list against the kit).
 * In the hold it stands by its near edge between the thumb, under it, and the four fingers along its back
 * (grips.ts, READ_CARD_HOLDS). It was taken there by one turn and one straight line from where it lay, level, under
 * a hand tipped over it. MEASURED before this on the hands' bench, the card's own plate at its own turn (grips.ts,
 * depthInHeld), both hands: on the 4 ticks between the take and the hold the house card stood 4.3 to 11.8 mm in the
 * little, the middle and the index finger, one after the other, and the ranking card 4.1 to 11.7 mm (the bar is
 * hands.checks.skinDeepMm, 4); at the hold 1.77 and 1.74 mm. Turned first and brought straight up, the fingers were
 * clear and the thumb, which is under the card at the hold, was 7.6 to 9.8 mm in it at every curl it has. So, by
 * the share of the grip's blend: it is spun about its own face where it lies by `spunBy`, tipped to the hold's
 * turn by `turnedBy` and by then `outM` farther out along the fingers, past the thumb's tip; it comes up to the
 * fingers by `upBy` while the thumb closes under where it will be; and it is drawn back over the thumb into its
 * place by the end. Each finger closes no further on the way than the card's skin (grips.ts, closeOnReadCard).
 * MEASURED with it, both cards, both hands, every tick from the take: 1.77 and 1.74 mm at the most
 * (tests/hands.readcard-way.test.ts).
 */
const READ_CARD_IN = { spunBy: 0.17, turnedBy: 0.34, upBy: 0.75, outM: 0.03 };
/** The turn of a card that is read on its way into the hold: about its own face first, where it lies, and then tipped to the hold's. */
const readCardTurn = (from: Quat, to: Quat, blend: number): Quat => {
  const n0 = rot(from, [0, 1, 0]);
  const n1 = rot(to, [0, 1, 0]);
  const axis = cross(n0, n1);
  const sin = len(axis);
  const tip = sin > 1e-9 ? qAxis(scale(axis, 1 / sin), Math.atan2(sin, dot(n0, n1))) : ([0, 0, 0, 1] as Quat);
  const lying = qMul(qConj(tip), to);
  if (blend <= READ_CARD_IN.spunBy) return qSlerp(from, lying, smooth(clamp01(blend / READ_CARD_IN.spunBy)));
  return qSlerp(lying, to, smooth(clamp01((blend - READ_CARD_IN.spunBy) / (READ_CARD_IN.turnedBy - READ_CARD_IN.spunBy))));
};
/** The share of the grip's blend by which a flat thing taken into a level hold of its own (grips.ts, FLAT_GRIPS) has come to its turn. */
const LEVEL_TURNED_BY = 0.5;
/**
 * A THING HELD LEVEL IS LAID DOWN BY THE FINGERS, AND COMES UP INTO THEM AS IT IS LIFTED. The thumb is under a thing
 * held level, so it cannot be laid on the felt from that hold; and the hand's sources lead the wrist by the place the
 * hand comes to the thing at as it lies (grips.ts, carriedAt). So the thing is at that place under the hand while it
 * is within `fromM` of what is under it (the felt, the rail, a thing lying there), and in the level hold when it is
 * `overM` higher; between the two it is between the two. MEASURED before this, the thing in the level hold at
 * every height: led by the hold's own place the hand was 27.7 mm lower and 5 tests were red (an ashtray pushed
 * 19.5 mm, the empty hand within 10 mm of what stands); led by the lying place the stack was let go 27.7 mm over
 * its place and 10 tests were red (a stack 3.09 mm from its aim, stacks lying into each other).
 */
const LEVEL_LAID = { fromM: 0.002, overM: 0.026, besideM: 0.005 } as const;
const PRESHAPE_FROM = 0.14;
const PRESHAPE_FULL = 0.04;

/** The hands system over a table. `port` is how it reads the things (src/hands/port.ts). */
export const handsSystem = (port: TablePort, options: HandsOptions = {}): HandsSystem => {
  const skipStill = options.skipStill !== false;
  let lastValidTick = 0;
  /** Grips are a pure function of the thing's shape, so this cache can be thrown away at any time. */
  const grips = new Map<string, Grip>();
  /**
   * The generic fist on the thing each hand holds, at the turn the thing was taken at (grips.ts, fistOn): reckoned once
   * a hold, a pure function of the hand, the thing's shape and that turn, so it can be thrown away at any time.
   */
  const fists: Partial<Record<HandSide, { key: string; q: Quat; on: ReturnType<typeof fistOn> }>> = {};
  const fistOf = (side: HandSide, shape: ThingShape, q: Quat): ReturnType<typeof fistOn> => {
    const key = `${shape.kind}|${shape.radius}|${shape.halfHeight}|${shape.boxHalf?.[0] ?? ""}|${shape.boxHalf?.[2] ?? ""}`;
    const have = fists[side];
    if (have && have.key === key && have.q[0] === q[0] && have.q[1] === q[1] && have.q[2] === q[2] && have.q[3] === q[3]) return have.on;
    const on = fistOn(side, shape, q);
    fists[side] = { key, q: [q[0], q[1], q[2], q[3]], on };
    return on;
  };
  /** `wrapped` false: the generic grip, for a thing a whole-hand core grip cannot take the way the hand has come to it. */
  const gripOf = (side: HandSide, shape: ThingShape, wrapped = true): Grip => {
    const key = `${side}|${shape.kind}|${shape.radius}|${shape.halfHeight}|${shape.flat}|${wrapped}|${shape.count ?? ""}`;
    let g = grips.get(key);
    if (!g) grips.set(key, (g = wrapped ? gripFor(side, shape) : genericGripFor(side, shape)));
    return g;
  };

  /** Steps one hand. Returns true when nothing of it changed this tick and the step was skipped. */
  const stepHand = (world: World, side: HandSide, input: HandInput, tick: number, ctx: Ctx, dice: ThingShape[], xrWatchBlocked?: boolean, desktop = false): boolean => {
    const st: HandState = world.hands[side];
    const m: HandMore = moreOf(world)[side];
    const wasTracked = st.tracked;
    const validPos = Boolean(input?.wrist) && finiteBounded3(input.wrist.p);
    // XR can replace a controller with joints (or back) without a missing
    // frame. A closed replacement did not pick up the old device's play.
    // The keys can be carried into the offer. Return them on either kind
    // of replacement, even before Sal asks, and require a fresh grip.
    const replaced = st.holds !== null && m.seen?.playByJoints !== undefined &&
      isBodied(input) && m.seen.playByJoints !== Boolean(input.joints) &&
      (port.shape(world, st.holds)?.kind === "keys" || isClosed(input));
    st.tracked = Boolean(input?.tracked) && validPos && !replaced;
    const hz = Number.isFinite(ctx.clock.tickHz) && ctx.clock.tickHz > 0 ? ctx.clock.tickHz : 60;
    // Before the still-hand shortcut, and before the last step clears recovering.
    // This is the clay wrist's motion, not a measured sweep across the felt.
    if (!st.tracked || !wasTracked || m.recovering) m.recoveryStep = true;
    else if (m.recoveryStep) delete m.recoveryStep;
    if (!st.tracked) {
      // A live headset may seat us before it has a first wrist. Only replace
      // the untouched starting pose, never the last pose of a tracked hand.
      if (tick === 0 && world.mode === "live" && isBodied(input)) {
        const sign = side === "left" ? -1 : 1;
        st.wrist = { p: [sign * 0.16, ctx.config.seat.tableHeightM + 0.058, 0.43], q: qMul(qAxis([0, 1, 0], sign * 0.35), qAxis([1, 0, 0], 0.5)) };
      }
      if (m.glassLag) delete m.glassLag;
      // The source lost the hand: zero velocity, release any held prop cleanly so nothing stays
      // stuck in mid-air on tracking loss, keep the resting wrist clear of felt/rail/solids,
      // and require a fresh close after tracking returns.
      m.v = [0, 0, 0];
      m.w = [0, 0, 0];
      m.seen = undefined;
      m.closedAt = -1;
      m.wasClosed = true;
      if (m.tapAt >= 0 && m.strike) m.strike = { ...m.strike, move: "hand lost", cards: [] };
      m.tapAt = -1;
      m.cardsTap = null;
      m.blockedBy = null;
      m.chain = undefined;
      m.shown = undefined;
      if (st.holds !== null) releaseHold(st, m, tick);
      const layout = port.layout(world);
      const rail = layout.feltRadius !== undefined && layout.railRise !== undefined ? { feltRadius: layout.feltRadius, railRise: layout.railRise } : undefined;
      const safeQ: Pose["q"] = st.wrist?.q ? qSafe(st.wrist.q) : [0, 0, 0, 1];
      const wristWasValid = finiteBounded3(st.wrist?.p);
      const baseP: Vec3 = wristWasValid ? st.wrist.p : [side === "left" ? -0.22 : 0.22, layout.feltY + 0.12, layout.tableRadius * 0.6];
      st.pinch = tidy(clamp01(st.pinch));
      st.curl = [
        tidy(clamp01(st.curl?.[0] ?? 0)),
        tidy(clamp01(st.curl?.[1] ?? 0)),
        tidy(clamp01(st.curl?.[2] ?? 0)),
        tidy(clamp01(st.curl?.[3] ?? 0)),
        tidy(clamp01(st.curl?.[4] ?? 0)),
      ];
      const offsets = handColliderOffsets(side, safeQ, st.pinch, st.curl, null, null);
      clearDice(offsets, dice, side, safeQ, st.pinch, st.curl, m.around ?? 0);
      const solids = port.solids(world);
      const clear = (p: Vec3) => keepOut(p, offsets, layout.feltY, layout.tableRadius, solids, rail);
      // A missing hand can be well beyond the two bones on the last tracked tick.
      // Find its resting point first. All four contact passes share ONE recovery
      // step, not a step each. Never turn this correction into a release impulse.
      const shoulder = add(shoulderOf(side, ctx.config), headLean(world, ctx.config) ?? [0, 0, 0]);
      const reach = SLEEVE.upperArmM + SLEEVE.forearmM;
      let kept = clear(baseP);
      for (let i = 0; i < 4; i++) {
        const d = dist(kept.p, shoulder);
        if (d <= reach) break;
        // Leave room for tidy3 rounding. Never convert this correction into momentum.
        kept = clear(lerp3(shoulder, kept.p, (reach - 2e-7) / d));
      }
      if (wristWasValid && tick > 0) {
        const step = Math.max(0, T.recoveryMetresPerSecond / hz - CATCH_UP_ROOM_M);
        const travel = dist(baseP, kept.p);
        if (travel > step) {
          // A straight step can run into the rail. Shorten it on the clear
          // side instead of undoing keepOut or jumping over the obstacle.
          const end = kept.p;
          let lo = 0, hi = step / travel;
          kept = clear(baseP);
          for (let i = 0; i < 8; i++) {
            const t = i === 0 ? hi : (lo + hi) / 2;
            const next = clear(lerp3(baseP, end, t));
            if (dist(baseP, next.p) <= step) {
              kept = next;
              if (i === 0) break;
              lo = t;
            } else hi = t;
          }
        }
      }
      if (kept.p !== baseP || !wristWasValid) st.wrist = { p: tidy3(kept.p), q: tidyQ(safeQ) };
      return false;
    }
    const inPinch = clamp01(input.pinch);
    const inCurl: FiveFingers = [
      clamp01(input.curl?.[0] ?? 0),
      clamp01(input.curl?.[1] ?? 0),
      clamp01(input.curl?.[2] ?? 0),
      clamp01(input.curl?.[3] ?? 0),
      clamp01(input.curl?.[4] ?? 0),
    ];
    const solids = port.solids(world);
    // Keep the same ordered weights, but never let a die moving on the
    // felt cancel a head moving into the wrist (B16691). No side cache.
    let solidsNow = 0, diceSum = 0, k = 1;
    for (const s of solids) {
      const v = s.kind === "ball" ? [s.c[0], s.c[1], s.c[2], s.r] : [s.min[0], s.min[1], s.min[2], s.max[0], s.max[1], s.max[2]];
      for (const x of v) solidsNow += x * (k += 0.61803398875);
      // a head as drawn turns and has three half sizes: they are in the sum, after the ball's own four
      if (s.kind === "ball" && s.q && s.half) solidsNow += (s.q[0] + 2 * s.q[1] + 3 * s.q[2] + 4 * s.q[3] + 5 * s.half[0] + 6 * s.half[1] + 7 * s.half[2]) * (k + 0.5);
    }
    for (const die of dice) {
      for (const x of [...die.p, ...die.q, ...padHalf(die)]) diceSum += x * (k += 0.61803398875);
    }
    const diceNow = dice.length ? diceSum : undefined;
    // An empty hand given exactly what its last whole step was given, with no solid moved, when that step
    // left the hand exactly as it found it (settled: at rest, or held back by the table at the same place):
    // stepping it again would write the same numbers.
    const seen = m.seen;
    if (
      skipStill &&
      seen !== undefined &&
      wasTracked &&
      st.holds === null &&
      typeof input.holds !== "string" &&
      input.holds === seen.holds &&
      seen.settled &&
      samePose(input.wrist, m.real) &&
      inPinch === seen.pinch &&
      inCurl.every((c, i) => c === seen.curl[i]) &&
      solidsNow === seen.solids &&
      diceNow === seen.dice
    ) {
      options.onSkip?.(side, tick);
      return true;
    }
    const was = { holds: st.holds, wrist: st.wrist, pinch: st.pinch, curl: st.curl, real: m.real, lag: m.lag, blocked: m.blocked, height: m.heightBefore, closed: m.wasClosed, knockAt: m.knockAt, tapAt: m.tapAt, cardsTap: m.cardsTap };
    const layout = port.layout(world);
    const nextReal: Pose = { p: [input.wrist.p[0], input.wrist.p[1], input.wrist.p[2]], q: qSafe(input.wrist.q) };
    // On the first tick after tracking loss there is no valid prior sample to differentiate: zero velocity and no false knock.
    const before = wasTracked && finiteBounded3(m.real?.p) ? { p: m.real.p, q: qSafe(m.real.q) } : nextReal;
    m.real = nextReal;
    const gp = pinchPointLocal(side);
    const rawV = scale(sub(toRoom(m.real, gp), toRoom(before, gp)), hz);
    const rawSpeed = len(rawV);
    m.v = tidy3(rawSpeed > MAX_HAND_SPEED ? scale(rawV, MAX_HAND_SPEED / rawSpeed) : rawV);
    const turn = qMul(m.real.q, qConj(before.q));
    const angle = 2 * Math.acos(Math.min(1, Math.abs(turn[3])));
    const axis = norm([turn[0], turn[1], turn[2]]);
    m.w = tidy3(scale(axis, (turn[3] < 0 ? -angle : angle) * hz));

    // ---- how the real hand comes down on the felt (read here for the grab, and below for the knock) ----
    const realPoints = handPoints(side, m.real, inPinch, inCurl);
    let lowest = Infinity;
    let lowestAt: Vec3 = m.real.p;
    for (const p of [...realPoints.tips.slice(1), ...realPoints.knuckles]) {
      if (p[1] < lowest) {
        lowest = p[1];
        lowestAt = p;
      }
    }
    const height = lowest - HAND.tipRadius - layout.feltY;
    const overTable = Math.hypot(lowestAt[0], lowestAt[2]) <= layout.tableRadius && lowestAt[2] > 0;
    // The strike is the hand's own, not a finger curling: the same point of the hand, carried by the wrist of the tick before.
    const heightBefore = toRoom(before, toLocal(m.real, lowestAt))[1] - HAND.tipRadius - layout.feltY;
    const teleported = dist(m.real.p, before.p) > TELEPORT_STEP_M;
    const speed = Math.min((heightBefore - height) * hz, MAX_HAND_SPEED);

    const rail = layout.feltRadius !== undefined && layout.railRise !== undefined ? { feltRadius: layout.feltRadius, railRise: layout.railRise } : undefined;
    // toward the real hand, no faster than the catch-up speed once it has been held back
    const curWristP = finiteBounded3(st.wrist?.p) ? st.wrist.p : m.real.p;
    const gap = sub(m.real.p, curWristP);
    // There is no measured stroke across a tracking gap. Walk the clay wrist back at
    // reach speed; keep the actual new sample for grips, knocks and the next velocity.
    const recovering = !wasTracked || m.recovering === true;
    const most = (recovering ? T.recoveryMetresPerSecond : T.catchUpMetresPerSecond) / hz;
    // AND ITS LAST STEP BACK (B8337): a tick behind by the catch-up's step or less it stood on the real hand at once,
    // by what it was behind and the real hand's own step together (MEASURED 66.5 mm in a tick at a script's 19.9,
    // out of Donnie's head). While the real hand's own step is under the catch-up's, that step too is the catch-up's
    // at the most; a real hand that goes faster than the catch-up is stood on at once, as before.
    const behind = recovering || m.blocked || m.lag > most || (m.lag > 0 && len(gap) > most && dist(m.real.p, before.p) < most);
    const toward = behind ? add(curWristP, scale(norm(gap), Math.min(len(gap), most))) : m.real.p;
    // ON ITS WAY BACK THE SOLID HAND'S OWN STEP IS THE CATCH-UP'S AT THE MOST (the lead's B8337, Dec 16, 2026). The
    // step toward the real hand is the catch-up's, and where that end is in a man it is put out of him on top of it.
    // MEASURED before this on the night's own tick, a fan carried at 20 mm a tick through the middle of a drawn head:
    // 50.3 mm in a tick round Vince's and 51.2 mm round Donnie's, with the catch-up at 50.0. Now a step over it is
    // made shorter along its own line and kept out again, three times at the most: the hand is in no solid after it.
    const shorten = (kept: ReturnType<typeof keepOut>, offsets: HandOffset[], glass = false) => {
      // A low glass can meet the side of a roll even when the source is
      // not lagging yet. Bound the clay wrist, never its measured throw.
      if (toward !== m.real.p || glass) {
        for (let again = 0; again < 3; again++) {
          const went = dist(kept.p, curWristP);
          if (went <= most - CATCH_UP_ROOM_M) break;
          kept = keepOut(add(curWristP, scale(sub(kept.p, curWristP), (CATCH_UP_SHORTER * most) / went)), offsets, layout.feltY, layout.tableRadius, solids, rail);
        }
        // A roll has a vertical edge. A shortened step can still meet it
        // and be raised again. Rise on the near side before crossing.
        if (glass && dist(kept.p, curWristP) > most - CATCH_UP_ROOM_M && kept.p[1] > curWristP[1]) {
          const rise = Math.min(kept.p[1] - curWristP[1], CATCH_UP_SHORTER * most);
          const up = keepOut(add(curWristP, [0, rise, 0]), offsets, layout.feltY, layout.tableRadius, solids, rail);
          if (dist(up.p, curWristP) < dist(kept.p, curWristP)) kept = up;
        }
      }
      return kept;
    };

    // ---- what the hand holds ----
    const closed = isClosed({ pinch: inPinch, curl: inCurl });
    if (closed && !m.wasClosed) m.closedAt = tick;
    // A knock or a grab (kit/02-SUBJECT.md, Check: "knocks on the table with knuckles or fingertips"). A fist on its
    // way down to the felt at a knock's speed is striking the felt: it takes nothing while it comes down, and once it
    // has struck, that fist is spent (it takes nothing until the fingers have opened and closed again). A hand that
    // closes on a thing, or that closed and then comes to rest at one, takes it as before.
    const striking = closed && isFist({ curl: inCurl }) && !teleported && overTable && height <= STRIKE_FROM_M && speed >= T.knockMetresPerSecond;
    if (striking && height <= 0 && heightBefore > 0) m.closedAt = -1;
    // How fast the real palm is going over the table, sideways (a hand being carried, not one coming down on a thing).
    const palmNow = toRoom(nextReal, palmPointLocal(side));
    const palmWas = toRoom(before, palmPointLocal(side));
    const carried = !teleported && Math.hypot(palmNow[0] - palmWas[0], palmNow[2] - palmWas[2]) * hz > T.carryMetresPerSecond;
    const blendTicks = ticksOf(ctx.config.hands.checks.blendInSeconds, ctx);
    const shown = shownCurls(inPinch, inCurl);
    // A brief dropout may leave a level grip still opening. Project those same fingers.
    const emptyFingers = () => {
      const from = m.openFrom;
      const u = from ? smooth(clamp01((tick - from.at) / blendTicks)) : 1;
      const curl = shown.map((c, i) => tidy(from ? lerp(from.curl[i], c, u) : c)) as FiveFingers;
      const pinch = tidy(from ? lerp(from.pinch, inPinch, u) : inPinch);
      return { curl, pinch, u };
    };
    // A live fade repeats the final input, possibly a closed hand or named
    // grip. Keep it through the farewell, then let go once before the table
    // settles at lamp zero. The repeated pose cannot pick it up again.
    let letGo = world.game.over && st.holds !== null;
    if (st.holds !== null) {
      const existing = port.shape(world, st.holds);
      if (input.holds === null || (input.holds === undefined && isOpen({ pinch: inPinch, curl: inCurl })) || (typeof input.holds === "string" && input.holds !== st.holds)) letGo = true;
      else if (!existing || !finiteBounded3(existing.p) || !Number.isFinite(existing.radius) || !Number.isFinite(existing.halfHeight)) letGo = true;
    }
    if (letGo) releaseHold(st, m, tick);
    if (st.holds === null && !letGo && !world.game.over) {
      const wants = typeof input.holds === "string" ? input.holds : input.holds === undefined && closed && !m.awaitingOpen && !striking && m.closedAt >= 0 && tick - m.closedAt <= ticksOf(T.closeWindowSeconds, ctx) ? "" : null;
      if (wants !== null) {
        let clay: Pose = { p: curWristP, q: qSafe(st.wrist?.q ?? nextReal.q) };
        let withinStep = true;
        // While catching up, a new squeeze can reach a card and open again
        // before the next tick. Use this step's solid hand, never the distant
        // sample. A closed hand restored after loss has no close edge.
        if (input.holds === undefined && recovering && wasTracked && seen && isOpen(seen)) {
          const { pinch, curl } = emptyFingers();
          const offsets = handColliderOffsets(side, nextReal.q, pinch, curl, null, null, m.around ?? 0);
          const legal = shorten(keepOut(toward, offsets, layout.feltY, layout.tableRadius, solids, rail), offsets);
          clay = { p: tidy3(legal.p), q: tidyQ(nextReal.q) };
          withinStep = dist(curWristP, clay.p) <= most;
        }
        const pinchAt = toRoom(clay, gp);
        const palmAt = toRoom(clay, palmPointLocal(side));
        const otherHolds = world.hands[side === "left" ? "right" : "left"].holds;
        // THE BOWL'S OPENING (the lead's B2858, 4): a hand that names nothing and closes with its grip point in the
        // opening of the standing bowl of peanuts is not given the bowl, on the closing tick or after it while the
        // point is still in the opening, and on the closing tick itself it is given no thing at all: the table
        // makes a peanut at the grip point for a hand that holds nothing, and this hand's close window takes it a
        // tick later. A closing over the wall or rim from outside takes the bowl as any closing does.
        // (THE ONE-TICK LAG, the lead's B2910 (2): `clay` is the wrist as it stood at the end of the tick before;
        // the table reads this tick's. The opening is asked for both, the wrist of the tick before and the source's
        // wrist of this tick, and holds if either is in: MEASURED before this, a hand coming down the bowl's axis
        // took the bowl on the first tick the table read its grip point in the opening, 20 of 56 closings.)
        const opening = wants === "" ? (port.openingAt?.(world, clay, side) ?? port.openingAt?.(world, nextReal, side) ?? null) : null;
        // After the last nut, do not fill this close window with a nearby bottle
        // instead. A real loose peanut in this opening (including the last one)
        // is still in play, but the fingertip reach must not cross the wall.
        const emptyBowl = wants === "" && (opening !== null || otherHolds !== null)
          && (port.emptyBowlAt?.(world, clay, side) || port.emptyBowlAt?.(world, nextReal, side));
        let guide: ThingShape | undefined;
        const cands = !withinStep ? [] : port.near(world, pinchAt, 0.2, side, "aim").filter((s) => {
          if (!finiteBounded3(s.p) || !Number.isFinite(s.radius) || !Number.isFinite(s.halfHeight)) return false;
          if (otherHolds !== null && s.id === otherHolds) return false;
          if (wants !== "" && s.id !== wants) return false;
          // a man's own thing is never held by the player's hand, named by the source or not (see mansOwn)
          if (mansOwn(s)) return false;
          // A CARD OUT OF THE FAN THE OTHER HAND HOLDS is drawn by a pinch of thumb and index (ruling B650, 3), and by
          // nothing else: a hand closed by its last three fingers alone (a pointing hand come to press the watch on
          // the wrist that holds the fan, a fist carried by) takes none. MEASURED on the join's tree, whose table
          // offers the fan's cards to the other hand: with the fan's hold of 7f9c3ea0 the top card lies 25.1 mm from
          // the pressing hand's grip point (the reach is 42 mm) and the pointing hand took it
          // (tests/hands.twohand.test.ts, "right did not accidentally grab a card while tapping watch").
          // A tracked whole fist reads a pinch too: it is told by its index tip in at the palm (PINCH_INDEX_OUT_M).
          if (wants === "" && s.where === "hand" && s.kind === "card" && (inPinch < T.grabPinch || indexInAtPalm(side, input))) return false;
          if (opening !== null && (s.id === opening || tick === m.closedAt)) return false;
          if (emptyBowl && (s.kind !== "peanut" || port.emptyBowlAt?.(world, s.p, side) !== emptyBowl)) return false;
          // a thing this hand asked back by the table's slide is taken where its way ends, not as it passes
          if (m.slide && s.id === m.slide.id && tick <= m.slide.until) return false;
          const whole = gripOf(side, s).name === "fist";
          const from = whole ? palmAt : pinchAt;
          // A thing the whole hand takes is taken by the palm: it has to lie where the palm faces, not beside the
          // knuckles or behind the back of the hand (a fist made beside the player's glass is not a hand on the glass).
          if (wants === "" && whole && !palmFacesThing(side, clay, s)) return false;
          // nor is a closed hand that is being carried past it
          if (wants === "" && whole && carried) return false;
          // a flat thing is reached in its own frame: across its face, and off it
          const off = rot(qConj(qSafe(s.q)), sub(from, s.p));
          // The standing whiskey bottle's 140 mm half-height admits the neck,
          // but is not its 46 mm radius. A live controller fist must also
          // reach the wall. Keep the sphere below; tipped bottles already
          // report their radius as half-height (table halfOf).
          if (wants === "" && whole && s.kind === "whiskey_bottle" && s.where === "table" &&
              !s.flat && s.halfHeight > s.radius && world.mode === "live" &&
              input.holds === undefined && input.joints === null && isBodied(input) &&
              Math.hypot(off[0], off[2]) > s.radius + T.grabReachM) return false;
          // These two sheets meet at their long edges. Their round reach proxies
          // cross the gap and miss the outer corners. A pinch ON the sheet counts
          // right to its edge; keep the normal height limit and all other gates.
          if (wants === "" && !whole && s.where === "table" && s.flatHalf &&
              (s.kind === "ranking_card" || s.kind === "house_card") &&
              inPinch >= T.grabPinch && !indexInAtPalm(side, input) &&
              Math.abs(off[0]) <= s.flatHalf[0] && Math.abs(off[2]) <= s.flatHalf[1] &&
              Math.abs(off[1]) <= s.halfHeight + T.grabReachM) {
            guide ??= s;
            return true;
          }
          const reach = s.flat ? Math.max(Math.hypot(off[0], off[2]) - s.radius, Math.abs(off[1]) - s.halfHeight) : dist(from, s.p) - Math.max(s.radius, s.halfHeight);
          return reach <= T.grabReachM;
        });
        let hit: ThingShape | undefined = cands[0];
        // Only break ties with the other sheet or a nearby tray outside its rim.
        if (guide && hit && (hit.kind === "ranking_card" || hit.kind === "house_card" ||
            (hit.kind === "ashtray" && Math.hypot(pinchAt[0] - hit.p[0], pinchAt[2] - hit.p[2]) > hit.radius))) hit = guide;
        // THE STROKE IN REVERSE (the lead's B1347, 1; reach.ts, STROKE_BACK): with the bound on, a source that names
        // a stack, a card or the keys of the player's own lying at rest on the table past the hand's reach is given
        // the hold from where the hand waits; the thing then comes into the grip in the stroke's ticks.
        let byStroke = false;
        // (B12602: the bound off, only his ring while the keys are on offer; the mouse waits for it inside the reach
        // it carries the ring on.)
        if (!hit && !REACH.on && wants !== "" && (BOUND.on || (world.game.view?.stage === "keys_offer" && port.shape(world, wants)?.kind === "keys"))) {
          const far = port.shape(world, wants);
          const own =
            far !== null &&
            far.where === "table" &&
            STROKE_BACK.kinds.includes(far.kind) &&
            far.id !== otherHolds &&
            finiteBounded3(far.p) &&
            Number.isFinite(far.radius) &&
            Number.isFinite(far.halfHeight) &&
            port.playersLying?.(world, far.id) === true;
          if (far !== null && own && port.slideBack) {
            // THE SLIDE PLAYED BACKWARD (the lead's B1366, 3): where the table has the call, the thing is not given
            // from afar. It is asked back to the place under this hand's grip by the table's own slide, which
            // passes through nothing and pushes nothing, and the hold is given at the slide's end as any hold is,
            // to a hand that is then on it.
            if (!m.slide || m.slide.id !== far.id || tick > m.slide.until + SLIDE_AGAIN_TICKS) {
              const under = toRoom(clay, gripOf(side, far).thingInHand.p);
              const r = port.slideBack(world, far.id, [under[0], under[2]]);
              // (asked once: a thing that does not move, ticks 0, is not asked again each tick the source names it)
              if (r) m.slide = { id: far.id, until: tick + r.ticks, ends: r.ends, arrives: r.arrives };
            }
          } else if (far !== null && own) {
            hit = far;
            byStroke = true;
          }
        }
        // A refused close is spent, even if the dealer lifts the stack on the next tick.
        // Do not give a closed hand the neighbouring prop during the rest of its close window.
        if (hit?.reserved) {
          m.closedAt = -1;
          // The table can also read a close directly from the fingers. Do
          // not let this same pinch accuse a passing card of being grabbed.
          m.awaitingOpen = true;
          hit = undefined;
        }
        if (hit) {
          const grip = gripOf(side, hit);
          st.holds = hit.id;
          st.grip = grip.name;
          st.gripBlend = 0;
          m.grabbedAt = tick;
          m.twoStage = !byStroke && grip.twoStage && hit.where === "table";
          if (byStroke) {
            m.byStroke = true;
            m.curlFrom = [...st.curl] as FiveFingers;
          }
          m.stage = m.twoStage ? 1 : 2;
          // (by the stroke in reverse the fingers begin to close when the thing has come: the stroke's ticks later)
          m.stageSince = byStroke ? tick + STROKE_BACK.ticks : tick;
          // where the thing is in the hand at the moment of the grab; it then moves into the grip
          m.thingFrom = { p: toLocal(clay, hit.p), q: qMul(qConj(clay.q), qSafe(hit.q)) };
          m.thingInHand = copyPose(m.thingFrom);
          if (!byStroke && hit.kind === "stack" && hit.where === "table" && hit.owner === "You" &&
              input.holds === hit.id && input.liftStack === hit.id) {
            m.stackPickup = { start: [...nextReal.p] };
          }
          // a whole-hand core grip takes a thing whose own axis lies across the palm, or near enough to turn there
          m.wrapped = isWrapped(hit) && wrapAxis(side, m.thingFrom.q).angle <= WRAP_WITHIN;
          if (!m.wrapped) m.around = 0;
        }
      }
    }

    // ---- the thumb gets ready ----
    // An empty hand that comes to a thing a whole-hand core grip can take, the thing's axis near enough across its
    // palm, lays its thumb back to go round it: all the way by the time the thing is PRESHAPE_FULL from its place in
    // the grip. It is set only on a tick the hand moved, from where hand and thing are, so a still hand keeps it.
    if (st.holds === null && !samePose(nextReal, before)) {
      let ready = 0;
      const palm = toRoom(nextReal, palmPointLocal(side)), reach = PRESHAPE_FROM + 0.2;
      for (const s of port.nearWrapped?.(world, palm, reach, side) ?? port.near(world, palm, reach, side)) {
        if (!isWrapped(s) || !finiteBounded3(s.p) || !Number.isFinite(s.radius) || !Number.isFinite(s.halfHeight)) continue;
        const off = dist(toRoom(nextReal, gripOf(side, s).thingInHand.p), s.p);
        if (off >= PRESHAPE_FROM || wrapAxis(side, qMul(qConj(nextReal.q), qSafe(s.q))).angle > WRAP_WITHIN) continue;
        ready = Math.max(ready, 1 - smooth(clamp01((off - PRESHAPE_FULL) / (PRESHAPE_FROM - PRESHAPE_FULL))));
      }
      m.around = tidy(ready);
    }

    // ---- the fingers, and the thing in the grip ----
    /** The fingers as they stood a tick ago, and how far the solid hand then stood over the real one (for closeRise, below). */
    const curlWas = [...st.curl] as FiveFingers;
    const liftWas = finiteBounded3(st.wrist?.p) ? Math.max(0, st.wrist.p[1] - before.p[1]) : 0;
    const heldShape: ThingShape | null = st.holds !== null ? port.shape(world, st.holds) : null;
    /** By the stroke in reverse, in the stroke's ticks: the curls the thing in its place stops the fingers at, and that place. */
    let strokeTo: { curl: FiveFingers; thingInHand: Pose } | null = null;
    if (st.holds !== null && heldShape && m.thingInHand) {
      const wrap = m.wrapped === true && isWrapped(heldShape);
      const grip = gripOf(side, heldShape, wrap || !isWrapped(heldShape));
      const alreadySeated = st.gripBlend === 1;
      // A flat thing on the felt: stage 1, the fingertips slide it up off the felt; stage 2, they close on it. The two
      // stages share hands.checks.blendInSeconds between them (the slide the lesser half of its ticks, the close the
      // rest), so that the grip is in within it as every other grip is. MEASURED before this, each stage with the
      // whole of it to itself: a card, a ranking card, a house card and the fan were in over 13 ticks of the 7.
      const slideTicks = Math.max(1, Math.floor(blendTicks / 2));
      const stageTicks = !m.twoStage ? blendTicks : m.stage === 1 ? slideTicks : Math.max(1, blendTicks - slideTicks);
      const stageT = clamp01((tick + 1 - m.stageSince) / stageTicks);
      st.gripBlend = tidy(m.stage === 0 ? 1 : m.twoStage ? (m.stage === 1 ? 0.5 * stageT : 0.5 + 0.5 * stageT) : stageT);
      if (m.stage === 1 && stageT >= 1) {
        m.stage = 2;
        m.stageSince = tick + 1;
      } else if (m.stage === 2 && stageT >= 1) {
        m.stage = 0;
        m.stageSince = tick + 1;
      }
      const k = smooth(st.gripBlend);
      // the thing moves from where it was taken into the grip's own place, turning with it
      const from = m.thingFrom ?? m.thingInHand;
      // Recognize the high wrap by its physical centre within pose rounding.
      // Keep the cylinder's actual turn relative to the hand: aligning the
      // upright axis here would tip the roll into the felt during closure.
      const roll = wrap && heldShape.kind === "roll" && heldShape.rollHalf &&
        dist(from.p, highRollSeat(side, grip).p) < 1e-6 ? heldShape.rollHalf : null;
      // the card fan's place in the hand and its curls go with the wrist's turn (grips.ts, heldAs); every other grip's are its own
      // (a thing in the generic fist keeps the turn it was taken at: its place under the hand and the curls are that turn's: grips.ts, fistOn)
      const fist = grip.core === undefined && grip.name === "fist" && isFistOutlined(heldShape);
      // Set the lens or nozzle outward once relative to the fist. A tracked wrist remains free to turn it away.
      const lever = heldShape.kind === "extinguisher";
      const aimedQ = lever ? grip.thingInHand.q : fist && facesOut(heldShape) ? aimedTurn(from.q) : null;
      const as = lever ? grip : aimedQ ? fistOf(side, heldShape, aimedQ) : fist ? fistOf(side, heldShape, from.q) : heldAs(grip, nextReal.q);
      // a flat thing turns into the grip; a thing in a whole-hand core grip turns its axis across the palm, and no further
      // (a small thing between the two pads turns into its grip by the shortest way its shape allows: grips.ts, turnInto)
      const pads = isPadded(heldShape) && grip.padsAt !== undefined;
      // (a plate between the pads is in its place by `thingInBy` of the blend, and the fingers close on it where it then is)
      // (a thing that is not flat in the generic pinch comes to the pinch's own turn, by the shortest way its outline allows, and is held by that outline: grips.ts, pinchOn, bodyTurnInto)
      const pinched = !pads && grip.core === undefined && grip.name === "pinch" && isPinchOutlined(heldShape);
      const kPads = (pads || pinched) && grip.thingInBy !== undefined ? smooth(clamp01(st.gripBlend / grip.thingInBy)) : k;
      // (a flat thing in a level hold of its own is not turned over: it comes to the nearest turn that fills the hold's space: grips.ts, flatTurnInto)
      // (and it is turned, level, while it still lies low under the open hand, in the first LEVEL_TURNED_BY of the blend; then it comes up to the fingers and the thumb closes under it. MEASURED with turn and rise together, the left hand, the page's night: the stack's corner swept 4.9 mm through the open thumb)
      const level = isFlatCore(heldShape) && (grip.core !== undefined || grip.level === true);
      const readCard = heldShape.flat && heldShape.kind in READ_CARD_HOLDS;
      const byOutline = wrap || pads || level || fist || pinched;
      m.levelHeld = level;
      m.openFrom = undefined;
      // Read a print upright. Turn it in its plane under the open hand, never through the thumb.
      const levelTurn = level && heldShape.kind === "print" ? as.thingInHand.q : null;
      // The mouse leaves its wrist still for the whole close. Turning the
      // cash into the authored grip here spun a ten 21.9 degrees on the felt.
      // Start the turn on take-off, low under the thumb, just once per take.
      let levelBlend = st.gripBlend;
      if (level && m.stackPickup) {
        const take = m.stackPickup;
        if (take.liftedAt === undefined && dist(nextReal.p, take.start) > LEVEL_LAID.fromM) {
          // A band can lie beside a glass but its corner can sweep through
          // the rim when the other hand takes it. Keep the original grip
          // through the straight lift; turn only once the band is clear.
          const edge = heldShape.flatHalf && Math.hypot(...heldShape.flatHalf);
          const beside = edge && port.all(world).some(t =>
            t.kind === "glass" && t.where === "table" && !t.flat && t.halfHeight >= 0.03 &&
            heldShape.p[1] - heldShape.halfHeight < t.p[1] + t.halfHeight &&
            Math.hypot(t.p[0] - heldShape.p[0], t.p[2] - heldShape.p[2]) < edge + t.radius + LEVEL_LAID.besideM);
          if (!beside) take.liftedAt = tick;
        }
        levelBlend = take.liftedAt === undefined ? 0 : Math.min(levelBlend, (tick + 1 - take.liftedAt) / blendTicks);
        if (levelBlend >= LEVEL_TURNED_BY) delete m.stackPickup;
      }
      const levelTurnShare = smooth(clamp01(levelBlend / LEVEL_TURNED_BY));
      const turn = level ? qSlerp(from.q, levelTurn ?? flatTurnInto(from.q, as.thingInHand.q, flatMidY(heldShape) !== 0), levelTurnShare) : heldShape.flat ? (readCard ? readCardTurn(from.q, as.thingInHand.q, st.gripBlend) : qSlerp(from.q, as.thingInHand.q, k)) : wrap ? qSlerp(from.q, wrapAxis(side, from.q).q, k) : pads ? qSlerp(from.q, turnInto(heldShape, from.q, as.thingInHand.q, grip.padsAt), kPads) : pinched ? qSlerp(from.q, bodyTurnInto(heldShape, from.q, as.thingInHand.q), kPads) : aimedQ ? qSlerp(from.q, aimedQ, k) : from.q;
      // (how far up into the level hold the thing is: LEVEL_LAID; what is under it: the felt or the rail, and every thing of the table its outline lies over)
      let levelUp = 1;
      if (level && grip.takeAt) {
        const low = add(nextReal.p, rot(nextReal.q, grip.takeAt));
        const r = Math.hypot(low[0], low[2]);
        let ground = r <= layout.tableRadius ? layout.feltY + (layout.feltRadius !== undefined && layout.railRise !== undefined && r > layout.feltRadius ? layout.railRise : 0) : 0;
        const mine = outlineOf(low, qMul(nextReal.q, turn), heldShape);
        for (const t of port.near(world, low, mine.far + 0.1, side)) {
          if (t.id === st.holds || t.where !== "table") continue;
          if (outlinesMeet(mine, outlineOf(t.p, t.q, t), LEVEL_LAID.besideM)) ground = Math.max(ground, t.p[1] + t.halfHeight);
        }
        levelUp = smooth(clamp01((low[1] - heldShape.halfHeight - ground - LEVEL_LAID.fromM) / LEVEL_LAID.overM));
        if (m.stackPickup) levelUp = 0;
        if (heldShape.kind === "keys" && input.keyContact === "ring" && !isBodied(input) && !m.byStroke) {
          const before = m.grabbedAt === tick ? 0 : m.keyLift ?? 0;
          const step = 9 / ctx.config.clock.tickHz;
          levelUp = Math.max(before - step, Math.min(levelUp, before + step));
          m.keyLift = levelUp;
        }
      }
      // A THING THE TABLE DOES NOT CALL FLAT LIES LEVEL IN THE ROOM WHERE IT LIES LOW (the car keys). The table lays a
      // flat thing flat whatever its turn at the let-go; any other falls as it is turned. MEASURED before this (the
      // mouse's left hand, palm down, 8.5 degrees off the room's level; the keys level in the hand and so 8.5 degrees
      // off the felt's, laid at the table's own answer by his glass): the table let no fall ("its circle would come
      // within 2 mm of glass.You, which stands") and sent them home, 552 mm from the answer
      // (tests/hands.mouse-freeplace.test.ts). In the generic grip they kept the turn they were taken at.
      let turnAs = roll ? from.q : turn;
      if (level && levelUp < 1 && !heldShape.flat) {
        const inRoom = qMul(nextReal.q, turn);
        const up = rot(inRoom, [0, 1, 0]);
        const axis = cross(up, [0, 1, 0]);
        const sin = Math.hypot(axis[0], axis[1], axis[2]);
        if (sin > 1e-9 && up[1] > 0) {
          const lying = qMul(qConj(nextReal.q), qMul(qAxis([axis[0] / sin, axis[1] / sin, axis[2] / sin], Math.asin(Math.min(1, sin))), inRoom));
          // (it is level in the hand by the time it starts up to the fingers: LEVEL_WAY.outBy of the way. MEASURED on the
          // page's night with the two turns blended over the whole way up: the skin 5.38 mm in the keys' box, right hand)
          turnAs = qSlerp(lying, turn, smooth(clamp01(levelUp / LEVEL_WAY.outBy)));
        }
      }
      const way = level && levelUp < 1 ? levelWayOf(side, heldShape, grip) : null;
      const onWay = way ? onLevelWay(way, levelUp) : null;
      const placeAs: Vec3 = roll ? from.p : onWay ? onWay.p : as.thingInHand.p;
      // (by the stroke in reverse the thing is in its place in the stroke's ticks; the fingers close on it as on any other)
      const kThing = m.byStroke === true ? smooth(clamp01((tick + 1 - m.grabbedAt) / STROKE_BACK.ticks)) : kPads;
      let placed = lerp3(from.p, placeAs, m.stackPickup ? kThing * levelTurnShare : kThing);
      // Leave room for the off-centre lever to turn beneath the open hand.
      if (lever) placed[1] -= .10*kThing*(1-kThing);
      if (readCard) {
        const b = st.gripBlend;
        const up = rot(as.thingInHand.q, [0, 1, 0]);
        const along = norm(sub([0, 0, -1], scale(up, -up[2])));
        const out = smooth(clamp01(b / READ_CARD_IN.turnedBy)) * (1 - smooth(clamp01((b - READ_CARD_IN.upBy) / (1 - READ_CARD_IN.upBy))));
        placed = add(lerp3(from.p, placeAs, smooth(clamp01((b - READ_CARD_IN.turnedBy) / (READ_CARD_IN.upBy - READ_CARD_IN.turnedBy)))), scale(along, READ_CARD_IN.outM * out));
      }
      m.thingInHand = { p: tidy3(placed), q: tidyQ(turnAs) };
      // the thumb goes on round the thing from wherever it had got ready
      m.around = wrap ? tidy(Math.max(m.around ?? 0, k)) : 0;
      // the fingers go from where the real ones are into the grip, and never further than the thing's skin
      // (a thing lying level in the room under a hand that is not: each finger stops at its skin where it lies now)
      // The edge pinch sweeps past the ring finger between samples of the level path on set-down.
      const lyingAs = onWay && (m.stackPickup || turnAs !== turn || heldShape.kind === "print") ? closeLimitsHeld(side, m.thingInHand, heldShape, 0) : null;
      // closeLimitsHeld measures a round along Y; express the roll's X
      // axis in that frame, with its true radius and half length. The
      // relative pose stays fixed, so keep the solved curls after seating.
      const onRoll = roll && (alreadySeated ? curlWas : closeLimitsHeld(side,
        { p: m.thingInHand.p, q: qMul(m.thingInHand.q, qAxis([0, 0, 1], -Math.PI / 2)) },
        { ...heldShape, radius: roll[1], halfHeight: roll[0] }, m.around));
      const want = onRoll ?? (onWay ? (lyingAs ? (onWay.curl.map((c, i) => Math.min(c, Math.max(lyingAs[i]!, 0))) as FiveFingers) : onWay.curl) : as.curl);
      const limit = !onRoll && st.gripBlend < 1 ? (readCard ? closeOnReadCard(side, m.thingInHand, heldShape, want) : byOutline ? closeLimitsHeld(side, m.thingInHand, heldShape, m.around) : closeLimits(side, m.thingInHand.p, heldShape)) : want;
      if (lever) {
        // The input owns the stroke. Keep the other pads planted and keep
        // the hand's pinch at zero: a pinch would pull both off the lever.
        const stroke = clamp01((inPinch-T.releasePinch)/(T.grabPinch-T.releasePinch));
        st.curl = onExtinguisher(side,m.thingInHand,want,k,stroke).map(tidy) as FiveFingers;
      } else st.curl = shown.map((c, i) => tidy(Math.min(lerp(Math.min(c, want[i]), want[i], k), Math.max(limit[i], 0)))) as FiveFingers;
      if (m.byStroke === true && m.curlFrom && tick + 1 - m.grabbedAt <= STROKE_BACK.ticks) {
        const there = byOutline ? closeLimitsHeld(side, as.thingInHand, heldShape, m.around) : closeLimits(side, as.thingInHand.p, heldShape);
        strokeTo = { curl: as.curl.map((c, i) => Math.min(c, Math.max(there[i], 0))) as FiveFingers, thingInHand: as.thingInHand };
      }
      if (heldShape.kind === "keys" && input.holds === heldShape.id && (input.keyContact === "hold" || input.keyContact === "ring") &&
          !isBodied(input) && levelUp <= (input.keyContact === "ring" ? LEVEL_WAY.upBy : LEVEL_WAY.outBy) && !m.byStroke) {
        const stops = lyingAs ?? closeLimitsHeld(side, m.thingInHand, heldShape, 0);
        // The low hold is above the metal. Keep the thumb beside it until it
        // rises, inside the configured skin allowance even as the keys turn.
        const soft = Math.min(0.0039, ctx.config.hands.checks.skinDeepMm / 1000);
        for (const i of [0, 1] as const) {
          let aim = i === 0 ? Math.min(0.5465, stops[i] + (levelUp > LEVEL_WAY.outBy ? 0.15 : 0.012)) :
            levelUp > LEVEL_WAY.outBy ? Math.min(0.75, stops[i] + 0.08) : 0.75;
          let above = aim;
          while (aim > stops[i] && fingerDepthInFlat(side, i, aim, m.thingInHand, heldShape) > soft) {
            above = aim;
            aim = Math.max(stops[i], aim - 0.01);
          }
          for (let k = 0; k < 6 && above > aim; k++) {
            const mid = (above + aim) / 2;
            if (fingerDepthInFlat(side, i, mid, m.thingInHand, heldShape) > soft) above = mid;
            else aim = mid;
          }
          st.curl[i] = tidy(aim);
        }
      }
      st.pinch = tidy(lerp(Math.min(inPinch, grip.pinch), grip.pinch, k));
    } else {
      // THE FINGERS LEAVE A LEVEL HOLD AS THEY CAME INTO IT, over the blend's ticks. They lie flat on a thing held
      // level; a source whose fingers stay closed as it lets go (the mouse's, the made-up player's) had them shown
      // closed on the tick of the let-go, under the low hand and in the felt. MEASURED before this (hand.whole, seed
      // 1987, the left hand lets stack.You.14 go at tick 3605): the solid hand was put up 21.0 mm in that one tick,
      // and the let-go's last step was 39.40 mm where the stroke's set speed makes 33.33.
      if (input.keyContact === "open" && m.openFrom && tick === m.openFrom.at && !isBodied(input)) {
        m.openFrom.curl[0] = Math.min(m.openFrom.curl[0], 0.54);
        m.openFrom.curl[1] = Math.min(m.openFrom.curl[1], 0.61);
      }
      const { curl, pinch, u } = emptyFingers();
      st.curl = curl;
      st.pinch = pinch;
      if (m.openFrom && u >= 1) m.openFrom = undefined;
    }
    // ---- the clay hand: solid, and catching up ----
    // (a thing on its way to the hand by the stroke in reverse is not yet in it: the hand is not kept out of the table by it)
    const coming = m.byStroke === true && tick + 1 - m.grabbedAt < STROKE_BACK.ticks;
    const glass = heldShape?.kind === "glass";
    const arms = glass && isBodied(input) && world.shop.bought.some(item => item.uid === heldShape.id)
      ? glassArms(world, side, true) : undefined;
    const supports = glass || heldShape?.kind === "stack"
      ? port.all(world).filter(t => t.where === "table" && t.id !== heldShape.id &&
          (t.kind === "stack" || t.kind === "roll" || (glass && (t.flat || t.kind === "glass"))))
      : undefined;
    // BY THE STROKE IN REVERSE THE FINGERS CLOSE AS THE THING COMES, AND THE HAND COMES UP EVENLY (the lead's B1366, 4).
    // MEASURED before this: the fingers closed at once on a stack that was not yet under them (the middle finger to
    // 0.50 where the stack stops it at 0.23), went into the felt, and the solid hand was put up 20.23 mm in one tick
    // (13.01 mm in one tick when a hand takes a stack it can reach). Closed on the thing the solid hand stands a
    // height over where the source has it; in the stroke's ticks the fingers close only as far as keeps the hand
    // within that height's share of the stroke gone by.
    if (strokeTo && m.curlFrom && heldShape) {
      const from = m.curlFrom;
      const to = strokeTo;
      const share = clamp01((tick + 1 - m.grabbedAt) / STROKE_BACK.ticks);
      const at = (u: number) => from.map((c, i) => tidy(lerp(c, to.curl[i], u))) as FiveFingers;
      const up = (curl: FiveFingers, held: boolean) =>
        keepOut(m.real.p, handColliderOffsets(side, m.real.q, st.pinch, curl, held ? heldShape : null, to.thingInHand, m.around ?? 0, supports, arms), layout.feltY, layout.tableRadius, solids, rail).p[1] - m.real.p[1];
      const most = up(to.curl, true) * share;
      let u = 1;
      if (share < 1 && up(at(1), false) > most + 1e-6) {
        let lo = 0;
        let hi = 1;
        for (let i = 0; i < 12; i++) {
          const mid = (lo + hi) / 2;
          if (up(at(mid), false) <= most + 1e-6) lo = mid;
          else hi = mid;
        }
        u = lo;
      }
      st.curl = at(u);
    }
    const offsetsOf = (curl: FiveFingers) => handColliderOffsets(side, m.real.q, st.pinch, curl, st.holds !== null && !coming ? heldShape : null, m.thingInHand, m.around ?? 0, supports, arms);
    let offsets = offsetsOf(st.curl);
    if (st.holds === null) clearDice(offsets, dice, side, m.real.q, st.pinch, st.curl, m.around ?? 0);
    let kept = keepOut(toward, offsets, layout.feltY, layout.tableRadius, solids, rail);
    // THE FINGERS CLOSE ON A THING NO FASTER THAN KEEPS THE SOLID HAND'S RISE TO CLOSE_RISE_M A TICK (the lead's
    // B1382, 7: 5 mm a tick on the hand that takes a stack it can reach). MEASURED before this, a stack on the felt
    // taken by a hand that reaches it: the ring and little fingers, which the stack does not stop, closed under the
    // low hand into the felt and the solid hand was put up 13.01 mm in one tick; and when the grip was whole the
    // middle finger went from the stack's skin to its curl and the hand was put up 8.69 mm more in one tick. Now,
    // where the closing would put the solid hand up from the real one by more than CLOSE_RISE_M over what it was a
    // tick ago, the fingers close only as far this tick as keeps it to that; they end where they ended.
    if (st.holds !== null && heldShape && !strokeTo && kept.p[1] - m.real.p[1] > liftWas + CLOSE_RISE_M + 1e-6 && st.curl.some((c, i) => c !== curlWas[i])) {
      const to = st.curl;
      // (a finger that opens is not held back: it goes to its curl at once. MEASURED before this on the hands' bench, a
      // quarter laid from the generic level hold by a hand that comes down fast: the thing was a tick on along its way
      // down (grips.ts, levelWayOf), the forefinger, which opens there from 0.090 to 0.055 to lie on it, was kept at
      // 0.090 for that tick, and its skin was 2.77 mm in the quarter)
      const at = (u: number) => curlWas.map((c, i) => tidy(to[i] < c ? to[i] : lerp(c, to[i], u))) as FiveFingers;
      const lift = (u: number) => keepOut(toward, offsetsOf(at(u)), layout.feltY, layout.tableRadius, solids, rail).p[1] - m.real.p[1];
      let lo = 0;
      if (lift(0) <= liftWas + CLOSE_RISE_M + 1e-6) {
        let hi = 1;
        for (let i = 0; i < 10; i++) {
          const mid = (lo + hi) / 2;
          if (lift(mid) <= liftWas + CLOSE_RISE_M + 1e-6) lo = mid;
          else hi = mid;
        }
      }
      st.curl = at(lo);
      offsets = offsetsOf(st.curl);
      kept = keepOut(toward, offsets, layout.feltY, layout.tableRadius, solids, rail);
    }
    // A single card off the felt: the thumb opens to pass under its edge before closing.
    // Reserve clearance for the seated thumb by the tick before the final pinch.
    if (heldShape?.kind === "card" && m.twoStage && st.gripBlend < 1 && isBodied(input)) {
      const closed = offsetsOf(gripOf(side, heldShape).curl);
      const up = keepOut(toward, closed, layout.feltY, layout.tableRadius, solids, rail).p[1];
      const left = Math.max(0, blendTicks - (tick + 1 - m.grabbedAt) - 1);
      const y = Math.min(m.real.p[1] + liftWas + CLOSE_RISE_M, up - left * CLOSE_RISE_M);
      if (y > kept.p[1]) kept = keepOut([kept.p[0], y, kept.p[2]], offsets, layout.feltY, layout.tableRadius, solids, rail);
    }
    // The empty hand still has collision lag after opening on a glass.
    // If it actually sweeps the felt, give the sweep its measured travel,
    // not the old lag on top. A still source just catches up without pushing.
    const liveGlass = (glass || letGo || m.glassLag) && isBodied(input);
    const following = liveGlass && m.glassLag && !recovering && !closed && st.holds === null &&
      overTable && height < 0.1;
    if (following) {
      if (samePose(nextReal, before)) m.recoveryStep = true;
      else {
        const p = add(curWristP, sub(nextReal.p, before.p));
        p[1] = kept.p[1];
        kept = keepOut(p, offsets, layout.feltY, layout.tableRadius, solids, rail);
      }
    }
    const opening = liveGlass && letGo && was.holds !== null && port.shape(world, was.holds)?.kind === "glass";
    const cutBack = recovering && toward !== m.real.p && dist(kept.p, curWristP) > most - CATCH_UP_ROOM_M;
    kept = shorten(kept, offsets, (liveGlass && glass) || opening || following);
    // The table's upright tool solid may be taller than the turned bottle
    // in the fingers. Solve for the clay wrist, not an offset to the bottle.
    // During tonic pickup, use the actual interpolated grip as it closes.
    const preview: TablePort["clearTonic"] = desktop && heldShape?.kind === "tonic" ? port.clearTonic
      : desktop && heldShape?.kind === "clippers" && st.gripBlend === 1 ? port.clearClippers : undefined;
    if (preview && heldShape && m.thingInHand &&
        st.holds === heldShape.id && input.holds === st.holds &&
        !recovering && !m.recoveryStep && !m.awaitingOpen && !m.shown) {
      const lever = rot(tidyQ(m.real.q), m.thingInHand.p);
      const home: Vec3 = [0, ctx.config.seat.eyeHeightM, ctx.config.seat.tableDiameterM / 2 + 0.3];
      const shoulder = add(shoulderOf(side, ctx.config), sub(world.hands.head.p, home));
      const arm = SLEEVE.upperArmM + SLEEVE.forearmM;
      const step = T.recoveryMetresPerSecond / hz;
      const within = (p: Vec3, from: Vec3, limit: number) =>
        dist(p, from) <= limit ? p : add(from, scale(norm(sub(p, from)), limit - CATCH_UP_ROOM_M));
      // A clearance move may itself meet a finger stop or the arm limit.
      // Accept only a joint solution. The table still owns the final carry,
      // including its round-the-head path if no such solution is available.
      const bounded = (p: Vec3) => keepOut(within(within(p, shoulder, arm), curWristP, step),
        offsets, layout.feltY, layout.tableRadius, solids, rail).p;
      const solve = (start: Vec3): Vec3 | null => {
        let p = start;
        for (let i = 0; i < 16; i++) {
          const wrist = { p: tidy3(p), q: tidyQ(m.real.q) };
          const center = tidy3(add(wrist.p, lever));
          // On E up the long lever turns back as the wrist comes down.
          // Allow a step for each, but shorten the wrist translation if
          // together they would throw the centre farther in a single tick.
          const down = heldShape.kind === "tonic" && st.gripBlend === 1 && center[1] < heldShape.p[1];
          const goal = down ? within(center, heldShape.p, 2 * step) : center;
          const clear = preview.call(port, world, heldShape, goal, wrist);
          if (goal === center && dist(center, clear) <= CATCH_UP_ROOM_M &&
              dist(p, shoulder) <= arm && dist(p, curWristP) <= step) {
            if (down && port.tonicOverPost?.(world, heldShape, center[1])) return null;
            return p;
          }
          p = bounded(add(p, sub(clear, center)));
        }
        return null;
      };
      let result = solve(kept.p);
      if (!result && heldShape.kind === "tonic" && kept.p[1] + lever[1] < heldShape.p[1]) {
        // Aiming down inside a post can make the endpoint and the path
        // alternate between its side and its top. Leave across the top
        // toward our shoulder first. Account for the new wrist turn when
        // preserving the last bottle height; never detach it from the grip.
        const last = sub(heldShape.p, lever);
        const out = norm([shoulder[0] - last[0], 0, shoulder[2] - last[2]]);
        const across = add(last, scale(out, step));
        result = solve(bounded(across)) ?? solve(bounded(add(across, [0, step / 4, 0]))) ?? solve(bounded(last));
      }
      if (result && result !== kept.p) kept = { ...kept, p: result, moved: true };
    }
    st.wrist = { p: tidy3(kept.p), q: tidyQ(m.real.q) };
    m.lag = tidy(dist(kept.p, m.real.p));
    if ((opening || following) && !kept.by && Math.hypot(kept.p[0] - m.real.p[0], kept.p[2] - m.real.p[2]) > CATCH_UP_ROOM_M) m.glassLag = true;
    else if (m.glassLag) delete m.glassLag;
    if (recovering) {
      // Once within one step, any remaining obstruction is ordinary collision lag.
      if ((len(gap) > most || cutBack) && m.lag > CATCH_UP_ROOM_M) m.recovering = true;
      else delete m.recovering;
    }
    // THE LAMP'S CHAIN IN THE HAND (config hands.coreGrips, "lamp chain"; the lead's B8045 and his mail of Dec 15,
    // 2026, 11:57 PM MT). The room gives its chain to an empty hand that pinches with its wrist within `grabM` of the
    // handle and reads the pull from that wrist's height (src/scenes/room/room.ts); it names no hold. Before this the
    // hand was shown where the source had it, its thumb and forefinger closed on each other: MEASURED, the mouse's
    // pinch point stood on the handle's own axis, both pads inside it. Now, by the room's own rule and on the same
    // tick, the clay hand is put on the handle in the grip of grips.ts (chainGripFor: the handle between the pads of
    // the thumb and the forefinger, upright, the cord rising past the thumb), keeping the turn it had by the shortest
    // way; it goes down with the real wrist as far as the handle goes and stays on it, and the fingers stand on the
    // handle's skin. The room reads this wrist: its height as the chain is taken is the handle's at rest less the
    // grip's own, so the pull the room reads is the real wrist's way down. Let go as the room lets go: the pinch under
    // `pinchOff`; the clay hand then catches the real one up (m.lag).
    const pullsNow = port.pulls ? port.pulls(world) : [];
    const chainShoulder = () => {
      const lean = world.mode === "live" && input.holds === undefined && input.joints === null &&
        isBodied(input) && !REACH.on && !BOUND.on && headLean(world, ctx.config);
      if (!lean) return null;
      const shoulder = add(shoulderOf(side, ctx.config), lean);
      return dist(m.real.p, shoulder) <= chainArm ? shoulder : null;
    };
    if (m.chain) {
      const one = pullsNow.find((x) => x.id === m.chain!.id);
      if (!one || st.holds !== null || inPinch < one.pinchOff || (one.heldBy !== null && one.heldBy !== side)) {
        m.chain = undefined;
        // (the drawn wrist leaves the handle from where it was drawn on it)
        m.shown = { p: m.shown?.p ?? was.wrist.p, q: m.shown?.q ?? was.wrist.q, since: tick };
      }
    }
    if (!m.chain && st.holds === null && !m.recoveryStep && !m.recovering && !m.awaitingOpen)
      for (const one of pullsNow) {
        if (one.heldBy !== null || inPinch < one.pinchOn || dist(st.wrist.p, one.p) > one.grabM) continue;
        const grip = chainGripFor(side).thingInHand;
        const upright = chainUpright(m.real.q, grip);
        const shoulder = chainShoulder();
        const q = shoulder ? chainTurnOnArm(upright, grip.p, one.p, shoulder) : upright;
        m.chain = { id: one.id, q: tidyQ(q), realY: m.real.p[1], restY: one.p[1], since: tick, from: [...st.curl] as FiveFingers };
        // (the drawn wrist goes to the handle from where it is)
        m.shown = { p: m.shown?.p ?? st.wrist.p, q: m.shown?.q ?? st.wrist.q, since: tick };
        break;
      }
    if (m.chain) {
      const one = pullsNow.find((x) => x.id === m.chain!.id)!;
      const grip = chainGripFor(side);
      const down = Math.max(0, Math.min(one.maxPullM, m.chain.realY - m.real.p[1]));
      st.wrist = { p: tidy3(sub([one.p[0], m.chain.restY - down, one.p[2]], rot(m.chain.q, grip.thingInHand.p))), q: m.chain.q };
      // (a finger closed further than the handle lets it stands on the handle at once; one more open closes onto it over the grip's blend)
      const k = smooth(clamp01((tick + 1 - m.chain.since) / blendTicks));
      const from = m.chain.from;
      st.curl = grip.curl.map((c, f) => tidy(lerp(Math.min(from[f]!, c), c, k))) as FiveFingers;
      m.lag = tidy(dist(st.wrist.p, m.real.p));
    }
    // THE DRAWN WRIST (the lead's B8276, Dec 16, 2026, 12:30 AM MT: "resolve wrist snap, retain player agency and all
    // timing"). The room reads this hand's own wrist and takes the chain's pull from its height, so that wrist is on
    // the handle on the very tick the room gives the chain: MEASURED before this, it went 111.68 mm in that one tick
    // (controller frames; tests/hands.lamp-chain.test.ts), and its turn came back to the source's in one tick as it
    // let go. The row is left as it was, every tick of it; the hand is DRAWN on its way there: from where it was
    // drawn it goes to the row's wrist over the blend's ticks, and no further in a tick than the clay hand may catch
    // the real one up (catchUpMetresPerSecond), its turn with it; then it is drawn at the row's wrist again
    // (built.ts, draw.ts read `shown`).
    if (m.shown) {
      const left = Math.max(Math.ceil(dist(m.shown.p, st.wrist.p) / most - 1e-9), blendTicks - (tick - m.shown.since));
      if (teleported || left <= 1) m.shown = undefined;
      else {
        const q = tidyQ(qSlerp(m.shown.q, st.wrist.q, 1 / left));
        let p = lerp3(m.shown.p, st.wrist.p, 1 / left);
        const shoulder = m.chain && chainShoulder();
        if (shoulder && dist(st.wrist.p, shoulder) <= chainArm) {
          const grip = chainGripFor(side).thingInHand;
          const handle = toRoom(st.wrist, grip.p);
          if (dist(sub(handle, rot(chainUpright(m.real.q, grip), grip.p)), shoulder) > chainArm)
            p = chainApproach(side, st.curl, handle, shoulder, m.shown.p, p, q, st.wrist.p, left - 1, most);
        }
        m.shown = { p: tidy3(p), q, since: m.shown.since };
      }
    }
    m.blocked = kept.moved;
    // by whom, on a tick a man holds it back (B2816, 2): the source's wrist's speed over this tick, and its fingers
    const man = kept.moved ? heldBackBy(kept.by, solids) : null;
    m.blockedBy = man ? { man: man.man, part: man.part, speed: tidy(dist(m.real.p, before.p) * hz), hand: isFist({ curl: inCurl }) ? "fist" : "open" } : null;
    if (st.holds !== null && m.thingInHand) m.thing = { p: tidy3(toRoom(st.wrist, m.thingInHand.p)), q: tidyQ(qMul(st.wrist.q, m.thingInHand.q)) };

    // A restored grip easing into the dead band has not opened, even across a source switch.
    if (!wasTracked || m.awaitingOpen) {
      if (isOpen({ pinch: inPinch, curl: inCurl })) delete m.awaitingOpen;
      else m.awaitingOpen = true;
    }
    m.wasClosed = closed || m.awaitingOpen === true;

    // ---- a knock: the real, empty hand meets the felt on the player's side ----
    if (!teleported && st.holds === null && !letGo && overTable && height <= 0 && heightBefore > 0 && speed >= T.knockMetresPerSecond && (m.knockAt < 0 || tick - m.knockAt >= ticksOf(T.knockAgainSeconds, ctx)) && (m.letGoAt < 0 || tick - m.letGoAt >= ticksOf(T.knockAgainSeconds, ctx))) {
      m.knockAt = tick;
      moreOf(world).knocks.push({ side, at: tidy3([lowestAt[0], layout.feltY, lowestAt[2]]), speed: tidy(speed) });
      // Is the strike the player's knock (his check)? Not when it landed on a thing. On bare felt or rail it is
      // one if the hand comes up again and has done nothing else by then: what tells a tap from a reach is what
      // the hand does next. The move waits for the lift, a fist's as an open hand's.
      const fist = closed && isFist({ curl: inCurl });
      const cards = lyingCards(port, world);
      const on = struckThing(port, world, cards, lowestAt);
      // A fist's rap that lands on a card lying flat (one of his, the house card, the ranking card) counts as on
      // the felt: a rap with the knuckles has no other meaning. It still sends nothing if a card moves under it.
      const onShape = on === null ? null : (cards.find((c) => c.id === on) ?? port.shape(world, on));
      const onPaper = fist && onShape !== null && landPad(onShape, layout.feltY) === 0;
      const waits = on === null || onPaper;
      const watched = waits ? (onPaper && onShape && !cards.some((c) => c.id === onShape.id) ? [...cards, onShape] : cards) : [];
      const onRail = layout.feltRadius !== undefined && layout.railRise !== undefined && Math.hypot(lowestAt[0], lowestAt[2]) > layout.feltRadius;
      const surfaceY = layout.feltY + (onRail ? (layout.railRise ?? 0) : 0);
      m.strike = { tick, fist, surfaceY: tidy(surfaceY), on, move: waits ? "waits" : "on a thing", liftTick: -1, cards: watched.map((c) => ({ id: c.id, x: c.p[0], z: c.p[2] })) };
      if (waits && input.keyboardKnockStep !== undefined) m.strike.keyboardKnockStep = input.keyboardKnockStep;
      m.tapAt = waits ? tick : -1;
      // An open hand that lands on one of his own lying cards sends no move (B399, point 3). If it comes up again
      // as a tap does, world.hands.cardsTapped says so for one tick, so the words can tell him to knock on the felt.
      m.cardsTap = !fist && on !== null && cards.some((c) => c.id === on) ? { tick, surfaceY: tidy(surfaceY), cards: cards.map((c) => ({ id: c.id, x: c.p[0], z: c.p[2] })) } : null;
    }
    if (m.tapAt >= 0 && m.strike) {
      // The strike waits for the lift. The tracked hand's own height is read, not the clay hand's stopped one: a
      // hand that went through the felt has to come back above it.
      const end = (move: NonNullable<HandMore["strike"]>["move"], liftTick = -1) => {
        if (m.strike) m.strike = { ...m.strike, move, liftTick, cards: [] };
        m.tapAt = -1;
      };
      const cards = lyingCards(port, world);
      // A fingertip is on a card when its middle is over the card and it is down with the hand: no more than
      // tapTouchM above the felt, or above the hand's lowest point when the tracked hand has gone into the felt.
      // A fist's fingers are folded on themselves: what a fist touches is what it struck.
      const sunk = Math.min(0, height);
      const touches = !isFist({ curl: inCurl }) && cards.some((c) => realPoints.tips.some((tip) => tip[1] - HAND.tipRadius - layout.feltY - sunk <= T.tapTouchM && overThing(c, tip, 0)));
      const slid = m.strike.cards.some((was) => {
        // one of his lying cards, or the flat card of the table a fist rapped on (still lying on the table)
        const lying = cards.find((x) => x.id === was.id);
        const other = lying ? undefined : port.shape(world, was.id);
        const c = lying ?? (other && other.where === "table" ? other : undefined);
        return !c || Math.hypot(c.p[0] - was.x, c.p[2] - was.z) > T.tapSlidM;
      });
      if (st.holds !== null) end("took a thing");
      else if (tick > m.tapAt && closed && !was.closed) end("closed after");
      else if (touches) {
        // a tap on bare felt with a fingertip on one of his cards: no move, and the same one-tick word if it lifts as a tap
        if (!m.strike.fist) m.cardsTap = { tick: m.tapAt, surfaceY: m.strike.surfaceY, cards: m.strike.cards };
        end("touched a card");
      }
      else if (slid) end("slid a card");
      // The strike still sounds and starts its cooldown. A visibility break
      // anywhere from contact through lift cancels only the pending move.
      else if (xrWatchBlocked) end("visibility blocked");
      else if (tick - m.tapAt > ticksOf(T.tapLiftSeconds, ctx)) end("stayed down");
      else if (tick > m.tapAt && lowest - HAND.tipRadius - m.strike.surfaceY >= T.tapLiftM) {
        moreOf(world).knockMoves.push({ side, struckAt: m.tapAt });
        end("sent", tick);
      }
    }
    if (m.cardsTap) {
      // The same reading as a knock's lift, with his cards under the hand: nothing taken, no close after the strike,
      // no card moved, up again in time. It tells; it never sends a move.
      const t = m.cardsTap;
      const cards = lyingCards(port, world);
      const slid = t.cards.some((was) => {
        const c = cards.find((x) => x.id === was.id);
        return !c || Math.hypot(c.p[0] - was.x, c.p[2] - was.z) > T.tapSlidM;
      });
      if (st.holds !== null || (tick > t.tick && closed && !was.closed) || slid || tick - t.tick > ticksOf(T.tapLiftSeconds, ctx)) m.cardsTap = null;
      else if (tick > t.tick && lowest - HAND.tipRadius - t.surfaceY >= T.tapLiftM) {
        const g = world.game;
        if (g.pending?.actor === "You" && g.pending.what === "turn" && g.view?.turn === "You" && g.view.toCallStacks === 0) world.hands.cardsTapped = side;
        m.cardsTap = null;
      }
    }
    m.heightBefore = tidy(height);
    const settled =
      was.holds === null &&
      st.holds === null &&
      !closed &&
      !was.closed &&
      still3(m.v) &&
      still3(m.w) &&
      samePose(was.real, m.real) &&
      samePose(was.wrist, st.wrist) &&
      was.pinch === st.pinch &&
      was.curl.every((c, i) => c === st.curl[i]) &&
      was.lag === m.lag &&
      !m.chain &&
      !m.shown &&
      was.blocked === m.blocked &&
      was.height === m.heightBefore &&
      was.knockAt === m.knockAt &&
      was.tapAt < 0 &&
      m.tapAt < 0 &&
      !was.cardsTap &&
      !m.cardsTap;
    m.seen = { pinch: inPinch, curl: [...inCurl] as FiveFingers, holds: input.holds, solids: solidsNow, settled };
    if (diceNow !== undefined) m.seen.dice = diceNow;
    // Keep ordinary stack handoffs continuous. Once a short wager is on
    // the books, opening a replacement grip could complete it by accident.
    const addingToWager = heldShape?.kind === "stack" && heldShape.owner === "You" &&
      (world.game.view?.player.stacksPastTheLine ?? 0) > 0;
    // The player can already be holding the keys when Sal asks.
    const holdingKeys = heldShape?.kind === "keys" && heldShape.owner === "You";
    if (isBodied(input) && (heldShape?.kind === "card" || heldShape?.kind === "fan" || addingToWager || holdingKeys))
      m.seen.playByJoints = Boolean(input.joints);
    return false;
  };

  /** The watch on the left wrist: up when its back faces the eyes; a fingertip of the right hand presses it. */
  const stepWatch = (world: World, tick: number, ctx: Ctx, inputs: Inputs) => {
    const more = moreOf(world);
    const w = more.watch;
    const clearIndex = w.clearIndex;
    if (clearIndex) delete w.clearIndex;
    const leave = w.returnLeave;
    if (leave) delete w.returnLeave;
    const left = world.hands.left;
    const head = world.hands.head;
    const valid = finiteBounded3(head.p) && finiteBounded3(left.wrist.p) && finiteBounded3(world.hands.right.wrist.p);
    const tracked = valid && left.tracked && world.hands.right.tracked;
    // Either wrist can bring the fingertip onto a control while catching up.
    // Count neither that arrival (including the final recovery step) nor a
    // still-closed return. A return clear of the controls costs no fresh tap.
    const returning = more.left.recoveryStep || more.right.recoveryStep || more.left.awaitingOpen || more.right.awaitingOpen;
    if ((!tracked || returning) && w.touching) w.waitForClear = true;
    // Never finish a hold or accept a new touch using a carried viewer or
    // across an XR visibility interruption, even with a valid tracked pose.
    // Even a gap between ticks needs a fresh clear sample before re-entry.
    const blocked = inputs.xrViewerGap || inputs.xrWatchBlocked;
    if (blocked) w.waitForClear = true;
    if (!valid || blocked) {
      w.up = false;
      w.touching = null;
      w.given = false;
      return;
    }
    const toEyes = sub(head.p, left.wrist.p);
    w.up = left.tracked && len(toEyes) <= T.watchWithinM && dot(rot(left.wrist.q, [0, 1, 0]), norm(toEyes)) >= T.watchFacing;
    // A head lean alone can lower and raise the dial under a stationary
    // fingertip. Keep checking for real withdrawal even while it is down.
    if (more.bodyWithHead && !w.up && w.touching === "watch") w.waitForClear = true;
    const tip = handPoints("right", world.hands.right.wrist, world.hands.right.pinch, world.hands.right.curl).tips[1];
    let touching: string | null = null;
    if (tracked && (w.up || w.waitForClear || returning)) {
      const seat = watchWrist(world, ctx.config);
      const local = toLocal(left.wrist, tip);
      const spot = touchedSpot(ctx.config, local, world.ui.helpOpen, seat, seat.p === left.wrist.p ? local : toLocal(seat, tip));
      // A raised dial can still have a folded or unfolding card. Keep testing the
      // standing pads for withdrawal, but never arm a hold through the animation.
      const fold = world.ui.helpFold;
      const hidden = world.ui.helpOpen && fold && (fold.foldedDown ||
        helpSheetAt(world, ctx.config, tick)?.heightM !== helpOnWrist(ctx.config).heightM);
      if (hidden && (spot === "seat" || spot === "leave")) w.waitForClear = true;
      if (returning || leave === "holding") {
        // A tracked pointing hand can keep the grab interlock closed indefinitely:
        // its last three fingers are curled. Only a fresh index crossing into the
        // dial counts. Check both samples against the CURRENT real wrist, so
        // neither catch-up nor moving the watch onto a still finger can tap it.
        // Leave needs its own local withdrawal below. Never bypass Seat or a grip.
        const r = inputs.hands.right;
        if (w.up && !more.right.recoveryStep && world.hands.right.holds === null &&
            inputs.hands.left?.joints?.length === 25 * 7 && r?.joints?.length === 25 * 7) {
          const measured = jointPlace(r.joints, JOINT["index-finger-tip"]);
          const dial = xrArmPose(world, more.left.real, ctx.config);
          if (finiteBounded3(measured)) {
            const actual = touchedSpot(ctx.config, toLocal(dial, measured), world.ui.helpOpen, dial);
            const pointing = r.pinch <= T.releasePinch && r.curl?.[1] <= T.releaseFist;
            const clear = !spot && !actual;
            if (clear) {
              delete w.waitForClear;
              w.clearIndex = measured;
            } else if (clearIndex && !w.waitForClear && !more.left.recovering && spot === "watch" && actual === "watch" &&
                     pointing &&
                     !touchedSpot(ctx.config, toLocal(dial, clearIndex), world.ui.helpOpen, dial)) touching = "watch";

            // A return onto Leave cannot start its timer. Require a settled point
            // just above the label, then a fresh crossing by BOTH fingers in the
            // current wrist frame. Three touch radii admit the 50 mm withdrawal
            // but not a reach from rest. Losing either sample breaks the hold.
            if (world.ui.helpOpen && !hidden && pointing && left.holds === null && !more.left.recoveryStep &&
                !more.left.recovering && !more.right.recovering && !more.left.lag && !more.right.lag &&
                dist(measured, tip) <= T.watchTouchM) {
              const label = watchSpots(ctx.config).leave;
              const near = 3 * T.watchTouchM;
              const withdrawn = (pose: Pose, p: Vec3) => {
                const local = toLocal(pose, p);
                return local[1] > label.at[1] + T.watchTouchM && farFromSpot(local, label) <= near;
              };
              if (clear && withdrawn(dial, measured) && withdrawn(left.wrist, tip)) {
                w.returnLeave = tip;
              } else if (spot === "leave" && actual === "leave" &&
                  (leave === "holding" || (leave && clearIndex && !w.waitForClear &&
                   withdrawn(dial, clearIndex) && withdrawn(left.wrist, leave) &&
                   dist(clearIndex, measured) <= near && dist(leave, tip) <= near))) {
                w.returnLeave = "holding";
                touching = "leave";
              }
            }
          }
        }
        if (spot) w.waitForClear = true;
      } else {
        if (!spot) delete w.waitForClear;
        if (w.up && !w.waitForClear) touching = spot;
      }
    }
    w.helpOpen = world.ui.helpOpen;
    if (touching !== w.touching) {
      w.touching = touching;
      w.touchingSince = tick;
      w.given = false;
      // the watch's own button answers at once (with tap debounce); the help's two items want a hold
      if (touching === "watch") {
        if ((w.helpAt === undefined || w.helpAt < 0 || tick - w.helpAt >= ticksOf(T.watchTapAgainSeconds, ctx)) && !world.hands.presses.includes("watch.help")) {
          world.hands.presses.push("watch.help");
          w.helpAt = tick;
        }
        w.given = true;
      }
    } else if (touching && touching !== "watch" && !w.given && tick - w.touchingSince >= ticksOf(T.watchHoldSeconds, ctx)) {
      const press = `watch.${touching}`;
      if (!world.hands.presses.includes(press)) world.hands.presses.push(press);
      w.given = true;
    }
  };

  let drawer: (((world: Readonly<World>, frame: FrameInfo) => void) & { dispose(): void }) | null = null;
  let buildGen = 0;
  return {
    name: "hands",
    slot: "hands",
    init(world) {
      lastValidTick = 0;
      world.hands.more = emptyHandsMore(world.hands.left.wrist, world.hands.right.wrist);
    },
    step(world, inputs: Inputs, tick, ctx) {
      const safeTick = Number.isFinite(tick) && tick >= 0 && tick <= MAX_VALID_TICK ? tick : lastValidTick;
      if (safeTick === tick) lastValidTick = tick;
      const more = moreOf(world);
      more.knocks = [];
      more.knockMoves = [];
      world.hands.cardsTapped = null;
      world.hands.presses = Array.isArray(inputs.presses) ? inputs.presses.filter((name) => !name.startsWith("move:") && !name.startsWith("shortcut:")) : [];
      // THE PLACE A SOURCE NAMES FOR THE THING A HAND LETS GO (the lead's B1909: HandInput.sentTo, set by a source
      // only on the tick on which its hand lets go). It is in the hands' slice on that one tick (state.ts, sentTo):
      // a place named the tick before is taken off here, and what each hand held as the tick began is kept to tell
      // a let-go by.
      const heldBefore: Record<HandSide, string | null> = { left: world.hands.left.holds, right: world.hands.right.holds };
      for (const side of HAND_SIDES) if (more[side].sentTo !== undefined) delete more[side].sentTo;
      const fallbackHead: Pose = finiteBounded3(world.hands.head?.p)
        ? { p: world.hands.head.p, q: qSafe(world.hands.head.q) }
        : { p: [0, ctx.config.seat.eyeHeightM, ctx.config.seat.tableDiameterM / 2 + 0.3], q: [0, 0, 0, 1] };
      const validHead = Boolean(inputs.head) && finiteBounded3(inputs.head.p);
      const head: Pose = validHead ? { p: tidy3(inputs.head.p), q: tidyQ(qSafe(inputs.head.q)) } : fallbackHead;
      const headStill = samePose(head, world.hands.head);
      world.hands.head = head;
      // a real body's hands (a headset's): the drawn shoulders go with this head (reach.ts, isBodied; the lead's B8402)
      const handover = inputs.xrHandoverAt === safeTick && inputs.tick === safeTick && tick === safeTick &&
        inputs.hands.left.tracked === false && inputs.hands.right.tracked === false;
      if (handover) more.xrHandoverAt = tick;
      else if (more.xrHandoverAt !== undefined) delete more.xrHandoverAt;
      if (handover || isBodied(inputs.hands?.left) || isBodied(inputs.hands?.right)) more.bodyWithHead = true;
      else if (more.bodyWithHead !== undefined) delete more.bodyWithHead;
      let allSkipped = true;
      const dice = port.settledOnTable ? (port.settledDice?.(world) ?? port.all(world, "aim").filter(t =>
        t.kind === "die" && t.where === "table" && port.settledOnTable!(world, t.id))) : [];
      const fov = inputs.desktopFovYDegrees;
      const desktop = fov !== undefined && fov > 0 && fov < 180 && inputs.stereoView === undefined &&
        inputs.headsetField === undefined && !inputs.xrViewerGap && !more.bodyWithHead;
      for (const side of HAND_SIDES) if (!stepHand(world, side, inputs.hands[side], safeTick, ctx, dice, inputs.xrWatchBlocked, desktop)) allSkipped = false;
      // the place named is written on the tick the hand let the thing go; named on any other tick (nothing held, the
      // thing still held, another thing taken, or a place that is no pair of numbers on the table) it is dropped and
      // counted (more.sentToDropped: absent until the first one)
      for (const side of HAND_SIDES) {
        const to = inputs.hands[side]?.sentTo;
        if (to === undefined) continue;
        const was = heldBefore[side];
        const fits = Array.isArray(to) && to.length === 2 && Number.isFinite(to[0]) && Number.isFinite(to[1]) && Math.abs(to[0]) < 10 && Math.abs(to[1]) < 10;
        if (fits && was !== null && world.hands[side].holds === null) more[side].sentTo = { id: was, at: [to[0], to[1]], tick: safeTick };
        else more.sentToDropped = (more.sentToDropped ?? 0) + 1;
      }
      // the watch reads the two hands, the head and whether the help is open; with none of them changed and no held press running, it stays as it is
      const w = more.watch;
      // Joint positions (and loss of joint input) can change without changing the wrist or the five curls.
      const sampling = inputs.xrViewerGap || inputs.xrWatchBlocked || w.waitForClear || w.clearIndex || w.returnLeave ||
        (w.up && (more.left.awaitingOpen || more.right.awaitingOpen) && inputs.hands.right?.joints);
      if (sampling || !(allSkipped && headStill && w.helpOpen === world.ui.helpOpen && (w.touching === null || w.given))) stepWatch(world, safeTick, ctx, inputs);
    },
    // Drawing (three.js is loaded in ./built and ./draw, not here). In a browser: the two built clay hands of the
    // tier (./built.ts). A file that does not load is an error thrown from here, by name: no stand-in is drawn in
    // the hands' place. With no browser (a test) there is no file to load and nothing is ever drawn; the joints'
    // balls and bones of ./draw.ts are built there, so that a test can read the skeleton off a scene.
    async build(stage) {
      const gen = ++buildGen;
      drawer?.dispose();
      drawer = null;
      const { loadBuiltHands } = await import("./built");
      const built = await loadBuiltHands(stage);
      if (gen !== buildGen) {
        built?.dispose();
        return;
      }
      if (built) {
        drawer = Object.assign((world: Readonly<World>, frame: FrameInfo) => built.draw(world, frame), { dispose: () => built.dispose() });
        return;
      }
      // (worded so that a merge with the join's older build() here stops and asks, rather than joining the two)
      const { buildHands: buildSkeleton } = await import("./draw");
      if (gen !== buildGen) return;
      drawer = buildSkeleton(stage);
    },
    draw(world, frame) {
      drawer?.(world, frame);
    },
    dispose() {
      buildGen++;
      drawer?.dispose();
      drawer = null;
      grips.clear();
    },
  };
};
