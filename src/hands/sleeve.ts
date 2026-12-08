// THE SLEEVE'S LINE. A clay hand's sleeve is cloth round a forearm the game does not draw: it starts in the cuff at
// the wrist and ends SLEEVE.endM up the arm in a flat cap. Left to run straight on from the hand, that cap comes into
// the player's view whenever he reaches across the table (ruling B417, 2a: "the right sleeve ends in a closed stump
// inside the frame"). Here the sleeve is aimed from the wrist at the place the player's elbow is (by his seat; lifted
// out to the side when he reads his watch: elbowFor), so its end lies outside his view at rest, holding, at the
// farthest knock and with the watch raised (tests/hands.sleeve-end.test.ts).
// No three.js: plain numbers, the hand's own frame (wrist 0, fingers at minus z, the arm at plus z).
import { config, type ShowcaseConfig } from "../core/config";
import type { HandSide, Pose, Quat, Vec3 } from "../core/world";
import { cross, dot, len, norm, qAxis, qConj, rot, sub } from "./math";
import { BOUND, ELBOW_FLOOR_TRIAL, REACH, boundLean, shoulderPull } from "./reach";

export const SLEEVE = {
  /** From the wrist to the sleeve's end cap, metres (pipeline/blender/hands/build_hands.py, SLEEVE_FAR_END_M). */
  endM: 0.52,
  /** The end cap's half width and half depth with its folds, metres (the same file's last ring). */
  endHalfWideM: 0.064,
  endHalfDeepM: 0.05,
  /** The elbow by the seat: out from the middle, above the felt, behind the table's rim, metres. */
  elbowOutM: 0.3,
  elbowAboveFeltM: 0.1,
  elbowBehindRimM: 0.35,
  /** The arm the elbow's circle is reckoned with, metres: shoulder to elbow, elbow to wrist. */
  upperArmM: 0.3,
  forearmM: 0.26,
  /** A living wrist bends 20 to 30 degrees sideways (B440 3): the most the played poses may leave it bent, radians (25 degrees; the tests hold them to it). */
  sideBarRad: (25 * Math.PI) / 180,
  /** Over the last of the arm's reach, metres, the elbow goes over to the seat's (past the reach the two bones have no place for it). */
  reachFadeM: 0.06,
  /**
   * Where on its circle the elbow is: the place the hand's own line asks for (where the wrist bends least in all),
   * with the elbow's own weight hanging it straight down. The hand's asking counts as its strength (0 to about 1:
   * nothing when the hand lies along the line from the shoulder, where every place bends the wrist alike) raised
   * to handLead, the weight as elbowHang. Measured over every tick of four nights (tests/hands.arm.test.ts): the
   * higher the lead and the heavier the weight, the less the sleeve swings in one tick as a hand turns over; the
   * lighter the weight, the less the wrist is left bent holding the fan. 4 and 0.1 keep the fan's sideways bend
   * under 20 degrees both ways up.
   */
  handLead: 4,
  elbowHang: 0.1,
  /**
   * The sleeve ends at the elbow and the upper-arm piece runs on from there toward the shoulder (ruling B732, 3): the
   * built sleeve past forearmM from the wrist is that piece. Over this far each side of the elbow, metres, the cloth
   * passes from the forearm's line to the upper arm's, by way of a ring that stands at half the turn.
   */
  elbowBlendM: 0.05,
  /**
   * No cut end of an arm may be seen (ruling B823). Over its last thinM toward the end cap, metres, the cloth thins
   * out to nothing: by a fixed pattern of 4 by 4 picture points more and more of them are left undrawn, and at the
   * cap all of them. No blending, so nothing to sort, and no draw added. What a turned head brings into its
   * picture is cloth that gives out, with no edge and no cap.
   */
  thinM: 0.1,
  /**
   * Past the arm's reach the sleeve does not end in mid air (the lead's B3845, 2). The player's shoulder stays by his
   * seat, so a wrist farther from it than the two bones' length has no arm behind it: the straight sleeve's piece
   * above the elbow is drawn longer, so that the whole cloth (up to where it begins to thin) ends as far from the
   * wrist as it is built (endM - thinM) and the wrist's way past the reach, and farShortM short of the shoulder's
   * distance once the wrist is farBlendM past the reach, by a smooth step between. Measured Dec 8, 2026: the
   * straight sleeve's line leaves the seat's picture 0.64 m from the wrist at the farthest reach of hand.whole on
   * seed 1987 (the wrist 0.849 m from the shoulder) and 1.18 m at the crown's press (1.373 m); the whole cloth ends
   * 0.809 and 1.333 m from the wrist by this rule.
   */
  farShortM: 0.04,
  farBlendM: 0.2,
  /**
   * A TRIAL (the lead's B3882, 1): where the piece above the elbow is drawn longer, the cloth's picture is laid again
   * along it at the rate it is built with, in place of one picture pulled long. Only for a material named here: its
   * pictures tile (the film tier's denim, 1024 px square, the sleeve laid over it from edge to edge). The rough
   * tier's one sheet holds the sleeve as an island beside the hand's skin and is not named: a place moved along it
   * leaves the island.
   */
  weaveAgain: /denim/i,
  /**
   * The drawn sleeve does not jump (ruling B866, 1). The solved elbow can swing far in one tick as a hand turns over
   * (31.0 degrees at the most over four nights, the right sleeve at a look after a show), so the right sleeve is
   * drawn on the mean of the solved lines of this tick and the easeTicks - 1 before it (FrameInfo.wristsBefore, which
   * a capture reads from the take and the page keeps in live play). The world's state has no part in it: the same
   * frame is drawn whether the night was stepped all the way or only from easeTicks ticks before. Measured over
   * every tick of the four nights by window (tests/hands.arm.test.ts holds 15 degrees): 1 tick 31.0, 4 ticks 17.7,
   * 5 ticks 16.8, 6 ticks 16.1, 8 ticks 13.7 degrees. The left sleeve is drawn on its solved line as before (8.0
   * degrees at the most), so the watch's seat on it (watch-seat.ts) is where the words' watch reckons it.
   */
  easeTicks: 8,
  easedSides: ["right"] as readonly HandSide[],
  /**
   * The most the wrist bends as drawn, degrees: the drawn sleeve's line off the hand's own (ruling B904, 1). The
   * solved line reaches 70.7 over four nights; the eased line alone reached 83.3. Held on every tick by bringing the
   * eased line toward the solved one (sleeveAimDrawn).
   */
  wristBendMostDeg: 75,
  /** The elbow is never nearer the height of the eyes than this (the ruling's 0.20 m and 5 mm), nor nearer the middle of the table than elbowOwnSideM, metres (ruling B650, 2). */
  elbowBelowEyesM: 0.205,
  /**
   * A TRIAL (the lead's B3801 (1), narrowed by B3845 (1)). The floor above stands as written for every wrist up to
   * elbowFloorToM over the floor of the room: the highest wrist of hand.whole on seeds 1987, 2, 5 and 9 (MEASURED
   * 1.0680 m: seed 2, the right wrist, step 6379) and a margin of 0.032 m, so the ordinary night does not move. From
   * elbowAsideFromM up the elbow may stand as high as the wrist's own height less elbowUnderWristM (a palm laid on a
   * man's head). Between the two the top goes smoothly from the one to the other (elbowTop).
   */
  elbowFloorToM: 1.1,
  elbowAsideFromM: 1.24,
  elbowUnderWristM: 0.005,
  elbowOwnSideM: 0.02,
} as const;

/**
 * THE CUFF (rulings B561 and B732, 4). The built file's lip dips back up the arm over the watch (20 mm at the back
 * of the arm), so the watch showed at rest. As a hand is made ready (clay-pose.ts) the cloth is drawn forward there
 * to one level round the arm, and the band with its button is given a bone of its own, which rides back up the
 * forearm when the watch is turned to the eyes (watch-seat.ts, cuffRide) and at no other time.
 */
export const CUFF = {
  /** Where the lip stands at the back of the arm once drawn forward, metres up the arm from the wrist. */
  lipRestM: -0.003,
  /** The built lip at the sides of the arm, which stays: a lip farther up the arm than this is drawn forward. */
  lipSideM: 0,
  /** The band that rides whole, from the wrist up the arm, and the cloth behind it that gathers as it rides, metres. */
  bandM: 0.045,
  blendM: 0.07,
  /**
   * The cuff's button on the cloth as drawn (clay-pose.ts, seatCuffButton): its underside lies this far under the
   * cloth's face, metres; the face is the cloth within buttonFaceM of its highest point under the button, read
   * within buttonReach of the button's own half width.
   */
  buttonSinkM: 0.0005,
  buttonFaceM: 0.003,
  buttonReach: 1.25,
  /** How far the band rides back with the watch turned full to the eyes, metres. */
  rideM: 0.036,
  /** The watch's face to the eyes (the cosine between its way out and the line to them): no ride below, full ride above. */
  facing: [0.84, 0.94],
  /** The watch's distance from the eyes, metres: no ride beyond the first, full ride inside the second. */
  nearM: [0.5, 0.41],
} as const;

/** Where the player's elbow is taken to be, in the room. */
export const elbowOf = (side: HandSide, c: ShowcaseConfig = config): Vec3 => [
  (side === "left" ? -1 : 1) * SLEEVE.elbowOutM,
  c.seat.tableHeightM + SLEEVE.elbowAboveFeltM,
  c.seat.tableDiameterM / 2 + SLEEVE.elbowBehindRimM,
];

/** Where the player's shoulder is taken to be, in the room (the place `poses.ts` reaches from). */
export const shoulderOf = (side: HandSide, c: ShowcaseConfig = config): Vec3 => [(side === "left" ? -1 : 1) * 0.2, c.seat.tableHeightM + 0.3, c.seat.tableDiameterM / 2 + 0.3];

/** The sleeve running straight on from the hand (a studio picture of a hand alone asks for it by name). */
/** A man's head as it is drawn, for the sleeve to go round: a ball, or an ellipsoid where it carries `q` and `half` (as ./port.ts has a head's solid). */
export interface SleeveHead {
  c: Readonly<Vec3>;
  r: number;
  q?: Readonly<Quat> | undefined;
  half?: Readonly<Vec3> | undefined;
}
/**
 * A wrist as the arm is reckoned for it. `lean`: how far the player's head stands from its place over the seat on
 * that tick (src/hands/built.ts gives it; read on the flag of ./reach.ts only; left out, none). `heads`: the men's
 * heads as they are drawn on that tick (src/hands/built.ts gives them; left out, none): the sleeve's line is turned
 * clear of them (clearOfHeads).
 */
export type ArmPose = Pose & { lean?: Vec3; heads?: readonly SleeveHead[] | undefined };
const NO_LEAN: Vec3 = [0, 0, 0];
const leanOf = (wrist: ArmPose): Vec3 => (REACH.on && wrist.lean && wrist.lean.length === 3 && wrist.lean.every(Number.isFinite) ? wrist.lean : NO_LEAN);

/**
 * Where the shoulder is for a wrist: its set offset from the head (over the seat, shoulderOf, and gone with the
 * head's lean), and drawn toward a hand that is farther off than the arm goes, so the hand is never held back
 * (./reach.ts; off its flag this is shoulderOf).
 */
export const shoulderFor = (side: HandSide, wrist: ArmPose, c: ShowcaseConfig = config): Vec3 => {
  const S = shoulderOf(side, c);
  const lean = leanOf(wrist);
  const at: Vec3 = [S[0] + lean[0], S[1] + lean[1], S[2] + lean[2]];
  // the shoulder's own lean toward a wrist past the two bones (ruling B1319, 2 a), on its flag and apart from the reach
  const by = REACH.on || !BOUND.on ? shoulderPull(at, wrist.p) : boundLean(at, wrist.p);
  return [at[0] + by[0], at[1] + by[1], at[2] + by[2]];
};

/**
 * THE MOST HEIGHT THE ELBOW MAY HAVE FOR A WRIST, metres over the floor of the room. The elbow's floor under the eyes
 * (SLEEVE.elbowBelowEyesM, ruling B650 (2)) for a wrist at or below SLEEVE.elbowFloorToM. A TRIAL (the lead's B3801
 * (1) and B3845 (1), on its own branch): from SLEEVE.elbowAsideFromM up the floor is set aside and the elbow is held
 * under the wrist's own height instead, by SLEEVE.elbowUnderWristM; between the two heights the top goes from the one
 * to the other by a smoothstep on the wrist's height, so it neither steps nor kinks as the wrist rises. The two
 * heights are the room's, not the leaned eyes': the night's wrists were measured in the room. (And the older trial's
 * flag, off unless asked, sets the floor aside everywhere: ./reach.ts, ELBOW_FLOOR_TRIAL.)
 */
const elbowTop = (wrist: ArmPose, c: ShowcaseConfig): number => {
  const eyes = c.seat.eyeHeightM + leanOf(wrist)[1];
  if (ELBOW_FLOOR_TRIAL.off) return eyes + 9;
  const floor = eyes - SLEEVE.elbowBelowEyesM;
  const u = Math.max(0, Math.min(1, (wrist.p[1] - SLEEVE.elbowFloorToM) / (SLEEVE.elbowAsideFromM - SLEEVE.elbowFloorToM)));
  if (!(u > 0)) return floor;
  const k = u * u * (3 - 2 * u);
  return floor * (1 - k) + (wrist.p[1] - SLEEVE.elbowUnderWristM) * k;
};

export const SLEEVE_STRAIGHT: Pose = { p: [0, 0, 0], q: [0, 0, 0, 1] };

/** How far a forearm's line, in the hand's own frame, stands out of the plane the wrist bends palm-ward and back in: the wrist's sideways bend, radians, signed. */
export const sidewaysBend = (armInHand: Vec3): number => Math.asin(Math.max(-1, Math.min(1, armInHand[0])));

const smooth = (x: number): number => {
  const t = Math.max(0, Math.min(1, x));
  return t * t * (3 - 2 * t);
};
const turnBetween = (a: number, b: number): number => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));

/**
 * THE ELBOW FOR A WRIST: A TWO-BONE SOLVE FROM A SHOULDER FIXED TO THE SEAT (ruling B650, 2). The shoulder is
 * shoulderOf (0.20 m beside the middle, 0.16 m below the eyes, level with them fore and aft); the upper arm is
 * SLEEVE.upperArmM long and the forearm SLEEVE.forearmM. With the wrist inside the arm's reach the elbow is on the
 * arm's own circle (every place an elbow can be with the shoulder and the wrist where they are): at the place where
 * the wrist bends least in all, hung toward straight down by the elbow's own weight (SLEEVE.handLead and
 * SLEEVE.elbowHang); and never nearer the height of the eyes than SLEEVE.elbowBelowEyesM nor over the middle of the
 * table. Round the circle each of these is one plain wave, so the place is reckoned outright, not searched for.
 * With the wrist past the arm's reach the two bones have no place for the elbow (the player leans to reach): there
 * the forearm runs toward the elbow by the seat (elbowOf), the elbow a forearm's length up that line, and over the
 * last SLEEVE.reachFadeM of the reach the elbow goes over from the circle to it, so the sleeve does not jump.
 * Last, an elbow that still stands too high or over the middle (a hand held above the head) is brought down and to its own side with the forearm kept its length. The
 * hand's own line is never carried on.
 * `swivel` is how far round the circle the place is from hanging straight down below the arm's line, radians, out
 * from the body positive (null: past the reach); `lifted` is 1 on the circle, 0 by the seat; `side` the sideways
 * bend the place leaves, radians.
 */
export const elbowFor = (side: HandSide, wrist: ArmPose, c: ShowcaseConfig = config): { elbow: Vec3; swivel: number | null; lifted: number; side: number } => {
  const lean = leanOf(wrist);
  const seat0 = elbowOf(side, c);
  const seat: Vec3 = [seat0[0] + lean[0], seat0[1] + lean[1], seat0[2] + lean[2]];
  const sx = side === "left" ? -1 : 1;
  const handX = rot(wrist.q, [1, 0, 0]);
  const handZ = rot(wrist.q, [0, 0, 1]);
  const sideOf = (e: Vec3): number => Math.abs(Math.asin(Math.max(-1, Math.min(1, dot(handX, norm(sub(e, wrist.p)))))));
  const S = shoulderFor(side, wrist, c);
  const U = SLEEVE.upperArmM;
  const F = SLEEVE.forearmM;
  const top = elbowTop(wrist, c);
  /** Down and to its own side, the forearm kept its length. */
  const held = (e: Vec3): Vec3 => {
    const v = sub(e, wrist.p);
    const overTop = wrist.p[1] + v[1] > top;
    const overMiddle = (wrist.p[0] + v[0]) * sx < SLEEVE.elbowOwnSideM;
    if (!overTop && !overMiddle) return e;
    const fore = v[2] < 0 ? -1 : 1;
    let x = v[0];
    let y = v[1];
    if (overMiddle) {
      x = Math.max(-F, Math.min(F, sx * SLEEVE.elbowOwnSideM - wrist.p[0]));
      const rest = Math.hypot(v[1], v[2]);
      y = rest > 1e-9 ? (v[1] / rest) * Math.sqrt(Math.max(0, F * F - x * x)) : 0;
    }
    if (wrist.p[1] + y > top) {
      y = Math.max(-F, top - wrist.p[1]);
      if (!overMiddle) {
        // the height first, the rest shared as it was; then its own side
        const flat = Math.hypot(v[0], v[2]);
        x = flat > 1e-9 ? (v[0] / flat) * Math.sqrt(Math.max(0, F * F - y * y)) : 0;
        if ((wrist.p[0] + x) * sx < SLEEVE.elbowOwnSideM) x = Math.max(-F, Math.min(F, sx * SLEEVE.elbowOwnSideM - wrist.p[0]));
      }
      const room = Math.sqrt(Math.max(0, F * F - y * y));
      x = Math.max(-room, Math.min(room, x));
    }
    const z = fore * Math.sqrt(Math.max(0, F * F - x * x - y * y));
    return [wrist.p[0] + x, wrist.p[1] + y, wrist.p[2] + z];
  };
  /** A forearm's length from the wrist along the line to a place. */
  const toward = (e: Vec3): Vec3 => add3(wrist.p, norm(sub(e, wrist.p)), F);
  const off = (e: Vec3) => {
    const elbow = held(toward(e));
    return { elbow, swivel: null, lifted: 0, side: sideOf(elbow) };
  };
  const sw = sub(wrist.p, S);
  const d = len(sw);
  if (!(d > 1e-6)) return off(seat);
  const n = norm(sw);
  // past the arm's reach the two bones have no place for the elbow: the player leans, and the forearm runs to the
  // elbow by the seat
  if (d >= U + F) return off(seat);
  // nearer than the two bones can fold: toward the seat's elbow
  if (d <= Math.abs(U - F)) return off(seat);
  const a = (U * U - F * F + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, U * U - a * a));
  const C: Vec3 = [S[0] + n[0] * a, S[1] + n[1] * a, S[2] + n[2] * a];
  const downRaw: Vec3 = [n[0] * n[1], n[1] * n[1] - 1, n[2] * n[1]]; // straight down, laid square to the arm's line
  // the arm's line straight up or down: any line square to it, the one toward the seat's elbow
  const down = len(downRaw) < 1e-6 ? norm(sub(sub(seat, C), [n[0] * dot(sub(seat, C), n), n[1] * dot(sub(seat, C), n), n[2] * dot(sub(seat, C), n)])) : norm(downRaw);
  let out = cross(n, down);
  if (out[0] * sx < 0) out = [-out[0], -out[1], -out[2]]; // positive swivel lifts the elbow out from the body
  const onCircle = (phi: number): Vec3 => {
    const co = Math.cos(phi) * h;
    const si = Math.sin(phi) * h;
    return [C[0] + down[0] * co + out[0] * si, C[1] + down[1] * co + out[1] * si, C[2] + down[2] * co + out[2] * si];
  };
  // round the circle a line's share of the elbow's place is one plain wave: mid + swing * cos(phi - at)
  const wave = (line: Vec3, from: Vec3, by: number) => {
    const dd = (dot(line, down) * h) / by;
    const dout = (dot(line, out) * h) / by;
    return { mid: dot(line, sub(C, from)) / by, swing: Math.hypot(dd, dout), at: Math.atan2(dout, dd) };
  };
  type Wave = ReturnType<typeof wave>;
  const valueOf = (w: Wave, phi: number): number => w.mid + w.swing * Math.cos(phi - w.at);
  const neg = (w: Wave): Wave => ({ mid: -w.mid, swing: w.swing, at: w.at + Math.PI });
  // WHERE ON THE CIRCLE. Two pulls, each one plain wave round the circle, so their sum is one wave with one best
  // place (a rule with edges, such as "no more than 20 degrees sideways", has two places as good as each other for
  // some hands, and the elbow would jump between them):
  //   - the hand's own line: the place where the wrist bends least in all (the cosine of the whole bend), counted
  //     as its strength raised to SLEEVE.handLead, so it leads where it names a place and gives way where it does not,
  //   - the elbow's own weight: straight down, counted as SLEEVE.elbowHang.
  const whole = wave(handZ, wrist.p, F);
  const hw = Math.pow(whole.swing, SLEEVE.handLead);
  const vDown = hw * Math.cos(whole.at) + SLEEVE.elbowHang;
  const vOut = hw * Math.sin(whole.at);
  const start = Math.hypot(vDown, vOut) > 1e-9 ? Math.atan2(vOut, vDown) : 0;
  // never given up: the elbow below the eyes and on its own side. The nearest place inside both is `start` itself
  // or a rule's edge; where no place is inside both, the least over is at an edge or at a wave's lowest.
  const rules: { w: Wave; limit: number }[] = [
    { w: wave([0, 1, 0], [0, 0, 0], 1), limit: top },
    { w: neg(wave([sx, 0, 0], [0, 0, 0], 1)), limit: -SLEEVE.elbowOwnSideM },
  ];
  const EPS = 1e-9;
  const score = (phi: number): [number, number] => {
    let over = 0;
    for (const r of rules) over += Math.max(0, valueOf(r.w, phi) - r.limit);
    return [over, turnBetween(phi, start)];
  };
  let phi = start;
  let best = score(start);
  if (best[0] > EPS) {
    const tries: number[] = [];
    for (const r of rules) {
      tries.push(r.w.at + Math.PI);
      const co = r.w.swing > 1e-12 ? (r.limit - r.w.mid) / r.w.swing : 2;
      // a hair inside the edge, so the place counts as inside
      if (Math.abs(co) <= 1) tries.push(r.w.at + Math.acos(co) + 1e-7, r.w.at - Math.acos(co) - 1e-7);
    }
    for (const t of tries) {
      const got = score(t);
      if (got[0] < best[0] - EPS || (got[0] <= best[0] + EPS && got[1] < best[1] - EPS)) {
        phi = t;
        best = got;
      }
    }
  }
  phi = Math.atan2(Math.sin(phi), Math.cos(phi));
  const ring = best[0] > EPS ? held(onCircle(phi)) : onCircle(phi);
  // over the last of the arm's reach the elbow goes over to the seat's, so the sleeve does not jump as the arm straightens
  // (with the shoulder drawn toward the hand, ./reach.ts, the wrist is never past the reach: the elbow stays on its circle)
  const lifted = REACH.on ? 1 : smooth((U + F - d) / SLEEVE.reachFadeM);
  if (lifted >= 1) return { elbow: ring, swivel: phi, lifted, side: sideOf(ring) };
  const by = held(toward(seat));
  const elbow = held(toward([by[0] + (ring[0] - by[0]) * lifted, by[1] + (ring[1] - by[1]) * lifted, by[2] + (ring[2] - by[2]) * lifted]));
  return { elbow, swivel: phi, lifted, side: sideOf(elbow) };
};
const add3 = (p: Vec3, line: Vec3, by: number): Vec3 => [p[0] + line[0] * by, p[1] + line[1] * by, p[2] + line[2] * by];

/**
 * The forearm in the hand's own frame (what `poseClayHand` takes as `forearm`) that points the sleeve from the wrist at
 * the elbow (elbowFor). The turn is the shortest one from the hand's own line, so the sleeve does not twist about
 * itself. It is the whole turn, whatever its size: the sleeve runs to the elbow and never on from the hand
 * (ruling B650, 2).
 */
export const sleeveAim = (side: HandSide, wrist: ArmPose, c: ShowcaseConfig = config): Pose => {
  if (!wrist.p.every(Number.isFinite) || !wrist.q.every(Number.isFinite)) return SLEEVE_STRAIGHT;
  const toElbow = sub(elbowFor(side, wrist, c).elbow, wrist.p);
  return aimAlong(wrist, wrist.heads && wrist.heads.length > 0 && toElbow.every(Number.isFinite) && len(toElbow) >= 1e-6 ? clearOfHeads(wrist, norm(toElbow), shoulderFor(side, wrist, c)) : toElbow);
};

/** The solved sleeve's line in the room for one wrist: from the wrist toward the elbow, one long, turned clear of the men's heads the wrist carries; null where there is none. */
const sleeveLine = (side: HandSide, wrist: ArmPose, c: ShowcaseConfig): Vec3 | null => {
  if (!wrist?.p?.every?.(Number.isFinite) || !wrist?.q?.every?.(Number.isFinite)) return null;
  const toElbow = sub(elbowFor(side, wrist, c).elbow, wrist.p);
  return toElbow.every(Number.isFinite) && len(toElbow) >= 1e-6 ? clearOfHeads(wrist, norm(toElbow), shoulderFor(side, wrist, c)) : null;
};

/**
 * THE SLEEVE GOES ROUND A MAN'S HEAD (the lead's B3173, 3 and B3194, 2). The elbow is reckoned from the wrist and the
 * player's seat alone (elbowFor), so with the hand past a man's head the sleeve was drawn through it: straight down
 * through his crown where the elbow is kept below the player's eyes, through his face on the plain line to the seat.
 * Where the wrist carries the men's heads as drawn (ArmPose.heads), the line is turned about the wrist by the least
 * angle that clears them: first toward the line's own side of the head (with a quarter's share of the way to the
 * player's shoulder, which alone decides where the sleeve points at the head's middle), then on to straight away from the head's
 * middle. The line is asked from CLEAR.fromM up the arm to the sleeve's end cap (SLEEVE.endM: past the arm's reach
 * the upper piece runs straight on, armAim), a point each CLEAR.stepM, with a margin that grows from nothing at the
 * wrist to the end cap's half width (SLEEVE.endHalfWideM) a forearm up: a hand that lies on a head keeps its cuff
 * on it. Nothing of the world is read or moved: the hand stays where the hands' step put it. With no heads given the
 * line is returned as it came.
 */
export const CLEAR = { fromM: 0.04, stepM: 0.02 } as const;
const inHead = (h: SleeveHead, at: Vec3, margin: number): boolean => {
  const d = sub(at, h.c as Vec3);
  if (h.q && h.half) {
    const l = rot(qConj(h.q as Quat), d);
    return Math.hypot(l[0] / (h.half[0] + margin), l[1] / (h.half[1] + margin), l[2] / (h.half[2] + margin)) < 1;
  }
  return Math.hypot(d[0], d[1], d[2]) < h.r + margin;
};
export const clearOfHeads = (wrist: ArmPose, line: Vec3, shoulder?: Vec3): Vec3 => {
  const heads = wrist.heads;
  if (!heads || heads.length === 0 || !line.every(Number.isFinite)) return line;
  /** The first head the sleeve along `d` goes into, or -1. */
  const hit = (d: Vec3): number => {
    for (let t = CLEAR.fromM; t <= SLEEVE.endM + 1e-9; t += CLEAR.stepM) {
      const margin = SLEEVE.endHalfWideM * Math.min(1, t / SLEEVE.forearmM);
      const at = add3(wrist.p, d, t);
      for (let i = 0; i < heads.length; i++) if (inHead(heads[i]!, at, margin)) return i;
    }
    return -1;
  };
  const first = hit(line);
  if (first < 0) return line;
  const toHead = sub(heads[first]!.c as Vec3, wrist.p);
  if (len(toHead) < 1e-6) return line;
  const m = norm(toHead);
  const square = (v: Vec3): Vec3 => {
    const along = dot(v, m);
    return [v[0] - m[0] * along, v[1] - m[1] * along, v[2] - m[2] * along];
  };
  const own = square(line);
  const home = square(shoulder ? norm(sub(shoulder, wrist.p)) : rot(wrist.q, [0, 0, 1]));
  let side: Vec3 = [own[0] + home[0] * 0.25, own[1] + home[1] * 0.25, own[2] + home[2] * 0.25];
  if (len(side) < 1e-6) side = square([0, 1, 0]);
  if (len(side) < 1e-6) side = square([1, 0, 0]);
  side = norm(side);
  const away: Vec3 = [-m[0], -m[1], -m[2]];
  const arcTo = (a: Vec3, b: Vec3, t: number): Vec3 => {
    const arc = Math.acos(Math.max(-1, Math.min(1, dot(a, b))));
    if (arc < 1e-6) return b;
    const x = Math.sin((1 - t) * arc);
    const y = Math.sin(t * arc);
    return norm([a[0] * x + b[0] * y, a[1] * x + b[1] * y, a[2] * x + b[2] * y]);
  };
  // the way round: from the line to the side (0 to 1), then from the side to straight away (1 to 2)
  const at = (u: number): Vec3 => (u <= 1 ? arcTo(line, side, u) : arcTo(side, away, u - 1));
  if (hit(at(2)) >= 0) return at(2); // the wrist itself is in a head: straight out of it
  let inside = 0;
  let clear = 2;
  for (let i = 0; i < 30; i++) {
    const u = (inside + clear) / 2;
    if (hit(at(u)) >= 0) inside = u;
    else clear = u;
  }
  return at(clear);
};

/**
 * The forearm the sleeve is DRAWN with (SLEEVE.easeTicks): for an eased side, aimed along the mean of the solved
 * lines of this tick's wrist and of the wrists `before` it (the nearest first; no more than easeTicks - 1 are read).
 * With none before, or for a side that is not eased, it is sleeveAim itself. A pure reckoning of what it is given.
 */
export const sleeveAimDrawn = (side: HandSide, wrist: ArmPose, before: readonly ArmPose[] | undefined, c: ShowcaseConfig = config): Pose => {
  const drawn = drawnLine(side, wrist, before, c);
  return drawn ? aimAlong(wrist, drawn.line) : sleeveAim(side, wrist, c);
};

/**
 * How far the eased sleeve's line was brought back toward this tick's solved line to hold the wrist's bend
 * (SLEEVE.wristBendMostDeg): 0 not at all (and for a side that is not eased), 1 all the way.
 */
export const sleeveBrought = (side: HandSide, wrist: ArmPose, before: readonly ArmPose[] | undefined, c: ShowcaseConfig = config): number =>
  drawnLine(side, wrist, before, c)?.brought ?? 0;

/** The eased sleeve's line in the room, and how far it was brought toward the solved one; null where the sleeve is drawn as solved. */
const drawnLine = (side: HandSide, wrist: ArmPose, before: readonly ArmPose[] | undefined, c: ShowcaseConfig): { line: Vec3; brought: number } | null => {
  if (!before || before.length === 0 || !SLEEVE.easedSides.includes(side)) return null;
  const now = sleeveLine(side, wrist, c);
  if (!now) return null;
  const mean: Vec3 = [now[0], now[1], now[2]];
  for (const was of before.slice(0, SLEEVE.easeTicks - 1)) {
    const line = sleeveLine(side, was, c);
    if (!line) continue;
    mean[0] += line[0];
    mean[1] += line[1];
    mean[2] += line[2];
  }
  if (len(mean) < 1e-6) return null;
  // the mean line stands at this tick's wrist, which may have risen since: the place a forearm up it is kept as far
  // below the eyes as the solved elbow is (SLEEVE.elbowBelowEyesM), by tipping the line down on its own heading
  const line = norm(mean);
  const most = (elbowTop(wrist, c) - wrist.p[1]) / SLEEVE.forearmM;
  const flat = Math.hypot(line[0], line[2]);
  const along = Math.sqrt(Math.max(0, 1 - most * most)) / Math.max(flat, 1e-9);
  // (and clear of the men's heads this tick's wrist carries: the mean of lines that each go round a head can pass through it)
  const eased: Vec3 = clearOfHeads(wrist, line[1] > most && most > -1 && flat > 1e-9 ? [line[0] * along, most, line[2] * along] : line, shoulderFor(side, wrist, c));
  // the wrist's bend as drawn (ruling B904, 1): a line that trails the solved one can stand further off the hand's own
  // than a wrist bends. Where it would, the drawn line is brought toward this tick's solved line along the arc between
  // them by the least amount that holds SLEEVE.wristBendMostDeg; the sleeve's turn that tick may then pass its bar.
  const hand = rot(wrist.q, [0, 0, 1]);
  const bendOf = (v: Vec3): number => Math.acos(Math.max(-1, Math.min(1, dot(hand, v))));
  // (held a thousandth of a degree inside the bar: the wrist's turn as the world holds it is one long to seven places only)
  const bar = ((SLEEVE.wristBendMostDeg - 0.001) * Math.PI) / 180;
  if (!(bendOf(eased) > bar)) return { line: eased, brought: 0 };
  const arc = Math.acos(Math.max(-1, Math.min(1, dot(eased, now))));
  if (bendOf(now) > bar || arc < 1e-6 || Math.PI - arc < 1e-6) return { line: now, brought: 1 };
  const between = (t: number): Vec3 => {
    const a = Math.sin((1 - t) * arc);
    const b = Math.sin(t * arc);
    return norm([a * eased[0] + b * now[0], a * eased[1] + b * now[1], a * eased[2] + b * now[2]]);
  };
  let over = 0;
  let held = 1;
  for (let i = 0; i < 40; i++) {
    const t = (over + held) / 2;
    if (bendOf(between(t)) > bar) over = t;
    else held = t;
  }
  // (a line brought back along that arc can pass through a head that both its ends go round: it is turned clear again,
  // and a head goes before the wrist's bend)
  return { line: clearOfHeads(wrist, between(held), shoulderFor(side, wrist, c)), brought: held };
};

/** The forearm in the hand's own frame that points the sleeve from the wrist along `toElbow`, a line in the room. */
const aimAlong = (wrist: Pose, toElbow: Vec3): Pose => {
  if (!toElbow.every(Number.isFinite) || len(toElbow) < 1e-6) return SLEEVE_STRAIGHT;
  const want = rot(qConj(wrist.q), norm(toElbow));
  if (!want.every(Number.isFinite)) return SLEEVE_STRAIGHT;
  const along: Vec3 = [0, 0, 1];
  const bend = Math.acos(Math.max(-1, Math.min(1, dot(along, want))));
  if (bend < 1e-6) return SLEEVE_STRAIGHT;
  let axis = cross(along, want);
  if (len(axis) < 1e-6) axis = [1, 0, 0]; // the elbow dead ahead of the fingers: any axis square to the arm
  const q: Quat = qAxis(norm(axis), bend);
  return { p: [0, 0, 0], q };
};

/** A turn and a move in the hand's own frame: a point `v` of the sleeve as built goes to `p + q v`. */
export interface ArmAim {
  /** The sleeve from the cuff to the elbow (sleeveAim). */
  forearm: Pose;
  /** The ring at the elbow: half the turn from the forearm's line to the upper arm's, about the elbow. */
  elbow: Pose;
  /**
   * The upper-arm piece: from the elbow toward the shoulder. With `stretch` above 1 its `p` is where the piece's own
   * rest point goes once the piece is drawn longer by `stretch` along its line from the elbow: a point `v` of the
   * sleeve as built goes to `p + q (v.x, v.y, stretch v.z)`.
   */
  upper: Pose;
  /** How much longer than built the upper-arm piece is drawn along its own line, from the elbow (sleeveStretch): 1 inside the arm's reach. */
  stretch: number;
}
const ARM_STRAIGHT: ArmAim = { forearm: SLEEVE_STRAIGHT, elbow: SLEEVE_STRAIGHT, upper: SLEEVE_STRAIGHT, stretch: 1 };
/**
 * How much longer than built the piece above the elbow is drawn for a wrist `d` metres from its shoulder
 * (SLEEVE.farShortM): 1 up to the arm's reach.
 */
export const sleeveStretch = (d: number): number => {
  const reach = SLEEVE.upperArmM + SLEEVE.forearmM;
  const over = d - reach;
  if (!(over > 0) || !Number.isFinite(over)) return 1;
  const whole = SLEEVE.endM - SLEEVE.thinM;
  const c = Math.min(1, over / SLEEVE.farBlendM);
  const wholeAt = whole + over + (reach - SLEEVE.farShortM - whole) * c * c * (3 - 2 * c);
  return (wholeAt - SLEEVE.forearmM) / (whole - SLEEVE.forearmM);
};
const qTimes = (a: Quat, b: Quat): Quat => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
];

/**
 * The whole arm for a wrist: the forearm aimed from the wrist at the solved elbow (sleeveAim), and the upper-arm piece
 * turned at that elbow, by the shortest way, onto the line to the shoulder (ruling B732, 3). The elbow of the cloth is
 * SLEEVE.forearmM up the forearm's line. A forearm `given` (a study's) is turned at its own elbow the same way.
 */
export const armAim = (side: HandSide, wrist: ArmPose, c: ShowcaseConfig = config, given?: Pose): ArmAim => {
  if (!wrist.p.every(Number.isFinite) || !wrist.q.every(Number.isFinite)) return ARM_STRAIGHT;
  const forearm = given ?? sleeveAim(side, wrist, c);
  // past the reach the piece above the elbow is drawn longer along its own line from the elbow (SLEEVE.farShortM)
  const shoulder = rot(qConj(wrist.q), sub(shoulderFor(side, wrist, c), wrist.p));
  const stretch = shoulder.every(Number.isFinite) ? sleeveStretch(len(shoulder)) : 1;
  const longer = (upper: Pose): Pose => {
    if (!(stretch > 1)) return upper;
    const along = rot(upper.q, [0, 0, 1]);
    const by = (stretch - 1) * SLEEVE.forearmM;
    return { p: [upper.p[0] - along[0] * by, upper.p[1] - along[1] * by, upper.p[2] - along[2] * by], q: upper.q };
  };
  const straight: ArmAim = { forearm, elbow: forearm, upper: longer(forearm), stretch };
  // past the arm's reach there is no elbow for the two bones (elbowFor: the sleeve is aimed at the seat's): the
  // upper piece runs straight on from the forearm there, as the whole sleeve did, and comes round to the shoulder
  // over the last of the reach as the elbow comes onto its circle
  const lifted = elbowFor(side, wrist, c).lifted;
  if (!(lifted > 0)) return straight;
  const line = rot(forearm.q, [0, 0, 1]);
  const elbow: Vec3 = [forearm.p[0] + line[0] * SLEEVE.forearmM, forearm.p[1] + line[1] * SLEEVE.forearmM, forearm.p[2] + line[2] * SLEEVE.forearmM];
  const toShoulder = sub(shoulder, elbow);
  if (!toShoulder.every(Number.isFinite) || len(toShoulder) < 1e-6) return straight;
  const want = norm(toShoulder);
  const turn = Math.acos(Math.max(-1, Math.min(1, dot(line, want)))) * Math.min(1, lifted);
  if (!(turn > 1e-6)) return straight;
  let axis = cross(line, want);
  if (len(axis) < 1e-6) axis = cross(line, Math.abs(line[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0]); // folded right back: any axis square to the arm
  axis = norm(axis);
  // about the elbow: a point v goes to elbow + turn (forearm v - elbow)
  const about = (angle: number): Pose => {
    const q = qAxis(axis, angle);
    const from = rot(q, sub(elbow, forearm.p));
    return { p: [elbow[0] - from[0], elbow[1] - from[1], elbow[2] - from[2]], q: qTimes(q, forearm.q) };
  };
  return { forearm, elbow: about(turn / 2), upper: longer(about(turn)), stretch };
};

/** The whole arm as it is drawn: armAim on the drawn forearm (sleeveAimDrawn), with the wrists `before` this tick's. */
export const armAimDrawn = (side: HandSide, wrist: ArmPose, before: readonly ArmPose[] | undefined, c: ShowcaseConfig = config): ArmAim =>
  before && before.length > 0 && SLEEVE.easedSides.includes(side) ? armAim(side, wrist, c, sleeveAimDrawn(side, wrist, before, c)) : armAim(side, wrist, c);

/** The upper-arm piece's end cap in the room (the sleeve's far end as built, turned at the elbow): its middle and `n` points round its rim. With `endM`, the ring that far up the arm from the wrist instead; with the wrists `before`, the arm as drawn (armAimDrawn). */
export const armEnd = (side: HandSide, wrist: ArmPose, c: ShowcaseConfig = config, n = 24, endM: number = SLEEVE.endM, before?: readonly ArmPose[]): { middle: Vec3; rim: Vec3[]; elbow: Vec3 } => {
  const aim = armAimDrawn(side, wrist, before, c);
  const at = (pose: Pose, local: Vec3): Vec3 => {
    const inHand = rot(pose.q, local);
    const inRoom = rot(wrist.q, [inHand[0] + pose.p[0], inHand[1] + pose.p[1], inHand[2] + pose.p[2]]);
    return [inRoom[0] + wrist.p[0], inRoom[1] + wrist.p[1], inRoom[2] + wrist.p[2]];
  };
  const rim: Vec3[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 2 * Math.PI;
    rim.push(at(aim.upper, [Math.cos(a) * SLEEVE.endHalfWideM, Math.sin(a) * SLEEVE.endHalfDeepM, endM * aim.stretch]));
  }
  return { middle: at(aim.upper, [0, 0, endM * aim.stretch]), rim, elbow: at(aim.forearm, [0, 0, SLEEVE.forearmM]) };
};

/** The sleeve's end cap in the room: its middle and `n` points round its rim, for a wrist and the forearm it is posed with. */
export const sleeveEnd = (wrist: Pose, forearm: Pose, n = 24): { middle: Vec3; rim: Vec3[] } => {
  const at = (local: Vec3): Vec3 => {
    const inHand = rot(forearm.q, local);
    const inRoom = rot(wrist.q, [inHand[0] + forearm.p[0], inHand[1] + forearm.p[1], inHand[2] + forearm.p[2]]);
    return [inRoom[0] + wrist.p[0], inRoom[1] + wrist.p[1], inRoom[2] + wrist.p[2]];
  };
  const rim: Vec3[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 2 * Math.PI;
    rim.push(at([Math.cos(a) * SLEEVE.endHalfWideM, Math.sin(a) * SLEEVE.endHalfDeepM, SLEEVE.endM]));
  }
  return { middle: at([0, 0, SLEEVE.endM]), rim };
};

/** How far the sleeve's cloth is thinned at `z` metres up the arm from the wrist: 0 whole, 1 nothing left (ruling B823). */
export const sleeveThin = (z: number): number => Math.max(0, Math.min(1, (z - (SLEEVE.endM - SLEEVE.thinM)) / SLEEVE.thinM));

const half2 = (x: number, y: number): number => {
  const ax = ((Math.floor(x) % 2) + 2) % 2, ay = ((Math.floor(y) % 2) + 2) % 2;
  const v = ax * 0.5 + ay * 0.75;
  return v - Math.floor(v);
};
/** The level of the picture point (x, y) in the fixed pattern of 4 by 4: one of 0, 1/16 ... 15/16, each once. */
export const sleeveThinLevel = (x: number, y: number): number => half2(x, y) + half2(x * 0.5, y * 0.5) * 0.25;
/**
 * The thinning by the samples' coverage (ruling B866, the dots). A drawn frame is the mean of its tier's samples
 * (src/core/sampler.ts), and each sample is told where in the open shutter it sits (FrameInfo.shutter: one sample in
 * each equal slice of the open time, 0 where the tier has one sample). The slice names the sample, and the pattern's
 * level at a picture point is moved on by that sample's share (sleeveSampleShare): over a frame's 16 samples every
 * picture point draws the cloth on the same count of them, 16 x (1 - thin) rounded down, so the film tier's cloth
 * gives out evenly with no dot; over 4 samples the count is within one of 4 x (1 - thin). With one sample the share
 * is 0 and the pattern stands as it was. The built hands set it at each draw (built.ts); every material that
 * carries the rule reads this one number.
 */
export const SLEEVE_SHUTTER = { value: 0 };
/**
 * How far the pattern is moved on for the sample that sits at `shutter` of the open shutter, of a tier of `samples`:
 * the sample's number (its slice of the shutter) with its binary digits turned about the point, so the samples'
 * shares are the multiples of 1 / samples, each once (for 4 and 16), and neighbours in time are not neighbours in
 * the pattern.
 */
export const sleeveSampleShare = (shutter: number, samples: number): number => {
  const n = Math.max(1, Math.floor(samples));
  if (n === 1 || !Number.isFinite(shutter)) return 0;
  let i = Math.min(n - 1, Math.max(0, Math.floor(shutter * n + 1e-9)));
  let f = 1, r = 0;
  while (i > 0) {
    f /= 2;
    r += f * (i % 2);
    i = Math.floor(i / 2);
  }
  return r;
};
/**
 * Is cloth thinned by `thin` drawn at the picture point (x, y) by a sample whose share is `share`
 * (sleeveSampleShare)? The shader's own rule (SLEEVE_THIN_GLSL).
 */
export const sleeveThinDrawn = (thin: number, x: number, y: number, share = 0): boolean => {
  const level = sleeveThinLevel(x, y) + share;
  return !(thin > level - Math.floor(level));
};

/**
 * The same rule for the drawing: what is put into the vertex and the fragment programs of a material that draws the
 * sleeve's end (clay-pose.ts, thinSleeveEnd). A vertex's place at rest is its place up the arm, so nothing is added
 * to the files or to the shapes.
 */
/**
 * The cloth's picture laid again along the piece above the elbow where it is drawn longer (SLEEVE.weaveAgain): what
 * a material's program is given. `uSleeveStretch` is the piece's stretch (armAim's `stretch`; 1 inside the reach,
 * where nothing is added to any place). `perM` is the picture's own rate along the built arm, read from the mesh.
 */
const SLEEVE_WEAVE_MAPS = [["USE_MAP", "vMapUv", "mapTransform"], ["USE_NORMALMAP", "vNormalMapUv", "normalMapTransform"], ["USE_ROUGHNESSMAP", "vRoughnessMapUv", "roughnessMapTransform"], ["USE_METALNESSMAP", "vMetalnessMapUv", "metalnessMapTransform"], ["USE_AOMAP", "vAoMapUv", "aoMapTransform"]] as const;
export const SLEEVE_WEAVE_GLSL = {
  uniform: "uSleeveStretch",
  after: "#include <uv_vertex>",
  vertexHead: "uniform float uSleeveStretch;",
  vertexBody: (perM: number): string =>
    [
      `float sleeveAgain = ( uSleeveStretch - 1.0 ) * max( 0.0, position.z - ${SLEEVE.forearmM.toFixed(4)} ) * ( ${perM.toFixed(5)} );`,
      ...SLEEVE_WEAVE_MAPS.map(([use, place, turn]) => `#ifdef ${use}\n\t${place} += ( ${turn} * vec3( 0.0, sleeveAgain, 0.0 ) ).xy;\n#endif`),
    ].join("\n"),
} as const;
/**
 * A TRIAL (the lead's B3977 (4), B4001 (5)): the rough tier's sleeve above the elbow drawn from a tile of plain denim
 * in place of the one sheet's island pulled long. The rough hand is one mesh of one material on one sheet, and a
 * place moved along the sheet leaves the sleeve's island (SLEEVE.weaveAgain), so the hand's own material is given
 * one picture more, which tiles, and a rule in its own program: 0 draws more, 1 picture more, 2 lookups more a px.
 *
 * The tile (public/models/hands/sleeve-tile.rough.png, 512 x 256, cut by pipeline/blender/hands/cut_sleeve_tile.py)
 * is 256 rows of the island's own plain cloth over the island's whole width: 67 ribs of the weave up and 120 round,
 * so it tiles in the weave both ways, and it holds none of the cuff band's rows or thread rows. It is laid by the
 * sheet's own rate along the forearm, read from the mesh and carried on up the arm, so the weave runs on from the
 * forearm's in step; where the piece above the elbow is drawn longer (armAim's `stretch`) the tile is laid again
 * at that rate in place of being pulled long. The sheet's normal and its roughness are not tiled: they stay the
 * sheet's, pulled long with the piece.
 *
 * `fromM` to `toM` up the arm the tile takes over from the sheet: below the elbow the forearm, the cuff's band, its
 * button and its thread rows are the sheet's as before.
 */
export const SLEEVE_TILE = {
  file: "models/hands/sleeve-tile.rough.png",
  /** The tile's size and where it was cut from the sheet (cut_sleeve_tile.py holds the same numbers). */
  px: [256, 256] as const,
  sheetPx: [1280, 768] as const,
  firstColumn: 736,
  firstRow: 300,
  /** The weave's own width on the sheet, px: once round the sleeve (94 ribs). */
  roundPx: 512,
  /**
   * How much finer than the sheet's the tile's weave is laid, both ways. The tile is half the weave's width (47
   * ribs), so with 1.5 it goes three times round the sleeve: 141 ribs round against the sheet's 94. Why: read in the
   * stills at the far press the sheet's own fineness stands 0.029 to 0.032 of the sleeve's width from line to line
   * with the lines near 40 degrees off the length; H5's copy 0.017 to 0.021.
   */
  fine: 1.5,
  /**
   * The share of the stretch by which the tile is pulled along (see SLEEVE_TILE_PULL below). The rough tier's own:
   * read in the still of 1294f3cf at 0.13 its lines stand 34 and 38 degrees off the length in the two near bands
   * (film 38, 42, 54), so 0.05 is set for 38 and 43 by the tangent rule.
   */
  pull: 0.05,
  fromM: 0.24,
  toM: 0.27,
  /**
   * The tile's share goes by the arm's stretch as well (the lead's B4097 (3), B4167 (4)): none inside the reach
   * (stretch 1), all of it from this stretch on, smoothly between. Why: the tile is laid `fine` times finer than the
   * sheet, and with a share by the place alone the fineness stepped at 0.24 to 0.27 m up the arm in every picture of
   * the arm at rest (MEASURED at 847b44d8, rough, the seat's eye looking down 50: 35 lines across the right sleeve
   * above the step against 24 below). With no share at stretch 1 the arm inside the reach is the sheet's alone, px
   * for px as with no tile.
   */
  fullAtStretch: 1.4,
  /** `_part` of the cuff's and the sleeve's vertices (clay-pose.ts, HAND_PART.cuff). */
  part: 1 as number | null,
} as const;
/**
 * The same trial for the film tier (the lead's B3944 (3), B4032 (1)): the film sleeve is a mesh of its own with its
 * own pictures (1024 square, the sleeve from edge to edge, 94 ribs round and 134 down), which SLEEVE.weaveAgain lays
 * again along the longer piece, and with them the cuff band's rows: MEASURED on the colour picture, thread in rows
 * 843-844, 858-859, 987-988 and 1001-1002, the band's dark rows from 821, and pale rows 0-17 and 1008-1023, all of
 * which come round once a picture. The tile is 512 rows of the plain cloth between them (rows 256 to 767: 67 ribs),
 * half the width (columns 0 to 511: 47 ribs). Only the colour is tiled (B4032 (1)): the normal and the roughness stay the sheet's, laid again.
 * The film sleeve's mesh has no `_part`: every vertex of it is cloth, so the tile's share goes by the place up the
 * arm alone.
 */
export const SLEEVE_TILE_FILM = {
  file: "models/hands/sleeve-tile.film.png",
  px: [512, 512] as const,
  sheetPx: [1024, 1024] as const,
  firstColumn: 0,
  firstRow: 256,
  roundPx: 1024,
  fine: SLEEVE_TILE.fine,
  pull: 0.13,
  fromM: SLEEVE_TILE.fromM,
  toM: SLEEVE_TILE.toM,
  fullAtStretch: SLEEVE_TILE.fullAtStretch,
  part: null as number | null,
} as const;
export type SleeveTileOf = { readonly file: string; readonly px: readonly [number, number]; readonly sheetPx: readonly [number, number]; readonly firstColumn: number; readonly firstRow: number; readonly roundPx: number; readonly fine: number; readonly pull: number; readonly fromM: number; readonly toM: number; readonly fullAtStretch: number; readonly part: number | null };
/**
 * How the tile is laid along the piece above the elbow where it is drawn longer (armAim's `stretch`): the piece is
 * `stretch` times its built length, and the tile is pulled along by stretch ^ SLEEVE_TILE_PULL and laid again by the
 * rest, stretch ^ (1 - SLEEVE_TILE_PULL). Inside the reach the stretch is 1 and nothing is pulled.
 *
 * READ IN THE STILLS at the trial press place (pat:40:60:-60:20, the seat's eye, stretch 7.548), by the strongest
 * wave of the cloth's fine part in bands from the near end of the piece to the far (the farthest fifth is not read:
 * no weave is found there). H5's copy: lines 39 to 43 degrees off the sleeve's length, 0.017 to 0.021 of its width
 * apart.
 *   pull 0 (the sheet laid again, film as it stood): 64, 70, 50 degrees in the three near bands, 376 to 432 lines a
 *     drawn metre;
 *   pull 0.5: film 19, 25, 25, 34 degrees, 140 to 165 lines a drawn metre, 22 to 28 lines across the face, 0.034 to
 *     0.040 of the width apart; rough 18, 20, 24, 29 degrees, 0.036 to 0.037.
 *   pull 0.2, the tile once round (d61ddb15): rough 30, 35, 39, 47 degrees, 240 to 297 lines a drawn metre, 0.029 to
 *     0.032 of the width apart.
 * The tangent of the angle goes as the lines a drawn metre against the lines round, so 0.13 is set from the 0.2
 * reading for 41 degrees between the two middle bands (reckoned from the reading: 34, 39, 43, 51 near to far; the
 * angle changes along the piece because the eye sees its near end closer). The lines' distance apart is the tile's
 * `fine` (above), which leaves the angle as it is.
 *   pull 0.13, three times round (1294f3cf): film 38, 42, 54 degrees in the three near bands, 0.020 to 0.021 of the
 *     width apart; rough 34, 38 in the two near bands, 0.020. Farther up the lines are under 2.4 px apart in a
 *     1360 px still and are not read. Each tier's pull is now its tile's own (`pull`); this is film's.
 * (A reckoning from a tube fitted to the still's depths stood here before and did not hold against the stills.)
 */
export const SLEEVE_TILE_PULL = SLEEVE_TILE_FILM.pull;
/** What the hand's program is handed for a piece drawn `stretch` times its built length (1 inside the reach). */
export const sleeveTileStretch = (stretch: number, pull: number = SLEEVE_TILE_PULL): number => (stretch > 1 && Number.isFinite(stretch) ? Math.pow(stretch, 1 - pull) : 1);
/**
 * The tile's share by the arm's stretch, as the program reckons it from what it is handed (sleeveTileStretch): 0
 * inside the reach, 1 from `fullAtStretch` on, a smoothstep between (GLSL's own).
 */
export const sleeveTileShare = (stretch: number, of: SleeveTileOf = SLEEVE_TILE): number => {
  const handed = sleeveTileStretch(stretch, of.pull), full = sleeveTileStretch(of.fullAtStretch, of.pull);
  const t = Math.min(1, Math.max(0, (handed - 1) / (full - 1)));
  return t * t * (3 - 2 * t);
};
/**
 * What the rough hand's program is given for the tile. `v0` and `perM` are the sheet's place along the arm as the
 * mesh's forearm lays it: v = v0 + perM * (metres up the arm).
 */
export const SLEEVE_TILE_GLSL = {
  stretchUniform: "uSleeveTileStretch",
  tileUniform: "uSleeveTile",
  after: "#include <uv_vertex>",
  /**
   * The tile's colour goes in BEFORE the sheet's own lookup, as a share of the sheet's colour at the px (the sheet's
   * lookup then multiplies it back), so that whatever a later hand does to the sheet's colour after that lookup is
   * done to the tile's as well: the light's grade of the cuff (src/world/lights.ts) is put in right after the
   * lookup, and a tile mixed in after it would go without the grade (MEASURED on the first build of this trial: the
   * piece's Lum 48.5 with the sheet, 62.3 with the tile). The cost is the sheet read once more: 2 lookups more a px.
   */
  fragmentBefore: "#include <map_fragment>",
  vertexHead: (of: SleeveTileOf = SLEEVE_TILE): string => [...(of.part === null ? [] : ["attribute float _part;"]), "uniform float uSleeveTileStretch;", "varying vec3 vSleeveTile;"].join("\n"),
  vertexBody: (v0: number, perM: number, of: SleeveTileOf = SLEEVE_TILE): string =>
    [
      `float sleeveTileUp = position.z + ( uSleeveTileStretch - 1.0 ) * max( 0.0, position.z - ${SLEEVE.forearmM.toFixed(4)} );`,
      `vSleeveTile = vec3( ( uv.x * ${of.sheetPx[0].toFixed(1)} - ${of.firstColumn.toFixed(1)} ) / ${of.px[0].toFixed(1)} * ${of.fine.toFixed(4)}, ` +
        `( ( ${v0.toFixed(6)} + ( ${perM.toFixed(6)} ) * sleeveTileUp ) * ${of.sheetPx[1].toFixed(1)} - ${of.firstRow.toFixed(1)} ) / ${of.px[1].toFixed(1)} * ${of.fine.toFixed(4)}, ` +
        `${of.part === null ? "" : `( abs( _part - ${of.part.toFixed(1)} ) < 0.5 ? 1.0 : 0.0 ) * `}smoothstep( ${of.fromM.toFixed(4)}, ${of.toM.toFixed(4)}, position.z ) * smoothstep( 1.0, ${sleeveTileStretch(of.fullAtStretch, of.pull).toFixed(6)}, uSleeveTileStretch ) );`,
    ].join("\n\t"),
  fragmentHead: ["uniform sampler2D uSleeveTile;", "varying vec3 vSleeveTile;"].join("\n"),
  // the lookups stand on every px of the material, outside any branch on a varying (a lookup inside one has no sure
  // rate of change for its smaller copies); the mix leaves a px of the hand, the cuff or the forearm as it was
  fragmentBody: [
    "#ifdef USE_MAP",
    "\tvec3 sleeveSheetColour = max( texture2D( map, vMapUv ).rgb, vec3( 0.0005 ) );",
    "\tdiffuseColor.rgb *= mix( vec3( 1.0 ), texture2D( uSleeveTile, vSleeveTile.xy ).rgb / sleeveSheetColour, vSleeveTile.z );",
    "#endif",
  ].join("\n"),
} as const;
export const SLEEVE_THIN_GLSL = {
  key: `hands.sleeve-end.${(SLEEVE.endM - SLEEVE.thinM).toFixed(4)}.${SLEEVE.thinM.toFixed(4)}.by-samples`,
  /** The uniform that carries the sample's share (SLEEVE_SHUTTER). */
  shutterUniform: "uSleeveShutter",
  vertexHead: "varying float vSleeveZ;",
  vertexBody: "vSleeveZ = position.z;",
  fragmentHead: [
    "varying float vSleeveZ;",
    "uniform float uSleeveShutter;",
    "float sleeveHalf2( vec2 p ) { vec2 a = mod( floor( p ), 2.0 ); return fract( a.x * 0.5 + a.y * 0.75 ); }",
    "float sleeveThinLevel( vec2 p ) { return sleeveHalf2( p ) + sleeveHalf2( p * 0.5 ) * 0.25; }",
  ].join("\n"),
  fragmentBody: `if ( clamp( ( vSleeveZ - ${(SLEEVE.endM - SLEEVE.thinM).toFixed(4)} ) / ${SLEEVE.thinM.toFixed(4)}, 0.0, 1.0 ) > fract( sleeveThinLevel( gl_FragCoord.xy ) + uSleeveShutter ) ) discard;`,
} as const;
