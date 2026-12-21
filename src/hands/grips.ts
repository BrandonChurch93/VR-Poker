// The two generic grips of config hands.genericGrips, used for every thing in Phase 2 (the core grips
// are authored when their things are built). A grip says: where the thing sits in the hand's frame,
// how far each finger closes on it, and where the thumb's seat is. The fingers are closed onto the
// stand-in shape by search, so no finger passes into the thing it holds.
import type { FiveFingers, HandSide, Pose, Quat, Vec3 } from "../core/world";
import { add, clamp01, cross, dist, dot, len, lerp, lerp3, norm, qAxis, qConj, qMul, qSlerp, rot, scale, smooth, sub } from "./math";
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
  /**
   * How the hand comes to the thing and carries it. "over": palm down, from above (every pinch, the generic fist).
   * "side": the palm to the thing's side with the thumb up, so that a thing that stands keeps standing in the hand.
   */
  reach: "over" | "side";
  /** A core grip of config hands.coreGrips, once it is authored for the thing's own shape; left out for the two generic grips. */
  core?: string;
  /** 1 where the thumb holds the thing from round its far side (skeleton.ts, HAND.thumbAround); left out: 0. */
  around?: number;
  /** A grip between the pads (padGrip): how deep the skin of each finger, thumb first, is in the thing at the grip's own hold, metres (0 for a finger clear of it). The fingers of a hand that holds a plate close that far in it as it comes into the grip, and no further. */
  padDeep?: FiveFingers;
  /** A thing that stands (a bowl held by its rim): a hand that is not tracked takes and carries it turned so that the thing's own up is the room's (poses.ts, turnFor). */
  upright?: true;
  /** A plate between the pads: the share of the blend by which the thing is in its place in the hand (system.ts); the fingers close on it over the rest. */
  thingInBy?: number;
  /**
   * Where the thing is in the hand's frame as the open hand comes to take it, where that is not where it is held
   * (thingInHand.p): a flat thing held level under the fingers lies lower under the coming hand, on the felt, and
   * comes up into the hold as the grip blends in. The table's flat of the hand (src/scenes/table/queries.ts,
   * pushWith) pushes what stands as high as 25 mm under the hand's grip point: MEASURED, a hand come straight to the
   * level hold pushed the player's stack 34 mm (right) and 43 mm (left) across the felt before it held it.
   */
  takeAt?: Vec3;
  /** The generic pinch of a flat thing held level (flatGripOf, the generic level hold): the engine brings it into the hold as it does a flat thing in a level hold of its own. */
  level?: true;
  /** A grip between the pads (padGrip): the point of the thing, in its own frame, that sits between the two pads; left out: its middle. */
  padsAt?: Vec3;
  /**
   * The card fan alone: where it is in the hand, and the curls, once the hand is turned up off the level (held up to
   * look, turned to the men). `thingInHand` and `curl` are then the fan lying flat under a level palm, as it is taken
   * from the felt, carried over it and laid down; `heldAs` gives the one or the other by the wrist's turn.
   */
  up?: { thingInHand: Pose; curl: FiveFingers; thumbSeat: Vec3; fiveInHand: Pose };
  /** Offsets from the straight path into the fan hold, fitted to all five card counts together. */
  fanTurn?: readonly FanKnot[];
}

/**
 * THE CARD FAN'S HOLD (ruling B417, 2c: "the thumb's pad on the top card's face, the fingers behind ... thumb and
 * fingers 0 to 0.5 mm into the cards, both tiers"). One row for each hand and each number of cards, one to five: where
 * the fan's plate is in the hand's frame and the five curls, thumb first. The thumb's pad lies on the face of the top
 * card (the last of the fan, in front of the others), which stays where it is in the hand as cards leave the fan or
 * come to it; the index, and the middle finger where it reaches a card, lie on the backs; the ring and little fingers
 * reach no card and stay curled. The numbers are reckoned, not drawn: `pipeline/look/bench/hands_tools/hold_fit.ts
 * --solve 1` measures the clay skin of both tiers against the cards as the table places them, and the comment over
 * each row is what it measured, rough tier / film tier, mm into the cards (negative: that far off; "-": over no card).
 * `tests/hands.fan-hold.test.ts` measures every row again.
 */
export const FAN_HOLD: Record<HandSide, readonly { p: Vec3; q: Quat; curl: FiveFingers }[]> = {
  left: [
    // 1: pad on the top card 0.22 / 0.28 (256 / 1873), on any card 0.22 / 0.28; index 0.21 / 0.29; middle 0.17 / 0.33; cut: thumb root - / -, palm -9.33 / -9.07
    { p: [0.02430, -0.02715, -0.08470], q: [-0.266907, 0.162736, 0.928318, -0.201256], curl: [0.240, 0.270, 0.325, 0.750, 0.800] },
    // 2: pad on the top card 0.22 / 0.28 (256 / 1873), on any card 0.22 / 0.28; index 0.20 / 0.27; middle 0.17 / 0.33; cut: thumb root - / -, palm -8.65 / -8.15
    { p: [0.02599, -0.02545, -0.08377], q: [-0.312970, 0.152474, 0.913818, -0.209138], curl: [0.240, 0.264, 0.325, 0.750, 0.800] },
    // 3: pad on the top card 0.22 / 0.28 (256 / 1873), on any card 0.22 / 0.28; index 0.22 / 0.27; middle 0.17 / 0.33; cut: thumb root -8.58 / -6.80, palm -5.93 / -5.79
    { p: [0.02753, -0.02372, -0.08266], q: [-0.358251, 0.141831, 0.897034, -0.216497], curl: [0.240, 0.258, 0.325, 0.750, 0.800] },
    // 4: pad on the top card 0.22 / 0.28 (256 / 1873), on any card 0.22 / 0.28; index 0.22 / 0.27; middle 0.17 / 0.33; cut: thumb root -4.63 / -3.81, palm -4.52 / -3.62
    { p: [0.02889, -0.02197, -0.08136], q: [-0.402636, 0.130834, 0.878008, -0.223315], curl: [0.240, 0.258, 0.325, 0.750, 0.800] },
    // 5: pad on the top card 0.22 / 0.28 (256 / 1873), on any card 0.22 / 0.28; index 0.22 / 0.27; middle 0.17 / 0.33; cut: thumb root -1.45 / -0.94, palm -2.94 / -1.46
    { p: [0.03006, -0.02020, -0.07991], q: [-0.446015, 0.119509, 0.856787, -0.229575], curl: [0.240, 0.258, 0.325, 0.750, 0.800] },
  ],
  right: [
    // 1: pad on the top card 0.23 / 0.27 (389 / 3592), on any card 0.23 / 0.27; index 0.20 / 0.28; middle - / -; cut: thumb root -5.46 / -5.52, palm -2.80 / -2.51
    { p: [-0.02528, -0.02951, -0.09400], q: [0.670494, 0.092924, 0.695307, 0.241562], curl: [0.240, 0.275, 0.291, 0.750, 0.800] },
    // 2: pad on the top card 0.23 / 0.27 (389 / 3592), on any card 0.23 / 0.27; index 0.21 / 0.27; middle - / -; cut: thumb root -5.46 / -5.52, palm -2.80 / -2.51
    { p: [-0.02507, -0.03016, -0.09648], q: [0.634905, 0.104881, 0.727949, 0.236616], curl: [0.240, 0.269, 0.291, 0.750, 0.800] },
    // 3: pad on the top card 0.23 / 0.27 (389 / 3592), on any card 0.23 / 0.27; index 0.23 / 0.27; middle -3.94 / -3.59; cut: thumb root -5.46 / -5.52, palm -2.80 / -2.51
    { p: [-0.02462, -0.03086, -0.09891], q: [0.597729, 0.116576, 0.758771, 0.231079], curl: [0.240, 0.264, 0.291, 0.750, 0.800] },
    // 4: pad on the top card 0.23 / 0.27 (389 / 3592), on any card 0.23 / 0.27; index 0.23 / 0.26; middle -0.60 / -0.51; cut: thumb root -5.46 / -5.52, palm -2.80 / -2.51
    { p: [-0.02392, -0.03157, -0.10128], q: [0.559059, 0.127979, 0.787697, 0.224963], curl: [0.240, 0.258, 0.291, 0.750, 0.800] },
    // 5: pad on the top card 0.23 / 0.27 (389 / 3592), on any card 0.23 / 0.27; index 0.23 / 0.26; middle 0.22 / 0.26; cut: thumb root -5.46 / -5.52, palm -2.80 / -2.51
    { p: [-0.02300, -0.03230, -0.10357], q: [0.518992, 0.139063, 0.814654, 0.218286], curl: [0.240, 0.253, 0.291, 0.750, 0.800] },
  ],
};
/** The turn from one card to the next, radians, at which the rows of `FAN_HOLD` were reckoned: the table's fan of a man. */
export const FAN_HOLD_STEP = 0.2;
/**
 * THE SAME HOLD FOR THE PLAYER'S WIDER FAN (rulings B1271, 1 and B1286, 6: the table draws the player's own fan at
 * 0.33 rad from one card to the next from its commit f9dd156c on; "the hold chooses by the table's own step"). At
 * that step the rows of `FAN_HOLD` put a card 7.33 mm (rough) and 8.15 mm (film) through the left thumb's root and
 * 2.02 and 3.02 mm through the right palm, so the rows are reckoned again for it by the same tool:
 *   left:  hold_fit.ts --refit 1 --side left --step 0.33 --slide -31,-5
 *          (the plate of five of `FAN_HOLD` moved in the fan's own plane, 31 mm across the cards and 5 mm down them:
 *          every card leans as it did and the back cards clear the thumb's root. Ruling B3217: "the plate moved 25
 *          to 30 mm so the pad lies mid-card". The rows before these, --slide -8,6, had the thumb's pad 51.8 mm from
 *          the top card's middle, at the card's end; these lie 25.5 mm from those in the fan's plane)
 *   right: hold_fit.ts --refit 1 --side right --step 0.33 --from-step 0.2
 *          (the plate of five turned about the fan's pivot so the top card lies where `FAN_HOLD` has it: the back
 *          cards turn away from the palm)
 * One set of rows is left when f9dd156c is on main.
 */
export const FAN_HOLD_WIDE_STEP = 0.33;
export const FAN_HOLD_WIDE: Record<HandSide, readonly { p: Vec3; q: Quat; curl: FiveFingers }[]> = {
  left: [
    // 1: pad on the top card 0.20 / 0.30 (394 / 3666), on any card 0.20 / 0.30; index 0.23 / 0.27; middle 0.28 / 0.21; cut: thumb root -3.38 / -3.14, palm -4.22 / -4.19
    { p: [0.03014, -0.01446, -0.06192], q: [-0.144313, 0.187453, 0.955085, -0.178462], curl: [0.240, 0.270, 0.385, 0.750, 0.800] },
    // 2: pad on the top card 0.20 / 0.30 (394 / 3666), on any card 0.20 / 0.30; index 0.23 / 0.27; middle 0.28 / 0.21; cut: thumb root -2.44 / -2.35, palm -3.62 / -3.25
    { p: [0.03353, -0.01221, -0.06101], q: [-0.222528, 0.172109, 0.939944, -0.193302], curl: [0.240, 0.270, 0.385, 0.750, 0.800] },
    // 3: pad on the top card 0.20 / 0.30 (394 / 3666), on any card 0.20 / 0.30; index 0.23 / 0.27; middle 0.28 / 0.21; cut: thumb root -2.44 / -2.35, palm -3.62 / -3.25
    { p: [0.03658, -0.00981, -0.05952], q: [-0.299228, 0.155594, 0.918409, -0.206827], curl: [0.240, 0.270, 0.385, 0.750, 0.800] },
    // 4: pad on the top card 0.20 / 0.30 (394 / 3666), on any card 0.20 / 0.30; index 0.23 / 0.27; middle 0.28 / 0.21; cut: thumb root -2.44 / -2.35, palm -3.62 / -3.25
    { p: [0.03922, -0.00729, -0.05752], q: [-0.373893, 0.138021, 0.890627, -0.218946], curl: [0.240, 0.270, 0.385, 0.750, 0.800] },
    // 5: pad on the top card 0.20 / 0.30 (394 / 3666), on any card 0.20 / 0.30; index 0.23 / 0.27; middle 0.28 / 0.21; cut: thumb root -2.44 / -2.35, palm -3.62 / -3.25
    { p: [0.04137, -0.00472, -0.05504], q: [-0.446015, 0.119509, 0.856787, -0.229575], curl: [0.240, 0.270, 0.385, 0.750, 0.800] },
  ],
  right: [
    // 1: pad on the top card 0.22 / 0.28 (361 / 3592), on any card 0.22 / 0.28; index 0.15 / 0.34; middle - / -; cut: thumb root -5.81 / -5.52, palm -2.46 / -2.51
    { p: [-0.02528, -0.02951, -0.09401], q: [0.670494, 0.092924, 0.695307, 0.241562], curl: [0.240, 0.276, 0.296, 0.750, 0.800] },
    // 2: pad on the top card 0.22 / 0.28 (361 / 3592), on any card 0.22 / 0.28; index 0.15 / 0.33; middle -6.59 / -6.59; cut: thumb root -5.81 / -5.52, palm -2.46 / -2.51
    { p: [-0.02489, -0.03095, -0.09789], q: [0.610915, 0.112515, 0.748195, 0.233083], curl: [0.240, 0.270, 0.296, 0.750, 0.800] },
    // 3: pad on the top card 0.22 / 0.28 (361 / 3592), on any card 0.22 / 0.28; index 0.16 / 0.33; middle -0.40 / -0.33; cut: thumb root -5.81 / -5.52, palm -2.46 / -2.51
    { p: [-0.02384, -0.03247, -0.10163], q: [0.547181, 0.131339, 0.795994, 0.223018], curl: [0.240, 0.264, 0.296, 0.750, 0.800] },
    // 4: pad on the top card 0.22 / 0.28 (361 / 3592), on any card 0.22 / 0.28; index 0.16 / 0.33; middle 0.20 / 0.29; cut: thumb root -5.81 / -5.52, palm -2.46 / -2.51
    { p: [-0.02216, -0.03401, -0.10511], q: [0.479725, 0.149271, 0.838378, 0.211437], curl: [0.240, 0.259, 0.296, 0.750, 0.800] },
    // 5: pad on the top card 0.22 / 0.28 (361 / 3592), on any card 0.22 / 0.28; index 0.16 / 0.32; middle 0.19 / 0.29; cut: thumb root -5.81 / -5.52, palm -2.46 / -2.51
    { p: [-0.01989, -0.03552, -0.10826], q: [0.409006, 0.166187, 0.875059, 0.198417], curl: [0.240, 0.253, 0.291, 0.750, 0.800] },
  ],
};
/**
 * The fan's row for a number of cards (none said, or more than five: five) and the turn from one card to the next
 * the table draws it at (none said: a man's, `FAN_HOLD_STEP`): the rows reckoned at the nearer of the two steps.
 */
const wideFan = (step?: number) => step !== undefined && Math.abs(step - FAN_HOLD_WIDE_STEP) < Math.abs(step - FAN_HOLD_STEP);
export const fanHold = (side: HandSide, count?: number, step?: number): { p: Vec3; q: Quat; curl: FiveFingers } =>
  (wideFan(step) ? FAN_HOLD_WIDE : FAN_HOLD)[side][Math.max(1, Math.min(5, Math.round(count ?? 5))) - 1]!;

// The thumb changes sides on the way up. Sliding the fan straight into the palm put the first
// three fingers through the cards and the thumb through the face. Draw the foot of the fan out
// around the thumb, hold back the ring finger, then seat the cards. Reverse along the same path.
// Corrections at fifths of the turn, wrist xyz in mm, thumb through ring curl in hundredths.
// Fit against skinPoints and the nearest point on each oriented card, for counts 1..5. The
// endpoint poses and the little finger do not change. See hands.fan-turn.test.ts for the sweep.
type FanKnot = readonly [number, number, number, number, number, number, number];
const FLAT_OR_UP: FanKnot = [0, 0, 0, 0, 0, 0, 0];
const FAN_TURN: Record<HandSide, readonly FanKnot[]> = {
  left: [
    [2.5, 3.13, -2.07, 0.13, -3.17, -2.09, -5.16],
    [4.38, 5.38, -5.86, 0.5, -6.13, -4.01, -6.17],
    [4.5, 6.25, -7.48, 0.25, -7.25, -5.01, -4.92],
    [2.63, 4.25, -4.95, -0.25, -5.29, -3.71, -2.65],
  ],
  right: [
    [-2.25, 5, 0.55, -0.25, -3.42, -1.72, -7.66],
    [-3.88, 7.25, -5.11, 0.13, -6.26, -3.14, -9.17],
    [-4.5, 7.75, -10.73, 1.13, -7.75, -3.88, -7.3],
    [-3.13, 5.13, -8.32, 0.88, -5.92, -2.84, -3.9],
  ],
};
const FAN_TURN_WIDE: typeof FAN_TURN = {
  left: [
    [4.38, 1, -6.45, -1.88, -3.17, -4.59, -9.16],
    [8.25, 1, -13.23, -3.38, -6.13, -8.76, -14.55],
    [10, 2.75, -14.23, -4.13, -7.63, -11.51, -12.3],
    [8.5, 2, -8.07, -3, -5.42, -10.09, -6.65],
  ],
  right: [
    [-0.25, 5.63, 0.93, -1, -3.17, -1.72, -11.03],
    [-2.13, 4.75, -7.48, -0.25, -4.63, -2.89, -19.8],
    [-5.5, 3.63, -16.86, 2.5, -5.63, -3.26, -21.92],
    [-6, 3.63, -13.2, 3.75, -5.04, -2.46, -13.15],
  ],
};

const smooth01 = (x: number): number => {
  const k = Math.max(0, Math.min(1, x));
  return k * k * (3 - 2 * k);
};
/**
 * How far a wrist is turned up off the level, 0 to 1. With the palm down: 0 within 14 degrees of level (the back of
 * the hand's own line 0.97 or more of the way to the room's up), 1 from 37 degrees (0.8) on, smooth between. With the
 * palm up: 0 within the same 14 degrees of level (0.97 or more of the way to the room's down), 1 from 23 degrees (0.92) on.
 * (Until Dec 7, 2026 the palm up read as the palm down does, 14 to 37 degrees: a hold with the cards lying on the
 * palm has the back of the hand 0.88 of the way to the room's down as it is held up to look, was drawn 0.52 of the
 * way back to the flat hold, and the four fingers came through the cards: tests/hands.fan-spots.test.ts.)
 */
export const turnedUp = (wristQ: Quat): number => {
  const y = rot(wristQ, [0, 1, 0])[1];
  return y >= 0 ? 1 - smooth01((y - 0.8) / 0.17) : 1 - smooth01((-y - 0.92) / 0.05);
};
/**
 * Where a grip has its thing in the hand, and its curls, with the wrist turned as it is. Every grip but the card
 * fan's: its own. The fan goes over from lying flat under the palm to standing between thumb and fingers as the
 * wrist turns up off the level (turnedUp), and back.
 */
export const heldAs = (grip: Grip, wristQ: Quat): { thingInHand: Pose; curl: FiveFingers; thumbSeat: Vec3 } => {
  if (!grip.up) return grip;
  const u = turnedUp(wristQ);
  if (u <= 0) return grip;
  if (u >= 1) return grip.up;
  const p = lerp3(grip.thingInHand.p, grip.up.thingInHand.p, u);
  const curl = grip.curl.map((c, i) => lerp(c, grip.up!.curl[i]!, u)) as FiveFingers;
  if (grip.fanTurn) {
    const x = u * (grip.fanTurn.length + 1), k = Math.floor(x);
    const a = grip.fanTurn[k - 1] ?? FLAT_OR_UP, b = grip.fanTurn[k] ?? FLAT_OR_UP;
    for (let i = 0; i < 3; i++) p[i] += lerp(a[i], b[i], x - k) / 1000;
    for (let i = 0; i < 4; i++) curl[i] += lerp(a[i + 3], b[i + 3], x - k) / 100;
  }
  return {
    thingInHand: { p, q: qSlerp(grip.thingInHand.q, grip.up.thingInHand.q, u) },
    curl,
    thumbSeat: lerp3(grip.thumbSeat, grip.up.thumbSeat, u),
  };
};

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

// ---- the whole hand around a thing that stands (the roll, the whiskey glass, the two bottles) ----
// The thing's own axis (its +y, bottom to top) lies across the palm along the hand's x, top to the thumb's side, and
// its wall rests on the palm. Each finger and the thumb close until their skin meets the thing's real round wall or
// its ends, not a ball. With the palm to the side and the thumb up the thing stands as it stood on the table.
/** The core grips authored this way: the table's kind, and the grip's name in config hands.coreGrips. */
export const WRAP_GRIPS: Readonly<Record<string, string>> = { roll: "roll", glass: "whiskey glass", whiskey_glass: "whiskey glass", whiskey_bottle: "whiskey bottle", beer_bottle: "beer bottle" };
export const isWrapped = (shape: Pick<ThingShape, "kind" | "flat">): boolean => !shape.flat && shape.kind in WRAP_GRIPS;
/**
 * Half the thickness of the clay's thumb and four fingers, metres. MEASURED on the clay model at rest
 * (public/models/hands/right-hand.rough.glb, pass 25): index 11.3, middle 11.6, ring 10.9, little 9.5 mm, thumb 11 mm.
 */
export const SKIN = [0.011, 0.0113, 0.0116, 0.0109, 0.0095] as const;
/** The palm's skin under the knuckles, in the hand's y, metres. MEASURED on the same model: -17.4 mm at the palm's middle. */
export const PALM_SKIN_Y = -0.0175;
/** The hand's lowest edge when the thumb is up: the little finger's knuckle as the table keeps it out (its solid ball, and 2 mm), along the hand's x from the wrist, metres. */
const LITTLE_EDGE = Math.abs(HAND.knuckleX[3]) + HAND.knuckleRadius + 0.002;
/** How far a tall thing's bottom hangs below the hand's lowest edge, metres. STATED from the approved picture H4: the beer bottle's bottom is about a finger's width under the little finger. */
const BELOW_HAND = 0.015;
/** How far a point is outside a standing round thing (negative: inside), in the thing's own frame. */
const outsideRound = (d: Vec3, radius: number, halfHeight: number): number => {
  const dr = Math.hypot(d[0], d[2]) - radius;
  const dy = Math.abs(d[1]) - halfHeight;
  return Math.hypot(Math.max(dr, 0), Math.max(dy, 0)) + Math.min(Math.max(dr, dy), 0);
};
/** Half the thickness of the ball of the thumb round its first bone, metres (the clay at rest stands 25 mm off the hand's plane there, the bone 12 to 17 mm). */
const BALL_SKIN = 0.013;
/** The points along one finger (0 the thumb, 1 to 4) that its skin is tested at, with the skin's half thickness at each, in the hand's frame. */
export const skinPoints = (side: HandSide, finger: number, curl: number, around: number): { at: Vec3; skin: number; tip: boolean }[] => {
  const chain = finger === 0 ? thumbChain(side, curl, around) : fingerChain(side, finger, curl);
  const out: { at: Vec3; skin: number; tip: boolean }[] = [];
  // The thumb's first bone lies in the ball of the thumb. Where the thumb goes round the thing (around > 0) the ball's
  // outer half is tested too; a free thumb's ball is the palm's.
  for (let s = finger === 0 ? (around > 0 ? 0 : 1) : 0; s < 3; s++) {
    const a = chain[s]!, b = chain[s + 1]!;
    // a knuckle's own ball is the palm's: its bone is sampled from a quarter of the way along (the thumb's ball from half way)
    const from = finger === 0 ? (s === 0 ? 2 : s === 1 && around <= 0 ? 1 : 0) : s === 0 ? 1 : 0;
    for (let i = from; i <= 4; i++) {
      const tip = s === 2 && i === 4;
      // the pad at the tip is thinner than the finger
      const skin = tip ? Math.min(SKIN[finger]!, HAND.tipRadius) : finger === 0 && s === 0 ? BALL_SKIN : SKIN[finger]!;
      out.push({ at: [lerp(a[0], b[0], i / 4), lerp(a[1], b[1], i / 4), lerp(a[2], b[2], i / 4)], skin, tip });
    }
  }
  return out;
};
/** How deep the skin of one finger (0 the thumb, 1 to 4) is in a round thing held at `thing` in the hand's frame, metres (0 or less: clear). */
export const fingerDepthInRound = (side: HandSide, finger: number, curl: number, thing: Pose, radius: number, halfHeight: number, around = 1): number => {
  const back = qConj(thing.q);
  let deepest = -Infinity;
  for (const pnt of skinPoints(side, finger, curl, around)) deepest = Math.max(deepest, pnt.skin - outsideRound(rot(back, sub(pnt.at, thing.p)), radius, halfHeight));
  return deepest;
};
/** How far the pad of the thumb's tip is from a round thing's skin, metres. */
const thumbTipGap = (side: HandSide, curl: number, thing: Pose, radius: number, halfHeight: number): number => {
  const tip = thumbChain(side, curl, 1)[3]!;
  return outsideRound(rot(qConj(thing.q), sub(tip, thing.p)), radius, halfHeight) - HAND.tipRadius;
};
/** How far each finger (thumb first) can close before its skin meets a round thing held at `thing` in the hand's frame; -1 for one that never meets it. */
export const closeOnRound = (side: HandSide, thing: Pose, radius: number, halfHeight: number, to = 1, around = 1): number[] => {
  const out: number[] = [];
  for (let f = 0; f <= 4; f++) {
    let last = 0, met = false;
    for (let i = 0; i <= 200; i++) {
      const c = (to * i) / 200;
      if (fingerDepthInRound(side, f, c, thing, radius, halfHeight, around) > 0) { met = true; break; }
      last = c;
    }
    out.push(met ? last : -1);
  }
  return out;
};
const wrapped = new Map<string, Grip>();
const wrapGrip = (side: HandSide, shape: ThingShape): Grip => {
  const key = `${side}|${shape.kind}|${shape.radius}|${shape.halfHeight}`;
  const have = wrapped.get(key);
  if (have) return have;
  const t = THUMB_SIDE(side);
  const r = shape.radius, hh = shape.halfHeight;
  // Along the hand's x: a short thing's bottom is level with the little finger's edge, so the hand sets it down
  // without the felt in the way; a tall one hangs BELOW_HAND under that edge, held low as in the approved picture.
  const up = hh - LITTLE_EDGE - Math.min(BELOW_HAND, Math.max(0, hh - 0.06));
  // top to the thumb's side: the thing's +y on the hand's x
  const q = qAxis([0, 0, 1], (-t * Math.PI) / 2);
  // Its wall on the palm's skin. Along the fingers: the place nearest the wrist where the four fingers close round
  // its far side and the thumb, from the wrist's side, comes to rest on it with its pad within a few millimetres.
  let best: { p: Vec3; curls: number[]; cost: number } | null = null;
  // The narrow beer body reaches the clay at the base of the thumb before
  // the skeleton does. At 66 mm the seated film thumb is 5.62 mm inside
  // the bottle (B15184). Start one station farther along the fingers;
  // solve the pad contacts there rather than translating a closed fist.
  const nearest = shape.kind === "beer_bottle" ? -0.07 : -0.05;
  for (let z = nearest; z >= -0.0901; z -= 0.004) {
    const p: Vec3 = [t * up, PALM_SKIN_Y - r - 0.0005, z];
    // a thumb that is in the thing before it has closed at all cannot hold it here
    if (fingerDepthInRound(side, 0, 0, { p, q }, r, hh, 1) > 0) continue;
    const curls = closeOnRound(side, { p, q }, r, hh, 0.95);
    const met = curls.slice(1).filter((c) => c >= 0);
    if (met.length < 3) continue;
    const thumbMet = curls[0]! >= 0;
    const gap = thumbTipGap(side, thumbMet ? curls[0]! : 0.95, { p, q }, r, hh);
    const cost = (thumbMet ? 0 : 15) + gap * 1000 + (-z - 0.05) * 500 - (6 * met.reduce((a, c) => a + c, 0)) / met.length;
    if (!best || cost < best.cost - 1e-9) best = { p, curls, cost };
  }
  const p: Vec3 = best ? best.p : [t * up, PALM_SKIN_Y - r - 0.0005, -0.07];
  const found = best ? best.curls : closeOnRound(side, { p, q }, r, hh, 0.95);
  // a finger past the thing's end lies beside its neighbours
  const fingers = found.slice(1);
  const most = Math.max(0.3, ...fingers.filter((c) => c >= 0));
  const curl = [found[0]! >= 0 ? found[0]! : 0.45, ...fingers.map((c) => (c >= 0 ? c : most))] as FiveFingers;
  const tip = thumbChain(side, curl[0], 1)[3];
  // the thumb's seat: the point of the thing's skin nearest the thumb's tip
  const local = rot(qConj(q), sub(tip, p));
  const rad = Math.hypot(local[0], local[2]) || 1;
  const onWall: Vec3 = [(local[0] / rad) * r, Math.max(-hh, Math.min(hh, local[1])), (local[2] / rad) * r];
  const grip: Grip = { name: "fist", twoStage: false, thingInHand: { p, q }, curl, pinch: 0, thumbSeat: add(p, rot(q, onWall)), reach: "side", core: WRAP_GRIPS[shape.kind]!, around: 1 };
  wrapped.set(key, grip);
  return grip;
};

/** A roll beside a tall pile: the wrist stands as far above its axis as
 * it stands to the side. Turn the palm 0.30 rad down toward the near cap,
 * keeping the same seat along the fingers. The other wraps stand upright. */
export const highRollSeat = (side: HandSide, grip: Grip): Pose => {
  const sign = THUMB_SIDE(side), [, y, z] = grip.thingInHand.p;
  const q = qAxis([0, 0, 1], -sign * 0.30);
  return { p: rot(qConj(q), [sign * y, y, z]), q };
};
/**
 * Where a thing's own axis (its +y), given its turn in the hand's frame, is nearest to lying across the palm: the turn
 * that lays it there by the shortest way (top to the thumb's side or away from it, whichever is nearer), and how far
 * that is, radians.
 */
export const wrapAxis = (side: HandSide, q: Quat): { q: Quat; angle: number } => {
  const axis = norm(rot(q, [0, 1, 0]));
  const want: Vec3 = [axis[0] >= 0 ? 1 : -1, 0, 0];
  const c = Math.max(-1, Math.min(1, dot(axis, want)));
  const angle = Math.acos(c);
  if (angle < 1e-6) return { q, angle: 0 };
  const about = norm(cross(axis, want));
  return { q: qMul(qAxis(about, angle), q), angle };
};
/** How far each finger (thumb first) can close on a held thing where it is in the hand now, by its real shape where the grip is authored. */
export const closeLimitsHeld = (side: HandSide, held: Pose, shape: Pick<ThingShape, "kind" | "radius" | "halfHeight" | "flat" | "boxHalf" | "flatHalf">, around = 1): FiveFingers => {
  if (flatCoreHolds(side, shape)) return closeOnFlat(side, held, shape);
  // (a plate lies on the thumb at its hold, so its fingers close as far in it as the hold has them: padDeep. A nut or a
  // die stands clear of the skin until it is in its place: with the same leave the night's peanut was MEASURED 2.46 mm
  // deep on its way in, without it 1.31)
  if (isPadded(shape)) return closeOnPadded(side, held, shape, padSpec(shape)?.body === "plate" ? padGripOf(side, shape)?.padDeep : undefined);
  if (!isWrapped(shape)) return isFistOutlined(shape) ? closeOnBody(side, held, shape) : isPinchOutlined(shape) ? closeOnPinched(side, held, shape) : closeLimits(side, held.p, shape);
  const found = closeOnRound(side, held, shape.radius, shape.halfHeight, 1, around);
  const most = Math.max(0.3, ...found.slice(1).filter((c) => c >= 0));
  return [found[0]! >= 0 ? found[0]! : 0.6, ...found.slice(1).map((c) => (c >= 0 ? c : most))] as FiveFingers;
};
/** A card that is read, as the plate it is: its across, its thickness and its deep, as the table says them. */
const readPlate = (shape: Pick<ThingShape, "kind" | "radius" | "halfHeight" | "flatHalf">): BodyShape => ({ kind: shape.kind, radius: shape.radius, halfHeight: shape.halfHeight, flat: true, boxHalf: [shape.flatHalf![0], shape.halfHeight, shape.flatHalf![1]] });
/**
 * How far each finger may close on a card that is read while it comes into its hold (system.ts): the curl nearest
 * the hold's own at which its whole skin is no more than READ_CARD_SKIN_M in the card's own plate where the card is now.
 */
export const closeOnReadCard = (side: HandSide, held: Pose, shape: Pick<ThingShape, "kind" | "radius" | "halfHeight" | "flatHalf">, upTo: FiveFingers): FiveFingers => {
  const plate = readPlate(shape);
  return upTo.map((most, f) => {
    for (let n = READ_CARD_STEPS; n > 0; n--) {
      const c = (most * n) / READ_CARD_STEPS;
      if (fingerDepthInBody(side, f, c, held, plate) <= READ_CARD_SKIN_M) return c;
    }
    return 0;
  }) as FiveFingers;
};
const READ_CARD_SKIN_M = 0.002;
const READ_CARD_STEPS = 24;
/** How deep, metres, the hand's skin is in a held thing where it is in the hand now (0 or less: clear): the fingers' whole length for an authored grip, the fingertips for a generic one. */
export const depthInHeld = (side: HandSide, curl: FiveFingers, held: Pose, shape: Pick<ThingShape, "kind" | "radius" | "halfHeight" | "flat" | "boxHalf" | "flatHalf">, wrapped = true, around = 1): number => {
  if (shape.kind === "extinguisher") {
    const back = qConj(held.q);
    let deepest = -Infinity;
    for (let f = 0; f < 5; f++) for (const s of skinPoints(side, f, curl[f]!, 0))
      deepest = Math.max(deepest, s.skin - extinguisherGap(rot(back, sub(s.at, held.p))));
    return deepest;
  }
  if (flatCoreHolds(side, shape)) return Math.max(...curl.map((c, f) => fingerDepthInFlat(side, f, c, held, shape)));
  if (wrapped && isWrapped(shape)) return Math.max(...curl.map((c, f) => fingerDepthInRound(side, f, c, held, shape.radius, shape.halfHeight, around)));
  if (isPadded(shape)) return Math.max(...curl.map((c, f) => fingerDepthInPadded(side, f, c, held, shape)));
  if (isFistOutlined(shape) || isPinchOutlined(shape)) return Math.max(...curl.map((c, f) => fingerDepthInBody(side, f, c, held, shape)));
  // A CARD THAT IS READ IN THE HAND IS MEASURED AS ITS OWN PLATE AT ITS OWN TURN (the lead's B8045; Dec 16, 2026).
  // It stands by its near edge, tipped off the fingers (READ_CARD_HOLDS). The measure below reads the five tips
  // against a round plate lying level in the hand at the card's middle, whatever its turn. Here: the whole skin of
  // every finger against the card's own box (its across, thickness and deep as the table says them) at the turn it
  // has in the hand.
  if (shape.flat && shape.flatHalf !== undefined && shape.kind in READ_CARD_HOLDS) return Math.max(...curl.map((c, f) => fingerDepthInBody(side, f, c, held, readPlate(shape))));
  const tips = [thumbChain(side, curl[0])[3]!, ...[1, 2, 3, 4].map((f) => fingerChain(side, f, curl[f]!)[3]!)];
  return Math.max(...tips.map((tip) => depthInThing(tip, held.p, gripBody(shape))));
};

// ---- the generic fist on the thing's own outline ----
// THE GENERIC FIST HOLDS A THING BY ITS OWN OUTLINE (kit/03-METHOD.md, The hands: "hands.genericGrips with the thing
// held firmly and nothing passing through"). Before this the fist closed the five fingertips on a ball of at most
// 40 mm at the palm, whatever the thing: MEASURED on the hands' bench, the whole skin of the fingers against each
// thing's own box or round (the table's size of it), taken, looked at and put down by the made-up player: the ashtray
// 19.61 mm in it, the cigar box 29.61, the peanut bowl 27.57, the camera 37.45, the tonic 31.70, the beer case 104.00,
// while the engine's own measure, fingertips against the ball, read -0.01.
// Now the thing lies under the open hand, its highest point FIST_TOP_Y under the hand's plane whatever turn it was
// taken at (it keeps that turn), and each finger and the thumb close until their skin, the whole length of it, meets
// the thing's own box or round. Nothing of an open hand is lower than FIST_TOP_Y, so no finger is in the thing at any
// curl it stops at. The hand lies on a thing wider than it can close round (the cigar box, the beer case): the
// fingers are on its top and the thumb at its side or on its top, and that is all a generic grip can say of it.
/** The highest point of a thing in the generic fist, in the hand's frame, metres: under the skin of the open hand's thumb, the lowest of an open hand (MEASURED 36.0 mm under the hand's plane). */
export const FIST_TOP_Y = -0.0365;
type BodyShape = Pick<ThingShape, "kind" | "radius" | "halfHeight" | "flat" | "boxHalf">;
/**
 * A ROUND THAT LIES ALONG ITS OWN X (the roll of quarters, 70 x 24.3 x 24.3 mm): the table's port reads a round by
 * the lesser of its across and its deep (a round of 24.3 by 24.3 mm standing), and 22.85 mm of each end is outside
 * that reading. MEASURED with the generic pinch closed on the port's reading: the middle finger's skin 18.08 mm in
 * the roll as it lies. The hands hold it by the box it lies in, written here at the table's own size
 * (src/scenes/table/kinds.ts; tests/hands.pinch-outline.test.ts holds the two equal); a thing of another size is
 * held by the port's reading.
 */
export const LYING_ROUNDS: Readonly<Record<string, { radius: number; box: Vec3 }>> = {
  quarters: { radius: 0.01215, box: [0.035, 0.01215, 0.01215] },
};
/** The box a thing is held by, where it is held by one: the port's own (a box whose across and deep differ), or the box a lying round lies in. */
const bodyBox = (shape: Pick<ThingShape, "kind" | "radius" | "boxHalf">): Vec3 | undefined => shape.boxHalf ?? (LYING_ROUNDS[shape.kind]?.radius === shape.radius ? LYING_ROUNDS[shape.kind]!.box : undefined);
/** Is this a thing the generic fist holds by its own outline: any thing that is not flat and that the whole hand takes. */
export const isFistOutlined = (shape: Pick<ThingShape, "kind" | "radius" | "flat">): boolean => !shape.flat && (FIST_KINDS.has(shape.kind) || shape.radius > 0.024);
/** How far a point (in the thing's own frame) is outside the thing's own box, where the port says one, or its round, metres (below 0: inside). */
const outsideBody = (d: Vec3, shape: BodyShape): number => {
  const box = bodyBox(shape);
  return box ? outsideBox(d, box[0], box[1], box[2]) : outsideRound(d, shape.radius, shape.halfHeight);
};
/** How deep the skin of one finger (0 the thumb, 1 to 4), the whole length of it, is in a thing held at `thing` in the hand's frame, metres (0 or less: clear). */
export const fingerDepthInBody = (side: HandSide, finger: number, curl: number, thing: Pose, shape: BodyShape): number => {
  const back = qConj(thing.q);
  let deepest = -Infinity;
  for (const pnt of skinPoints(side, finger, curl, 0)) deepest = Math.max(deepest, pnt.skin - outsideBody(rot(back, sub(pnt.at, thing.p)), shape));
  return deepest;
};
/** How far the pad of the thumb's tip is from the thing's own outline, metres. */
const thumbPadOff = (side: HandSide, curl: number, thing: Pose, shape: BodyShape): number => outsideBody(rot(qConj(thing.q), sub(thumbChain(side, curl)[3]!, thing.p)), shape) - HAND.tipRadius;
/** One finger (0 the thumb, 1 to 4) closed from open, in `steps` steps, until its skin meets the thing's own outline: the last curl clear of it; -1 where it never meets it. */
const closeOneOnBody = (side: HandSide, f: number, thing: Pose, shape: BodyShape, steps = 200): number => {
  let last = 0;
  for (let i = 0; i <= steps; i++) {
    const c = i / steps;
    if (fingerDepthInBody(side, f, c, thing, shape) > 0) return last;
    last = c;
  }
  return -1;
};
/** The thumb's curl on the thing: where its skin meets the outline; where it never does, the curl that brings its pad nearest to it. */
const thumbOnBody = (side: HandSide, thing: Pose, shape: BodyShape, steps = 200): number => {
  const met = closeOneOnBody(side, 0, thing, shape, steps);
  if (met >= 0) return met;
  let best = 0, least = Infinity;
  for (let i = 0; i <= steps; i++) {
    const off = thumbPadOff(side, i / steps, thing, shape);
    if (off < least - 1e-9) (least = off), (best = i / steps);
  }
  return best;
};
/** How far each finger (thumb first) closes before its skin meets the thing's own outline where it is in the hand; a finger that never meets it lies beside those that do. */
export const closeOnBody = (side: HandSide, thing: Pose, shape: BodyShape): FiveFingers => {
  const found = [1, 2, 3, 4].map((f) => closeOneOnBody(side, f, thing, shape));
  const most = Math.max(0.3, ...found.filter((c) => c >= 0));
  return [thumbOnBody(side, thing, shape), ...found.map((c) => (c >= 0 ? c : most))] as FiveFingers;
};
/** How far a thing reaches along the hand's up (its own +y) from its middle, at the turn `q` in the hand's frame, metres. */
const reachUp = (q: Quat, shape: BodyShape): number => {
  const x = rot(q, [1, 0, 0]), y = rot(q, [0, 1, 0]), z = rot(q, [0, 0, 1]);
  const box = bodyBox(shape);
  if (box) return Math.abs(x[1]) * box[0] + Math.abs(y[1]) * box[1] + Math.abs(z[1]) * box[2];
  return Math.abs(y[1]) * shape.halfHeight + Math.sqrt(Math.max(0, 1 - y[1] * y[1])) * shape.radius;
};
/**
 * The skin of the open hand that a thing under it has to stay clear of, in the hand's frame: the whole length of the
 * four open fingers and the open thumb (skinPoints), the ball of the thumb round its first bone, and the palm's skin
 * (PALM_SKIN_Y) from the heel to the knuckles.
 */
const openSkin: Partial<Record<HandSide, { at: Vec3; skin: number }[]>> = {};
const openSkinOf = (side: HandSide): { at: Vec3; skin: number }[] => {
  const have = openSkin[side];
  if (have) return have;
  const out: { at: Vec3; skin: number }[] = [];
  for (let f = 0; f <= 4; f++) for (const pnt of skinPoints(side, f, 0, 0)) out.push({ at: pnt.at, skin: pnt.skin });
  const thumb = thumbChain(side, 0);
  for (let i = 2; i <= 4; i++) out.push({ at: lerp3(thumb[0]!, thumb[1]!, i / 4), skin: BALL_SKIN });
  for (let x = -0.04; x <= 0.0401; x += 0.01) for (let z = -0.012; z >= -0.0721; z -= 0.01) out.push({ at: [x, PALM_SKIN_Y, z], skin: 0 });
  return (openSkin[side] = out);
};
/** How deep the open hand's skin is in a thing at `thing` in the hand's frame, metres (0 or less: clear). */
const openHandIn = (side: HandSide, thing: Pose, shape: BodyShape): number => {
  const back = qConj(thing.q);
  let deepest = -Infinity;
  for (const pnt of openSkinOf(side)) deepest = Math.max(deepest, pnt.skin - outsideBody(rot(back, sub(pnt.at, thing.p)), shape));
  return deepest;
};
/**
 * The generic fist on a thing at the turn `q` it has in the hand's frame: where its middle is in the hand, the five
 * curls, and the thumb's seat (the point of the thing's skin nearest the thumb's tip).
 * The thing is under the palm's grip point, as high under the open hand as it can be with the open hand's skin clear
 * of it (searched down in steps of 0.5 mm from the palm's skin; at FIST_TOP_Y it is clear whatever it is). Where the
 * thumb's pad does not come within FIST_THUMB_M of it there (a narrow thing high in the palm, which the thumb goes
 * past), it is held lower, in steps of 2 mm and no lower than FIST_LOWER_M under FIST_TOP_Y: at the height that
 * brings the thumb's pad nearest.
 * A narrow thing is held nearer the thumb's side too (fistToThumb): by the one distance at every turn, so that the
 * hand that reaches for it and the hand that lays it (which know its place in the hand by its shape alone: the grip's
 * own thingInHand) are over the place it is held at. MEASURED with that distance chosen turn by turn: the clippers
 * came to rest 20.0 mm from where the made-up player laid them.
 */
const FIST_THUMB_M = 0.004;
/** The lowest a thing is held for the thumb's sake: its highest point this far under FIST_TOP_Y, metres. */
const FIST_LOWER_M = 0.03;
const FIST_TO_THUMB_M = [0, 0.01, 0.02] as const;
/** The turn, in the hand's frame, of a thing that stands on the table under a hand come to it from above (poses.ts, reachTurn: the fingers 0.15 radians up off the level). */
const FIST_REACH_Q: Quat = qAxis([1, 0, 0], -0.15);
/** The thing's place under the hand, `toThumb` nearer the thumb's side, at the turn `q`; and how far the thumb's pad is from it there, metres. */
const fistPlace = (side: HandSide, shape: BodyShape, q: Quat, toThumb: number, handleM = 0): { held: Pose; off: number } => {
  const palm = palmPointLocal(side);
  const up = reachUp(q, shape);
  const lowest = FIST_TOP_Y - up;
  const at = (y: number): Pose => ({ p: [palm[0] + THUMB_SIDE(side) * toThumb, y, palm[2] - 0.012 - handleM], q });
  const padOff = (y: number): number => thumbPadOff(side, thumbOnBody(side, at(y), shape, 50), at(y), shape);
  let y = Math.max(lowest, PALM_SKIN_Y - 0.0005 - up);
  while (y > lowest && openHandIn(side, at(y), shape) > 0) y = Math.max(lowest, y - 0.0005);
  let held = at(y), off = padOff(y);
  for (y -= 0.002; off > FIST_THUMB_M && y >= lowest - FIST_LOWER_M - 1e-9; y -= 0.002) {
    const there = padOff(y);
    if (there < off - 1e-9) (off = there), (held = at(y));
  }
  return { held, off };
};
const toThumbs = new Map<string, number>();
/** How far nearer the thumb's side than the palm's grip point a thing is held in the generic fist, metres: the least of FIST_TO_THUMB_M that brings the thumb's pad within FIST_THUMB_M of it upright in the hand and at the reaching hand's turn, or the one that brings it nearest at the worse of the two. */
const fistToThumb = (side: HandSide, shape: BodyShape): number => {
  const key = `${side}|${shape.kind}|${shape.radius}|${shape.halfHeight}|${shape.boxHalf?.[0] ?? ""}|${shape.boxHalf?.[2] ?? ""}`;
  const have = toThumbs.get(key);
  if (have !== undefined) return have;
  let best = 0, least = Infinity;
  for (const toThumb of FIST_TO_THUMB_M) {
    const off = Math.max(fistPlace(side, shape, [0, 0, 0, 1], toThumb).off, fistPlace(side, shape, FIST_REACH_Q, toThumb).off);
    if (off < least - 1e-9) (least = off), (best = toThumb);
    if (least <= FIST_THUMB_M) break;
  }
  toThumbs.set(key, best);
  return best;
};
export const fistOn = (side: HandSide, shape: BodyShape, q: Quat, clipperHandle = false): { thingInHand: Pose; curl: FiveFingers; thumbSeat: Vec3 } => {
  // The rear half of the 88 mm cream handle (buildClippers, 103 mm model).
  // Seat on it before solving pad contacts, not by moving a closed fist.
  const handleM = clipperHandle && shape.kind === "clippers" ? (shape.boxHalf?.[2] ?? 0) * 44 / 103 : 0;
  const held = fistPlace(side, shape, q, fistToThumb(side, shape), handleM).held;
  const curl = closeOnBody(side, held, shape);
  const tip = thumbChain(side, curl[0])[3]!;
  const d = rot(qConj(q), sub(tip, held.p));
  // the nearest point of the outline: from the tip, back along the way the distance to the outline grows (by differences)
  const far = outsideBody(d, shape);
  const e = 1e-5;
  const g = norm([outsideBody([d[0] + e, d[1], d[2]], shape) - far, outsideBody([d[0], d[1] + e, d[2]], shape) - far, outsideBody([d[0], d[1], d[2] + e], shape) - far]);
  return { thingInHand: held, curl, thumbSeat: add(held.p, rot(q, sub(d, scale(g, far)))) };
};

// ---- a thing that is aimed: the hairspray, the extinguisher ----
// THE NOZZLE IS AWAY FROM THE FOREARM (the lead's B8377, B8382, B8385; Dec 16, 2026). The shop's stream leaves these
// two along the thing's own +z (src/shop/things.ts, WORKING_END; src/shop/stream.ts). The fist keeps the turn a
// thing was taken at: MEASURED before this (night.later, seed 1987, the made-up player's left hand, the thing as Sal
// serves it): the nozzle [0.48, 0.13, 0.87] in the hand's own axes, back along the forearm, so that no wrist could
// aim it at a man. Now an aimed thing comes, about its own up and by the least turn, to where its nozzle is as near
// the fingers' way (the hand's -z) as that turning brings it. Both are rounds about their own up (the port says no
// box of them), so the turn moves nothing of their outline and the fist's curls are the same at every tick of it.
// A TRUE GENERIC FALLBACK, recorded: neither is a core grip; the hand is on the thing's top as on any tall thing.
/** The kinds whose nozzle the fist turns away from the forearm. */
export const AIMED_KINDS: readonly string[] = ["hairspray", "extinguisher"];
export const isAimed = (shape: Pick<ThingShape, "kind">): boolean => AIMED_KINDS.includes(shape.kind);
// The room model (buildExtinguisher(true)), centred and scaled by its height.
// The 130 mm table round contains hose and lever; it is not the grip surface.
const tankScale = 0.043736472 / 0.0158;
const tankOrigin: Vec3 = [-0.001524687, -0.19, -0.00124566];
const handle = (x:number,y:number,angle:number,length:number) => ({
  p: add(tankOrigin, scale([x,y,0], tankScale)), back:qAxis([0,0,1],-angle),
  half: scale([length/2,.0025,.004],tankScale),
});
const upperLever = handle(.0099,.132,.22,.026);
const lowerLever = handle(.0079,.123,-.08,.022);
// Distance to the rim of the 14-sided brass neck as the open hand descends.
// Project into the nearest facet; at its corners the edge also limits travel.
const neckGap = (x:number,y:number,z:number): number => {
  const a = Math.PI/14;
  const angle = Math.atan2(x,z);
  const local = angle - (2*Math.floor(angle/(2*a))+1)*a;
  const radius = Math.hypot(x,z);
  const radial = radius*Math.cos(local), across = radius*Math.abs(Math.sin(local));
  const c = Math.cos(a), s = Math.sin(a);
  // Distance to the tapered flank, or to either cap.
  const gap = (u:number) => {
    const r = .009-.002*u;
    return Math.hypot(Math.max(0,radial-r*c), Math.max(0,across-r*s), y-(.113+.018*u));
  };
  const h = clamp01((y-.113)/.018);
  const flank = clamp01(((y-.113)*.018+(.009*c-radial)*.002*c)/(.018**2+(.002*c)**2));
  const edge = clamp01(((y-.113)*.018+(.009-radial*c-across*s)*.002)/(.018**2+.002**2));
  return Math.min(gap(h),gap(flank),gap(edge));
};
const extinguisherGap = (v: Vec3): number => {
  const [x,y,z] = scale(sub(v,tankOrigin),1/tankScale);
  // Conservative envelopes for the barrel, dome, neck, hose and horn.
  const body = Math.min(
    Math.hypot(x,z,Math.max(0,y-.1032))-.0158,
    neckGap(x,y,z),
    outsideRound(rot(qAxis([0,0,1],-.1),[x+.0155,y-.092,z-.0095]),.004,.0275),
    outsideRound(rot(qAxis([0,0,1],-.08),[x+.0145,y-.058,z-.0092]),.0075,.012),
  ) * tankScale;
  return Math.min(body, outsideBox(rot(upperLever.back,sub(v,upperLever.p)),...upperLever.half),
    outsideBox(rot(lowerLever.back,sub(v,lowerLever.p)),...lowerLever.half));
};
// Pinch across the two faces of the black lever with thumb and middle;
// the index has its own stroke. The lever is offset to +X on BOTH hands.
export const extinguisherStroke = .115;
// The lever sweeps under a different finger at each pickup yaw. Back off
// only the finger it would intersect until its full length is clear.
export const onExtinguisher = (side:HandSide, pose:Pose, curl:FiveFingers, blend:number, press:number): FiveFingers => {
  const inv = qConj(pose.q);
  return curl.map((value,f) => {
    const want = blend*(value + (f===1 ? press*extinguisherStroke : 0));
    if (blend===1) return want;
    for (let step=64; step>0; step--) {
      const c = want*step/64;
      if (skinPoints(side,f,c,0).every(s => extinguisherGap(rot(inv,sub(s.at,pose.p))) >= s.skin)) return c;
    }
    return 0;
  }) as FiveFingers;
};
function extinguisherGrip(side: HandSide): Grip {
  const right = side === "right";
  const thingInHand: Pose = right ? {
    p:[.00762051,-.23678798,-.07764036],q:[.04467201,.99556767,-.01624121,-.081152],
  } : {
    // Seat the left pads 6 mm lower along the tank's axis so its full bottom
    // rim clears the felt when aimed. Ease the middle pad onto the lever's edge.
    p:[.02770430,-.22781799,-.05635623],q:[.04944459,.97533715,-.02447141,.21371436],
  };
  const curl: FiveFingers = right ? [.54454654,.56269639,.54793061,.47998086,.4]
    : [.55000334,.6211819,.5285,.4202034,.4];
  curl[1] -= extinguisherStroke;
  const tip = thumbChain(side,curl[0])[3]!;
  const local = rot(qConj(thingInHand.q),sub(tip,thingInHand.p));
  const d = rot(upperLever.back,sub(local,upperLever.p));
  const seat = d.map((x,i)=>Math.max(-upperLever.half[i]!,Math.min(x,upperLever.half[i]!))) as Vec3;
  const thumbSeat = add(thingInHand.p,rot(thingInHand.q,add(upperLever.p,rot(qConj(upperLever.back),seat))));
  return {name:"fist",twoStage:false,thingInHand,curl,pinch:0,reach:"over",upright:true,thumbSeat};
}
/** Lens and nozzles face out of the fist. Only the nozzles require the spray-specific trigger and clearance. */
export const facesOut = (shape: Pick<ThingShape, "kind">): boolean => shape.kind === "camera" || isAimed(shape);
/**
 * THE KINDS THE SHOP WORKS BY THE FINGER and that are not aimed (src/shop/hears.ts, "worked": the hand's pinch at or
 * under releasePinch on a settled hold, then at or over grabPinch). `tips`: the key that tips it tips it as well
 * (the tonic's bottle is shaken over a man); the others stay as they are held (a tipped camera's lens is on the felt).
 * MEASURED before this (night.later, seed 1987, the mouse alone): T on the clippers, the tonic and the camera gave
 * pinch 0 and on the flare 1 at every tick, and the shop heard no use of any of them.
 */
export const WORKED_KINDS: Readonly<Record<string, { readonly tips: boolean } | undefined>> = {
  lighter: { tips: false },
  camera: { tips: false },
  boombox: { tips: false },
  flare: { tips: false },
  firecrackers: { tips: false },
  clippers: { tips: false },
  tonic: { tips: true },
};
/**
 * THE TOOLS BROUGHT TO A MAN'S HEAD (the lead's B8499): what the shop hears of them it hears by where the thing is
 * (src/shop/hears.ts: clippers at his hair, the tonic within reach of his head). By the mouse, leaned (E) with the
 * pointer on a man, the hand takes one to his head: src/hands/sources/mouse.ts, BROUGHT.
 */
export const BROUGHT_KINDS: readonly string[] = ["clippers", "tonic"];
export const isBrought = (shape: Pick<ThingShape, "kind">): boolean => BROUGHT_KINDS.includes(shape.kind);
export const workedBy = (shape: Pick<ThingShape, "kind"> | null | undefined): { readonly tips: boolean } | undefined => (shape ? WORKED_KINDS[shape.kind] : undefined);
/** The turn, in the hand's frame, an aimed thing taken at the turn `q` comes to: turned about its own up until its +z is nearest the hand's -z. */
export const aimedTurn = (q: Quat): Quat => {
  const ex = rot(q, [1, 0, 0]);
  const ez = rot(q, [0, 0, 1]);
  if (Math.hypot(ex[2], ez[2]) < 1e-9) return q;
  return qMul(q, qAxis([0, 1, 0], Math.atan2(-ex[2], -ez[2])));
};

// ---- the generic pinch on the thing's own outline: a thing that is not flat ----
// THE GENERIC PINCH HOLDS A SMALL THING BY ITS OWN OUTLINE (kit/03-METHOD.md, The hands: "hands.genericGrips with the
// thing held firmly and nothing passing through"). Before this the thumb's tip and the forefinger's closed on a ball
// of the thing's radius at the pinch point, the thing kept the turn it was taken at and the last three fingers were
// tucked to 0.9: MEASURED on the hands' bench, the whole skin of the fingers against each thing's own box or round
// (the table's size of it): the dart 14.78 mm in it, the roll of quarters 6.93, the flare 27.60, the firecracker
// 13.01, the bottle rocket 27.56, while the engine's own measure (the fingertips against the ball) read -0.01 to -0.16.
// Now the thing comes to one turn in the hand (PINCH_YAW: as it lies on the table under a hand come to it from
// above, its own length turned 45 degrees toward the thumb's side, by the shortest of the turns at which it fills
// the same space: bodyTurnInto), its middle at the pinch point or as far under it as keeps the open hand's skin
// clear, and up to 20 mm out along the fingers (PINCH_OUT_M: the place at which the pads of the thumb and of the
// forefinger are nearest it); the thumb and the forefinger close until their skin, the whole length of it, meets
// the outline, and the last three fingers stop on it where they meet it.
/** The kinds the generic pinch does not hold by this rule: those with a branch of their own in genericGripMade. */
const PINCH_OWN = new Set(["fan", "card", "chip", "house_card"]);
/** Is this a thing the generic pinch holds by its own outline: a thing that is not flat, that the whole hand does not take and that has no grip of its own. */
export const isPinchOutlined = (shape: Pick<ThingShape, "kind" | "radius"> & { flat?: boolean }): boolean =>
  !shape.flat && !FIST_KINDS.has(shape.kind) && shape.radius <= 0.024 && !PINCH_OWN.has(shape.kind) && !(shape.kind in PAD_GRIPS) && !(shape.kind in FLAT_GRIPS) && !(shape.kind in WRAP_GRIPS);
/** How far the pad of a fingertip at `tip` is from the thing's own outline, metres. */
const padOffBody = (tip: Vec3, thing: Pose, shape: BodyShape): number => outsideBody(rot(qConj(thing.q), sub(tip, thing.p)), shape) - HAND.tipRadius;
/** The point of the thing's outline nearest a point `at` of the hand's frame (from it, back along the way the distance to the outline grows: by differences). */
const nearestOnBody = (at: Vec3, thing: Pose, shape: BodyShape): Vec3 => {
  const d = rot(qConj(thing.q), sub(at, thing.p));
  const far = outsideBody(d, shape);
  const e = 1e-5;
  const g = norm([outsideBody([d[0] + e, d[1], d[2]], shape) - far, outsideBody([d[0], d[1] + e, d[2]], shape) - far, outsideBody([d[0], d[1], d[2] + e], shape) - far]);
  return add(thing.p, rot(thing.q, sub(d, scale(g, far))));
};
/** The last three fingers in the generic pinch: tucked this far, or stopped on the thing where they meet it sooner. */
const PINCH_REST = 0.9;
/** How far the thing's own length is turned, about the hand's up, from along the fingers toward the thumb's side, radians. */
const PINCH_YAW = Math.PI / 4;
/** How far out along the fingers from the pinch point the thing's middle may be held, metres. */
const PINCH_OUT_M = [0, 0.005, 0.01, 0.015, 0.02] as const;
/** The pads' distance from the thing at which a place is taken without looking further out, metres. */
const PINCH_PADS_M = 0.002;
/** The turns, in the hand's frame, at which a thing lies on the table under a hand come to it from above: every 15 degrees round. */
const PINCH_LIES: Quat[] = Array.from({ length: 24 }, (_, i) => qMul(FIST_REACH_Q, qAxis([0, 1, 0], (i * Math.PI) / 12)));
/** The turn of a thing in the generic pinch, in the hand's frame. */
export const pinchTurn = (side: HandSide): Quat => qMul(FIST_REACH_Q, qAxis([0, 1, 0], -THUMB_SIDE(side) * PINCH_YAW));
/** The five curls on a thing at `held`: the thumb and the forefinger closed until their skin meets it (or, where it never does, to where the pad is nearest), the last three stopped on it or tucked. */
const pinchCurls = (side: HandSide, shape: BodyShape, held: Pose): FiveFingers => {
  let index = closeOneOnBody(side, 1, held, shape);
  if (index < 0) {
    let least = Infinity;
    for (let i = 0; i <= 200; i++) {
      const off = padOffBody(fingerChain(side, 1, i / 200)[3]!, held, shape);
      if (off < least - 1e-9) (least = off), (index = i / 200);
    }
  }
  const rest = [2, 3, 4].map((f) => {
    const met = closeOneOnBody(side, f, held, shape);
    return met >= 0 ? Math.min(met, PINCH_REST) : PINCH_REST;
  });
  return [thumbOnBody(side, held, shape), index, rest[0]!, rest[1]!, rest[2]!];
};
const pinches = new Map<string, { thingInHand: Pose; curl: FiveFingers; thumbSeat: Vec3 }>();
/**
 * The generic pinch on a thing that is not flat: where it is in the hand, the five curls and the thumb's seat (the
 * point of its outline nearest the thumb's tip). Kept once made: a function of the hand's side and the thing's shape.
 */
export const pinchOn = (side: HandSide, shape: BodyShape): { thingInHand: Pose; curl: FiveFingers; thumbSeat: Vec3 } => {
  const key = `${side}|${shape.kind}|${shape.radius}|${shape.halfHeight}|${shape.boxHalf?.[0] ?? ""}|${shape.boxHalf?.[2] ?? ""}`;
  const have = pinches.get(key);
  if (have) return have;
  const c = pinchPointLocal(side);
  const q = pinchTurn(side);
  const lowest = FIST_TOP_Y - reachUp(q, shape);
  // (the open hand is clear of the thing at this place whatever way round it lies on the table under the hand that
  // comes to it: PINCH_LIES. MEASURED with the hand clear of it at the pinch's own turn only: the open hand's skin
  // 2.07 mm in a dart and 5.64 mm in a cigar on the tick they were taken, at 2 of 12 turns each)
  const clear = (p: Vec3): boolean => PINCH_LIES.every((lies) => openHandIn(side, { p, q: lies }, shape) <= 0);
  let best: { held: Pose; curl: FiveFingers } | null = null, least = Infinity;
  for (const out of PINCH_OUT_M) {
    const at = (y: number): Pose => ({ p: [c[0], y, c[2] - out], q });
    let y = c[1];
    while (y > lowest && !clear(at(y).p)) y = Math.max(lowest, y - 0.0005);
    const held = at(y);
    const curl = pinchCurls(side, shape, held);
    const off = Math.max(thumbPadOff(side, curl[0], held, shape), padOffBody(fingerChain(side, 1, curl[1])[3]!, held, shape));
    if (off < least - 1e-9) (least = off), (best = { held, curl });
    if (least <= PINCH_PADS_M) break;
  }
  const made = { thingInHand: best!.held, curl: best!.curl, thumbSeat: nearestOnBody(thumbChain(side, best!.curl[0])[3]!, best!.held, shape) };
  pinches.set(key, made);
  return made;
};
/** How far each finger (thumb first) can close on a thing in the generic pinch before its skin meets the thing's own outline where it is in the hand now; 1 for one that never meets it. */
const closeOnPinched = (side: HandSide, thing: Pose, shape: BodyShape): FiveFingers =>
  [0, 1, 2, 3, 4].map((f) => {
    const met = closeOneOnBody(side, f, thing, shape);
    return met >= 0 ? met : 1;
  }) as FiveFingers;
/**
 * The turn a thing comes to in the generic pinch, given the turn it was taken at and the grip's own (both in the
 * hand's frame): of the turns at which its outline fills the same space as at the grip's, the nearest to the one it
 * was taken at. A box: its three half turns. A round: its own axis laid on the grip's by the shortest way, either end.
 */
export const bodyTurnInto = (shape: BodyShape, from: Quat, to: Quat): Quat => {
  if (!bodyBox(shape)) {
    const axis = norm(rot(from, [0, 1, 0]));
    const goal = norm(rot(to, [0, 1, 0]));
    const d = dot(axis, goal);
    const want: Vec3 = d >= 0 ? goal : scale(goal, -1);
    const angle = Math.acos(Math.max(-1, Math.min(1, Math.abs(d))));
    if (angle < 1e-6) return from;
    return qMul(qAxis(norm(cross(axis, want)), angle), from);
  }
  let best = to, most = -1;
  for (const same of SAME_TURNS.plate) {
    const q = qMul(to, same);
    const near = Math.abs(q[0] * from[0] + q[1] * from[1] + q[2] * from[2] + q[3] * from[3]);
    if (near > most + 1e-12) (most = near), (best = q);
  }
  return best;
};

/**
 * THE THREE FINGERS THAT DO NOT PINCH A CARD (ruling B696, 5).
 * A single card is held by the thumb and the forefinger; the middle, ring and little fingers only have to stay out
 * of the way, and when the card is drawn out of a fan the other hand holds, "the way" is that fan's other cards.
 * `coming` is their curl as the hand comes in for a card of the fan (poses.ts, pullPose) and `held` is their curl
 * in the card's grip, which the engine blends the fingers into from the tick the card is held. Between the two, and
 * at both, the ball of each of the three fingertips is clear of every card of a fan of five, whichever card is
 * pulled (tests/hands.pull.test.ts measures it).
 * The two hands differ because the fan does not: its cards lap the same way whichever hand holds it, so the hand
 * that comes from the left meets the fan's open side and the hand that comes from the right its stacked side.
 * Measured on the held fan, mm clear at a curl of 0 / 0.3 / 0.4 / 0.5 / 0.6 / 0.9: the left hand (fan in the right)
 * 54.0 / 20.8 / 9.3 / -0.7 / -9.5 / -5.8; the right hand (fan in the left) -3.5 / -6.4 / -3.3 / 6.7 / 15.6 / 28.6.
 * The right hand's `coming` stays under the 0.7 at which the engine reads a hand as closed (tuning.ts, grabFist): a
 * hand that comes in closed takes nothing.
 */
export const CARD_LOOSE: Record<HandSide, { coming: number; held: number }> = {
  left: { coming: 0.3, held: 0.3 },
  right: { coming: 0.6, held: 0.9 },
};
/**
 * THE SINGLE CARD BETWEEN THE PADS (the lead's B8045, Dec 15, 2026). MEASURED before this on the clay, both hands:
 * with the thumb at 0.24 and the index at 0.64 the index and the middle finger went THROUGH the card (1 to 9 points
 * between its faces on the rough tier, 55 to 60 on the film tier). `at` is where the card's middle is in the left
 * hand (x mirrored for the right), as it was. The curls of the thumb, the index and the middle finger are
 * card_fit.ts's (--kind card --fit 1 --edge -0.05855 --y -0.0415 --tilt 0 --x 0.036 --gap 0.3): the thumb closed
 * from below onto the face and the two fingers from above onto the back, on both tiers. MEASURED with them and the
 * ring and little finger at CARD_LOOSE.held: 0 points between the faces, none through, both tiers, both hands; the
 * thumb's pad 0.18 to 0.39 mm off the face, the index 0.31 to 0.37 and the middle 0.29 to 0.43 mm off the back.
 * With the middle finger left at the right hand's CARD_LOOSE.held (0.9) it crosses the card's near end (MEASURED: 1
 * point between the faces on the rough tier, 27 on the film tier), so it is on the back in both hands. The right
 * hand's middle finger therefore comes in for a card of the fan already at this curl (poses.ts, pullPose and
 * PULL.awayDeg): from 0.9 to 0.234 it would pass through the fan's other cards as the card is drawn out (MEASURED:
 * up to 8.3 mm inside the next card). tests/hands.single-card.test.ts holds the grip, tests/hands.pull.test.ts the
 * fingers' way clear of the fan.
 */
export const SINGLE_CARD_PINCH: { at: Vec3; curl: [number, number, number] } = { at: [0.036, -0.0415, -0.103], curl: [0.5625, 0.289, 0.234] };

/**
 * THE HOUSE CARD IN THE HAND (the lead's B1347, 4: "Thumb on the near face, fingers on the far face"). The generic
 * pinch laid the card's plate under both tips and tucked the last three fingers through it: MEASURED on the clay,
 * the middle finger 18.8 mm and the ring 10.1 mm through to the face's side, the thumb's pad 1.2 mm, and 36 to 41
 * (rough) and 434 to 473 (film) points of the skin between the card's two faces.
 * Here the card (190 x 1 x 125 mm) stands by the middle of its near long edge, `edge` in the hand's frame (the same
 * for both hands: it is on the hand's middle line), running up along the fingers, its far end tipped `tiltDeg` off the
 * fingers toward the way the palm looks; its face looks the way the palm looks, as every flat thing's does. The
 * thumb's pad lies on the face about 15 mm in from the edge and the four fingers lie along the back.
 * The curls are reckoned by pipeline/look/bench/hands_tools/card_fit.ts (--fit 1 --edge -0.070 --y -0.019 --tilt 6
 * --gap 0.3): the thumb closed up from below and each finger down from above until its skin is 0.3 mm off the card on
 * both tiers and both hands (the deeper of the two hands' thumb and the opener of their fingers are taken).
 * MEASURED with them: 0 points between the faces and no finger through, both tiers, both hands; the skin nearest the
 * card, mm: the thumb's pad 0.33 to 0.46 off the face; index 0.31 to 0.43, middle 0.37 to 0.38, ring 0.25 to 0.26,
 * little 0.30 to 0.52 off the back; the palm 2.1 to 2.4 behind it; no point of the thumb's root over the card.
 * tests/hands.house-card.test.ts holds it to that at the hold and through a carry.
 */
export const HOUSE_CARD_HOLD: { edge: Vec3; tiltDeg: number; halfLongM: number; curl: FiveFingers } = {
  edge: [0, -0.019, -0.07],
  tiltDeg: 6,
  halfLongM: 0.0625,
  curl: [0.463, 0.124, 0.112, 0.125, 0.187],
};
/**
 * THE RANKING CARD IN THE SAME HOLD (the lead's B8045: the two read cards "share a physically valid pinch where apt";
 * B8224, Dec 15, 2026: the face of a held card is read, so the fingers and the palm are behind it and only the
 * thumb's pad is on it). The card (105 x 0.8 x 145.4 mm) stands by the middle of its near short edge at the same
 * `edge` and tilt as the house card. The curls are card_fit.ts's (--kind ranking_card --fit 1 --edge -0.070
 * --y -0.019 --tilt 6 --gap 0.3), the opener of the two hands' for each finger. MEASURED with the fit: 0 points
 * between the faces, no finger through, both tiers, both hands; the thumb's pad 0.67 to 0.75 mm off the face and up
 * to 22.9 mm in from the edge; the four fingers 0.68 to 0.96 mm off the back; the palm 2.6 to 2.9 mm behind it.
 * tests/hands.read-cards.test.ts holds both cards to it.
 */
export const RANKING_CARD_HOLD: typeof HOUSE_CARD_HOLD = {
  edge: [0, -0.019, -0.07],
  tiltDeg: 6,
  halfLongM: 0.0727,
  curl: [0.461, 0.125, 0.113, 0.125, 0.188],
};
/** The cards that are read in the hand, each held by its near edge: the thumb on its face, the fingers on its back. */
export const READ_CARD_HOLDS: Readonly<Record<string, { hold: typeof HOUSE_CARD_HOLD; core: string }>> = {
  house_card: { hold: HOUSE_CARD_HOLD, core: "house card" },
  ranking_card: { hold: RANKING_CARD_HOLD, core: "ranking card" },
};

// ---- the pads of the thumb and the forefinger on a small thing (the peanut, a die) ----
// The thing is held by two opposite faces (its own +y and -y: a peanut's two ends, two faces of a die) between the pad
// of the thumb and the pad of the forefinger, its middle half way between the two tips; the last three fingers stay
// half closed, clear of it. The two curls are found by search on the thing's own shape and size as the table gives
// them (a disc or a box of radius by half height; src/scenes/table/kinds.ts), not on a ball: the pads stand the
// thing's thickness apart and the skin of all five fingers, along their whole length, is as little in the thing as it
// can be. The thing turns into the grip by the shortest way its own shape allows (turnInto), so a die keeps the face
// it showed as nearly as it can.
/** The core grips authored this way: the table's kind (and the bench's "dice"), the grip's name in config hands.coreGrips, and the thing's own shape (a plate: a box whose across and deep differ, held by its two wide faces). */
/**
 * The wall of the peanut bowl under its rim, as the pads hold it: the wall leans `lean` out from the bowl's own up
 * and is 7.8 mm through, its middle 58.4 mm from the axis at the bowl's mid height. `frame`: the pads' frame in the
 * bowl's own, its y the wall's inward normal (the thumb's pad outside the bowl, the forefinger's inside), its x up
 * the wall, its z along the rim. `at`: the middle of the pads' box from the bowl's middle, in that frame.
 */
const BOWL_RIM_LEAN = (10.4 * Math.PI) / 180;
const BOWL_RIM = {
  frame: qMul(qMul(qAxis([0, 0, 1], -BOWL_RIM_LEAN), [Math.SQRT1_2, Math.SQRT1_2, 0, 0]), qAxis([1, 0, 0], Math.PI)) as Quat,
  at: [0.0584 * Math.sin(BOWL_RIM_LEAN) + 0.012 * Math.cos(BOWL_RIM_LEAN), -(0.0584 * Math.cos(BOWL_RIM_LEAN) - 0.012 * Math.sin(BOWL_RIM_LEAN)), 0] as Vec3,
  half: [0.012, 0.0039, 0.011] as Vec3,
};
export const PAD_GRIPS: Readonly<Record<string, { core?: string; upright?: true; body: "disc" | "box" | "plate"; holds?: readonly (readonly [number, number])[]; boxes?: readonly (readonly [at: Vec3, half: Vec3])[]; lathe?: readonly (readonly [r: number, y: number])[]; frame?: Quat; turns?: Readonly<Record<HandSide, readonly [from: number, to: number]>> }>> = {
  peanut: { core: "peanut", body: "disc" },
  die: { core: "dice", body: "box" },
  dice: { core: "dice", body: "box" },
  // Where the pads may hold a plate, as shares of its half across (its own x) and of its half depth (z).
  // The cutter (the model is the same at both ends and both edges; MEASURED in table_props.rough.glb): by its middle, or
  // a third or two thirds of the way out to a long edge (the pads keep 5 mm of the 30 mm under them).
  cigar_cutter: { core: "cigar cutter", body: "plate", holds: [[0, 0], [0, 1 / 3], [0, 2 / 3]] },
  // The cigar (the lead's B8045 and his mail of Dec 15, 2026, 11:57 PM MT): between the pad of the thumb and the pad
  // of the forefinger by two opposite sides of its 18 mm, on its own long line, at its middle or 0.3 of its half
  // length to either end (the table's box of 18 x 18 x 130 mm).
  cigar: { core: "cigar", body: "plate", holds: [[0, 0], [0, 0.3], [0, -0.3]] },
  // The opener is held by its handle, and the handle is the model's, not the table's box of 90 x 4 x 30 mm: `boxes` are
  // the model's own outline in the thing's frame (middle and half sizes, metres; MEASURED in table_props.rough.glb and
  // .film.glb, node table.thing.bottle-opener, and held to both by tests/hands.padgrips.test.ts): the handle, 58.2 mm
  // long, 8.6 mm thick and 16.4 mm wide, then the head, 35 mm long, 5.5 mm thick and 29.6 mm wide. The pads hold the
  // FIRST box by its two wide faces, and the skin is measured against both. Holds: on the handle's middle line, 0.3,
  // 0.5 or 0.7 of its half length from its middle toward its free end.
  bottle_opener: {
    core: "bottle opener",
    body: "plate",
    boxes: [
      [[-0.0191, 0.0021, 0], [0.0291, 0.0043, 0.0082]],
      [[0.0275, 0.00055, 0], [0.0175, 0.00275, 0.0148]],
    ],
    holds: [[-0.3, 0], [-0.5, 0], [-0.7, 0]],
  },
  // The lighter stands with its lid open, and it is 13 mm thick across its own z, not its y: the pads hold its case by
  // the two wide faces. `frame` is the turn from the frame the boxes are written in (the held box thin along y, as
  // every plate's) to the thing's own: a quarter turn about x, so the boxes' y is the lighter's z and their z is its
  // down. `boxes`, in that frame (MEASURED in table_props.rough.glb and .film.glb, node table.thing.lighter, and held
  // to both by tests/hands.padgrips.test.ts): the case, 36.2 mm wide, 39.1 mm tall with its rim, 13 mm thick; the
  // works over it (insert, chimney, wick, wheel, cam), 30.6 x 23 x 9.8 mm; the open lid with the hinge, 33.3 x 40.3 x
  // 13 mm as it leans. Holds: on the case's wide face, 0.5 or 0.7 of its half width toward either edge (MEASURED: at
  // its middle line the thumb passes 8.6 mm through the case on its way closed; at 0.5 and beyond, 1.0 mm, the pads'
  // own fit), at its middle or 0.3 or 0.5 of its half height toward its foot. `turns`: the turns about the line from
  // pad to pad the search may take, degrees: those that stand the lighter's top to the thumb's side of the hand by a
  // half or more (kit/03-METHOD.md: "The lighter opens and strikes with the thumb"). The lighter is not the same
  // mirrored, its lid being to one side, so the two hands' holds are not each other's mirror.
  lighter: {
    core: "lighter",
    body: "plate",
    frame: [Math.SQRT1_2, 0, 0, Math.SQRT1_2],
    boxes: [
      [[0.0159, 0, 0.01515], [0.0181, 0.0065, 0.01955]],
      [[0.0157, 0, -0.0138], [0.0153, 0.0049, 0.0115]],
      [[-0.01735, 0, -0.01555], [0.01665, 0.0065, 0.02015]],
    ],
    holds: [[-0.7, 0], [-0.7, 0.3], [-0.7, 0.5], [-0.5, 0], [-0.5, 0.3], [-0.5, 0.5], [0.5, 0], [0.5, 0.3], [0.5, 0.5], [0.7, 0], [0.7, 0.3], [0.7, 0.5]],
    turns: { right: [200, 300], left: [60, 150] },
  },
  // THE HANDLE OF THE LAMP'S PULL CORD (config hands.coreGrips, "lamp chain"; the lead's B8045 and his mail of Dec 15,
  // 2026, 11:57 PM MT). No thing of the table: the room hangs it and reads the hand (src/scenes/room/room.ts), and
  // the hands show this grip on it (system.ts, the chain in the hand). `lathe`: the handle's own outline, turned about
  // its own y, as the room builds it (src/scenes/room/surfaces.ts, buildPullCordGeometry: a tapered cone 60 mm tall,
  // 23 mm across near its foot, 7.6 mm at its top; then the cord, 3.1 mm with a twist of 0.14 of that, written here
  // 0.25 m up from the handle's middle); tests/hands.lamp-chain.test.ts holds it to the room's own geometry in both
  // tiers. The skin is measured against that outline. The pads hold it by two opposite sides at its middle, where it
  // is 17.1 mm across: `boxes` is the pads' box there, in a frame whose y is the handle's own x and whose z is its
  // own y (`frame`). `turns`: the one turn about the line from pad to pad at which the cord rises in the hand's own
  // plane, past its thumb's side, the same in both hands mirrored (MEASURED by the search: the skin 0.03 mm in the
  // outline from 85 to 105 degrees in the right hand, 1.42 mm at 80).
  // THE PEANUT BOWL BY ITS RIM (the lead's B8045, Dec 15, 2026: "authored rim grip when a thing calls for holding by
  // rim, not a fist"). No name of config hands.coreGrips is the bowl's, so none is claimed: an authored hold of the
  // thing's own shape. `lathe`: the bowl's outline in its own frame, foot, wall, rim and the floor inside
  // (public/models/table/table_props.*.glb, table.thing.peanut-bowl; tests/hands.bowl-rim.test.ts holds it to the
  // model in both tiers); the skin is measured against it. The heap of peanuts is not in it: the forefinger
  // stands in the peanuts, as a finger in a full bowl does. `boxes`: the pads' box on the wall under the rim
  // (BOWL_RIM). `holds`: the pads at the rim's end of that box. `turns`: the turns about the line from pad to pad at
  // which the bowl stands most nearly upright under a level hand (MEASURED by the search, the right hand: the skin
  // clear of the outline from 65 to 80 degrees, the bowl's up 23 degrees off the hand's at 80; the left mirrored).
  // `upright`: the mouse's hand takes and carries it turned so that the bowl stands (poses.ts, turnFor).
  peanut_bowl: {
    upright: true,
    body: "plate",
    frame: BOWL_RIM.frame,
    boxes: [[BOWL_RIM.at, BOWL_RIM.half]],
    lathe: [[0, -0.025], [0.0358, -0.025], [0.0461, -0.018], [0.0602, 0.001], [0.064, 0.02], [0.0614, 0.025], [0.0563, 0.023], [0.0512, -0.007], [0.0333, -0.013], [0, -0.013]],
    holds: [[1, 0]],
    turns: { right: [75, 80], left: [100, 105] },
  },
  lamp_chain: {
    core: "lamp chain",
    body: "plate",
    frame: [-0.5, -0.5, -0.5, 0.5],
    boxes: [[[0, 0, 0], [0.00856, 0.00856, 0.03]]],
    lathe: [[0, -0.03], [0.0085, -0.03], [0.0115, -0.0252], [0.0102, -0.0108], [0.0072, 0.009], [0.0046, 0.0252], [0.0038, 0.03], [0.0036, 0.03], [0.0036, 0.25], [0, 0.25]],
    holds: [[0, 0]],
    turns: { right: [90, 90], left: [270, 270] },
  },
};
/** The handle of the lamp's pull cord as the hands hold it: no thing of the table, so its shape is written here (PAD_GRIPS.lamp_chain has its outline). */
export const LAMP_CHAIN_HANDLE = { kind: "lamp_chain", radius: 0.0115, halfHeight: 0.03, flat: false } as const;
/** How far a point at `r` from the axis and `y` along it is outside a shape turned about its own y (a closed outline of [r, y] corners; negative: inside). */
export const outsideLathe = (outline: readonly (readonly [number, number])[], r: number, y: number): number => {
  let least = Infinity, inside = false;
  for (let i = 0; i < outline.length; i++) {
    const a = outline[i]!, b = outline[(i + 1) % outline.length]!;
    if ((a[1] > y) !== (b[1] > y) && r < a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0])) inside = !inside;
    // (the side that lies on the axis is no skin of the thing)
    if (a[0] === 0 && b[0] === 0) continue;
    const ex = b[0] - a[0], ey = b[1] - a[1];
    const t = Math.max(0, Math.min(1, ((r - a[0]) * ex + (y - a[1]) * ey) / (ex * ex + ey * ey || 1)));
    least = Math.min(least, Math.hypot(r - a[0] - t * ex, y - a[1] - t * ey));
  }
  return inside ? -least : least;
};
/** A thing of PAD_GRIPS in the hand, as the frame its grip is written in stands there: the thing's own turn, or for a kind with a `frame` that turn carried into it. */
const inPadFrame = (kind: string, q: Quat): Quat => {
  const frame = PAD_GRIPS[kind]?.frame;
  return frame ? qMul(q, frame) : q;
};
export const isPadded = (shape: PadShape): boolean => !shape.flat && (shape.kind in PAD_GRIPS || isPadPinched(shape));
// THE GENERIC PINCH HOLDS A SMALL THING THAT IS NOT FLAT BETWEEN THE PADS, as the grips above hold a peanut or the
// cutter: by its own +y and -y faces between the pad of the thumb and the pad of the forefinger, found by the same
// search on its own box or round (padSearch), at its middle or 0.3 of its half length to either side of it, and
// brought in and closed on as a plate between the pads is. Before this the thumb and the forefinger closed on it
// where it lay under the fingertips (pinchOn): MEASURED on the hands' bench, both of them stopped on the same side
// of a roll of quarters, and on a dart and a firecracker the thumb on one side and the forefinger on the next, with
// nothing on the side across from either.
// A thing thicker than PAD_PINCH_THICK_M is not held this way: MEASURED by the search, the thumb's skin 9.78 mm in a
// flare (38 mm thick) and 11.06 mm in a bottle rocket (40 mm) on its way closed; pinchOn holds those.
// The cigar has a row of its own in the register and a core grip of its own (PAD_GRIPS.cigar): it is not held this way.
const PAD_PINCH_THICK_M = 0.025;
const PAD_PINCH_NOT = new Set(["cigar"]);
/** Is this a thing the generic pinch holds between the pads: not flat, no grip of its own, no thicker than the pads stand apart. */
export const isPadPinched = (shape: PadShape): boolean =>
  isPinchOutlined(shape) && !PAD_PINCH_NOT.has(shape.kind) && 2 * (bodyBox(shape)?.[1] ?? shape.halfHeight) <= PAD_PINCH_THICK_M;
type PadSpec = (typeof PAD_GRIPS)[string];
const PAD_PINCH_LONG_X: PadSpec = { body: "plate", holds: [[0, 0], [0.3, 0], [-0.3, 0]] };
const PAD_PINCH_LONG_Z: PadSpec = { body: "plate", holds: [[0, 0], [0, 0.3], [0, -0.3]] };
const PAD_PINCH_ROUND: PadSpec = { body: "disc" };
/** How a thing is held between the pads: its own row of PAD_GRIPS, or the generic pinch's rule for a thing with none. */
const padSpec = (shape: PadShape): PadSpec | undefined => {
  const own = PAD_GRIPS[shape.kind];
  if (own || !isPadPinched(shape)) return own;
  const box = bodyBox(shape);
  return !box ? PAD_PINCH_ROUND : box[0] >= box[2] ? PAD_PINCH_LONG_X : PAD_PINCH_LONG_Z;
};
/** How far a point is outside a box of half sizes hx, hy, hz (negative: inside), in the box's own frame. */
const outsideBox = (d: Vec3, hx: number, hy: number, hz: number): number => {
  const x = Math.abs(d[0]) - hx, y = Math.abs(d[1]) - hy, z = Math.abs(d[2]) - hz;
  return Math.hypot(Math.max(x, 0), Math.max(y, 0), Math.max(z, 0)) + Math.min(Math.max(x, y, z), 0);
};
type PadShape = Pick<ThingShape, "kind" | "radius" | "halfHeight" | "boxHalf"> & { flat?: boolean };
/** The half sizes of a thing of PAD_GRIPS in its own frame: a plate's own, where the port says them (boxHalf); of a thing held on boxes read from its model, the half sizes of the box the pads hold. */
export const padHalf = (shape: PadShape): Vec3 => padSpec(shape)!.boxes?.[0]![1] ?? (padSpec(shape)!.body === "plate" && bodyBox(shape) ? bodyBox(shape)! : [shape.radius, shape.halfHeight, shape.radius]);
const outsidePadded = (shape: PadShape, d: Vec3): number => {
  if (padSpec(shape)!.body === "disc") return outsideRound(d, shape.radius, shape.halfHeight);
  const lathe = padSpec(shape)!.lathe;
  if (lathe) {
    // (the outline is written in the thing's own frame; `d` is in the frame the pads' box is written in)
    const frame = padSpec(shape)!.frame;
    const own = frame ? rot(frame, d) : d;
    return outsideLathe(lathe, Math.hypot(own[0], own[2]), own[1]);
  }
  const boxes = padSpec(shape)!.boxes;
  if (boxes) {
    // the nearest of the model's boxes
    let least = Infinity;
    for (const [at, h] of boxes) least = Math.min(least, outsideBox(sub(d, at), h[0], h[1], h[2]));
    return least;
  }
  const half = padHalf(shape);
  return outsideBox(d, half[0], half[1], half[2]);
};
/** How deep the skin of one finger (0 the thumb, 1 to 4), along its whole length, is in a thing of PAD_GRIPS held at `thing` in the hand's frame, metres (0 or less: clear). */
export const fingerDepthInPadded = (side: HandSide, finger: number, curl: number, thing: Pose, shape: PadShape): number => {
  const back = qConj(inPadFrame(shape.kind, thing.q));
  let deepest = -Infinity;
  for (const pnt of skinPoints(side, finger, curl, 0)) deepest = Math.max(deepest, pnt.skin - outsidePadded(shape, rot(back, sub(pnt.at, thing.p))));
  return deepest;
};
/**
 * How far one finger can close before its skin meets a thing of PAD_GRIPS held at `thing` (before it is more than
 * `allow` metres in it); 1 for one that never meets it up to `upTo`. Read in steps of a fiftieth, then in two-hundredths inside the step that met (the skin's balls are
 * wider than a fiftieth of a curl moves them, so no meeting is stepped over; STATED, read in the hand's own sizes).
 */
const closeOnPaddedOne = (side: HandSide, f: number, thing: Pose, shape: PadShape, upTo = 1, allow = 0): number => {
  const top = Math.round(upTo * 50);
  const most = allow + 1e-9;
  for (let i = 0; i <= top; i++) {
    if (fingerDepthInPadded(side, f, i / 50, thing, shape) <= most) continue;
    for (let j = Math.max(0, i * 4 - 3); j <= i * 4; j++) if (fingerDepthInPadded(side, f, j / 200, thing, shape) > most) return Math.max(0, j - 1) / 200;
    return (i * 4) / 200;
  }
  return 1;
};
/**
 * How far each finger (thumb first) can close before its skin meets a thing of PAD_GRIPS held at `thing` in the hand's
 * frame; 1 for one that never meets it. `allow`: how deep each finger is in the thing at the grip's own hold (padDeep);
 * a finger closes that far in and no further, so that it is at its place in the grip on the tick the grip is in
 * (MEASURED before this on the cigar cutter: the thumb, stopped where its skin first met the plate, stood 19.5 mm
 * from its seat on the first tick of the hold).
 */
const closeOnPadded = (side: HandSide, thing: Pose, shape: PadShape, allow?: FiveFingers): FiveFingers => [0, 1, 2, 3, 4].map((f) => closeOnPaddedOne(side, f, thing, shape, 1, allow?.[f] ?? 0)) as FiveFingers;
/** The turns that leave a thing of PAD_GRIPS looking as it did: quarter turns about its own y and the flip (a box of radius by half height), every turn of a cube, the three half turns of a plate. A disc's are not listed: turnInto reckons them. */
const sameTurns = (body: "cube" | "box" | "plate"): Quat[] => {
  const about = (axis: Vec3, quarters: number) => qAxis(axis, (quarters * Math.PI) / 2);
  const out: Quat[] = [];
  const add1 = (q: Quat) => {
    if (!out.some((o) => Math.abs(o[0] * q[0] + o[1] * q[1] + o[2] * q[2] + o[3] * q[3]) > 0.9999)) out.push(q);
  };
  const tops: Quat[] = body === "cube" ? [about([1, 0, 0], 0), about([1, 0, 0], 1), about([1, 0, 0], 2), about([1, 0, 0], 3), about([0, 0, 1], 1), about([0, 0, 1], 3)] : [about([1, 0, 0], 0), about([1, 0, 0], 2)];
  for (const top of tops) for (let k = 0; k < 4; k += body === "plate" ? 2 : 1) add1(qMul(top, about([0, 1, 0], k)));
  return out;
};
const SAME_TURNS = { cube: sameTurns("cube"), box: sameTurns("box"), plate: sameTurns("plate") };
/**
 * The turn a thing of PAD_GRIPS comes to in the hand, given the turn it was taken at and the grip's own (both in the
 * hand's frame): of all the turns at which the thing fills the same space as at the grip's, the nearest to the one it
 * was taken at. A disc: its own axis is laid on the grip's by the shortest way, either end to the thumb. A plate: its
 * half turns fill the grip's space; of them, those that leave the point held between the pads (`padsAt`) where it is
 * (an opener, held off its middle by a handle that is not its head, has one: the grip's own turn).
 */
export const turnInto = (shape: PadShape, from: Quat, to: Quat, padsAt?: Vec3): Quat => {
  const body = padSpec(shape)!.body;
  if (body === "disc") {
    const axis = norm(rot(from, [0, 1, 0]));
    const goal = norm(rot(to, [0, 1, 0]));
    const d = dot(axis, goal);
    const want: Vec3 = d >= 0 ? goal : scale(goal, -1);
    const angle = Math.acos(Math.max(-1, Math.min(1, Math.abs(d))));
    if (angle < 1e-6) return from;
    return qMul(qAxis(norm(cross(axis, want)), angle), from);
  }
  // a thing turned about its own y (`lathe`) and held off its axis fills the grip's space at every turn about that
  // axis and at no other: its own up is laid on the grip's by the shortest way, and never end for end
  if (padSpec(shape)!.lathe && padSpec(shape)!.upright) {
    const axis = norm(rot(from, [0, 1, 0]));
    const goal = norm(rot(to, [0, 1, 0]));
    const d = dot(axis, goal);
    if (d > 1 - 1e-12) return from;
    if (d < -1 + 1e-9) return to;
    return qMul(qAxis(norm(cross(axis, goal)), Math.acos(Math.max(-1, Math.min(1, d)))), from);
  }
  const half = padHalf(shape);
  const frame = padSpec(shape)!.frame;
  const square = Math.abs(half[0] - half[2]) < 1e-6;
  let best = to, most = -1;
  for (const same of !square ? SAME_TURNS.plate : Math.abs(half[0] - half[1]) < 1e-6 ? SAME_TURNS.cube : SAME_TURNS.box) {
    // a thing held off its middle keeps the held point between the pads (the thumb stays on its seat)
    if (padsAt && dist(rot(same, padsAt), padsAt) > 1e-6) continue;
    const q = frame ? qMul(qMul(qMul(to, frame), same), qConj(frame)) : qMul(to, same);
    const near = Math.abs(q[0] * from[0] + q[1] * from[1] + q[2] * from[2] + q[3] * from[3]);
    if (near > most + 1e-12) (most = near), (best = q);
  }
  return best;
};
/**
 * A plate comes into its place in the hand over the first half of the blend, and the fingers close on it over the
 * rest. MEASURED on the bench, an opener lying at 8 turns, both hands: with the plate and the fingers arriving
 * together the thumb, stopped by a handle still turning under it, was up to 15.69 mm from its seat on the first tick
 * of the hold (hands.checks.thumbSeatMm 8); with the plate in by half, 0.00 mm at every turn, and the cutter likewise.
 */
const PLATE_IN_BY = 0.5;
/** The last three fingers in a pad grip: half closed, as a hand that holds a peanut has them. */
const PAD_REST = 0.5;
/** How near the two pads must stand to the thing's thickness for a pair of curls to be a hold of it, metres. */
const PAD_FIT_M = 0.00025;
/**
 * One hold between the pads: the curls of the thumb and of the forefinger; and for a plate its turn about the line from
 * pad to pad, degrees, and where on it the pads hold it, as shares of its half across (x) and of its half depth (z)
 * from its middle (one of the kind's `holds` in PAD_GRIPS).
 */
export type PadHold = readonly [thumb: number, index: number, turnDeg: number, outX: number, outZ: number];
/** The deepest the skin of one finger goes in a thing of PAD_GRIPS at `thing` on its way closed from open to `curl`: read at every two-hundredth, as closeOnPaddedOne reads it. */
const deepestOnTheWay = (side: HandSide, f: number, curl: number, thing: Pose, shape: PadShape): number => {
  let deepest = fingerDepthInPadded(side, f, curl, thing, shape);
  for (let j = 0; j / 200 < curl; j++) deepest = Math.max(deepest, fingerDepthInPadded(side, f, j / 200, thing, shape));
  return deepest;
};
/**
 * The grip's pose and curls for one hold, and how deep the skin of the five fingers is in the thing: the thumb's and
 * the forefinger's at the deepest of their whole way closed onto it from open (a thumb that would have to pass
 * through the thing to reach its seat is no hold), the last three fingers' where they rest. `way`: that depth for
 * each finger, 0 for one that is clear. Null where the pads do not stand the thing's thickness apart.
 */
export const padAt = (side: HandSide, shape: PadShape, hold: PadHold, under = Infinity): { thing: Pose; curl: FiveFingers; deep: number; way: FiveFingers; axis: Vec3; thumbAt: Vec3; padsAt: Vec3 } | null => {
  const thumbTip = thumbChain(side, hold[0])[3]!;
  const thumbAt: Vec3 = [thumbTip[0], thumbTip[1], thumbTip[2]];
  const indexTip = fingerChain(side, 1, hold[1])[3]!;
  const between = sub(indexTip, thumbAt);
  if (Math.abs(len(between) - 2 * HAND.tipRadius - 2 * padHalf(shape)[1]) > PAD_FIT_M) return null;
  const axis = norm(between);
  const up = qFromUp(axis);
  const q = hold[2] === 0 ? up : qMul(up, qAxis([0, 1, 0], (hold[2] * Math.PI) / 180));
  const mid = scale(add(thumbAt, indexTip), 0.5);
  const half = padHalf(shape);
  // (the middle of the box the pads hold: the thing's own, or the first of the model's boxes)
  const held = padSpec(shape)!.boxes?.[0]![0];
  const padsAt: Vec3 = held ? [held[0] + hold[3] * half[0], held[1], held[2] + hold[4] * half[2]] : [hold[3] * half[0], 0, hold[4] * half[2]];
  // (a kind with a `frame`: the thing's own turn is the written frame's, carried back by it)
  const frame = padSpec(shape)!.frame;
  const thing: Pose = { p: !held && hold[3] === 0 && hold[4] === 0 ? mid : sub(mid, rot(q, padsAt)), q: frame ? qMul(q, qConj(frame)) : q };
  const curl: FiveFingers = [hold[0], hold[1], PAD_REST, PAD_REST, PAD_REST];
  const way: FiveFingers = [0, 0, 0, 0, 0];
  let deep = Math.max(fingerDepthInPadded(side, 0, curl[0], thing, shape), fingerDepthInPadded(side, 1, curl[1], thing, shape));
  // a hold no better than the one in hand already is not reckoned to its end
  if (deep >= under) return { thing, curl, deep, way, axis, thumbAt, padsAt };
  for (let f = 0; f <= 4; f++) {
    if (f >= 2) curl[f] = Math.min(PAD_REST, closeOnPaddedOne(side, f, thing, shape, PAD_REST));
    const d = f >= 2 ? fingerDepthInPadded(side, f, curl[f]!, thing, shape) : deepestOnTheWay(side, f, curl[f]!, thing, shape);
    way[f] = Math.max(0, d);
    deep = Math.max(deep, d);
    if (deep >= under) break;
  }
  return { thing, curl, deep, way, axis, thumbAt, padsAt };
};
/**
 * THE SEARCH: of every pair of curls (the thumb's in hundredths from 0.30 to 0.80, the forefinger's in two-hundredths
 * from 0.30 to 0.90) that stands the two pads the thing's thickness apart, and for a plate every turn about the line
 * from pad to pad in steps of 5 degrees and each place of the kind's `holds`, the hold at which the skin of the five fingers is
 * least in the thing, on the way closed onto it and at rest (padAt).
 * Null where no pair of curls holds a thing this thick.
 */
export const padSearch = (side: HandSide, shape: PadShape): PadHold | null => {
  const plate = padSpec(shape)!.body === "plate";
  const span = padSpec(shape)!.turns?.[side] ?? [0, 355];
  const turns = plate ? Array.from({ length: 72 }, (_, i) => i * 5).filter((t) => t >= span[0] && t <= span[1]) : [0];
  const outs = padSpec(shape)!.holds ?? [[0, 0] as const];
  const thick = 2 * HAND.tipRadius + 2 * padHalf(shape)[1];
  const indexTips = Array.from({ length: 121 }, (_, i) => fingerChain(side, 1, (i + 60) / 200)[3]!);
  // (the generic pinch's own rule: of the holds at which the skin is equally little in the thing, the one at which its
  // longest side lies most nearly along the fingers, so that a dart points the way the hand does)
  const own = shape.kind in PAD_GRIPS;
  const half = padHalf(shape);
  const long: Vec3 = half[0] >= half[2] ? [1, 0, 0] : [0, 0, 1];
  let along = -1;
  let best: PadHold | null = null, least = Infinity;
  for (let a = 30; a <= 80; a++) {
    const thumbTip = thumbChain(side, a / 100)[3]!;
    for (let b = 60; b <= 180; b++) {
      const tip = indexTips[b - 60]!;
      if (Math.abs(Math.hypot(tip[0] - thumbTip[0], tip[1] - thumbTip[1], tip[2] - thumbTip[2]) - thick) > PAD_FIT_M) continue;
      for (const turn of turns) {
        for (const out of outs) {
          const hold: PadHold = [a / 100, b / 200, turn, out[0], out[1]];
          const at = padAt(side, shape, hold, own ? least - 1e-9 : least + 1e-9);
          if (!at) continue;
          if (at.deep < least - 1e-9) (least = at.deep), (best = hold), (along = own ? -1 : Math.abs(rot(at.thing.q, long)[2]));
          else if (!own && at.deep <= least + 1e-9 && Math.abs(rot(at.thing.q, long)[2]) > along + 1e-9) (least = Math.min(least, at.deep)), (best = hold), (along = Math.abs(rot(at.thing.q, long)[2]));
        }
      }
    }
  }
  return best;
};
/**
 * THE HOLDS THE SEARCH FINDS for the things at the table's own size (src/scenes/table/kinds.ts), written out so that
 * the game reckons no search on the tick a hand first closes on one: MEASURED in Node, the search of a peanut took
 * 288 ms and of a die 163 ms, many ticks of the game. tests/hands.padgrips.test.ts holds every row here to the
 * search's own answer, so a table that changes a size turns that test red. A thing of any other size is searched.
 */
export const PAD_FOUND: Readonly<Record<string, { half: Vec3; right: PadHold; left: PadHold }>> = {
  peanut: { half: [0.008, 0.006, 0.008], right: [0.6, 0.685, 0, 0, 0], left: [0.6, 0.685, 0, 0, 0] },
  die: { half: [0.008, 0.008, 0.008], right: [0.6, 0.64, 0, 0, 0], left: [0.6, 0.64, 0, 0, 0] },
  dice: { half: [0.008, 0.008, 0.008], right: [0.6, 0.64, 0, 0, 0], left: [0.6, 0.64, 0, 0, 0] },
  cigar_cutter: { half: [0.03, 0.003, 0.015], right: [0.6, 0.775, 155, 0, 2 / 3], left: [0.6, 0.775, 205, 0, 2 / 3] },
  cigar: { half: [0.009, 0.009, 0.065], right: [0.6, 0.62, 80, 0, 0], left: [0.6, 0.62, 85, 0, 0] },
  bottle_opener: { half: [0.0291, 0.0043, 0.0082], right: [0.6, 0.73, 180, -0.7, 0], left: [0.6, 0.73, 0, -0.7, 0] },
  lighter: { half: [0.0181, 0.0065, 0.01955], right: [0.6, 0.67, 230, -0.7, 0.5], left: [0.6, 0.67, 130, 0.7, 0.5] },
  peanut_bowl: { half: [0.012, 0.0039, 0.011], right: [0.6, 0.74, 75, 1, 0], left: [0.6, 0.74, 105, 1, 0] },
};
/**
 * THE HOLDS THE SEARCH FINDS for the things the generic pinch holds between the pads (isPadPinched), at the table's
 * own sizes, written out as PAD_FOUND is and for the same reason; tests/hands.pinch-outline.test.ts holds every row
 * to the search's own answer.
 */
export const PINCH_FOUND: Readonly<Record<string, { half: Vec3; right: PadHold; left: PadHold }>> = {
  dart: { half: [0.006, 0.006, 0.07], right: [0.6, 0.685, 100, 0, 0], left: [0.6, 0.685, 80, 0, 0] },
  firecracker: { half: [0.004, 0.004, 0.02], right: [0.6, 0.74, 50, 0, -0.3], left: [0.6, 0.74, 130, 0, 0.3] },
  quarters: { half: [0.035, 0.01215, 0.01215], right: [0.6, 0.555, 175, 0, 0], left: [0.6, 0.555, 5, 0, 0] },
};
/** The hold the search finds for the handle of the lamp's pull cord, written out as PAD_FOUND is; tests/hands.lamp-chain.test.ts holds it to the search's own answer. */
export const LAMP_CHAIN_FOUND: { half: Vec3; right: PadHold; left: PadHold } = { half: [0.00856, 0.00856, 0.03], right: [0.6, 0.625, 90, 0, 0], left: [0.6, 0.625, 270, 0, 0] };
const sameHalf = (a: Vec3, b: Vec3) => Math.abs(a[0] - b[0]) < 1e-9 && Math.abs(a[1] - b[1]) < 1e-9 && Math.abs(a[2] - b[2]) < 1e-9;
const padded = new Map<string, Grip | null>();
/** The grip between the pads of a thing of PAD_GRIPS; null where no pair of curls holds a thing this thick. Kept once made. */
const padGripOf = (side: HandSide, shape: PadShape): Grip | null => {
  const half = padHalf(shape);
  const key = `${side}|${shape.kind}|${half[0]}|${half[1]}|${half[2]}`;
  const have = padded.get(key);
  if (have !== undefined) return have;
  const found = PAD_FOUND[shape.kind] ?? PINCH_FOUND[shape.kind] ?? (shape.kind === LAMP_CHAIN_HANDLE.kind ? LAMP_CHAIN_FOUND : undefined);
  const hold = found && sameHalf(found.half, half) ? found[side] : padSearch(side, shape);
  const best = hold ? padAt(side, shape, hold) : null;
  if (!best) {
    padded.set(key, null);
    return null;
  }
  // the thumb's seat: the middle of the thing's face under the thumb's pad
  const grip: Grip = { name: "pinch", twoStage: false, thingInHand: best.thing, curl: best.curl, pinch: 0, thumbSeat: add(best.thumbAt, scale(best.axis, HAND.tipRadius)), reach: "over", ...(padSpec(shape)!.core !== undefined ? { core: padSpec(shape)!.core! } : {}), ...(padSpec(shape)!.upright ? { upright: true as const } : {}), padsAt: best.padsAt, ...(padSpec(shape)!.body === "plate" ? { thingInBy: PLATE_IN_BY } : {}), padDeep: best.curl.map((c, f) => Math.max(0, fingerDepthInPadded(side, f, c, best.thing, shape))) as FiveFingers };
  padded.set(key, grip);
  return grip;
};
/** THE LAMP'S CHAIN IN THE HAND (config hands.coreGrips, "lamp chain"): the handle of the pull cord between the pad of the thumb and the pad of the forefinger, the cord rising past the thumb's side. `thingInHand`: the handle's middle and its own turn (its y up the cord) in the hand's frame. */
export const chainGripFor = (side: HandSide): Grip => padGripOf(side, LAMP_CHAIN_HANDLE)!;
// no pair of curls holds a thing this thick between the pads: the generic grip, flagged as the stand-in it is
const padGrip = (side: HandSide, shape: ThingShape): Grip => padGripOf(side, shape) ?? genericGripFor(side, shape);

// ---- a flat thing held level between the thumb under it and the fingers lying on it (the banded stack) ----
// MEASURED before this on the page's night (night.later, seed 1987, the player's own stack of 134 x 6 x 63 mm, the
// whole skin against that box): in the generic pinch the thumb's tip and the forefinger's stood on the same face of
// the stack (15 and 13 mm off its middle plane, the same side) and nothing was under it; the middle finger was 14.1 mm
// in it and the ring 9.8; and on its way in it was turned over through the fingers (13 mm in at the half turn).
// HERE the stack lies level under the four fingers, whose skin lies on its top, and the thumb closes under it, its
// pad on the under face by the stack's near edge: `at` is the stack's middle in the hand's frame (x to the thumb's
// side) and `yawDeg` the turn of its length from across the hand, about the hand's own up. The place across the hand
// is the generic pinch's (30 mm to the thumb's side): MEASURED, a level hold 40 mm farther across put three of the
// mouse's tests red (hands.mouse-freeplace 2, hands.mouse-reach-two 1). It is not turned over: it comes to the
// nearest of the turns at which it fills the same space (flatTurnInto). Each finger closes until its skin, along its
// whole length, meets the box. Where the thumb does not come under the thing or fewer than three fingers lie on it
// (a thing of another size: the table has none), there is no such hold and the generic pinch holds it.
//
// THE CAR KEYS lie as flat as a stack and the table does not call them flat (a disc of 90 x 8 mm, taken by the whole
// hand): `box` is their own outline for this hold, half sizes and the height of its middle over the thing's own, read
// from the model (table_props.rough.glb and .film.glb, node table.thing.car-keys, held to both by
// tests/hands.keys-grip.test.ts): a ring with two keys on it, 5.4 mm thick from 4.0 mm under the thing's middle to
// 1.4 mm over it, reaching 50.4 mm from that middle along its own x and 31.1 mm along its z. The model is not about
// its middle along x (30.3 mm the one way, 50.4 the other), so the box is as wide either way as the model's farther
// reach: it holds the model at the grip's turn and at the half turn about its own up, the two turns the keys come to
// in the hand (they are not turned over: `box`'s middle is not the thing's). They are taken lying straight under
// their place in the hold (gripFor), and the grip is still named for the whole hand, as the generic grip before it:
// the catch is the palm's (system.ts, mouse.ts). MEASURED with this hold named a pinch: 3 rows red in
// tests/hands.mouse-freeplace and hands.mouse-reach (the keys past the bound taken by the other hand, among them).
// Where they lie low under the hand they lie level in the room, not in the hand (system.ts).
// They are held as far along the hand as the whole hand held them before this (68 mm, the generic grip's): the
// player's reach with them is what it was. MEASURED with them under the fingers, 110 mm along the hand as the stack
// is: a place the mouse's test names as just past the bound was inside it (tests/hands.mouse-freeplace.test.ts, 1 row
// red). MEASURED against the model's own parts (the ring, the two heads, the shanks, the tips: the boxes of
// tests/hands.keys-grip.test.ts), both hands, both turns, at this place and turn: the thumb's skin 2.31 mm at most
// under the nearest part, the forefinger's 1.77 mm over one and the middle finger's 1.49, and no skin in any part
// (under the fingers, at 22.5 mm across and a turn of 40 degrees: 1.74, 0.66 and 0.80 mm).
export const FLAT_GRIPS: Readonly<Record<string, { core: string; at: Vec3; yawDeg: number; box?: { half: Vec3; midY: number; takeLowerM: number } }>> = {
  stack: { core: "banded stack", at: [0.0275, -0.015, -0.11], yawDeg: 25 },
  keys: { core: "car keys", at: [0.009, -0.015, -0.068], yawDeg: 70, box: { half: [0.0504, 0.0027, 0.0311], midY: -0.0013, takeLowerM: 0.008 } },
};
type FlatShape = Pick<ThingShape, "kind" | "radius" | "halfHeight" | "flat" | "flatHalf">;
export const isFlatCore = (shape: Pick<ThingShape, "kind" | "flat" | "flatHalf">): boolean => (shape.kind in FLAT_GRIPS && (FLAT_GRIPS[shape.kind]!.box !== undefined || (shape.flat === true && shape.flatHalf !== undefined))) || isLevelGeneric(shape);
// THE GENERIC PINCH HOLDS A FLAT THING LEVEL, as the stack's own hold does: the fingers lying on its top and the
// thumb closed under it (kit/03-METHOD.md, The hands: "hands.genericGrips with the thing held firmly and nothing
// passing through"). Before this the plate lay under both tips at the pinch point, face to the palm, and the last
// three fingers were tucked to 0.9: MEASURED on the hands' bench, the whole skin of the fingers against each thing's
// own box or round (the table's size of it): the bill 11.16 mm in it, the matchbook 10.63, the print 11.68, the cap
// 2.94, the quarter 2.26, and nothing under any of them.
// Its place in the hand is found, not written: its under face LEVEL_UNDER_Y under the hand's plane (the stack's own
// height), its length turned LEVEL_YAW_DEG from across the hand (the stack's own turn), its middle at each of
// LEVEL_ACROSS_M to the thumb's side and LEVEL_ALONG_M along the fingers, and then the places a millimetre round the
// best of those; of the places at which the open hand is clear of it, THE THUMB'S PAD IS UNDER IT (thumbUnder: the
// middle of the thumb's tip, seen from above, on or inside its edge, and the pad within LEVEL_PAD_M of its under
// face) and the forefinger stops on its top, the one with the most fingers on its top, and of those the one with the
// thumb's tip furthest in from the edge. A finger that never meets it is tucked (PINCH_REST).
// (The search before this asked only that the first point of the thumb's skin to meet the thing be below its under
// face. MEASURED at the places it found: the thumb's tip 2.8 mm (the bill) to 9.2 mm (the quarter) OUTSIDE the edge
// seen from above and 3.9 to 9.1 mm below the face: the thumb touched the under edge from outside and nothing was
// under the thing. The thumb's chain slopes down through the plane of a level sheet, so its skin meets the edge
// first wherever the sheet is put; the pad comes under only at the places where the tip is past the edge when the
// thumb stops, a millimetre or two in, as the banded stack's own hold is: its tip 0.0 mm in, its pad 0.14 mm off.)
// A THING AS WIDE AS IT IS DEEP (a bottle cap, a quarter: the table's discs; the port gives a flat thing its box) is
// held to the round within that box: the thumb's tip on or inside the round, and a finger counted on its top only
// where its skin is within LEVEL_PAD_M of that round (roundOff).
// Not held by its two faces between the pads, as a peanut is: MEASURED by that grip's own search (padSearch) on a cap
// and a quarter, the thumb's skin 2.73 mm at the least in the cap on its way closed, the forefinger's 6.03 mm in the
// quarter; and the matchbook the thumb's 6.27 mm.
/** The flat kinds the generic pinch does not hold level: those with a branch of their own in genericGripMade, and the ranking card (its own row of the register, held by its bottom margin). */
const LEVEL_NOT = new Set(["fan", "card", "chip", "house_card", "ranking_card"]);
/** Is this a flat thing the generic pinch holds level: any flat thing with no grip of its own. */
export const isLevelGeneric = (shape: Pick<ThingShape, "kind" | "flat" | "flatHalf">): boolean => shape.flat === true && shape.flatHalf !== undefined && !LEVEL_NOT.has(shape.kind) && !(shape.kind in FLAT_GRIPS);
const LEVEL_UNDER_Y = [-0.018, -0.021, -0.024, -0.027] as const;
/** How far the skin of one finger at `curl` is from the round within a flat thing's box (its radius by its half height), metres. */
const roundOff = (side: HandSide, finger: number, curl: number, thing: Pose, shape: FlatShape): number => {
  const back = qConj(thing.q);
  let least = Infinity;
  for (const pnt of skinPoints(side, finger, curl, 0)) least = Math.min(least, outsideRound(rot(back, sub(pnt.at, thing.p)), shape.radius, flatBox(shape)[1]) - pnt.skin);
  return least;
};
const LEVEL_YAW_DEG = 25;
const LEVEL_ACROSS_M = Array.from({ length: 31 }, (_, i) => (2 * i - 10) / 1000);
const LEVEL_ALONG_M = Array.from({ length: 37 }, (_, i) => (60 + 2 * i) / 1000);
/** The furthest the thumb's pad may stand off the under face of a thing held level, and a finger's skin off the round within a disc, metres. */
export const LEVEL_PAD_M = 0.0005;
/** The half sizes of a flat thing's box in its own frame. */
export const flatBox = (shape: FlatShape): Vec3 => FLAT_GRIPS[shape.kind]?.box?.half ?? [shape.flatHalf![0], shape.halfHeight, shape.flatHalf![1]];
/** How far the middle of a flat thing's box is over the thing's own middle, along its own up, metres. */
export const flatMidY = (shape: Pick<ThingShape, "kind">): number => FLAT_GRIPS[shape.kind]?.box?.midY ?? 0;
/** How deep the skin of one finger (0 the thumb, 1 to 4), along its whole length, is in a flat thing's box held at `thing` in the hand's frame, metres (0 or less: clear); `where`: the point of the skin nearest it or deepest in it, in the thing's frame. */
const fingerInFlat = (side: HandSide, finger: number, curl: number, thing: Pose, shape: FlatShape): { deep: number; where: Vec3 } => {
  const back = qConj(thing.q);
  const half = flatBox(shape);
  const midY = flatMidY(shape);
  let deep = -Infinity, where: Vec3 = [0, 0, 0];
  for (const pnt of skinPoints(side, finger, curl, 0)) {
    // (in the box's own frame: `where` too)
    const d = rot(back, sub(pnt.at, thing.p));
    d[1] -= midY;
    const in1 = pnt.skin - outsideBox(d, half[0], half[1], half[2]);
    if (in1 > deep) (deep = in1), (where = d);
  }
  return { deep, where };
};
export const fingerDepthInFlat = (side: HandSide, finger: number, curl: number, thing: Pose, shape: FlatShape): number => fingerInFlat(side, finger, curl, thing, shape).deep;
/** How far one finger can close before its skin meets a flat thing's box held at `thing` (read as closeOnPaddedOne reads); 1 for one that never meets it. */
const closeOnFlatOne = (side: HandSide, f: number, thing: Pose, shape: FlatShape): number => {
  for (let i = 0; i <= 50; i++) {
    if (fingerDepthInFlat(side, f, i / 50, thing, shape) <= 1e-9) continue;
    for (let j = Math.max(0, i * 4 - 3); j <= i * 4; j++) if (fingerDepthInFlat(side, f, j / 200, thing, shape) > 1e-9) return Math.max(0, j - 1) / 200;
    return (i * 4) / 200;
  }
  return 1;
};
const closeOnFlat = (side: HandSide, thing: Pose, shape: FlatShape): FiveFingers => [0, 1, 2, 3, 4].map((f) => closeOnFlatOne(side, f, thing, shape)) as FiveFingers;
/**
 * A flat thing held level at `thing` in the hand's frame: the five curls at which each finger's skin meets its box;
 * whether the thumb stops on its under face (`under`); how many of the four fingers stop on its top (`onTop`), and
 * whether the forefinger is one of them (`index`); and whether the open hand is clear of it (`open`).
 */
export const flatHoldAt = (side: HandSide, shape: FlatShape, thing: Pose): { curl: FiveFingers; under: boolean; onTop: number; index: boolean; open: boolean } => {
  const half = flatBox(shape);
  const curl = closeOnFlat(side, thing, shape);
  // which face each finger stops on: the thing's own y at the point of its skin that meets the box first
  const meets = curl.map((c, f) => (c >= 1 ? 0 : fingerInFlat(side, f, Math.min(1, c + 1 / 200), thing, shape).where[1]));
  const under = meets[0]! < -half[1] + 1e-6;
  const onTop = meets.slice(1).filter((y) => y > half[1] - 1e-6).length;
  const open = curl.every((c, f) => fingerDepthInFlat(side, f, 0, thing, shape) <= 1e-9 || c > 0);
  return { curl, under, onTop, index: meets[1]! > half[1] - 1e-6, open };
};
/**
 * WHERE THE THUMB'S TIP IS UNDER A FLAT THING held at `thing` in the hand's frame, the thumb at `curl`: how far the
 * middle of the tip, seen from above, is in from the thing's edge (`inside`; of the round within its box where it is
 * as wide as it is deep; under 0, outside the thing), and how far its pad is below the under face (`off`), metres.
 */
export const thumbUnder = (side: HandSide, curl: number, thing: Pose, shape: FlatShape): { inside: number; off: number } => {
  const half = flatBox(shape);
  const d = rot(qConj(thing.q), sub(thumbChain(side, curl)[3]!, thing.p));
  d[1] -= flatMidY(shape);
  const inside = half[0] === half[2] ? shape.radius - Math.hypot(d[0], d[2]) : Math.min(half[0] - Math.abs(d[0]), half[2] - Math.abs(d[2]));
  return { inside, off: -d[1] - half[1] - HAND.tipRadius };
};
const flats = new Map<string, Grip | null>();
/**
 * THE SEARCH for the generic level hold of a flat thing (isLevelGeneric): the thing's middle in the hand's frame, x to
 * the thumb's side; null where the thumb's pad comes under it and the forefinger onto it at no place of the search.
 */
export const levelSearch = (side: HandSide, shape: FlatShape): Vec3 | null => {
  const half = flatBox(shape);
  const round = half[0] === half[2];
  const q = qAxis([0, 1, 0], (THUMB_SIDE(side) * LEVEL_YAW_DEG * Math.PI) / 180);
  let best: Vec3 | null = null, most = 0, furthest = -Infinity;
  const tryAt = (under: number, across: number, along: number) => {
    const thing: Pose = { p: [THUMB_SIDE(side) * across, under + half[1], -along], q };
    // (the thumb first: most places fail by it)
    const thumb = closeOnFlatOne(side, 0, thing, shape);
    if (thumb >= 1) return;
    const { inside, off } = thumbUnder(side, thumb, thing, shape);
    if (inside < 0 || off > LEVEL_PAD_M) return;
    const at = flatHoldAt(side, shape, thing);
    if (!at.under || !at.index || !at.open) return;
    let onTop = at.onTop;
    if (round) {
      // as wide as it is deep: the fingers that touch the round within its box
      if (roundOff(side, 1, at.curl[1], thing, shape) > LEVEL_PAD_M) return;
      onTop = [1, 2, 3, 4].filter((f) => at.curl[f]! < 1 && roundOff(side, f, at.curl[f]!, thing, shape) <= LEVEL_PAD_M).length;
    }
    // Only the print must be read through the fingers. Keep the index and thumb on opposite faces,
    // then maximise the clear radius around the portrait instead of covering it with all four fingers.
    if (shape.kind === "print") {
      let clear = Infinity;
      for (let f = 1; f <= 4; f++) {
        const curl = at.curl[f]!;
        for (const point of skinPoints(side, f, curl >= 1 ? PINCH_REST : curl, 0)) {
          const d = sub(point.at, thing.p);
          clear = Math.min(clear, Math.hypot(d[0], d[2]) - point.skin);
        }
      }
      if (clear > furthest + 1e-9) (furthest = clear), (best = [across, thing.p[1], thing.p[2]]);
      return;
    }
    if (onTop > most || (onTop === most && inside > furthest + 1e-9)) (most = onTop), (furthest = inside), (best = [across, thing.p[1], thing.p[2]]);
  };
  const acrossGrid = shape.kind === "print" ? Array.from({ length: 33 }, (_, i) => (24 + 2 * i) / 1000) : LEVEL_ACROSS_M;
  const alongGrid = shape.kind === "print" ? Array.from({ length: 37 }, (_, i) => (100 + 2 * i) / 1000) : LEVEL_ALONG_M;
  for (const under of LEVEL_UNDER_Y) for (const across of acrossGrid) for (const along of alongGrid) tryAt(under, across, along);
  if (best) {
    // the places a millimetre round the best of the grid
    const [across, y, z] = best as Vec3;
    for (const dx of [-0.001, 0, 0.001]) for (const dz of [-0.001, 0, 0.001]) if (dx !== 0 || dz !== 0) tryAt(y - half[1], Math.round((across + dx) * 1000) / 1000, Math.round((-z + dz) * 1000) / 1000);
  }
  return best;
};
/**
 * THE PLACES THE SEARCH FINDS for the things at the table's own size (src/scenes/table/kinds.ts), written out so that
 * the game reckons no search on the tick a hand first closes on one (MEASURED in Node: 155 to 314 ms a thing, many
 * ticks of the game). tests/hands.pinch-outline.test.ts holds every row here to the search's own answer for both
 * hands, so a table that changes a size turns that test red. A thing of any other size is searched.
 */
export const LEVEL_FOUND: Readonly<Record<string, { half: Vec3; at: Vec3 }>> = {
  bill: { half: [0.067, 0.00005, 0.0315], at: [0.038, -0.01795, -0.116] },
  print: { half: [0.044, 0.00025, 0.0535], at: [0.061, -0.01775, -0.151] },
  matchbook: { half: [0.02, 0.0025, 0.025], at: [0.032, -0.0155, -0.106] },
  cap: { half: [0.013, 0.003, 0.013], at: [0.044, -0.015, -0.098] },
  quarter: { half: [0.01215, 0.000875, 0.01215], at: [0.043, -0.017125, -0.097] },
};
/** The level hold of a flat thing of FLAT_GRIPS; null where the thumb does not come under it or fewer than three fingers lie on it. Kept once made. */
const flatGripOf = (side: HandSide, shape: FlatShape): Grip | null => {
  if (!isFlatCore(shape)) return null;
  const half = flatBox(shape);
  const key = `${side}|${shape.kind}|${half[0]}|${half[1]}|${half[2]}`;
  const have = flats.get(key);
  if (have !== undefined) return have;
  if (isLevelGeneric(shape)) {
    // the generic level hold: at the place written out for the table's own size of it, or searched
    const found = LEVEL_FOUND[shape.kind];
    const at = found && sameHalf(found.half, half) ? found.at : levelSearch(side, shape);
    let made: Grip | null = null;
    if (at) {
      const thing: Pose = { p: [THUMB_SIDE(side) * at[0], at[1], at[2]], q: qAxis([0, 1, 0], (THUMB_SIDE(side) * LEVEL_YAW_DEG * Math.PI) / 180) };
      const curl = closeOnFlat(side, thing, shape).map((c) => (c >= 1 ? PINCH_REST : c)) as FiveFingers;
      // the thumb's seat: the point of the thing's under face nearest the thumb's tip (of the round within it, where it is as wide as it is deep)
      const d = rot(qConj(thing.q), sub(thumbChain(side, curl[0])[3]!, thing.p));
      const far = Math.hypot(d[0], d[2]);
      const on: Vec3 = half[0] === half[2] && far > shape.radius ? [(d[0] * shape.radius) / far, -half[1], (d[2] * shape.radius) / far] : [d[0], -half[1], d[2]];
      made = { name: "pinch", twoStage: true, thingInHand: thing, curl, pinch: 0, thumbSeat: add(thing.p, rot(thing.q, on)), reach: "over", level: true };
    }
    flats.set(key, made);
    return made;
  }
  const own = FLAT_GRIPS[shape.kind]!;
  const thing: Pose = { p: [THUMB_SIDE(side) * own.at[0], own.at[1], own.at[2]], q: qAxis([0, 1, 0], (THUMB_SIDE(side) * own.yawDeg * Math.PI) / 180) };
  const { curl, under, onTop, open } = flatHoldAt(side, shape, thing);
  let made: Grip | null = null;
  if (under && onTop >= 3 && open) {
    const tip = thumbChain(side, curl[0])[3];
    // the thumb's seat: the point of the thing's under face over the thumb's tip
    made = { name: own.box ? "fist" : "pinch", twoStage: true, thingInHand: thing, curl, pinch: 0, thumbSeat: [tip[0], thing.p[1] + flatMidY(shape) - half[1], tip[2]], reach: "over", core: own.core };
  }
  flats.set(key, made);
  return made;
};
/** Whether a flat thing is held in a level hold of its own (flatGripOf) by this hand. */
export const flatCoreHolds = (side: HandSide, shape: FlatShape): boolean => flatGripOf(side, shape) !== null;
/**
 * The turn a flat thing of FLAT_GRIPS comes to in the hand, given the turn it was taken at and the grip's own (both
 * in the hand's frame): of the four turns at which its box fills the same space as at the grip's, the nearest to the
 * one it was taken at. It is not turned over in the fingers.
 */
export const flatTurnInto = (from: Quat, to: Quat, upKept = false): Quat => {
  let best = to, most = -1;
  for (const same of SAME_TURNS.plate) {
    // (a thing whose box is not about its own middle along its up fills the same space only the same way up)
    if (upKept && rot(same, [0, 1, 0])[1] < 0) continue;
    const q = qMul(to, same);
    const near = Math.abs(q[0] * from[0] + q[1] * from[1] + q[2] * from[2] + q[3] * from[3]);
    if (near > most + 1e-12) (most = near), (best = q);
  }
  return best;
};

/**
 * Where the hand's sources reckon a held thing in the hand: the grip's own place, or for a level hold (takeAt) the
 * place the hand comes to it at as it lies. The thumb is under a thing held level, so the hand that lays it down
 * stays as high over its place as the hand that took it: the thing is let go a thumb's thickness over the place and
 * the table brings it down. MEASURED with the wrist led by the level hold's own place (27.7 mm lower): 5 tests red
 * in tests/hands.bet, hands.keepoff, hands.letgo-named and hands.mouse-table (an ashtray pushed 19.5 mm, the let-go's
 * last stroke off its speed, the empty hand within 10 mm of what stands).
 */
export const carriedAt = (grip: Grip): Vec3 => grip.takeAt ?? grip.thingInHand.p;
const flatTaken = new Map<string, Grip>();
/** Where a flat thing lies in the hand as the pinch takes it from the felt and lays it: its near edge at the pinch point, 0.6 of its radius out past the fingertips. */
// A print turns upright before it rises. Leave its corner a millimetre below the open thumb.
const flatTakeAt = (side: HandSide, shape: Pick<ThingShape, "kind" | "radius">): Vec3 => add(pinchPointLocal(side), [0, shape.kind === "print" ? -0.001 : 0, -shape.radius * 0.6]);
/**
 * THE WAY OF A FLAT THING BETWEEN THE PLACE IT IS TAKEN AT AND ITS LEVEL HOLD. The thumb is under a thing held level
 * and stays on its seat; the thing lies lower in the hand as it is taken and laid (takeAt). Straight up from the one
 * place to the other it would go through the thumb (MEASURED: the thumb 10.92 mm from its seat to let it by, where
 * hands.checks gives 8). So it goes round the thumb: out from under the hand, across the thing's width, until the
 * thumb is clear of all it sweeps as it comes up (`outBy` of the way), up to the hold's height (`upBy`), and in over
 * the thumb. `steps` places of the way are kept with the curls at which each finger's skin meets the thing there.
 */
export const LEVEL_WAY = { outBy: 0.2, upBy: 0.75, steps: 20 } as const;
export type LevelWay = { out: number; at: { p: Vec3; curl: FiveFingers }[] };
const ways = new Map<string, LevelWay>();
export const levelWayOf = (side: HandSide, shape: FlatShape, grip: Grip): LevelWay | null => {
  if (!grip.takeAt || !isFlatCore(shape)) return null;
  const half = flatBox(shape);
  const key = `${side}|${shape.kind}|${half[0]}|${half[1]}|${half[2]}`;
  const have = ways.get(key);
  if (have) return have;
  const low = grip.takeAt, high = grip.thingInHand.p, q = grip.thingInHand.q;
  // all the thing sweeps as it comes up, but for the last half millimetre under the hold (the thumb's skin lies on its under face there)
  const midY = flatMidY(shape);
  const top = high[1] + midY + half[1] - 0.0005, bottom = Math.min(low[1], high[1]) + midY - half[1];
  const swept: FlatShape = { ...shape, halfHeight: Math.max(half[1], (top - bottom) / 2) };
  let out = Infinity, way: Vec3 = [0, 0, 0];
  for (const sign of [-1, 1]) {
    const u = rot(q, [0, 0, sign]);
    for (let d = 0; d <= 0.08 && d < out; d += 0.0005) {
      if (fingerDepthInFlat(side, 0, grip.curl[0], { p: [high[0] + u[0] * d, (top + bottom) / 2, high[2] + u[2] * d], q }, swept) > 1e-9) continue;
      (out = d), (way = u);
      break;
    }
  }
  if (!Number.isFinite(out)) return null;
  const lowOut: Vec3 = [high[0] + way[0] * out, low[1], high[2] + way[2] * out];
  const highOut: Vec3 = [lowOut[0], high[1], lowOut[2]];
  const at: LevelWay["at"] = [];
  for (let i = 0; i <= LEVEL_WAY.steps; i++) {
    const s = i / LEVEL_WAY.steps;
    const p = s < LEVEL_WAY.outBy ? lerp3(low, lowOut, smooth(s / LEVEL_WAY.outBy)) : s < LEVEL_WAY.upBy ? lerp3(lowOut, highOut, smooth((s - LEVEL_WAY.outBy) / (LEVEL_WAY.upBy - LEVEL_WAY.outBy))) : lerp3(highOut, high, smooth((s - LEVEL_WAY.upBy) / (1 - LEVEL_WAY.upBy)));
    const stops = closeOnFlat(side, { p, q }, shape);
    // (the thumb never closes past its seat; a finger closes down onto the thing where it lies lower, and is the hold's own where it does not meet it)
    at.push({ p, curl: grip.curl.map((c, f) => (f === 0 ? Math.min(c, stops[f]!) : stops[f]! >= 1 ? c : stops[f]!)) as FiveFingers });
  }
  const made = { out, at };
  ways.set(key, made);
  return made;
};
/** The thing's place in the hand and the fingers' curls at `s` of the way into a level hold (0 as it is taken, 1 held). */
export const onLevelWay = (way: LevelWay, s: number): { p: Vec3; curl: FiveFingers } => {
  const x = clamp01(s) * LEVEL_WAY.steps, i = Math.min(LEVEL_WAY.steps - 1, Math.floor(x)), k = x - i;
  const a = way.at[i]!, b = way.at[i + 1]!;
  return { p: lerp3(a.p, b.p, k), curl: a.curl.map((c, f) => lerp(c, b.curl[f]!, k)) as FiveFingers };
};
/** The grip of a thing for one hand: its core grip where one is authored, else a generic grip. */
export const gripFor = (side: HandSide, shape: ThingShape): Grip => {
  if (isWrapped(shape)) {
    return wrapGrip(side, shape);
  }
  if (isPadded(shape)) {
    return padGrip(side, shape);
  }
  const flat = flatGripOf(side, shape);
  if (flat) {
    // taken where the hand comes to a flat thing lying on the felt (takeAt), then brought up level under the fingers
    const key = `${side}|${shape.kind}|${shape.radius}|${shape.halfHeight}|${shape.flatHalf?.[0]}|${shape.flatHalf?.[1]}`;
    let taken = flatTaken.get(key);
    if (!taken) {
      // (the keys, the one thing here the whole hand takes: the place under the palm their take was measured from,
      // below, which was the generic fist's before that fist held a thing by its outline: fistOn)
      // (a flat thing in the pinch: the place the generic pinch held it at before it held it level, by its near edge at the pinch point)
      const low: Vec3 = flat.name === "fist" ? add(palmPointLocal(side), [0, -Math.min(shape.radius, 0.04) * 0.55, -0.012]) : flatTakeAt(side, shape);
      // (a thing with an outline of its own for this hold lies straight under its place in the hold as it is taken
      // and laid: the hand that lays it asks the table for the place it will lie at. MEASURED with the keys taken at
      // the generic grip's own place, under the palm, 46 mm from under the hold: the place the mouse's hand asked was
      // 45.8 mm from the pointer's, where tests/hands.mouse-freeplace.test.ts gives 10.
      // And lower than the generic grip has it by `takeLowerM`. MEASURED on the page's night, the keys' disc of
      // 90 mm under the open hand, how far they were pushed before they were held, right and left: at the generic
      // grip's height 5.7 and 12.4 mm, 4 mm lower and 8 mm lower 0.0)
      const own = FLAT_GRIPS[shape.kind]?.box;
      flatTaken.set(key, (taken = { ...flat, takeAt: own ? [flat.thingInHand.p[0], low[1] - own.takeLowerM, flat.thingInHand.p[2]] : low }));
    }
    return taken;
  }
  return genericGripFor(side, shape);
};
/**
 * The generic grip of a thing for one hand (pinch or fist), whatever its kind.
 * KEPT ONCE MADE, as the wrapped grips are (wrapGrip, above). The grip is a function of the hand's side and of the
 * thing's kind, radius, half height, flatness and, for the fan, its count and step: nothing else of the shape is
 * read, and no caller writes to a grip. MEASURED before this (Dec 6, 2026, the mouse's left hand holding a stack at
 * the bound, 600 ticks): 6.9 ms a tick, 60.2% of it in this function, which closed four fingers and the thumb onto
 * the thing again on every call (the carry asks several times a tick). The stand-in is still noted on every call.
 */
const generic = new Map<string, Grip>();
/**
 * A thing of the table that config hands.coreGrips gives a grip of its own, held in a generic grip because that grip
 * is not authored yet: the row of parts/PARTS.json it stands in for is flagged, by the thing's kind (the kinds of
 * src/scenes/table/kinds.ts and the hands' bench). A row leaves this list on the day its core grip is authored and
 * passes hands.checks at every tick (the peanut, the die and the cigar cutter left it with padGrip, above; the banded
 * stack with flatGripOf, above). The lamp's chain is no thing of the table: the room reads a pinch near its handle
 * (src/scenes/room/room.ts) and the hands hold the handle between the pads while the room says a hand has it
 * (chainGripFor, above; system.ts), so its row has no call here.
 */
const flagCoreGripNotAuthored = (_kind: string): void => {
  // (none is left: the single card and the cigar have their own grips since Dec 16, 2026: SINGLE_CARD_PINCH and PAD_GRIPS.cigar)
};
export const genericGripFor = (side: HandSide, shape: ThingShape): Grip => {
  const name = gripNameFor(shape);
  // Each flag is a plain id, one call a row, so that tools/parts.mjs reads every one of them (it reads the id only
  // where it is written out after `standIn(`; the two ids chosen by a test were a call it did not see).
  // (the fist is no stand-in: it holds a thing by its own outline, fistOn; tests/hands.fist-outline.test.ts)
  // (nor the generic pinch: a flat thing level, a small one between the pads, a thick one where it lies: tests/hands.pinch-outline.test.ts)
  flagCoreGripNotAuthored(shape.kind);
  const key = `${side}|${shape.kind}|${shape.radius}|${shape.halfHeight}|${shape.flat}|${shape.count ?? ""}|${shape.step ?? ""}`;
  let made = generic.get(key);
  if (!made) generic.set(key, (made = genericGripMade(side, shape, name)));
  return made;
};
const genericGripMade = (side: HandSide, shape: ThingShape, name: GripName): Grip => {
  if (shape.kind === "extinguisher") return extinguisherGrip(side);
  if (name === "pinch") {
    const t = THUMB_SIDE(side);
    const body = gripBody(shape);
    if (shape.kind === "fan") {
      // Lying flat under a level palm (taken from the felt, carried, laid down): the plate 50 mm below the cards'
      // middles (table-port.ts FAN_PLATE_BELOW_MIDDLES_M), the faces to the palm, so palm down lays the fan face down.
      const held: Vec3 = [t * 0.034, -0.042, -0.092];
      const thumb = 0.46;
      const tip = thumbChain(side, thumb)[3];
      const hold = fanHold(side, shape.count, shape.step), five = fanHold(side, 5, shape.step);
      // the thumb's seat on the top card's face: the tip's own middle, carried the skin's depth along the faces' way into the fan
      const upTip = thumbChain(side, hold.curl[0])[3];
      const upSeat = add(upTip, scale(rot(hold.q, [0, 1, 0]), -HAND.tipRadius));
      return {
        name,
        twoStage: true,
        thingInHand: { p: held, q: qAxis([0, 0, 1], Math.PI) },
        curl: [thumb, 0.26, 0.22, 0.28, 0.9],
        pinch: 0,
        reach: "over",
        core: "card fan",
        fanTurn: (wideFan(shape.step) ? FAN_TURN_WIDE : FAN_TURN)[side],
        thumbSeat: add(tip, scale(norm(sub(held, tip)), HAND.tipRadius)),
        // turned up off the level: the fan stands between the thumb's pad and the fingers (FAN_HOLD)
        // (`fiveInHand`: where the plate of a fan of five of the same rows is, by which the hand is placed in the room)
        up: { thingInHand: { p: hold.p, q: hold.q }, curl: hold.curl, thumbSeat: upSeat, fiveInHand: { p: five.p, q: five.q } },
      };
    }
    if (shape.kind === "card") {
      // THE SINGLE CARD BETWEEN THE PADS (the lead's B8045: "individual playing card ... must have real pick/use/release
      // gestures"). The card's near end between the thumb's pad, on its face, and the pads of the index and the
      // middle finger, on its back; kept within 20 mm of pinchPointLocal so the pull from the fan reaches within
      // grabReachM. The place is the one it had; the curls are SINGLE_CARD_PINCH's, fit on the clay. The ring and
      // the little finger take no part in it: CARD_LOOSE.
      const held: Vec3 = [t * SINGLE_CARD_PINCH.at[0], SINGLE_CARD_PINCH.at[1], SINGLE_CARD_PINCH.at[2]];
      const [thumb, index, middle] = SINGLE_CARD_PINCH.curl;
      const tip = thumbChain(side, thumb)[3];
      return {
        name,
        twoStage: true,
        core: "single card",
        thingInHand: { p: held, q: qAxis([0, 0, 1], Math.PI) },
        curl: [thumb, index, middle, CARD_LOOSE[side].held, CARD_LOOSE[side].held],
        pinch: 0,
        reach: "over",
        thumbSeat: add(tip, scale(norm(sub(held, tip)), HAND.tipRadius)),
      };
    }
    if (shape.kind === "chip") {
      // Poker chip pinched cleanly face-to-face between opposing thumb and index pads,
      // extending palmar-outward (-y/-z) so all phalanges j0..j3 stay clear with zero interpenetration.
      const thumb = 0.46;
      const index = 0.52;
      const thTip = thumbChain(side, thumb)[3];
      const ixTip = fingerChain(side, 1, index)[3];
      const axis = norm(sub(ixTip, thTip));
      const mid = scale(add(thTip, ixTip), 0.5);
      const want: Vec3 = [0, -1, -0.4];
      const inPlaneOut = norm(sub(want, scale(axis, dot(want, axis))));
      const held = add(mid, scale(inPlaneOut, body.radius * 0.55));
      return {
        name,
        twoStage: true,
        thingInHand: { p: held, q: qFromUp(axis) },
        curl: [thumb, index, 0.9, 0.9, 0.9],
        pinch: 0,
        reach: "over",
        thumbSeat: add(thTip, scale(axis, HAND.tipRadius)),
      };
    }
    const read = READ_CARD_HOLDS[shape.kind];
    if (read) {
      // A CARD THAT IS READ, IN ITS OWN GRIP (the lead's B1347, 4; the shop's finding of the middle finger through
      // the card; B8224). It stands in the hand by its near edge: thumb on its face, the four fingers on its back.
      const own = read.hold;
      const q: Quat = qMul(qAxis([1, 0, 0], (-own.tiltDeg * Math.PI) / 180), qAxis([0, 0, 1], Math.PI));
      const held = add(own.edge, rot(q, [0, 0, -own.halfLongM]));
      const tip = thumbChain(side, own.curl[0])[3];
      const face = rot(q, [0, 1, 0]);
      return {
        name,
        twoStage: true,
        thingInHand: { p: held, q },
        curl: own.curl,
        pinch: 0,
        reach: "over",
        core: read.core,
        // the thumb's seat: the point of the card's face under the thumb's tip
        thumbSeat: sub(tip, scale(face, dot(sub(tip, held), face))),
      };
    }
    if (isLevelGeneric(shape)) {
      // a flat thing: held level, the fingers on its top and the thumb under it (flatGripOf); taken and laid where the pinch came to it before (flatTakeAt)
      const flat = flatGripOf(side, shape);
      if (flat) return { ...flat, takeAt: flatTakeAt(side, shape) };
    }
    if (isPinchOutlined(shape)) {
      // a thing that is not flat: on its own outline, at the pinch's own turn (pinchOn); it is in its place by half
      // the blend and the fingers close on it where it then is, as a plate between the pads (PLATE_IN_BY)
      const on = pinchOn(side, shape);
      return { name, twoStage: false, thingInHand: on.thingInHand, curl: on.curl, pinch: 0, reach: "over", thumbSeat: on.thumbSeat, thingInBy: PLATE_IN_BY };
    }
    const centre = pinchPointLocal(side);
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
      reach: "over",
      thumbSeat: add(tip, scale(norm(sub(held, tip)), HAND.tipRadius)),
    };
  }
  // The whole hand: on the thing's own outline (fistOn). The engine holds the thing at the turn it was taken at and
  // reckons its place for that turn (system.ts); this is its place as it stands on the table under a hand come to it
  // from above, which is where the hands that reach for it and lay it take it to be. MEASURED with the place of a
  // thing upright in the hand here: the hairspray came to rest 4.6 mm from where the made-up player laid it, the
  // clippers 3.1, the tonic 2.5 (held 17 mm lower in a hand 0.15 radians off the level than this said).
  const on = fistOn(side, shape, FIST_REACH_Q);
  return { name, twoStage: false, thingInHand: { p: on.thingInHand.p, q: [0, 0, 0, 1] }, curl: on.curl, pinch: 0, reach: "over", thumbSeat: on.thumbSeat };
};
