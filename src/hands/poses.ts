// The poses the scripted hands and the mouse hands aim for: where the wrist must be so that the
// grip of a thing closes on it, the pose that holds the fan up to look, the one that turns it to
// the men, the knock, the watch. All of it is a stand-in for the authored poses of the real rig.
import type { ShowcaseConfig } from "../core/config";
import type { FiveFingers, HandSide, Pose, Quat, Vec3 } from "../core/world";
import { CARD_LOOSE, carriedAt, gripFor, type Grip } from "./grips";
import { add, clamp01, cross, dot, len, norm, qAxis, qConj, qMul, rot, scale, smooth, sub } from "./math";
import type { ThingShape } from "./port";
import { HAND, handPoints, qFacing } from "./skeleton";
import { shoulderOf } from "./sleeve";
import { watchSpots, type WatchItem } from "./watch";
import { watchButton } from "./watch-seat";
import { handsTuning as T } from "./tuning";

export interface HandPose {
  p: Vec3;
  q: Quat;
  pinch: number;
  curl: FiveFingers;
}
export const CURLS = {
  rest: [0.25, 0.3, 0.32, 0.34, 0.36] as FiveFingers,
  open: [0.05, 0.08, 0.1, 0.1, 0.1] as FiveFingers,
  pinchRest: [0.3, 0.3, 0.9, 0.9, 0.9] as FiveFingers,
  fist: [0.6, 0.9, 0.9, 0.9, 0.9] as FiveFingers,
  knock: [0.5, 0.85, 0.85, 0.85, 0.85] as FiveFingers,
  point: [0.6, 0, 0.85, 0.85, 0.85] as FiveFingers,
  loose: [0.5, 0.7, 0.7, 0.7, 0.7] as FiveFingers,
};
const sideX = (side: HandSide) => (side === "left" ? -1 : 1);
const shoulder = (side: HandSide, c: ShowcaseConfig): Vec3 => shoulderOf(side, c);

/** Palm down (or up), fingers from the shoulder toward a point on the table, tipped up by `pitch` radians. */
export const reachTurn = (side: HandSide, c: ShowcaseConfig, target: Vec3, palm: "down" | "up" = "down", pitch = 0.15): Quat => {
  const s = shoulder(side, c);
  const h = norm([target[0] - s[0], 0, target[2] - s[2]]);
  return qFacing([h[0] * Math.cos(pitch), Math.sin(pitch), h[2] * Math.cos(pitch)], [0, palm === "down" ? -1 : 1, 0]);
};
/**
 * The palm to a thing's side and the thumb up (grip.reach "side"): fingers level, from the shoulder toward a point on
 * the table, so a thing that stands lies across the palm and keeps standing in the hand.
 */
export const sideTurn = (side: HandSide, c: ShowcaseConfig, target: Vec3): Quat => {
  const s = shoulder(side, c);
  const h = norm([target[0] - s[0], 0, target[2] - s[2]]);
  // the palm faces across the body: up x fingers for the right hand, fingers x up for the left
  const palm: Vec3 = side === "right" ? [h[2], 0, -h[0]] : [-h[2], 0, h[0]];
  return qFacing(h, palm);
};
/** The turn a grip reaches and carries with. */
const turnFor = (grip: Grip, side: HandSide, c: ShowcaseConfig, target: Vec3, palm: "down" | "up" = "down"): Quat => {
  const q = grip.reach === "side" ? sideTurn(side, c, target) : reachTurn(side, c, target, palm);
  if (!grip.upright) return q;
  // a thing that stands in its grip (the bowl by its rim): the wrist is turned by the shortest way that brings the
  // thing's own up to the room's, so the hand comes to it as it stands and carries it standing
  const up = norm(rot(q, rot(grip.thingInHand.q, [0, 1, 0])));
  const axis = cross(up, [0, 1, 0]);
  return len(axis) < 1e-9 ? q : qMul(qAxis(norm(axis), Math.acos(Math.max(-1, Math.min(1, up[1])))), q);
};
/** The wrist place that puts a point of the hand's frame on a point of the room. */
export const wristFor = (q: Quat, local: Vec3, room: Vec3): Vec3 => sub(room, rot(q, local));

/**
 * THE USES OF A HELD THING BY A HAND THAT IS NOT TRACKED (kit/03-METHOD.md, hands: "glass to mouth", "bottle pours
 * over a glass", "peanut to mouth"; the lead's B8051: "how to tilt a bottle, bring to mouth"). A tracked hand does
 * them by its own wrist; the mouse and the script do them by these two poses, and the table does the rest by its own
 * rules (glass.ts: what a glass leans past, it loses; peanut.ts: a held peanut at the mouth is eaten).
 * `underEyesM`: the mouth is this far under the eyes by the head's own down (the table's own number, peanut.ts,
 * PEANUT.mouthUnderEyesM; tests/hands.use.test.ts holds the two to each other). `lipOutM`: the bottle lip and
 * non-drinks come this far in front of the mouth. `neckM`: the half width of a bottle's mouth (a stand-in number until the table
 * gives the necks). `mostRad`: the most a held thing is tipped. `radPerSecond`: how fast it tips and comes back.
 */
export const USE = { underEyesM: 0.09, lipOutM: 0.02, neckM: 0.014, mostRad: (115 * Math.PI) / 180, radPerSecond: (90 * Math.PI) / 180 };
/** The kinds that are tipped at the mouth by their rim; every other thing brought to the mouth is put at it. */
const DRUNK_FROM: ReadonlySet<string> = new Set(["glass", "whiskey_bottle", "beer_bottle"]);
/** Whether a thing turned to him goes to his mouth (the rest are held up to be looked at: lookPose). */
export const goesToMouth = (kind: string): boolean => DRUNK_FROM.has(kind) || kind === "peanut" || kind === "cigar";
/** The half width of the opening a thing is drunk or poured from. */
const lipOf = (shape: ThingShape): number => (shape.kind === "glass" ? shape.radius : Math.min(shape.radius, USE.neckM));
/** The player's mouth in the room, from his head. */
export const mouthOf = (head: Pose): Vec3 => add(head.p, rot(head.q, [0, -USE.underEyesM, 0]));
/** A pose turned by `angle` about a level `axis` through `pivot`: the thing in the hand tips about that point. */
const tipAbout = (pose: HandPose, pivot: Vec3, axis: Vec3, angle: number): HandPose => {
  if (!(Math.abs(angle) > 1e-9)) return pose;
  const turn = qAxis(axis, angle);
  return { ...pose, q: qMul(turn, pose.q), p: add(pivot, rot(turn, sub(pose.p, pivot))) };
};
// A tumbler is wide enough for the opposite wall and the knuckles to pass through the eyes
// when pivoted about the mouth. Bring the wrist round the side of the glass, not up over it.
// Keep the low rim in the drinking zone as the base rises, below the player's line of sight.
const glassAtMouth = (side: HandSide, shape: ThingShape, head: Pose, ahead: Vec3, tip: number, seated: boolean): HandPose => {
  const lookingDown = clamp01(-rot(head.q, [0, 0, -1])[1]);
  const out = norm(add(ahead, scale(cross(ahead, [0, 1, 0]), sideX(side) * (0.38 + 0.8 * lookingDown))));
  const right = cross(out, [0, 1, 0]);
  const across = scale(right, sideX(side));
  const u = clamp01(tip / USE.mostRad);
  const dip = 0.018 * Math.sqrt(lookingDown) * Math.sin(u * Math.PI);
  const down = -0.009 + (0.072 + 0.024 * lookingDown * (1 - lookingDown)) * u + dip;
  const forward = 0.042 + smooth(5 * u) * (Math.sqrt(0.084 ** 2 - down ** 2) - 0.042);
  // In a scripted sip the eyes stay fixed on the near edge of the pot.
  // Guide the rim to the drinking side and turn the palm round the glass
  // before tipping. Do not use this fixed-pitch path for a free mouse look.
  const b = clamp01(tip / SEATED_GLASS_TIP);
  const lip = add(mouthOf(head), rot(head.q, seated
    ? [sideX(side) * 0.065 * b, -(0.006 + 0.022 * b), -(0.042 + 0.010 * b)]
    : [0, -down, -forward]));
  const middle = add(lip, add(scale(out, shape.radius), [0, -shape.halfHeight, 0]));
  const grip = gripFor(side, shape);
  const fingers = norm(sub(out, scale(across, 0.65)));
  const palm = norm(add(scale(across, -1), scale(out, -0.65)));
  const gripTurn = qFacing(fingers, palm);
  const q = seated ? qMul(qAxis([0, 1, 0], -sideX(side) * 12 * Math.PI / 180), gripTurn) : gripTurn;
  return tipAbout({ p: wristFor(q, carriedAt(grip), middle), q, ...closedFor(grip) }, lip, right, tip);
};
export const SEATED_GLASS_TIP = 55 * Math.PI / 180;
/**
 * THE HELD THING AT HIS MOUTH. Tip the glass from the holding side. A bottle tips straight back about
 * its near rim, `lipOutM` in front of his mouth. A peanut or cigar goes middle first, without tipping.
 */
export const mouthPose = (side: HandSide, c: ShowcaseConfig, shape: ThingShape, head: Pose, tip = 0, seatedGlass = false): HandPose => {
  const mouth = mouthOf(head);
  const ahead = rot(head.q, [0, 0, -1]);
  const out = len([ahead[0], 0, ahead[2]]) > 1e-6 ? norm([ahead[0], 0, ahead[2]]) : ([0, 0, -1] as Vec3);
  if (shape.kind === "glass") return glassAtMouth(side, shape, head, out, tip, seatedGlass);
  const lip = add(mouth, scale(out, USE.lipOutM));
  if (!DRUNK_FROM.has(shape.kind)) return carryPose(side, c, shape, lip);
  const middle: Vec3 = add(lip, add(scale(out, lipOf(shape)), [0, -shape.halfHeight, 0]));
  return tipAbout(carryPose(side, c, shape, middle), lip, cross(out, [0, 1, 0]), tip);
};
/**
 * THE HELD THING TIPPED OVER A PLACE: carried upright with the far point of its rim over `over` at the height
 * `topY`, and tipped by `tip` radians about that point, its top away from his shoulder: what it leans past falls
 * on that place.
 */
export const pourPose = (side: HandSide, c: ShowcaseConfig, shape: ThingShape, over: Vec3, topY: number, tip: number): HandPose => {
  const sh = shoulder(side, c);
  const away: Vec3 = [over[0] - sh[0], 0, over[2] - sh[2]];
  const out = len(away) > 1e-6 ? norm(away) : ([0, 0, -1] as Vec3);
  // (the rim comes over the place as the thing begins to tip, so the hand does not step when it starts)
  const share = Math.min(1, Math.max(0, tip) / 0.35);
  const lip: Vec3 = add([over[0], topY, over[2]], scale(out, lipOf(shape) * (1 - share)));
  const middle: Vec3 = add(lip, add(scale(out, -lipOf(shape)), [0, -shape.halfHeight, 0]));
  return tipAbout(carryPose(side, c, shape, middle), lip, cross([0, 1, 0], out), tip);
};

/** Hands at rest on the player's side, a little above the felt. */
export const restPose = (side: HandSide, c: ShowcaseConfig): HandPose => ({
  p: [sideX(side) * 0.14, c.seat.tableHeightM + 0.085, 0.52],
  q: reachTurn(side, c, [sideX(side) * 0.12, 0, 0], "down", 0.1),
  pinch: 0,
  curl: CURLS.rest,
});
/** The closed fingers a grip is taken with (what a tracked hand would really do). */
export const closedFor = (grip: Grip): { pinch: number; curl: FiveFingers } => (grip.name === "pinch" ? { pinch: 1, curl: CURLS.pinchRest } : { pinch: 0, curl: CURLS.fist });

/** The wrist that takes a thing where it is. */
export const graspPose = (side: HandSide, c: ShowcaseConfig, shape: ThingShape, q?: Quat): HandPose => {
  const grip = gripFor(side, shape);
  const turn = q ?? turnFor(grip, side, c, shape.p);
  return { p: wristFor(turn, carriedAt(grip), shape.p), q: turn, pinch: 0, curl: CURLS.open };
};
/** The wrist that has a held thing's centre at `at`, the palm down or up. */
export const carryPose = (side: HandSide, c: ShowcaseConfig, shape: ThingShape, at: Vec3, palm: "down" | "up" = "down"): HandPose => {
  const grip = gripFor(side, shape);
  const q = turnFor(grip, side, c, at, palm);
  return { p: wristFor(q, carriedAt(grip), at), q, ...closedFor(grip) };
};
/**
 * THE FAN HELD UP (ruling B417, 2c). The hand is placed by the fan it holds: where the plate of a fan of five is in the
 * hand (grips.ts, FAN_HOLD) is put at a place in the room with the faces one way and the cards' tops another, and the
 * wrist follows from it. A fan of fewer cards is held by the same hand in the same place: its top card stays where it
 * is. `leanDeg`: the tops lean that far toward the body's middle from upright, in the faces' own plane.
 */
const fanUp = (side: HandSide, grip: Grip, plateAt: Vec3, faces: Vec3, leanDeg: number): HandPose => {
  // the plate of five of the rows this grip is of (grips.ts: a man's step, or the player's wider fan)
  const five = { thingInHand: grip.up?.fiveInHand ?? gripFor(side, { id: "fan", kind: "fan", p: [0, 0, 0], q: [0, 0, 0, 1], radius: 0, halfHeight: 0, flat: true, where: "hand", count: 5 }).up!.thingInHand };
  const F = norm(faces);
  const across = norm(cross([0, 1, 0], F)); // to the right of one who looks at the faces
  const upright = cross(F, across);
  const lean = (-sideX(side) * leanDeg * Math.PI) / 180;
  const tops = norm(add(scale(upright, Math.cos(lean)), scale(across, Math.sin(lean))));
  // the fan's own frame in the room (its y the faces' way, its -z up the cards), and the wrist that has it there
  const q = qMul(qFacing(tops, [-F[0], -F[1], -F[2]]), qConj(five.thingInHand.q));
  return { p: wristFor(q, five.thingInHand.p, plateAt), q, ...closedFor(grip) };
};
/** The fan's plate held up to look and turned to the men: out from the middle, above the felt, from the table's middle, metres. */
export const FAN_UP = {
  look: { out: 0.25, above: 0.24, z: 0.52 },
  /**
   * While the other hand draws a card from it the fan is held nearer: this share of the way out from the seat's eyes
   * along the line of sight to its place at the look, so it stands at the same place in the seat's picture, and the
   * other hand's wrist comes to any of its cards within 0.50 m of its own shoulder (ruling B732, 2: at 1 the pinch
   * point is 0.654 m from that shoulder and the hand is 0.09 m long from the wrist to the pinch).
   */
  lookNear: 0.76,
  /** The faces tipped back from the line to the eyes, and the tops' lean, degrees: the forearm then comes in from the lower corner at about 20 to 25 degrees above the level. */
  lookBackDeg: { left: 30, right: 25 },
  lookLeanDeg: { left: 25, right: 14 },
  /** The faces turned this far from the line to the eyes, away from the table's middle, degrees: at 0 the man across on the other side has them at 0.21 to 0.23 (the table calls 0.2 shown), at 15 at 0.07. */
  lookAwayDeg: 15,
  show: { out: 0.3, above: 0.41, z: 0.6 },
  showLeanDeg: { left: 0, right: -15 },
} as const;
/**
 * The ranking card held to read (ruling B935, 2): the wrist's place (out from the seat's middle line, over the felt,
 * from the table's middle) and the face's tilt up from the level line to the eyes, degrees. The card's middle is then
 * 0.290 m from the seat's eyes (0.27 to 0.30 allowed; it stood at 0.628 m with out 0.06, above 0.1, z 0.39) on a line
 * of sight 22.1 degrees below the level (22.5 before), its face 25.5 degrees off square to the eyes (24.7 before), and
 * the whole card is inside the seat's picture looking straight ahead (room.v1: from 0.01 to 0.75 of the way down
 * from the middle to the bottom edge). Lower, the card's bottom leaves that picture: at 30 degrees it is past the edge.
 * Dec 16, 2026: the read cards' own hold (grips.ts, RANKING_CARD_HOLD, B8224) stands the card further out in the
 * hand, and with the wrist where it was (out 0.023, above 0.231, z 0.701) the card's middle was 0.3076 m from the
 * eyes, past the 0.30 allowed (tests/ui.ranking.held.test.ts). The wrist is brought 17 mm nearer along the same line
 * of sight: the middle is 0.2904 m away, 21.5 degrees below the level as before, the tilt unchanged.
 */
export const RANK_READ = { out: 0.021, above: 0.237, z: 0.717, tiltDeg: 47 };
/**
 * The watch raised to read (ruling B935, 2): the left wrist's place from the eyes, metres, and the back of the hand's
 * tilt toward the lamp overhead, degrees. The wrist is 0.280 m from the eyes and the dial 0.262 m (0.26 to 0.28
 * allowed; they stood at 0.386 and 0.367 m with off -0.08 -0.165 -0.34 and a tilt of 12). The wrist is across the
 * seat's middle line, so the forearm lies across the line of sight and the dial on it is 14.3 degrees off square to
 * the eyes (14.5 before): brought straight in along the old line the forearm points more at the eyes, the dial stands
 * 34.7 degrees off and the cuff's band does not ride back.
 */
export const WATCH_READ = { off: [0.07, -0.14, -0.232] as Vec3, tiltDeg: 8 };
// B12080: when the mouse hand turns the fan toward the player, leave the
// whole right side to the cards. The dial rides the forearm, not the palm.
// Turn the arm toward the eye, then turn the fingers in the plane of the
// dial to clear the first card without bending the wrist past 20° sideways.
const WATCH_BESIDE_FAN = { off: [-0.024, -0.066, -0.29] as Vec3, tiltDeg: -3, yawDeg: -3, rollDeg: 12 };
/** Front (+Y) toward the eyes, top (-Z) upright regardless of which edge the hand pinches. */
export const readPaperPose = (grip: Grip, eyes: Vec3, middle: Vec3): HandPose => {
  const normal = norm(sub(eyes, middle));
  const top = norm(cross(normal, cross([0, 1, 0], normal)));
  const q = qMul(qFacing(top, scale(normal, -1)), qConj(grip.thingInHand.q));
  return { p: wristFor(q, grip.thingInHand.p, middle), q, ...closedFor(grip) };
};
/**
 * A thing held up to look. The card fan: seen from its thumb side, the thumb's pad on the top card's face, the fingers
 * behind, the faces to the player's eyes and tipped back a little, the forearm coming in from the lower corner. Any
 * other thing: fingers up, the palm (and the thing's face) to his eyes.
 */
export const lookPose = (side: HandSide, c: ShowcaseConfig, grip: Grip, eyes: Vec3, kind?: string, near = false): HandPose => {
  if (kind === "print") {
    // The picture is the paper's +Y, the narrow border its -Z. Face the paper, not the palm, to the eyes.
    const middle: Vec3 = [eyes[0] + sideX(side) * 0.075, eyes[1] - 0.09, eyes[2] - 0.31];
    return readPaperPose(grip, eyes, middle);
  }
  if (kind === "ranking_card") {
    // B397 (a): Held lower under the overhead lamp cone and tilted 47 deg upward so the card face
    // catches the overhead lamp directly (~10 deg off square to the eye, 0 self-light).
    const p: Vec3 = [sideX(side) * RANK_READ.out, c.seat.tableHeightM + RANK_READ.above, RANK_READ.z];
    const tilt = (RANK_READ.tiltDeg * Math.PI) / 180;
    const toEyeHoriz = norm([eyes[0] - p[0], 0, eyes[2] - p[2]]);
    const palm: Vec3 = norm([toEyeHoriz[0] * Math.cos(tilt), Math.sin(tilt), toEyeHoriz[2] * Math.cos(tilt)]);
    const fingers: Vec3 = norm([-toEyeHoriz[0] * Math.sin(tilt), Math.cos(tilt), -toEyeHoriz[2] * Math.sin(tilt)]);
    return { p, q: qFacing(fingers, palm), ...closedFor(grip) };
  }
  if (grip.up) {
    const held: Vec3 = [sideX(side) * FAN_UP.look.out, c.seat.tableHeightM + FAN_UP.look.above, FAN_UP.look.z];
    const at: Vec3 = near ? add(eyes, scale(sub(held, eyes), FAN_UP.lookNear)) : held;
    // from the line to his eyes the faces are turned a little away from the table's middle, about the upright, so that
    // the man across on the other side has no sight of them (the table's fanShownTo: backs to the men)
    const toEyes = rot(qAxis([0, 1, 0], (sideX(side) * FAN_UP.lookAwayDeg * Math.PI) / 180), norm(sub(eyes, at)));
    const across = norm(cross([0, 1, 0], toEyes));
    const back = (FAN_UP.lookBackDeg[side] * Math.PI) / 180;
    return fanUp(side, grip, at, add(scale(toEyes, Math.cos(back)), scale(cross(toEyes, across), Math.sin(back))), FAN_UP.lookLeanDeg[side]);
  }
  const p: Vec3 = [sideX(side) * 0.1, c.seat.tableHeightM + 0.17, 0.44];
  return { p, q: qFacing([0, 1, 0], norm([eyes[0] - p[0], 0.25 * (eyes[1] - p[1]), eyes[2] - p[2]])), ...closedFor(grip) };
};
/**
 * THE PINCH THAT DRAWS ONE CARD OUT OF A FAN THE OTHER HAND HOLDS UP (ruling B650, 3). The hand comes to the card's top
 * edge from the player's own side of it and from below his eyes: its fingers point level across to the card and
 * partly away from him, so the hand reaches in from his side of the fan as his forearm does; the index goes over the
 * card's top edge onto its face and the thumb behind it (the same faces the card's own grip has). The point of the
 * pinch is a little inside the top edge on the card's own middle line. The index is already curled as the grip has
 * it when the hand comes in and the last three fingers hang loose (straight, they would stand through the fan); the
 * card is drawn out up its own length before anything else.
 * The numbers were chosen by measure over every card of a held fan of five: the gap to the hand that holds the fan,
 * the gap of every part of the hand but the two that pinch to the other four cards, the bend the wrist is asked
 * for, and the wrist's height over the card's top edge.
 */
export const PULL = {
  /** The pinch: this far inside the card's top edge, on the card's own middle line, metres. */
  inFromTopM: 0.01,
  /**
   * The fingers: this far up from the level in the faces' plane, and this far out of that plane away from the player,
   * degrees; and the palm turned this far about the fingers from square to the card's face. By the hand that pulls:
   * the two held fans are not mirror images of each other (FAN_UP's lean and tip). Chosen by measure over 3,520 poses
   * a hand (ruling B732, 2): the wrist at the card and with the card drawn out within 0.49 m of its own shoulder,
   * the thumb's tip behind the card, and of those the least bend at the wrist.
   */
  riseDeg: { left: 40, right: 25 },
  awayDeg: { left: 15, right: 35 },
  rollDeg: { left: 35, right: 40 },
  // (The right hand's awayDeg was 25 until Dec 16, 2026. Its middle finger now comes in, closes and draws the card
  // out at the single card's own curl, on the card's back with the index (grips.ts, SINGLE_CARD_PINCH), and at 25
  // its tip's ball stood 0.9 mm in a card of the fan; MEASURED over the fan of five at 35: 6.2 mm clear, the ring
  // and the little finger 20.3 mm, and every rule of tests/hands.pull.test.ts for the pose kept.)
  /** The card is drawn out this far up its own length and this far back to the hand's own side, metres. */
  outM: 0.07,
  asideM: 0.07,
  /** The wrist is never higher than the card's top edge plus this, metres (the ruling's number). */
  wristOverTopMaxM: 0.06,
  /**
   * The index's curl as the hand comes in for the card: its tip is laid on the card's face inside the top edge. It
   * was the single card's grip's own index curl until that grip was fit on the clay (grips.ts, SINGLE_CARD_PINCH,
   * Dec 15, 2026); the reach is as it was and the fingers go to the grip's curls as the card is drawn out.
   */
  indexCurl: 0.64,
} as const;
export const pullPose = (side: HandSide, card: ThingShape): { pose: HandPose; closed: { pinch: number; curl: FiveFingers }; away: Vec3; at: Vec3; topY: number } => {
  const grip = gripFor(side, card);
  const face = rot(card.q, [0, 1, 0]);
  const top = rot(card.q, [0, 0, -1]); // up the card
  const wide = rot(card.q, [1, 0, 0]);
  const long = card.halfLength ?? card.radius; // half its length
  const half = card.radius; // half its width
  // level across the faces, to the right of one who looks at them; a card lying flat has no such line: the room's own
  let across = cross([0, 1, 0], face);
  across = len(across) < 1e-6 ? [1, 0, 0] : norm(across);
  const rise = (PULL.riseDeg[side] * Math.PI) / 180;
  const out = (PULL.awayDeg[side] * Math.PI) / 180;
  // from the hand's own side toward the card, in the faces' plane; then turned out of it, away from the player
  const inPlane = norm(add(scale(across, -sideX(side) * Math.cos(rise)), scale(cross(face, across), Math.sin(rise))));
  const fingers = norm(add(scale(inPlane, Math.cos(out)), scale(face, -Math.sin(out))));
  const square = norm(sub(face, scale(fingers, dot(face, fingers))));
  const roll = (PULL.rollDeg[side] * Math.PI) / 180;
  const q = qFacing(fingers, add(scale(square, Math.cos(roll)), scale(cross(fingers, square), Math.sin(roll))));
  // on the card's own middle line: a tracked hand's pinch takes the card whose middle is nearest, and at a corner
  // that is the next card's
  const at = add(card.p, scale(top, long - PULL.inFromTopM));
  // the index's tip, curled as the grip has it, lies on the card's face there
  const loose = CARD_LOOSE[side].held;
  // the middle finger: the left hand's is one of the loose three until the card is held; the right hand's, which
  // meets the fan's stacked side, is at the grip's own curl from the reach in (it lies on the card's back with the
  // index and never has to pass the fan's other cards to get there)
  const middle = side === "left" ? { coming: CARD_LOOSE.left.coming, held: loose } : { coming: grip.curl[2], held: grip.curl[2] };
  const indexTip = handPoints(side, { p: [0, 0, 0], q: [0, 0, 0, 1] }, grip.pinch, [grip.curl[0], PULL.indexCurl, loose, loose, loose]).tips[1];
  const corners = [1, -1].map((k) => add(card.p, add(scale(top, long), scale(wide, k * half)))[1]);
  return {
    pose: { p: sub(add(at, scale(face, HAND.tipRadius + card.halfHeight)), rot(q, indexTip)), q, pinch: 0, curl: [CURLS.open[0], PULL.indexCurl, middle.coming, CARD_LOOSE[side].coming, CARD_LOOSE[side].coming] },
    // the reader of tracked hands knows a pinch by the thumb's and the index's tips coming together; the last three
    // fingers go to CARD_LOOSE.held and no further, clear of the fan's other cards (grips.ts, CARD_LOOSE)
    closed: { pinch: 1, curl: [CURLS.pinchRest[0], CURLS.pinchRest[1], middle.held, loose, loose] },
    away: add(scale(top, PULL.outM), scale(inPlane, -PULL.asideM)),
    at,
    topY: Math.max(...corners),
  };
};
/** A thing turned to face the men: the card fan's faces straight down the table from the player, the hand raised nearer his shoulder so the wrist bends no more than a living one. */
export const showPose = (side: HandSide, c: ShowcaseConfig, grip: Grip): HandPose => {
  if (grip.up) return fanUp(side, grip, [sideX(side) * FAN_UP.show.out, c.seat.tableHeightM + FAN_UP.show.above, FAN_UP.show.z], [0, 0, -1], FAN_UP.showLeanDeg[side]);
  const p: Vec3 = [sideX(side) * 0.1, c.seat.tableHeightM + 0.19, 0.4];
  return { p, q: qFacing([0, 1, 0], [0, 0, -1]), ...closedFor(grip) };
};
/** How far below the wrist the lowest knuckle or fingertip of a pose is, with the skin. */
export const lowestBelowWrist = (side: HandSide, q: Quat, pinch: number, curl: FiveFingers): number => {
  const pts = handPoints(side, { p: [0, 0, 0], q }, pinch, curl);
  return -Math.min(...pts.tips.slice(1).map((p) => p[1]), ...pts.knuckles.map((p) => p[1])) + HAND.tipRadius;
};
/** A fist over a spot of the felt, its knuckles `above` metres over it (negative: struck into it). */
export const knockPose = (side: HandSide, c: ShowcaseConfig, at: Vec3, above: number): HandPose => {
  const q = reachTurn(side, c, at, "down", 0);
  const drop = lowestBelowWrist(side, q, 0, CURLS.knock);
  const pts = handPoints(side, { p: [0, 0, 0], q }, 0, CURLS.knock);
  const k = pts.knuckles[1];
  return { p: [at[0] - k[0], c.seat.tableHeightM + above + drop, at[2] - k[2]], q, pinch: 0, curl: CURLS.knock };
};
/** The left wrist raised to the reading pose (WATCH_READ: 0.28 m from the eyes, inside the lamp cone), tilted WATCH_READ.tiltDeg toward the overhead lamp (within 15 deg of square to the eye; B436 3), level with the room, clear of every man's head and the player's head. */
export const watchPose = (_c: ShowcaseConfig, eyes: Vec3, besideFan = false): HandPose => {
  const read = besideFan ? WATCH_BESIDE_FAN : WATCH_READ;
  const p: Vec3 = add(eyes, read.off);
  const toEyes = norm(sub(eyes, p));
  const upPerp = norm([0 - toEyes[0] * toEyes[1], 1 - toEyes[1] * toEyes[1], 0 - toEyes[2] * toEyes[1]]);
  const tilt = (read.tiltDeg * Math.PI) / 180;
  const cTilt = Math.cos(tilt);
  const sTilt = Math.sin(tilt);
  const faceNormal = norm([
    toEyes[0] * cTilt + upPerp[0] * sTilt,
    toEyes[1] * cTilt + upPerp[1] * sTilt,
    toEyes[2] * cTilt + upPerp[2] * sTilt,
  ]);
  const rawRight = cross([0, 1, 0], faceNormal);
  const right = Math.hypot(rawRight[0], rawRight[1], rawRight[2]) > 1e-6 ? norm(rawRight) : ([1, 0, 0] as Vec3);
  // (the fingers as at rest, not curled under: two readers saw the curled hand as four lumps with no finger end and
  // no nail, the lead's B3225; tests/hands.watch-fingers.test.ts holds four fingers showing their length)
  const face = qFacing(right, [-faceNormal[0], -faceNormal[1], -faceNormal[2]]);
  const { yawDeg, rollDeg } = WATCH_BESIDE_FAN;
  const q = besideFan
    ? qMul(qMul(qAxis([0, 1, 0], yawDeg * Math.PI / 180), face), qAxis([0, 1, 0], rollDeg * Math.PI / 180))
    : face;
  return { p, q, pinch: 0, curl: CURLS.rest };
};
/** The withdrawn wrist is located by a reach from below the right shoulder, biased into the back of the left wrist. */
// (`ready` was [0.12, -0.18, 0] while the left hand read the watch with its fingers curled under. With the fingers as at
// rest the way from one item's ready place to the next ran through the left index and middle fingers' ends, 12.9 mm
// deep; from this place, lower and nearer the player, no left finger's end comes within 20 mm of the right hand.)
export const PRESS = { reach: 1, into: 0.9, fromBelowM: 0.15, ready: [0.12, -0.24, 0.05] as Vec3 };
// The approach from below is a good place to wait, not a direction to keep through the press:
// at the dial the wrist bent 108 degrees. Turn the palm during the approach, then translate
// the fingertip along the item's normal. The far label needs the knuckles turned out earlier.
const pointing = (yaw: number, pitch: number, roll: number): Quat => {
  const rad = Math.PI / 180;
  return qMul(qMul(qAxis([0, 1, 0], yaw * rad), qAxis([1, 0, 0], pitch * rad)), qAxis([0, 0, 1], roll * rad));
};
const PRESS_TURN = {
  watch: pointing(-20, 35, -95),
  leave: pointing(-20, 40, -95),
  seat: pointing(-38, 31, -16),
  seatReady: pointing(0, 25, -20),
};
const pressTarget = (c: ShowcaseConfig, leftWrist: Pose, item: WatchItem, off: number): Vec3 => {
  const spot = watchSpots(c, leftWrist)[item].at;
  // off the spot along the way out of what is pressed: the watch's own face (it rides the sleeve's bone, which bends
  // against the hand), the back of the wrist for the help's two items
  const out: Vec3 = item === "watch" ? watchButton(leftWrist, c).out : [0, 1, 0];
  const lift = 0.01 + off;
  return add(leftWrist.p, rot(leftWrist.q, [spot[0] + out[0] * lift, spot[1] + out[1] * lift, spot[2] + out[2] * lift]));
};
const wristAt = (target: Vec3, q: Quat) => sub(target, handPoints("right", { p: [0, 0, 0], q }, 0, CURLS.point).tips[1]);

/** Controller pose generator. Its shoulder-relative orientation is part of the sampled grip, not just the final fingertip position. */
export const pressPose = (c: ShowcaseConfig, leftWrist: Pose, item: WatchItem, off: number, ready = false): HandPose => {
  const target = pressTarget(c, leftWrist, item, off);
  const back = rot(leftWrist.q, [0, 1, 0]);
  const along = rot(leftWrist.q, [0, 0, -1]);
  // The finger comes onto the back of the wrist along the right arm's own way to it (from under the right shoulder)
  // and leans into the face; the curled fingers hang on the player's side of the watch, clear of the left hand's own
  // fingers. Straight in from the side of the eyes (as it was while the watch was read at 0.39 m) the right hand
  // stood on the line of sight: with the watch read at 0.28 m its nearest part was 0.057 m from the eyes.
  const from: Vec3 = add(shoulderOf("right", c), [0, -PRESS.fromBelowM, 0]);
  const fingers = norm(add(scale(norm(sub(target, from)), PRESS.reach), scale(back, -PRESS.into)));
  const hang = cross(along, back);
  const q = qFacing(fingers, hang[1] < 0 ? hang : [-hang[0], -hang[1], -hang[2]]);
  const p = wristAt(target, q);
  return { p: ready ? add(p, PRESS.ready) : p, q, pinch: 0, curl: CURLS.point };
};

/** Mouse and scripted reaches turn the palm during approach, retaining the same withdrawn anchor. */
export const authoredPressPose = (c: ShowcaseConfig, leftWrist: Pose, item: WatchItem, off: number, ready = false): HandPose => {
  if (ready) {
    const anchor = pressPose(c, leftWrist, item, off, true);
    return item === "seat" ? { ...anchor, q: PRESS_TURN.seatReady } : anchor;
  }
  const q = PRESS_TURN[item];
  return { p: wristAt(pressTarget(c, leftWrist, item, off), q), q, pinch: 0, curl: CURLS.point };
};
