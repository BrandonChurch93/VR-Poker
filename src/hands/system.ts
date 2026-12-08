// The hands system (slot "hands"): from the inputs of a tick to the clay hands of world.hands.
// The same code serves tracked hands, controllers, mouse hands and scripted hands: all four are
// Inputs (src/core/world.ts). It decides what each hand holds, moves the fingers into the grip over
// hands.checks.blendInSeconds, keeps the clay hand out of the table, the walls and the men, reads a
// knock and the watch, and says where the held thing is and how fast the real hand moves, so the
// table can carry it and throw it.
import type { Ctx, FiveFingers, FrameInfo, HandInput, HandSide, HandState, Inputs, Pose, Quat, System, Vec3, World } from "../core/world";
import { HAND_SIDES } from "../core/world";
import { eggDepth } from "./egg";
import { closeLimits, closeLimitsHeld, genericGripFor, gripFor, heldAs, isWrapped, wrapAxis, type Grip } from "./grips";
import { add, clamp01, copyPose, cross, dist, dot, len, lerp, lerp3, norm, qConj, qMul, qSafe, qSlerp, rot, scale, smooth, sub, tidy, tidy3, tidyQ, toLocal, toRoom } from "./math";
import type { Solid, TablePort, ThingShape } from "./port";
import { HAND, handPoints, JOINT, jointPlace, palmPointLocal, pinchPointLocal, shownCurls } from "./skeleton";
import { emptyHandsMore, type HandMore, type HandsMore, type HeldBackBy, type ManPart } from "./state";
import { touchedSpot } from "./watch";
import { landPad, lyingCards, overThing, struckThing } from "./bare";
import { handsTuning as T } from "./tuning";
import { BOUND, REACH, STROKE_BACK } from "./reach";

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

/**
 * GOING ROUND A MAN (the lead's B3570 (1), a trial). MEASURED before it (tests/hands.keepout-step.test.ts on a merge
 * with the table's 1c03c4dd): the fan carried through the middle of a man's head at 20 and 40 mm a tick, the wrist
 * stood held at his surface while the real hand went through him, then came after from 355 to 513 mm off at the
 * catch-up speed, 50 mm a tick. Now, from the first tick a man holds it, the wrist goes along his surface toward
 * where the real hand comes out of him (the real hand's own line on, to the first place the hand is free; where the
 * real hand stands still inside him, the nearest free place), and steps no more than `stepM`, or `ofScript` times
 * the real hand's own step where that is more, until it stands on the real hand again.
 */
export const ROUND = { stepM: 0.025, ofScript: 1.25, aheadM: 0.04, aheadSteps: 25, sideM: 0.03, sideSteps: 20, sideMinM: 0.005 };
/**
 * The held fan against the men, as the table lays it from the hands' plate (queries.ts heldPoseOf, cards.ts FAN): the
 * cards' middles stand on an arc of pivotM about a pivot that is pivotM - belowM down the cards from the plate (the
 * plate's own -z runs up the cards, its y is the way the faces look), the shape's own step apart (stepRad where the
 * port does not say one). cardM is half a card's long side
 * (the table's upright round thing for a card); slackM is what the hand keeps each card farther out than the table
 * asks. tests/hands.keepout-step.test.ts reads cardM, pivotM, belowM and stepRad against the table's own numbers.
 */
export const FAN_MEN = { cardM: 0.0445, pivotM: 0.075, belowM: 0.05, stepRad: 0.2, slackM: 0.002 };
/** The eight ways across the real hand's line that are tried for the side to go round by: up first, down last. */
const ROUND_SIDES = [0, 1, 7, 2, 6, 3, 5, 4];

/** The way out of an ellipsoid, written by eggDepth and read at once. */
const EGG_OUT: Vec3 = [0, 0, 1];
const finiteEgg = (q: Quat, half: Vec3): boolean =>
  Number.isFinite(q[0]) && Number.isFinite(q[1]) && Number.isFinite(q[2]) && Number.isFinite(q[3]) && half[0] > 0 && half[1] > 0 && half[2] > 0 && Number.isFinite(half[0] + half[1] + half[2]);

/** Pushes a wrist place out of every solid, given the hand's points relative to the wrist. Returns the new place and whether it moved. */
export const keepOut = (
  wrist: Vec3,
  offsets: { d: Vec3; r: number; men?: boolean; post?: number }[],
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
    let push: Vec3 = [0, 0, 0];
    let deepest = 0;
    let pusher: { name: string; at: Vec3 } | undefined;
    for (const o of offsets) {
      if (!Number.isFinite(o.d[0]) || !Number.isFinite(o.d[1]) || !Number.isFinite(o.d[2]) || !Number.isFinite(o.r)) continue;
      const c = add(p, o.d);
      const r = Math.hypot(c[0], c[2]);
      // the table: a round slab under the felt, plus the raised leather rail ring (feltRadius < r <= tableRadius)
      if (!o.men && r <= tableRadius) {
        const surfaceY = rail && r > rail.feltRadius ? feltY + rail.railRise : feltY;
        if (c[1] - o.r < surfaceY) {
          const depth = surfaceY - (c[1] - o.r);
          if (depth > deepest) {
            deepest = depth;
            push = [0, depth, 0];
            pusher = undefined;
          }
        }
      }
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
        } else if (s.kind === "post") {
          // a man's post (the table's, under his shoulders): only a point that says how wide and tall it is against
          // one (the held fan) is kept out of it, to its side or up over its top, whichever is the nearer
          if (o.post === undefined || !Number.isFinite(s.x) || !Number.isFinite(s.z) || !Number.isFinite(s.r) || !Number.isFinite(s.top)) continue;
          const up = s.top - (c[1] - o.post);
          const dx = c[0] - s.x, dz = c[2] - s.z;
          const flat = Math.hypot(dx, dz);
          const side = s.r + o.post - flat;
          if (up <= 0 || side <= 0) continue;
          const depth = Math.min(up, side);
          if (depth > deepest) {
            deepest = depth;
            push = up < side ? [0, up, 0] : flat > 1e-9 ? [(dx / flat) * side, 0, (dz / flat) * side] : [0, 0, side];
            pusher = { name: s.name, at: c };
          }
        } else if (!o.men) {
          for (let a = 0; a < 3; a++) {
            if (!Number.isFinite(s.min[a]) || !Number.isFinite(s.max[a])) continue;
            const low = s.min[a] + o.r - c[a];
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
 * balls (table-port.ts, solids: "<man>.head", 0.13 m round his eyes, and "<man>.body", 0.22 m, 0.35 m under them).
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
  if ((man !== "Sal" && man !== "Vince" && man !== "Donnie") || (which !== "head" && which !== "body" && which !== "post")) return null;
  if (which === "post") {
    // his post (the held fan alone meets it): over its top his shoulder, else his chest or arm by his front
    const post = solids.find((s) => s.name === by.name);
    if (!post || post.kind !== "post") return null;
    const fl = Math.hypot(post.x, post.z);
    const dx = by.at[0] - post.x, dz = by.at[2] - post.z;
    const dl = Math.hypot(dx, dz);
    const ahead = fl > 1e-9 && dl > 1e-9 ? (-post.x * dx - post.z * dz) / (fl * dl) : 0;
    return { man, part: by.at[1] >= post.top ? "shoulder" : ahead >= CHEST_FRONT ? "chest" : "arm" };
  }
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
const isFist = (h: Pick<HandInput, "curl">) => fistOf(h.curl) >= T.grabFist && h.curl[1] >= fistOf(h.curl) - FIST_INDEX_SHORT;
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
const isClosed = (h: Pick<HandInput, "pinch" | "curl">) => h.pinch >= T.grabPinch || fistOf(h.curl) >= T.grabFist;
const isOpen = (h: Pick<HandInput, "pinch" | "curl">) => h.pinch <= T.releasePinch && fistOf(h.curl) <= T.releaseFist;

const same3 = (a: Vec3, b: Vec3) => a[0] === b[0] && a[1] === b[1] && a[2] === b[2];
const samePose = (a: Pose, b: Pose) => same3(a.p, b.p) && a.q[0] === b.q[0] && a.q[1] === b.q[1] && a.q[2] === b.q[2] && a.q[3] === b.q[3];
const still3 = (v: Vec3) => v[0] === 0 && v[1] === 0 && v[2] === 0;
/** One number for where the solids are: when it is the same as the tick before, none of them has moved. */
const solidsSum = (solids: Solid[]): number => {
  let sum = 0;
  let k = 1;
  for (const s of solids) {
    const v = s.kind === "ball" ? [s.c[0], s.c[1], s.c[2], s.r] : s.kind === "post" ? [s.x, s.z, s.r, s.top] : [s.min[0], s.min[1], s.min[2], s.max[0], s.max[1], s.max[2]];
    for (const x of v) sum += x * (k += 0.61803398875);
    // a head as drawn turns and has three half sizes: they are in the sum, after the ball's own four
    if (s.kind === "ball" && s.q && s.half) sum += (s.q[0] + 2 * s.q[1] + 3 * s.q[2] + 4 * s.q[3] + 5 * s.half[0] + 6 * s.half[1] + 7 * s.half[2]) * (k + 0.5);
  }
  return sum;
};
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

const handColliderOffsets = (
  side: HandSide,
  q: Pose["q"],
  pinch: number,
  curl: FiveFingers,
  heldShape: ThingShape | null,
  thingInHand: Pose | null,
  around = 0,
): { d: Vec3; r: number; men?: boolean; post?: number }[] => {
  const local = handPoints(side, { p: [0, 0, 0], q }, pinch, curl, around);
  const offsets: { d: Vec3; r: number; men?: boolean; post?: number }[] = [
    { d: [0, 0, 0], r: HAND.wristRadius },
    { d: rot(q, HAND.palmCollider), r: HAND.palmRadius },
    ...local.tips.map((d) => ({ d, r: HAND.tipRadius })),
    ...local.knuckles.map((d) => ({ d, r: HAND.knuckleRadius })),
  ];
  if (side === "left") {
    for (const wc of HAND.watchColliders) offsets.push({ d: rot(q, wc.at), r: wc.r });
  }
  if (heldShape && thingInHand) {
    offsets.push({ d: rot(q, thingInHand.p), r: heldShape.flat ? heldShape.halfHeight : Math.min(heldShape.radius, heldShape.halfHeight) });
    // THE FAN AGAINST A MAN, AS THE TABLE HAS IT (a trial, B3570 (1)): the table keeps each card of the held fan out
    // of a man's head as an upright round thing, FAN_MEN.cardM wide and tall from its middle (things.ts, keepOut
    // from cards.ts's poseFan), and puts a card that is in it on the head's top or out of its nearest side, a jump
    // of up to 127 mm in one tick as the hand goes over him. So the hand keeps the fan that far out of the men
    // itself: a ball about each card's middle, against the men alone (not the felt, the rail or the walls).
    // HIS POST (B3584 (2)): under his shoulders the table has him as a round post and takes each card of the fan
    // round it at up to 2.37 times the hand's step, so the hand keeps the fan out of his post too: the same point,
    // the cards' middles as the table lays them from the plate, each FAN_MEN.cardM + FAN_MEN.slackM wide and tall
    // from its middle against a post, and a ball about that against his head.
    if (heldShape.count !== undefined) {
      const n = Math.max(1, Math.min(13, Math.floor(heldShape.count)));
      for (let k = 0; k < n; k++) {
        const a = (k - (n - 1) / 2) * (heldShape.step ?? FAN_MEN.stepRad);
        const inPlate: Vec3 = [Math.sin(a) * FAN_MEN.pivotM, 0, FAN_MEN.pivotM - FAN_MEN.belowM - Math.cos(a) * FAN_MEN.pivotM];
        offsets.push({ d: rot(q, add(thingInHand.p, rot(thingInHand.q, inPlate))), r: Math.hypot(FAN_MEN.cardM, FAN_MEN.cardM) + FAN_MEN.slackM, men: true, post: FAN_MEN.cardM + FAN_MEN.slackM });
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

/** The thumb starts to get ready when the thing is this far from its place in the grip, and is ready at the second distance, metres. */
const PRESHAPE_FROM = 0.14;
const PRESHAPE_FULL = 0.04;

/** The hands system over a table. `port` is how it reads the things (src/hands/port.ts). */
export const handsSystem = (port: TablePort, options: HandsOptions = {}): HandsSystem => {
  const skipStill = options.skipStill !== false;
  let lastValidTick = 0;
  /** Grips are a pure function of the thing's shape, so this cache can be thrown away at any time. */
  const grips = new Map<string, Grip>();
  /** `wrapped` false: the generic grip, for a thing a whole-hand core grip cannot take the way the hand has come to it. */
  const gripOf = (side: HandSide, shape: ThingShape, wrapped = true): Grip => {
    const key = `${side}|${shape.kind}|${shape.radius}|${shape.halfHeight}|${shape.flat}|${wrapped}|${shape.count ?? ""}`;
    let g = grips.get(key);
    if (!g) grips.set(key, (g = wrapped ? gripFor(side, shape) : genericGripFor(side, shape)));
    return g;
  };

  const releaseHold = (st: HandState, m: HandMore, tick: number) => {
    m.lastHeld = st.holds;
    m.letGoAt = tick;
    st.holds = null;
    st.grip = null;
    st.gripBlend = 0;
    // the thumb stays as it held until the hand next moves (below: the thumb gets ready)
    m.wrapped = false;
    m.stage = 0;
    m.stageSince = tick;
    m.thing = null;
    m.thingInHand = null;
    m.thingFrom = null;
    m.twoStage = false;
    if (m.byStroke !== undefined) delete m.byStroke;
    if (m.curlFrom !== undefined) delete m.curlFrom;
  };

  /** Steps one hand. Returns true when nothing of it changed this tick and the step was skipped. */
  const stepHand = (world: World, side: HandSide, input: HandInput, tick: number, ctx: Ctx): boolean => {
    const st: HandState = world.hands[side];
    const m: HandMore = moreOf(world)[side];
    const wasTracked = st.tracked;
    const validPos = Boolean(input?.wrist) && finiteBounded3(input.wrist.p);
    st.tracked = Boolean(input?.tracked) && validPos;
    if (!st.tracked) {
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
      m.roundMan = false;
      m.roundWay = undefined;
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
      const kept = keepOut(baseP, offsets, layout.feltY, layout.tableRadius, port.solids(world), rail);
      if (kept.moved || !wristWasValid) st.wrist = { p: tidy3(kept.p), q: tidyQ(safeQ) };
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
    const solidsNow = solidsSum(solids);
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
      solidsNow === seen.solids
    ) {
      options.onSkip?.(side, tick);
      return true;
    }
    const was = { holds: st.holds, wrist: st.wrist, pinch: st.pinch, curl: st.curl, real: m.real, lag: m.lag, blocked: m.blocked, height: m.heightBefore, closed: m.wasClosed, knockAt: m.knockAt, tapAt: m.tapAt, cardsTap: m.cardsTap };
    const hz = Number.isFinite(ctx.clock.tickHz) && ctx.clock.tickHz > 0 ? ctx.clock.tickHz : 60;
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
    let letGo = false;
    if (st.holds !== null) {
      const existing = port.shape(world, st.holds);
      if (input.holds === null || (input.holds === undefined && isOpen({ pinch: inPinch, curl: inCurl })) || (typeof input.holds === "string" && input.holds !== st.holds)) letGo = true;
      else if (!existing || !finiteBounded3(existing.p) || !Number.isFinite(existing.radius) || !Number.isFinite(existing.halfHeight)) letGo = true;
    }
    if (letGo) releaseHold(st, m, tick);
    if (st.holds === null && !letGo) {
      const wants = typeof input.holds === "string" ? input.holds : input.holds === undefined && closed && !striking && m.closedAt >= 0 && tick - m.closedAt <= ticksOf(T.closeWindowSeconds, ctx) ? "" : null;
      if (wants !== null) {
        const clay: Pose = { p: finiteBounded3(st.wrist?.p) ? st.wrist.p : nextReal.p, q: qSafe(st.wrist?.q ?? nextReal.q) };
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
        const cands = port.near(world, pinchAt, 0.2, side).filter((s) => {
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
          const reach = s.flat ? Math.max(Math.hypot(off[0], off[2]) - s.radius, Math.abs(off[1]) - s.halfHeight) : dist(from, s.p) - Math.max(s.radius, s.halfHeight);
          return reach <= T.grabReachM;
        });
        let hit: ThingShape | undefined = cands[0];
        // THE STROKE IN REVERSE (the lead's B1347, 1; reach.ts, STROKE_BACK): with the bound on, a source that names
        // a stack, a card or the keys of the player's own lying at rest on the table past the hand's reach is given
        // the hold from where the hand waits; the thing then comes into the grip in the stroke's ticks.
        let byStroke = false;
        if (!hit && BOUND.on && !REACH.on && wants !== "") {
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
      for (const s of port.near(world, toRoom(nextReal, palmPointLocal(side)), PRESHAPE_FROM + 0.2, side)) {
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
    const shown = shownCurls(inPinch, inCurl);
    const heldShape: ThingShape | null = st.holds !== null ? port.shape(world, st.holds) : null;
    /** By the stroke in reverse, in the stroke's ticks: the curls the thing in its place stops the fingers at, and that place. */
    let strokeTo: { curl: FiveFingers; thingInHand: Pose } | null = null;
    if (st.holds !== null && heldShape && m.thingInHand) {
      const wrap = m.wrapped === true && isWrapped(heldShape);
      const grip = gripOf(side, heldShape, wrap || !isWrapped(heldShape));
      const stageT = clamp01((tick + 1 - m.stageSince) / blendTicks);
      // A flat thing on the felt: stage 1, the fingertips slide it up off the felt; stage 2, they close on it.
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
      // the card fan's place in the hand and its curls go with the wrist's turn (grips.ts, heldAs); every other grip's are its own
      const as = heldAs(grip, nextReal.q);
      // a flat thing turns into the grip; a thing in a whole-hand core grip turns its axis across the palm, and no further
      const turn = heldShape.flat ? qSlerp(from.q, as.thingInHand.q, k) : wrap ? qSlerp(from.q, wrapAxis(side, from.q).q, k) : from.q;
      // (by the stroke in reverse the thing is in its place in the stroke's ticks; the fingers close on it as on any other)
      const kThing = m.byStroke === true ? smooth(clamp01((tick + 1 - m.grabbedAt) / STROKE_BACK.ticks)) : k;
      m.thingInHand = { p: tidy3(lerp3(from.p, as.thingInHand.p, kThing)), q: tidyQ(turn) };
      // the thumb goes on round the thing from wherever it had got ready
      m.around = wrap ? tidy(Math.max(m.around ?? 0, k)) : 0;
      // the fingers go from where the real ones are into the grip, and never further than the thing's skin
      const limit = st.gripBlend < 1 ? (wrap ? closeLimitsHeld(side, m.thingInHand, heldShape, m.around) : closeLimits(side, m.thingInHand.p, heldShape)) : as.curl;
      st.curl = shown.map((c, i) => tidy(Math.min(lerp(Math.min(c, as.curl[i]), as.curl[i], k), Math.max(limit[i], 0)))) as FiveFingers;
      if (m.byStroke === true && m.curlFrom && tick + 1 - m.grabbedAt <= STROKE_BACK.ticks) {
        const there = wrap ? closeLimitsHeld(side, as.thingInHand, heldShape, m.around) : closeLimits(side, as.thingInHand.p, heldShape);
        strokeTo = { curl: as.curl.map((c, i) => Math.min(c, Math.max(there[i], 0))) as FiveFingers, thingInHand: as.thingInHand };
      }
      st.pinch = tidy(lerp(Math.min(inPinch, grip.pinch), grip.pinch, k));
    } else {
      st.curl = shown.map(tidy) as FiveFingers;
      st.pinch = tidy(inPinch);
    }
    // ---- the clay hand: solid, and catching up ----
    // (a thing on its way to the hand by the stroke in reverse is not yet in it: the hand is not kept out of the table by it)
    const coming = m.byStroke === true && tick + 1 - m.grabbedAt < STROKE_BACK.ticks;
    const rail = layout.feltRadius !== undefined && layout.railRise !== undefined ? { feltRadius: layout.feltRadius, railRise: layout.railRise } : undefined;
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
        keepOut(m.real.p, handColliderOffsets(side, m.real.q, st.pinch, curl, held ? heldShape : null, to.thingInHand, m.around ?? 0), layout.feltY, layout.tableRadius, solids, rail).p[1] - m.real.p[1];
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
    const offsetsOf = (curl: FiveFingers) => handColliderOffsets(side, m.real.q, st.pinch, curl, st.holds !== null && !coming ? heldShape : null, m.thingInHand, m.around ?? 0);
    let offsets = offsetsOf(st.curl);
    // toward the real hand, no faster than the catch-up speed once it has been held back
    const curWristP = finiteBounded3(st.wrist?.p) ? st.wrist.p : m.real.p;
    const gap = sub(m.real.p, curWristP);
    const most = T.catchUpMetresPerSecond / hz;
    let toward = m.blocked || m.lag > most ? add(curWristP, scale(norm(gap), Math.min(len(gap), most))) : m.real.p;
    let kept = keepOut(toward, offsets, layout.feltY, layout.tableRadius, solids, rail);
    // GOING ROUND A MAN (ROUND above): from the first tick a man holds the hand back, and only while the hand holds
    // the fan (the lead's B3602 (2)): an empty hand or a fist stays at his skin, as tests/hands.held-back-by holds.
    const fanHeld = heldShape !== null && heldShape.count !== undefined;
    if (!fanHeld && m.roundMan) {
      m.roundMan = false;
      m.roundWay = undefined;
    }
    if (fanHeld && (m.roundMan || (kept.moved && heldBackBy(kept.by, solids) !== null))) {
      const out = (p: Vec3) => keepOut(p, offsets, layout.feltY, layout.tableRadius, solids, rail);
      // (2 um under, so that the place as tidy3 writes it steps no more than the bar)
      const stepMost = Math.max(ROUND.stepM, ROUND.ofScript * dist(m.real.p, was.real.p)) - 2e-6;
      // where to: the real hand where it is free; else where its own line on comes out of the man; else the nearest free place
      let aim = m.real.p;
      const atReal = out(m.real.p);
      if (atReal.moved) {
        aim = atReal.p;
        const went = sub(m.real.p, was.real.p);
        const speed = len(went);
        if (speed > 1e-4 && heldBackBy(atReal.by, solids) !== null) {
          let free = false;
          for (let k = 1; k <= ROUND.aheadSteps && !free; k++) {
            const on = add(m.real.p, scale(went, (ROUND.aheadM * k) / speed));
            const there = out(on);
            aim = there.p;
            free = !there.moved;
          }
          // THE SIDE TO GO ROUND BY, chosen once, on the first tick he holds the hand: from the middle of the real
          // hand's way through him, the way across it on which the hand is soonest free of everything (up first)
          if (!m.roundMan && free) {
            const line = scale(went, 1 / speed);
            const mid = lerp3(m.real.p, aim, 0.5);
            let e1 = sub([0, 1, 0], scale(line, line[1]));
            if (len(e1) < 1e-6) e1 = [1, 0, 0];
            e1 = norm(e1);
            const e2 = cross(line, e1);
            let least = Infinity;
            m.roundWay = undefined;
            for (const j of ROUND_SIDES) {
              const a = (j * Math.PI) / 4;
              const u = add(scale(e1, Math.cos(a)), scale(e2, Math.sin(a)));
              for (let k = 1; k <= ROUND.sideSteps && k * ROUND.sideM < least; k++) {
                if (!out(add(mid, scale(u, k * ROUND.sideM))).moved) {
                  least = k * ROUND.sideM;
                  m.roundWay = { via: tidy3(add(mid, scale(u, least))), line: tidy3(line) };
                }
              }
            }
          }
        }
      }
      if (!m.roundMan && !(atReal.moved && heldBackBy(atReal.by, solids) !== null)) m.roundWay = undefined;
      // first to the place beside him, until the wrist is level with it along the real hand's line
      if (m.roundWay) {
        if (dot(sub(curWristP, m.roundWay.via), m.roundWay.line) >= -ROUND.sideMinM || dist(curWristP, m.roundWay.via) <= stepMost) m.roundWay = undefined;
        else aim = m.roundWay.via;
      }
      const way = sub(aim, curWristP);
      const far = len(way);
      // one step along `dir`, shortened until the kept wrist steps no more than stepMost
      const stepped = (dir: Vec3, most: number) => {
        let s = most;
        let pre = add(curWristP, scale(dir, s));
        let k = out(pre);
        for (let i = 0; i < 10 && dist(k.p, curWristP) > stepMost + 1e-9; i++) {
          s *= 0.7;
          pre = add(curWristP, scale(dir, s));
          k = out(pre);
        }
        return { pre, k };
      };
      if (far <= 1e-9) {
        toward = curWristP;
        kept = out(toward);
      } else {
        const straight = stepped(scale(way, 1 / far), Math.min(far, stepMost));
        let best = straight;
        if (straight.k.moved) {
          // the man's surface is in the way: along it, toward the aim; straight at it, over the top
          const push = sub(straight.k.p, straight.pre);
          const n = len(push) > 1e-9 ? norm(push) : ([0, 1, 0] as Vec3);
          let along = sub(way, scale(n, dot(way, n)));
          if (len(along) < 1e-3 * far) along = sub([0, 1, 0], scale(n, n[1]));
          if (len(along) < 1e-6) along = [n[2], 0, -n[0]];
          const round = stepped(norm(along), stepMost);
          if (dist(round.k.p, aim) < dist(straight.k.p, aim)) best = round;
        }
        toward = best.pre;
        kept = best.k;
        // never over the bar: a man who comes at the hand faster than that pushes it only so far this tick
        const st = dist(kept.p, curWristP);
        if (st > stepMost + 1e-9) {
          toward = add(curWristP, scale(sub(kept.p, curWristP), stepMost / st));
          kept = { ...kept, p: toward };
        }
      }
      m.roundMan = dist(kept.p, m.real.p) > 1e-9;
      if (!m.roundMan) m.roundWay = undefined;
    }
    // THE FINGERS CLOSE ON A THING NO FASTER THAN KEEPS THE SOLID HAND'S RISE TO CLOSE_RISE_M A TICK (the lead's
    // B1382, 7: 5 mm a tick on the hand that takes a stack it can reach). MEASURED before this, a stack on the felt
    // taken by a hand that reaches it: the ring and little fingers, which the stack does not stop, closed under the
    // low hand into the felt and the solid hand was put up 13.01 mm in one tick; and when the grip was whole the
    // middle finger went from the stack's skin to its curl and the hand was put up 8.69 mm more in one tick. Now,
    // where the closing would put the solid hand up from the real one by more than CLOSE_RISE_M over what it was a
    // tick ago, the fingers close only as far this tick as keeps it to that; they end where they ended.
    if (st.holds !== null && heldShape && !strokeTo && kept.p[1] - m.real.p[1] > liftWas + CLOSE_RISE_M + 1e-6 && st.curl.some((c, i) => c !== curlWas[i])) {
      const to = st.curl;
      const at = (u: number) => curlWas.map((c, i) => tidy(lerp(c, to[i], u))) as FiveFingers;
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
    st.wrist = { p: tidy3(kept.p), q: tidyQ(m.real.q) };
    m.lag = tidy(dist(kept.p, m.real.p));
    m.blocked = kept.moved;
    // by whom, on a tick a man holds it back (B2816, 2): the source's wrist's speed over this tick, and its fingers
    const man = kept.moved ? heldBackBy(kept.by, solids) : null;
    m.blockedBy = man ? { man: man.man, part: man.part, speed: tidy(dist(m.real.p, was.real.p) * hz), hand: isFist({ curl: inCurl }) ? "fist" : "open" } : null;
    if (st.holds !== null && m.thingInHand) m.thing = { p: tidy3(toRoom(st.wrist, m.thingInHand.p)), q: tidyQ(qMul(st.wrist.q, m.thingInHand.q)) };

    m.wasClosed = closed;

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
      was.blocked === m.blocked &&
      was.height === m.heightBefore &&
      was.knockAt === m.knockAt &&
      was.tapAt < 0 &&
      m.tapAt < 0 &&
      !was.cardsTap &&
      !m.cardsTap;
    m.seen = { pinch: inPinch, curl: [...inCurl] as FiveFingers, holds: input.holds, solids: solidsNow, settled };
    return false;
  };

  /** The watch on the left wrist: up when its back faces the eyes; a fingertip of the right hand presses it. */
  const stepWatch = (world: World, tick: number, ctx: Ctx) => {
    const more = moreOf(world);
    const w = more.watch;
    const left = world.hands.left;
    const head = world.hands.head;
    if (!finiteBounded3(head.p) || !finiteBounded3(left.wrist.p) || !finiteBounded3(world.hands.right.wrist.p)) {
      w.up = false;
      w.touching = null;
      w.given = false;
      return;
    }
    const toEyes = sub(head.p, left.wrist.p);
    w.up = left.tracked && len(toEyes) <= T.watchWithinM && dot(rot(left.wrist.q, [0, 1, 0]), norm(toEyes)) >= T.watchFacing;
    const tip = handPoints("right", world.hands.right.wrist, world.hands.right.pinch, world.hands.right.curl).tips[1];
    let touching: string | null = null;
    if (w.up && left.tracked && world.hands.right.tracked) {
      touching = touchedSpot(ctx.config, toLocal(left.wrist, tip), world.ui.helpOpen, left.wrist);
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
      world.hands.presses = Array.isArray(inputs.presses) ? inputs.presses.filter((name) => !name.startsWith("move:")) : [];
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
      let allSkipped = true;
      for (const side of HAND_SIDES) if (!stepHand(world, side, inputs.hands[side], safeTick, ctx)) allSkipped = false;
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
      if (!(allSkipped && headStill && w.helpOpen === world.ui.helpOpen && (w.touching === null || w.given))) stepWatch(world, safeTick, ctx);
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
        drawer = Object.assign((world: Readonly<World>, frame: FrameInfo) => built.draw(world, frame, port.headsDrawn?.(world)), { dispose: () => built.dispose() });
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
