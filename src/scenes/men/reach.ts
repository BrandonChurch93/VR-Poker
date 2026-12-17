// THE REACH OF VINCE'S AND DONNIE'S RIGHT HAND TO THE STACKS IT PUTS IN THE POT, AND THEIR GIVER OF STEPS
// (the lead's rulings B528, B734 (4), B775 (2)(c) and B795 (1), Dec 5, 2026).
//
// "A thing moves when the hand that moves it is at it." A man's stacks lie in two piles (the table's
// `moneySpots`), 6 mm a stack, and a push takes from the top of the higher pile first: where the stack he
// takes lies is another place on every push (MEASURED Dec 5: the tops from 3 to 183 mm over the felt, 42 of
// 131 pushes of Vince's from both piles at once). No pose of a clip can be at it. So:
//
//   1. THE ARM IS SOLVED on every drawing of a push clip (`Reach.apply`, called by the man's `drawAt` after
//      the breath): the right hand is brought over his two piles, one finger's pad over each, at the height
//      of the top stack of this push, on the clip's own step of the grab (the "touch"). On the clip's step of
//      the push (the "let go") the hand is at the clip's own pose, and on the step before it stands 51 mm
//      short of it on the line from the pot: its last step with the stack is a shove, so the stack does not
//      leave the hand faster than the hand went. Two bones are turned (`upper_arm_R`, `forearm_R`) and the
//      hand keeps the clip's turn but for a turn about the upright that lays the two pads on the piles' line.
//   2. THE GIVER (`registerHandSteps`) answers the same places from the move alone: the clip the body plays
//      for the move's action and variant, the foot of the pad over the pile the stack lies in (the
//      point under the pad's middle at the height of the pads' lowest point), on every step from the touch
//      to the let go. It reads no world and keeps nothing: asked again for a still it answers the same.
//
// What the giver cannot know from one move is how high the top stack of the same push lies when this stack is
// not the top one (the hand goes to the top one). It takes the stack's own height, raised by 6 mm for every
// two stacks before it in its half of the push. The reader keeps a stack as it lay under the hold at the
// touch, so this moves no stack at the touch; it changes how far the stack sinks on its way by 6 mm at most.
//
// The hold is given on whole steps of the puppet (15 a second), as the body is drawn: a stack in the hand
// stands between two steps and goes a whole step's way on the tick of the next.
//
// Before the touch and after the last let go the solve is eased in and out, so a hand that is not attached
// (no reach) and one that is draw the same pose on the clip's first and last steps.
//
// A TOUCH THAT COMES LATER (the lead's ruling B890 (3), rule (a), Dec 5, 2026): "when the wrist starts farther
// from the first touch than the clip's way in allows at 60 mm a tick, the action begins on the same tick and
// its touch comes later by as many steps as the way needs; whatever is keyed to the touch (the stack's move,
// the sound's cue) stays keyed to the touch and moves with it." The count of steps (`lateOf`) is a closed
// form of the clip and the place of the highest stack of the move, so the body and the giver have the same:
// the way from the wrist of the home pose to the wrist at the first touch and `REACH.startM` more (the hand
// does not start at the home pose's place to the millimetre), over 60 mm, less the steps the clip has to its
// first touch. The body's way in is stretched over those steps more; from the touch on the
// clip's own steps are drawn that many steps later, and its last ones (the hand home and standing) are not
// drawn: the performance is as long as it was. The giver's touch and let go are that many steps later.
// The highest stack of the move is read off the move (`HandMove.top`) and off the things' stamps (`TOP`):
// the table writes them. Where there is none the count is 0 and everything is as before.
import * as THREE from "three";
import { clockNumbers, type ShowcaseConfig } from "../../core/config";
import type { ManState, Vec3, World } from "../../core/world";
import { TABLE_GUARD_ROWS } from "./tableguard.rows";
import { registerHandSteps, registerOwnBreak, registerTouchTick, STEPS, type HandMove, type HandMoveKind, type HandSteps, type StepsGiver, type TouchNamer } from "../table/handsteps";
import { pathEnd } from "../table/cards";
import { moneySpots, pileSpots, placeOf, TABLE } from "../table/layout";
import { kindOf, qLying } from "../table/kinds";
import { OVER } from "../table/onmove";
import type { Drawn } from "./drawn";
import { jacketReachAt } from "./jacketreach";
import type { LateClip, LateTable } from "./latestep";
import { PUSH_STEPS } from "./pushsteps";

export type ReachSeat = "Vince" | "Donnie";

export { PUSH_STEPS } from "./pushsteps";

/** The kinds of move this reach is for: a man's stacks to the pot. */
export const PUSH_KINDS: ReadonlySet<HandMoveKind> = new Set<HandMoveKind>(["ante", "bet", "call", "raise"]);

/** TUNING. */
export const REACH = {
  /** A stack's height, metres (src/scenes/table/money.ts lays one every 6 mm). */
  stackM: 0.006,
  /** The lowest point of the two pads stands this far over the top stack's upper face at the touch, and of all five over the felt, metres. */
  clearM: 0.0005,
  /** The most the hand is turned about the upright to lay its two pads on the piles' line, degrees. */
  yawMostDeg: 25,
  /** Puppet steps the solve is eased in over before the first touch, and out over after the last let go. */
  easeSteps: 4,
  /** The arm is never stretched past this share of its length. */
  stretchMost: 0.999,
  /** The rail's breadth past the felt's edge, and how far over the felt's top the wrist's joint is kept inside it, metres. */
  railM: 0.012,
  wristOverM: 0.015,
  /** The hand's last step with a stack, toward the pot, to the clip's push pose: over the table's first step of a thing that goes on alone (0.05), under its most in a tick (0.06). Metres. */
  shoveM: 0.051,
  /**
   * TRIAL, the fourth form of the follow (the lead's B5372 (4), Dec 9, 2026; bars in
   * kit/notes/men_follow_hand_bars4.txt): the hand goes on at once after its last let go, and what is DRAWN of it
   * goes in equal steps. Where the clip's own wrist stands (a step under `stillM`) on one of the first two steps
   * after the last let go of a move that takes a stack: the way through the reach's own wanted wrists (the file's
   * with the reach's share of its lift over the felt) from the let go's step to the step this many after it
   * (fewer where the clip's wrist stands again from the third on, or where the reach's ease ends before) is gone
   * in straight steps of one length. The push pose, the let go, the giver's hold and the stack's way are not
   * touched; the hand's turn and the fingers are the clip's own step's.
   */
  goOnSteps: 6,
  /** A stack further than this from both of his piles' spots, flat, lies on neither, metres. */
  pileM: 0.045,
  /** A hand's way in a tick, at most: the bar the lead set (B843 (2), B890 (3)), the table's own for a thing (STEPS.stepMostM). Metres. */
  stepMostM: STEPS.stepMostM,
  /**
   * How much longer than the way counted from his home pose's wrist the hand's way in may be, metres: the
   * hand starts where the breath, the shoulders' turn with his look and the pose he was in have it, and the
   * giver knows none of them. MEASURED Dec 5, 2026 on night.first seeds 2, 1987, 3, list read, rough, 302
   * ways in: the drawn way was at most 32.0 mm (Vince), 19.7 mm (Donnie) longer than the counted one.
   */
  startM: 0.035,
  /**
   * The way over the table's edge (the lead's B926 (2)), for a hand that comes into a push from under the
   * table's top (Donnie's, out of his pocket after a top up): how far over the rail's top the wrist's joint
   * goes before it comes in over the table, and how far out from the table's middle it is when it does.
   * MEASURED on his rough body: the pads of that hand hang to 71 mm under the wrist and 120 mm ahead of it.
   */
  edgeOverM: 0.088,
  edgeOutM: 0.7,
  /** Where no stack is under the hand of a push clip come into from a top up, the pads' lowest point rides this far over the table's top, metres (B1001 (1)). */
  padOverM: 0.001,
  /** A wrist that goes under this from one step of a clip to the next stands, metres. */
  stillM: 0.004,
} as const;

/**
 * TUNING of THE MONEY HE TOPPED UP WITH, IN HIS HAND (the lead's B8024 (4)(ii) and B8039 (2), Dec 15, 2026: "the
 * money comes into the hand on the push's way in after a top up; no stack is made in the air and none flies with
 * no hand"). See `Brought` in `makeReach`.
 */
export const BRING = {
  /**
   * Where the wad's middle is under his hand: this share of the way from his wrist to the knuckle of his middle
   * finger (a stack is 134 mm long, his palm 105: under the knuckle it stood out past his fingers, and with
   * the hand's turn on the way in it went 69.5 mm in a tick at Vince's top up of tick 68312, seed 1987; MEASURED).
   */
  alongPalm: 0.5,
  /** The top of the wad under that point of his palm, metres. */
  underM: 0.012,
  /** The wad's underside over the highest of his piles under it, metres. */
  clearM: 0.006,
  /** The wad's underside over the rail's top where it comes in over the edge, metres. */
  railClearM: 0.005,
  /** After his last let go the hand comes down to the clip's own height by this much a step at the most, metres. */
  downM: 0.03,
  /** Two stacks of one grab of the push leave his hand this many ticks apart, the lower first. */
  apartTicks: 2,
  /**
   * Whether the push's OWN stacks of a top up (the table restamps them with the push's kind, `mvFromHand`) ride
   * in the wad too. NOT YET: tests/men.reach.test.ts (a test of record) reads every stack of a push kind; one
   * with the hand's steps must be at the pads of his fingers from the touch to the let go (30 mm), and every
   * one, drawn or not, may step 60 mm a tick at the most from the place the world made it in (the air before
   * his chest). A stack under his palm that is first drawn in his hand keeps neither (MEASURED Dec 15, 2026
   * with this on: Vince 4 and Donnie 10 stacks of the three nights over 60 mm, to 342.1 mm). Off, they are
   * drawn as before the mend: with no hand's steps, by the table.
   */
  pushOwn: false,
} as const;

/**
 * THE TOP UP WHOLE (the lead's B8233, Dec 15, 2026). By top-up clip: the step his right hand has the money
 * (in his jacket; in his pocket) and the step the clip lets it go at his piles. MEASURED on the two files'
 * right wrists: Vince's stands at his jacket on steps 6 to 9 and over his piles on 16 to 19; Donnie's turns
 * at his pocket on step 6, is up over the rail by 8, and stands over his piles on 14 and 15.
 */
export const TOP_UP_STEPS: Readonly<Record<string, readonly [touch: number, letGo: number]>> = {
  "vince.action.top-up-his-money.1": [9, 19],
  "donnie.action.top-up-his-money.1": [8, 15],
};
/** Half the length of a stack under his palm, metres: how far from the palm's point the wad is over the table. */
export const WAD_HALF_M = 0.067;

/** The stamp's keys of the place the highest thing of a move lay at (the table writes them: src/scenes/table/handsteps.ts). */
export const TOP = ["mvTx", "mvTy", "mvTz"] as const;

/** What the reach needs of a built man. */
export interface ReachBody {
  root: THREE.Object3D;
  bones: readonly THREE.Object3D[];
  clips: ReadonlyMap<string, { steps: number }>;
  names: ReadonlySet<string>;
  pose(name: string, step: number): void;
}

/** What is drawn (src/scenes/men/drawn.ts): the performance and its step. */
interface NowLike {
  name: string;
  step: number;
  as: string;
  /** The same performance on the step its going-over began (src/scenes/men/drawn.ts, `Drawn.over`). */
  over?: { name: string; step: number; as: string };
}

/** How he came into the action he is doing (src/scenes/men/drawn.ts, `enteredAt`). */
export interface CameIn {
  /** The step of the action's performance that was drawn first. */
  step: number;
  /** What was drawn of him on the puppet step before it. */
  before: Drawn;
}

/**
 * The tick at which his look's turn of the shoulders stands as it stood before the action's first step (the
 * lead's B1586 (1): the reach takes the way's start with the look's yaw of then, not this drawing's). A plain
 * function of his slice:
 *  - the look began before the action: the tick before the action's first, the same look on the same slice;
 *  - the look began with the action or inside it: the look's own first tick, where each part still aims at the
 *    slice's from-points (`lookFromShoulders`: where his shoulders aimed when the look began). With a look that
 *    begins on the action's first tick that is the yaw of the tick before; with one that begins later it is
 *    the yaw of the tick before the look, and the way's start steps once by what the look before had turned
 *    since the action began (the slice holds no look before this one).
 */
export const lookTickBefore = (s: { readonly actionSince: number; readonly lookSince?: number }): number => Math.max(s.lookSince ?? 0, s.actionSince - 1);

/** The world's things and its tick, as far as the reach reads them (a face's world, drawn on a bench, has no things). */
export type ThingsOf = { readonly things?: Readonly<World["things"]>; readonly tick?: number };

/** Null: his two piles. Or the flat place of a stack that lies on neither. */
type Where = readonly [number, number] | null;

/** One grab of a clip: the two fingers whose pads stand over pile 0 and pile 1 at its touch. */
export interface Grab {
  fingers: readonly [string, string];
  /** The hand's turn about the upright that lays the two pads on the piles' line, radians. */
  yaw: number;
  /** How far each pad's middle is left from its pile's spot, flat, with that turn, metres. */
  missM: number;
  /** In the hand's own frame: the middle between the two pads at the touch. */
  grip: THREE.Vector3;
  /** How far under the grip the two pads' lowest point is at the touch, metres. */
  underM: number;
}

interface Track {
  steps: number;
  pairs: readonly (readonly [number, number])[];
  /** The bone hand_R in the room on every step of the clip as the file poses it. */
  hand: THREE.Matrix4[];
  /** In the hand's own frame, by finger: the middle of its pad on every step. */
  pad: Map<string, THREE.Vector3[]>;
  /** Depth of each posed finger below the middle of its own pad. */
  depth: Map<string, number[]>;
  /** By grab. */
  grabs: Grab[];
  /** On every step: how far under the hand's joint the lowest point of the five pads is, metres (negative: under). */
  low: number[];
  /** How many of the clip's last steps have the hand where the last step has it (the last one counted). */
  tail: number;
}

/** What `Reach.apply` did on a drawing: for tests and probes. */
export interface Reached {
  /** The share of the solve on this step: 0 none, 1 the hand is where the giver says. */
  share: number;
  /** How far the wrist was left from where it was asked to be, metres (0: the arm reached). */
  shortM: number;
  /** How many steps later than the clip's the first touch of this performance comes (0: on the clip's own step). */
  late: number;
  /** On a paced step of the way in: where the way begins, the wrist of the step before the action's first (metres, the world's). The tests read it. */
  from?: readonly [number, number, number];
  /** On a push after a top up with the money in his hand: how many stacks the wad under his palm is high on this step. */
  money?: number;
}

export interface Reach {
  seat: ReachSeat;
  /** The two pile spots of the table, flat: [x, z]. */
  piles: readonly (readonly [number, number])[];
  /** The clips with a row of PUSH_STEPS in his file. */
  clips: readonly string[];
  /** The grabs of a clip, in the order of its row of PUSH_STEPS. */
  grabsOf(clip: string): readonly Grab[];
  /**
   * TRIAL (`REACH.goOnSteps`): the way the wrist goes on after the let go of grab `grab`, were that the move's last
   * grab that takes a stack. `n`: the steps it is gone over; `stepsM`: the n straight steps as they are laid
   * (one length); `todayM`: the same steps without the form; `aheadM`: how far the wrist stands from the place
   * without the form on each step; `underM`: the most the wrist's joint stands under the reach's floor for a
   * step's own pose on a step of it (0: on none). Null: the clip's own steps (its wrist does not stand on the
   * first two steps after that let go, or goes nowhere).
   */
  goOnOf(clip: string, grab: number): { n: number; stepsM: number[]; todayM: number[]; aheadM: number[]; underM: number } | null;
  /**
   * Solves his right arm for what is drawn. Null: nothing was done (no push clip, no stack of his on a move, or
   * outside the eases). With `entered` (his played.ts's `enteredOf`) and `poseBefore` (writes the pose it is
   * given with what this drawing laid on top of its own: the shoulders' turn, the breath) the hand's way in
   * to the first touch is paced evenly from where the wrist was drawn on the step before the action's first:
   * the same length on every step of it. Without them: the solve eased in over the last `easeSteps` before
   * the touch on the clip's own way.
   */
  apply(world: ThingsOf, s: Readonly<ManState>, now: Readonly<NowLike>, entered?: (of?: Readonly<ManState>) => CameIn | null, poseBefore?: (d: CameIn["before"]) => void): Reached | null;
  /**
   * What to pose him as on this drawing: `now` itself, or, where the first touch of the push he is on comes
   * later (rule (a) at the head of this file), the same performance on the clip's step for this step of it.
   * Call it before the pose is written; `apply` takes `now` as the performance has it.
   */
  drawnOf<T extends NowLike>(world: ThingsOf, s: Readonly<ManState>, now: T, entered?: (of?: Readonly<ManState>) => CameIn | null): T;
  /**
   * How many steps later than the clip's the first touch comes for a push whose highest stack lies at `top`
   * (null: 0), and the way's length it is counted from, metres. Null for a clip with no reach.
   */
  lateOf(clip: string, top: Readonly<Vec3> | null): { late: number; wayM: number; first: number; tail: number } | null;
  /** The clip's step drawn on a step of its performance whose first touch is `late` steps late. */
  clipStepOf(clip: string, step: number, late: number): number;
  /** The wrist of his home pose in the room: where the count of late steps takes the hand to start from. */
  homeWrist: Readonly<Vec3>;
  /** Whether his raise of six on his roll's break, one of his lying at `lie`, is his hand's (Vince's two columns). */
  sixTakes(lie: Readonly<Vec3>): boolean;
  giver: StepsGiver;
  /**
   * The giver for the stacks he tops up with (kind "top_up", and a push's own stacks that are of his top up): they
   * are his hand's on the push's way in, which the move alone does not say, so this answers only that they are
   * not out before the top up's clip ends, and the `namer` says the rest. `giver` itself answers null for them
   * (tests/men.reach); `registerReach` registers the two as the seat's one giver.
   */
  bringer: StepsGiver;
  /** Where the namer has a stack of a top up on a tick, for the tests and the reader: null where it names nothing. */
  broughtAt(move: Readonly<HandMove>, tick: number, world: Readonly<World>): { touch: number; letGo: number; at: Vec3 } | null;
  /**
   * THE TICK HIS DRAWN HAND IS AT A STACK, NAMED TO THE TABLE (the lead's B2813 (2) and B2820 (3), Dec 7, 2026:
   * "the touch wins over the drawn stack, the clock wins over the night ... The drawn stack leaves on the later of
   * the clock's tick and the touch's tick; it never leaves before the touch"; the table's input, B2817 (1),
   * src/scenes/table/handsteps.ts, `registerTouchTick`). Where his push cut a sip, the sip's own steps home are
   * drawn before the push's clip (src/scenes/men/drawn.ts), so his drawn hand is at the stack that many drawn
   * steps after the giver's `touch`, which is a form of the move alone and knows nothing of the way home. The
   * namer reads the way's length off his slice (`lateOfStart`, his played.ts) and answers the giver's touch, let
   * go and hold that many steps later (the table's `NamedTouch`, its commit 49c67450), with the tick the DRAWN
   * clip is cut (`cutOfStart`; null: it plays to its last step, his rest begun at the clock's end does not cut
   * it). Null where no steps home are drawn (the stack is drawn as it was, to the last bit) and where the reach
   * was made without `lateOfStart`. The giver stays a closed form of the move.
   */
  namer: TouchNamer;
  /**
   * The numbers the count of late steps is a closed form of, for a reader that holds no body's file (the lead's
   * B3408 (1), B3413; src/scenes/men/latestep.ts counts over them, src/scenes/men/headtable.tool.ts writes them
   * into his head.json). Nothing here reads it: `lateOf` and `drawnOf` above stay the reach's own.
   */
  lateTable(): LateTable;
}

/** The place of the highest thing of a move as the table wrote it on a move, or null. */
const topOfMove = (move: Readonly<HandMove>): Vec3 | null => {
  const t = (move as { top?: unknown }).top;
  return Array.isArray(t) && t.length === 3 && t.every((n) => typeof n === "number" && Number.isFinite(n)) ? (t as unknown as Vec3) : null;
};

const UP = new THREE.Vector3(0, 1, 0);
const share = (u: number): number => Math.min(1, Math.max(0, u));

/** Which grab of the clip takes the `nth` of `of` stacks: the first half the first, the rest the second. */
export const pairOf = (nth: number, of: number, pairs: number): number => (pairs < 2 ? 0 : nth < Math.ceil(of / 2) ? 0 : 1);
/** The first `nth` of a pair. */
const firstOf = (pair: number, of: number): number => (pair === 0 ? 0 : Math.ceil(of / 2));

/**
 * The shares on a step (it may lie between two steps): `abs`, how much of the hand's place is the clip's own
 * with the reach laid on (0: as drawn without a reach); `pair`, the grab the hand is going to or carrying
 * from; `to`, how much of the way to the piles it stands (1 at the touch, 0 at the let go).
 */
export const sharesAt = (track: { steps: number; pairs: readonly (readonly [number, number])[] }, f: number): { abs: number; pair: number; to: number } => {
  const pairs = track.pairs;
  const first = pairs[0]![0];
  const last = pairs[pairs.length - 1]![1];
  const from = Math.max(0, first - REACH.easeSteps);
  const until = Math.min(track.steps - 1, last + REACH.easeSteps);
  const abs = f <= first ? (first > from ? share((f - from) / (first - from)) : 1) : f <= last ? 1 : until > last ? 1 - share((f - last) / (until - last)) : 0;
  for (let p = 0; p < pairs.length; p++) {
    const [touch, letGo] = pairs[p]!;
    if (f > letGo) continue;
    const since = p === 0 ? from : pairs[p - 1]![1];
    const to = f <= touch ? (touch > since ? share((f - since) / (touch - since)) : 1) : letGo > touch ? 1 - (f - touch) / (letGo - touch) : 0;
    return { abs, pair: p, to };
  }
  return { abs, pair: pairs.length - 1, to: 0 };
};

const _a = new THREE.Vector3();
const _b = new THREE.Vector3();
const _c = new THREE.Vector3();
const _s = new THREE.Vector3();
const _e = new THREE.Vector3();
const _w = new THREE.Vector3();
const _n = new THREE.Vector3();
const _q = new THREE.Quaternion();
const _now = new THREE.Quaternion();
const _parent = new THREE.Quaternion();
const _scale = new THREE.Vector3();

/** Turns a bone by `q` in the room, about its own joint. */
const turnInRoom = (bone: THREE.Object3D, q: THREE.Quaternion): void => {
  bone.getWorldQuaternion(_now);
  if (bone.parent) bone.parent.getWorldQuaternion(_parent);
  else _parent.identity();
  bone.quaternion.copy(_parent.invert()).multiply(_q.copy(q).multiply(_now));
  bone.updateMatrixWorld(true);
};

/**
 * Two bones to a place: the elbow is bent until the wrist is as far from the shoulder as `wrist` is, then the
 * upper arm is turned the short way until the wrist is at it; the hand is given `turn` in the room. The
 * elbow keeps the side the pose had it on. Returns how far the wrist is left from `wrist`, metres.
 */
export const solveArm = (upper: THREE.Object3D, fore: THREE.Object3D, hand: THREE.Object3D, wrist: THREE.Vector3, turn: THREE.Quaternion): number => {
  upper.getWorldPosition(_s);
  fore.getWorldPosition(_e);
  hand.getWorldPosition(_w);
  const l1 = _e.distanceTo(_s);
  const l2 = _w.distanceTo(_e);
  const d = Math.min((l1 + l2) * REACH.stretchMost, Math.max(Math.abs(l1 - l2) + 1e-4, wrist.distanceTo(_s)));
  _a.copy(_s).sub(_e);
  _b.copy(_w).sub(_e);
  const bent = _a.angleTo(_b);
  const want = Math.acos(Math.min(1, Math.max(-1, (l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2))));
  _n.crossVectors(_a, _b);
  if (_n.lengthSq() < 1e-12) _n.crossVectors(_a, UP);
  if (_n.lengthSq() < 1e-12) _n.set(1, 0, 0);
  _n.normalize();
  turnInRoom(fore, _q.setFromAxisAngle(_n, want - bent));
  hand.getWorldPosition(_w);
  _a.copy(_w).sub(_s).normalize();
  _b.copy(wrist).sub(_s).normalize();
  turnInRoom(upper, new THREE.Quaternion().setFromUnitVectors(_a, _b));
  if (hand.parent) hand.parent.getWorldQuaternion(_parent);
  else _parent.identity();
  hand.quaternion.copy(_parent.invert()).multiply(turn);
  hand.updateMatrixWorld(true);
  return hand.getWorldPosition(_w).distanceTo(wrist);
};

const PAD = /^(thumb|index|middle|ring|little|pinky)_3_R$/;

/**
 * Reads a seated man's push clips and makes his reach. `clipOf` is his played.ts: the clip his body plays for
 * an action and variant of the puppet's. The man is left in the pose of `home`. `held`: the performance whose
 * step 0 he holds when nothing plays (his played.ts's HOME_PERFORMANCE); without it `home`.
 */
export const makeReach = (
  man: ReachBody,
  seat: ReachSeat,
  cfg: ShowcaseConfig,
  clipOf: (action: string, variant: number) => string | null,
  home: string,
  held?: string,
  lateOfStart?: (s: Readonly<ManState>, since: number) => number | null,
  cutOfStart?: (s: Readonly<ManState>, since: number) => number | null | undefined,
): Reach | null => {
  const clock = clockNumbers(cfg);
  const k = Math.max(1, Math.round(clock.tickHz / clock.puppetStepHz));
  const names = [...man.clips.keys()].filter((n) => PUSH_STEPS[n]).sort();
  if (names.length === 0) return null;
  const bone = (name: string) => man.bones.find((o) => o.name === name);
  const upper = bone("upper_arm_R");
  const fore = bone("forearm_R");
  const hand = bone("hand_R");
  if (!upper || !fore || !hand) return null;
  const spots = moneySpots(seat).stacks.map((s) => [s.at[0], s.at[1]] as const);
  if (spots.length < 2) return null;

  // The pads: the points of his skin that hang most on the last bone of each finger of the right hand.
  const pads = new Map<string, { mesh: THREE.SkinnedMesh; i: number }[]>();
  man.root.traverse((o) => {
    const mesh = o as THREE.SkinnedMesh;
    if (!mesh.isSkinnedMesh) return;
    const si = mesh.geometry.getAttribute("skinIndex");
    const sw = mesh.geometry.getAttribute("skinWeight");
    for (let i = 0; i < si.count; i++) {
      let most = 0;
      for (let c = 1; c < 4; c++) if (sw.getComponent(i, c) > sw.getComponent(i, most)) most = c;
      const m = PAD.exec(mesh.skeleton.bones[si.getComponent(i, most)]?.name ?? "");
      if (!m) continue;
      const list = pads.get(m[1]!) ?? [];
      list.push({ mesh, i });
      pads.set(m[1]!, list);
    }
  });
  if (pads.size < 2) return null;

  // The clips as the file poses them: the hand on every step, and in the hand's own frame the middle of each
  // finger's pad (the fingers curl and open through a clip: a pad is not a fixed point of the hand).
  const fingers = [...pads.keys()].sort();
  const tracks = new Map<string, Track>();
  const inHand = new THREE.Matrix4();
  const across = new THREE.Vector3(spots[1]![0] - spots[0]![0], 0, spots[1]![1] - spots[0]![1]);
  for (const name of names) {
    const steps = man.clips.get(name)!.steps;
    const pairs = PUSH_STEPS[name]!;
    const track: Track = { steps, pairs, hand: [], pad: new Map(fingers.map((f) => [f, []])), depth: new Map(fingers.map((f) => [f, []])), grabs: [], low: [], tail: 1 };
    const middle = new Map<string, THREE.Vector3>();
    const low = new Map<string, number>();
    for (let s = 0; s < steps; s++) {
      man.pose(name, s);
      man.root.updateMatrixWorld(true);
      track.hand.push(hand.matrixWorld.clone());
      inHand.copy(hand.matrixWorld).invert();
      const seen = new Set<THREE.Skeleton>();
      for (const [finger, list] of pads) {
        const sum = new THREE.Vector3();
        let lowest = Infinity;
        for (const p of list) {
          if (!seen.has(p.mesh.skeleton)) {
            p.mesh.skeleton.update();
            seen.add(p.mesh.skeleton);
          }
          p.mesh.getVertexPosition(p.i, _a).applyMatrix4(p.mesh.matrixWorld);
          sum.add(_a);
          lowest = Math.min(lowest, _a.y);
        }
        sum.multiplyScalar(1 / list.length);
        middle.set(finger, sum.clone());
        low.set(finger, lowest);
        track.depth.get(finger)!.push(sum.y - lowest);
        track.pad.get(finger)!.push(sum.applyMatrix4(inHand));
      }
      track.low.push(Math.min(...low.values()) - hand.getWorldPosition(_a).y);
      const pair = pairs.findIndex(([touch]) => touch === s);
      if (pair < 0) continue;
      // The grab on this step: which two pads over which pile, and the hand's turn about the upright for it; the
      // least miss, a small turn before a big one.
      let best: Grab | null = null;
      let cost = Infinity;
      for (const f0 of fingers)
        for (const f1 of fingers) {
          if (f0 === f1) continue;
          const p0 = middle.get(f0)!;
          const p1 = middle.get(f1)!;
          for (let deg = -REACH.yawMostDeg; deg <= REACH.yawMostDeg; deg++) {
            const yaw = (deg * Math.PI) / 180;
            const miss = _a.copy(p1).sub(p0).setY(0).applyAxisAngle(UP, yaw).distanceTo(across) / 2;
            const c = miss + Math.abs(deg) * 0.0002;
            if (c >= cost) continue;
            cost = c;
            const room = p0.clone().add(p1).multiplyScalar(0.5);
            best = { fingers: [f0, f1], yaw, missM: miss, grip: room.clone().applyMatrix4(inHand), underM: room.y - Math.min(low.get(f0)!, low.get(f1)!) };
          }
        }
      if (!best) return null;
      track.grabs[pair] = best;
    }
    if (track.grabs.length !== pairs.length || track.grabs.some((g) => !g)) return null;
    const last = track.hand[steps - 1]!.elements;
    while (track.tail < steps && track.hand[steps - 1 - track.tail]!.elements.every((e, i) => Math.abs(e - last[i]!) < 1e-6)) track.tail++;
    tracks.set(name, track);
  }
  const midPiles: readonly [number, number] = [(spots[0]![0] + spots[1]![0]) / 2, (spots[0]![1] + spots[1]![1]) / 2];
  // The wrist where he holds still at the table: the count of late steps takes the hand to start from there.
  man.pose(held ?? home, 0);
  man.root.updateMatrixWorld(true);
  const homeAt = hand.getWorldPosition(new THREE.Vector3());
  // The middle of his palm from his wrist, in the hand's own turn: `BRING.alongPalm` of the way to the knuckle of
  // his middle finger. The money he brings up lies under it (`Brought`).
  const knuckle = bone("middle_1_R");
  const palmOff = new THREE.Vector3();
  if (knuckle) knuckle.getWorldPosition(palmOff).sub(homeAt).applyQuaternion(hand.getWorldQuaternion(new THREE.Quaternion()).invert()).multiplyScalar(BRING.alongPalm);
  man.pose(home, 0);
  man.root.updateMatrixWorld(true);

  const m = new THREE.Matrix4();
  const gClip = new THREE.Vector3();
  const qClip = new THREE.Quaternion();
  const qYaw = new THREE.Quaternion();
  const off = new THREE.Vector3();
  const padTouch = new THREE.Vector3();
  /**
   * Where the hand is asked to on a whole step with the reach whole: the place of the grab's grip (the middle
   * between its two pads as they stood at its touch) and the hand's turn. `top`: the height of the middle of
   * the top stack the grab takes. `to`: the share of the way to the money. `where`: null for his two piles
   * (one pad over each), or the flat place of a stack that lies on neither: the second pad goes over it.
   * Over the table the wrist's joint and the pads' lowest point are kept over the felt's top.
   */
  const reachAt = (track: Track, step: number, pair: number, to: number, top: number, where: Where, grip_: THREE.Vector3, turn: THREE.Quaternion): void => {
    const s = Math.min(track.steps - 1, Math.max(0, step));
    const grab = track.grabs[pair]!;
    const touch = track.pairs[pair]![0];
    m.copy(track.hand[s]!);
    gClip.copy(grab.grip).applyMatrix4(m);
    m.decompose(_c, qClip, _scale);
    // At the touch: the grip over the middle of the two piles, the pads' lowest point `clearM` over the top stack's upper face.
    _a.copy(grab.grip).applyMatrix4(track.hand[touch]!);
    if (where) {
      padTouch.copy(track.pad.get(grab.fingers[1])![touch]!).applyMatrix4(track.hand[touch]!).sub(_a).applyAxisAngle(UP, grab.yaw);
      off.set(where[0] - padTouch.x - _a.x, 0, where[1] - padTouch.z - _a.z);
    } else off.set(midPiles[0] - _a.x, 0, midPiles[1] - _a.z);
    off.y = top + REACH.stackM / 2 + REACH.clearM + grab.underM - _a.y;
    grip_.copy(gClip).addScaledVector(off, to);
    turn.copy(qYaw.setFromAxisAngle(UP, grab.yaw * to)).multiply(qClip);
    floorAt(track, s, grip_);
  };
  /** Over the table the wrist's joint and the pads' lowest point are kept over the felt's top. After `reachAt` of the same step. */
  const floorAt = (track: Track, s: number, grip_: THREE.Vector3): void => {
    if (Math.hypot(grip_.x, grip_.z) >= TABLE.feltRadius + REACH.railM) return;
    // The wrist's joint stands as far under the grip as in the clip's own step (a turn about the upright keeps heights).
    const wristY = grip_.y - (gClip.y - _c.y);
    const least = leastOf(track, s);
    if (wristY < least) grip_.y += least - wristY;
  };
  /** The least height of the wrist's joint over the table on a step, by that step's own pose. */
  const leastOf = (track: Track, s: number): number => TABLE.feltY + Math.max(REACH.wristOverM, REACH.clearM - track.low[s]!);

  const gA = new THREE.Vector3();
  const gB = new THREE.Vector3();
  const tAB = new THREE.Quaternion();
  const release = new THREE.Vector3();
  const shove = new THREE.Vector3();
  // The wrist also travels as the fingers turn. Keep the width of the
  // clearance-to-step speed band for rolling the contact under the pad.
  const padRollM = REACH.stepMostM - OVER.stepM;
  const finalGripM = (OVER.stepM + REACH.stepMostM) / 2 - padRollM;
  const pot = placeOf("pot").at;
  const reserves = pileSpots(seat).slice(spots.length);
  // A full six-deep column is thicker than the contact radius. On the
  // single-grab right rail raise, draw the upper three toward Vince;
  // the lower three stay on the rail until the middle finger takes them.
  const splitRail = (track: Track, kind: string, count: number, top: Vec3 | null) =>
    seat === "Vince" && kind === "raise" && count === 6 && track === tracks.get("vince.action.raise.2") && !!top &&
    Math.abs(top[1] - TABLE.feltY - TABLE.railRise - 5.5 * REACH.stackM) < 1e-6 &&
    Math.hypot(top[0] - reserves[0]!.at[0], top[2] - reserves[0]!.at[1]) <= REACH.pileM;
  const inward = new THREE.Vector3(-reserves[0]!.at[0], 0, -reserves[0]!.at[1]).normalize();
  const tangent = new THREE.Vector3(inward.z, 0, -inward.x);
  const [stackWidth, , stackDepth] = kindOf("stack").size;
  // Leave 10 mm for the individual stacks' yaw and scatter. The ring
  // fingertip trails the middle along the rail as well as across it.
  const spreadM = stackDepth + 0.010, trailM = 0.026;
  const spread = inward.clone().multiplyScalar(spreadM).addScaledVector(tangent, trailM);
  // The clear patch between his roll, keys and glass, outside the pot.
  const railRelease = new THREE.Vector3(-0.405, TABLE.feltY + 2.5 * REACH.stackM, 0.038);
  const halfAt = (track: Track, top: Vec3, step: number, outer: boolean) => {
    const [touch, end] = track.pairs[0]!;
    const center = new THREE.Vector3(...top);
    if (step <= touch + 1) return center.addScaledVector(spread, -(step - touch) / 2);
    center.y -= 3 * REACH.stackM;
    const target = railRelease.clone().setY(center.y);
    const way = new THREE.Vector3(pot[0] - target.x, 0, pot[1] - target.z).setLength(OVER.stepM);
    const phase = share((step - touch - 2) / (end - touch - 3));
    center.addScaledVector(spread, -0.5).lerp(target.sub(way), phase);
    // Skirt the neighbouring pile along the outside of the rail.
    center.x -= REACH.stackM * 5 * Math.sin(Math.PI * Math.min(1, phase * 2));
    if (step === end) center.copy(railRelease);
    return center.addScaledVector(spread, outer ? -0.5 : 0.5);
  };
  // Vince needs the extra way round from his far reserve, or on a
  // short carry that cannot even cover the distance inward to the pot.
  const pacedReserve = (track: Track, where: Where | undefined) => {
    if (!where || seat === "Donnie") return !!where;
    const [touch, end] = track.pairs[0]!;
    return reserves.some(p => Math.hypot(p.at[0] - where[0], p.at[1] - where[1]) <= REACH.pileM) &&
      (where[1] * homeAt.z < 0 || Math.abs(where[1] - pot[1]) > (end - touch - 1) * REACH.stepMostM);
  };
  const laidHeight = (track: Track, step: number, top: number, count: number) => {
    const [touch, end] = track.pairs[0]!;
    const height = TABLE.feltY + REACH.stackM * (count - 0.5);
    return THREE.MathUtils.lerp(top, height, THREE.MathUtils.clamp((step - touch) / (end - touch - 1), 0, 1));
  };
  const padFromGrip = (track: Track, pair: number, step: number) => {
    const grab = track.grabs[pair]!;
    track.hand[step]!.decompose(_c, qClip, _scale);
    const pad = track.pad.get(grab.fingers[1])![step]!;
    return pad.clone().sub(grab.grip).multiply(_scale).applyQuaternion(qClip)
      .applyAxisAngle(UP, grab.yaw * sharesAt(track, step).to);
  };
  /**
   * The same with the shove. Up to a grab's touch: as `reachAt`. On the step of its let go: the clip's own
   * push pose. On the step before: `shoveM` short of that pose, on the line from the pot, at its height, so
   * the last step in the hand is a shove toward the pot and what the hand lets go leaves it no faster than the
   * hand went. Between the touch and that step: straight from the one to the other. (The clips' push poses
   * are at the arm's length: there is no room for a shove past them.) `tops` and `wheres` by grab; a grab that
   * takes nothing (NaN) is the clip's own.
   */
  const wantAt = (track: Track, step: number, tops: readonly number[], wheres: readonly Where[], grip_: THREE.Vector3, turn: THREE.Quaternion): void => {
    const s = Math.min(track.steps - 1, Math.max(0, step));
    const sh = sharesAt(track, s);
    const q = sh.pair;
    const takes = Number.isFinite(tops[q]);
    const [touch, letGo] = track.pairs[q]!;
    const reserve = pacedReserve(track, wheres[q]) && takes;
    if (!takes || s <= touch || (s >= letGo && !reserve)) {
      reachAt(track, s, q, takes ? sh.to : 0, takes ? tops[q]! : 0, wheres[q] ?? null, grip_, turn);
      return;
    }
    reachAt(track, touch, q, 1, tops[q]!, wheres[q] ?? null, gA, tAB);
    reachAt(track, letGo, q, 0, tops[q]!, wheres[q] ?? null, gB, tAB);
    // The reserve pile can be more than a full carry from his authored
    // shove. Release earlier along that line, not earlier on the clock.
    release.copy(gB);
    const before = letGo - 1 - touch;
    shove.set(pot[0] - gB.x, 0, pot[1] - gB.z).normalize().multiplyScalar(REACH.shoveM);
    gB.sub(shove);
    if (reserve && before > 0 && gA.distanceTo(gB) > before * (seat === "Vince" ? REACH.shoveM : REACH.stepMostM)) {
      // Spend the vertical part first: a shorter carry must still come
      // down to the original release height. Leave room for the moving pad.
      const pad = track.pad.get(track.grabs[q]!.fingers[1])!;
      let curl = 0;
      if (seat === "Vince") for (let i = touch + 1; i < letGo; i++) curl = Math.max(curl, pad[i - 1]!.distanceTo(pad[i]!));
      const flat = Math.sqrt(Math.max(0, (before * REACH.shoveM - curl) ** 2 - (gB.y - gA.y) ** 2));
      const along = flat / Math.hypot(gB.x - gA.x, gB.z - gA.z);
      gB.x = gA.x + (gB.x - gA.x) * along;
      gB.z = gA.z + (gB.z - gA.z) * along;
      if (s >= letGo) {
        shove.set(pot[0] - gB.x, 0, pot[1] - gB.z).normalize().multiplyScalar(REACH.shoveM);
        // The first free step can rise over another stack. Pace the
        // moving finger, not the palm, between that bar and the hand's.
        if (seat === "Vince") {
          const roll = padFromGrip(track, q, letGo).sub(padFromGrip(track, q, letGo - 1)).setY(0);
          shove.add(roll).setLength((OVER.stepM + REACH.stepMostM) / 2).sub(roll);
        }
        gB.add(shove).sub(release);
        reachAt(track, s, q, 0, 0, null, grip_, turn);
        grip_.add(gB);
        return;
      }
    } else if (s >= letGo) {
      reachAt(track, s, q, 0, 0, null, grip_, turn);
      return;
    }
    gA.lerp(gB, letGo - 1 > touch ? (s - touch) / (letGo - 1 - touch) : 1);
    // Allow for a free step climbing over a standing stack. Lengthen only
    // Donnie's final shove from behind, keeping the authored release fixed.
    if (seat === "Donnie" && s === letGo - 1) {
      gA.addScaledVector(shove, 1 - finalGripM / REACH.shoveM);
    }
    // The turn of this step, and the felt under it.
    reachAt(track, s, q, sh.to, tops[q]!, wheres[q] ?? null, grip_, turn);
    grip_.copy(gA);
    floorAt(track, s, grip_);
  };

  /** A stack that lies on neither pile (one he was topping up with, still at the place it comes up from): its flat place. */
  const elsewhere = (x: number, z: number): Where =>
    Math.min(Math.hypot(x - spots[0]![0], z - spots[0]![1]), Math.hypot(x - spots[1]![0], z - spots[1]![1])) > REACH.pileM ? [x, z] : null;

  /**
   * TRIAL, the fourth form of the follow (`REACH.goOnSteps`): the wrist's way after the let go of grab `last`.
   * `at[i]`: the reach's own wanted wrist on the step `i` after the let go, in the clip's own pose (the file's
   * wrist with the reach's share of its lift over the felt: what is drawn without the form); `pts[i]`: where the
   * form has it (`pts[0]` and `pts[n]` are `at`'s; between them the points of the way through `at[0..n]` that
   * make all n straight steps one length); `by[i]`: `pts[i]` less `at[i]`, what is laid on the wrist the body
   * solves for; `underM`: the most a point stands under the floor of its step's own pose. Null: the clip's wrist
   * does not stand on the first two steps after that let go (or goes nowhere): the clip's own steps.
   */
  interface GoOn { n: number; at: THREE.Vector3[]; pts: THREE.Vector3[]; by: THREE.Vector3[]; underM: number }
  const goOns = new Map<string, GoOn | null>();
  const gGo = new THREE.Vector3();
  const tGo = new THREE.Quaternion();
  const goOnOf = (track: Track, name: string, last: number): GoOn | null => {
    const key = `${name}|${last}`;
    const kept = goOns.get(key);
    if (kept !== undefined) return kept;
    let way: GoOn | null = null;
    const pair = track.pairs[last];
    if (pair) {
      const letGo = pair[1];
      // The reach solves the arm up to the step before its ease ends: no retimed step lies after it.
      const until = Math.min(track.steps - 1, track.pairs[track.pairs.length - 1]![1] + REACH.easeSteps);
      const most = Math.min(REACH.goOnSteps, until - letGo);
      const file: THREE.Vector3[] = [];
      for (let i = 0; i <= most; i++) file.push(new THREE.Vector3().setFromMatrixPosition(track.hand[letGo + i]!));
      const far = (i: number): number => file[i]!.distanceTo(file[i - 1]!);
      if (most >= 3 && (far(1) < REACH.stillM || far(2) < REACH.stillM)) {
        let n = 3;
        while (n < most && far(n + 1) >= REACH.stillM) n++;
        let all = 0;
        for (let i = 1; i <= n; i++) all += far(i);
        if (all >= REACH.stillM) {
          // What is drawn without the form: the grip of the step's grab as the reach asks for it with no money to
          // go to (`reachAt`, the share of the way 0: the clip's own with the felt under it), by the reach's share.
          const at: THREE.Vector3[] = [];
          const grip: THREE.Vector3[] = [];
          for (let i = 0; i <= n; i++) {
            const s = letGo + i;
            const sh = sharesAt(track, s);
            reachAt(track, s, sh.pair, 0, 0, null, gGo, tGo);
            at.push(file[i]!.clone().setY(file[i]!.y + (gGo.y - gClip.y) * sh.abs));
            grip.push(gClip.clone());
          }
          // n straight steps of one length c along the way through at[0..n]: from each point the first place
          // further on that lies c from it; c is the length at which the last of them ends on at[n].
          const d = new THREE.Vector3();
          const e = new THREE.Vector3();
          const walk = (c: number): THREE.Vector3[] | null => {
            const pts = [at[0]!.clone()];
            let seg = 0;
            let t = 0;
            for (let j = 1; j < n; j++) {
              const from = pts[j - 1]!;
              let found = false;
              for (; seg < n; seg++, t = 0) {
                const a = at[seg]!;
                const b = at[seg + 1]!;
                if (b.distanceTo(from) < c) continue;
                d.copy(b).sub(a);
                e.copy(a).sub(from);
                const qa = d.dot(d);
                const qb = 2 * d.dot(e);
                const qc = e.dot(e) - c * c;
                const u = qa > 0 ? (-qb + Math.sqrt(Math.max(0, qb * qb - 4 * qa * qc))) / (2 * qa) : 1;
                t = Math.min(1, Math.max(t, u));
                pts.push(a.clone().lerp(b, t));
                found = true;
                break;
              }
              if (!found) return null;
            }
            pts.push(at[n]!.clone());
            return pts;
          };
          let way0 = 0;
          for (let i = 1; i <= n; i++) way0 += at[i]!.distanceTo(at[i - 1]!);
          let lo = 0;
          let hi = way0 / n;
          for (let k = 0; k < 60; k++) {
            const c = (lo + hi) / 2;
            const pts = walk(c);
            if (!pts || pts[n]!.distanceTo(pts[n - 1]!) < c) hi = c;
            else lo = c;
          }
          const pts = walk(lo)!;
          const by = pts.map((p, i) => p.clone().sub(at[i]!));
          let underM = 0;
          for (let i = 1; i < n; i++) {
            // (the floor is asked for over the table alone, as `floorAt` asks: by the grip's place)
            if (Math.hypot(grip[i]!.x + by[i]!.x, grip[i]!.z + by[i]!.z) >= TABLE.feltRadius + REACH.railM) continue;
            underM = Math.max(underM, leastOf(track, letGo + i) - pts[i]!.y);
          }
          way = { n, at, pts, by, underM };
        }
      }
    }
    goOns.set(key, way);
    return way;
  };
  /** What that way lays on the wrist `after` steps after the let go (a step between two: between them). False: nothing. */
  const goOnAt = (way: GoOn, after: number, out: THREE.Vector3): boolean => {
    if (!(after > 0) || after >= way.n) return false;
    const f = Math.floor(after);
    out.lerpVectors(way.by[f]!, way.by[Math.min(way.n, f + 1)]!, after - f);
    return true;
  };
  const gOn = new THREE.Vector3();

  const g0 = new THREE.Vector3();
  const g1 = new THREE.Vector3();
  const t0 = new THREE.Quaternion();
  const t1 = new THREE.Quaternion();
  const gNow = new THREE.Vector3();
  const wNow = new THREE.Vector3();
  const qNow = new THREE.Quaternion();
  const wrist = new THREE.Vector3();
  // B9047. One right hand. The roll (-1) becomes a single column of
  // five (1..5) in place. Split off the upper two with the thumb, lay
  // the other three on the last lying stack (0) at the clip's own 9,
  // and set down change only once that stack has left its spot. The
  // four paid stacks still leave on 16. The way is in seated room metres.
  const [rollWidth, rollHeight] = kindOf("roll").size;
  const radius = rollHeight / 2;
  const rollSpot = moneySpots(seat).roll.at;
  // B9172: one of five pays. Piece 3 is that stack, 4..7 the change.
  // The top of the right pile is 1, its base 0; 2 crosses from the
  // other pile under both, after they have lifted off the felt.
  const bet = seat === "Donnie";
  const meet = bet ? 6 : 9;
  const ownClip = bet ? "donnie.action.push-a-bet.3" : "vince.action.raise.3";
  // B9404: Donnie's call of one stack with none lying, on donnie.action.call.3 (its touch is step 6 as the bet's;
  // its let go is step 12, one before the bet's). The bet's way with the bet's step 9 left out; the paid stack is
  // carried in his hand at the bet's own heights and is set on the felt at the let go (no lying stack under it).
  // MEASURED seed 2, the wrist's step 7 to 8: the stack slid on the felt on steps 6 and 7, 69.4 mm; carried, 55.8 mm.
  // Vince's ante of one stack with none lying, on vince.action.push-a-bet.2 (its let go is step 15): the raise's
  // way with the raise's step 12 left out the same way, the paid stack carried and set on the felt at the let go.
  // Vince's call of one stack with none lying, on vince.action.call.2 (its steps are the ante's clip's, [3, 15]):
  // the ante's way. By the move's kind, the one clip its exchange is built on.
  // Donnie's raise of three stacks with one lying, on donnie.action.raise.1 (its steps are [5, 12]: the bet's
  // clip's [6, 13] one step sooner, and so are its fingers): the bet's way, every step of it one step of his body
  // sooner (`ahead`). The two lowest of the five go over his lying stack to the pot with it, the upper three are
  // the change (`paid` 2, `under` 1). MEASURED on the call's steps instead (seed 9): the lying stack 34.8 mm from
  // the nearest finger tip on step 8.
  const callClips: ReadonlyMap<string, string> = new Map(bet ? [["call", "donnie.action.call.3"], ["raise", "donnie.action.raise.1"]] :
    [["ante", "vince.action.push-a-bet.2"], ["call", "vince.action.call.2"]]);
  const callKey = (step: number): number => (step > meet + 2 ? step + 1 : step);
  // Donnie's bet of two stacks with none lying (`paid` 2): the two lowest of the five are paid (pieces 3 and 4,
  // the first under the second, on the way his bet of two with one lying goes), the upper three are the change
  // (5..7). A change stack's move does not say how many were paid, so its way hangs on its `nth` alone: the
  // three are let go where the upper three of four are, the lowest one stack's height over the felt.
  const onePaid = (step: number, piece: number, call = false, paid = 1, under = 0): THREE.Vector3 => {
    const pos = (x: number, layer: number, z: number) =>
      new THREE.Vector3(x / 1000, TABLE.feltY + (layer + 0.5) * REACH.stackM, z / 1000);
    if (piece < 0) return new THREE.Vector3(rollSpot[0], TABLE.feltY + radius, rollSpot[1]);
    const j = step - meet, h = (bet ? 1 : 2) + piece - 3;
    if (j === -3) return pos(rollSpot[0] * 1000, h, rollSpot[1] * 1000);
    if (j === -2) return bet ? pos(435, h, 14) : pos(-323, h, 12);
    if (piece >= 3 + paid) {
      if (bet) return j === -1 ? pos(381, h, 2) : j === 0 ? pos(386, h, 11) :
        j === 1 ? pos(380, h, 4) : under ? pos(406, piece - 5, 26) : pos(379, piece - 4, 39);
      // (Vince's ante: its change goes to his piles in the other order, the third to the far pile over the fourth
      // on the near one. MEASURED let go at the raise's spot: Vince.18 drawn in Vince.19 on the 2nd tick after,
      // 2.2 mm apart in height; let go 9.7 mm nearer the far pile: 0. At 15 mm a stack's step is 61.6 mm.)
      return j === -1 ? pos(-381, h, 5) : j === 0 ? pos(-438, piece - 3, 17) :
        j === 1 ? pos(-411, piece - 3, -26) : call ? pos(-384, piece - 4, 20.5) : pos(-392, piece - 4, 15);
    }
    if (j === -1) return bet ? pos(444, h, 66) : pos(-318, h, 63);
    if (bet) {
      const y = piece < 3 ? 0 : paid === 2 ? piece - 3 + under : 1;
      if (j === 0) return pos(407, y, 84);
      if (j === 1) return pos(under ? 352 : 357, y, 88);
      // (over his lying stack, which lies turned across the two: the three stay on the felt on the change's let go,
      // clear of the change set down on the felt beside them, and rise over it on the next step. MEASURED with the
      // bet's lift of four there, seed 9: the lying stack 36.3 mm from the nearest finger tip.)
      if (j === 2) return under ? pos(300, y, 90) : pos(310, y + 4, 90);
      if (j === 3 && under) return pos(293, y + 4, 72);
      if (j === 7) return pos(under ? 231 : 226, call && paid === 1 ? 0 : y, 45);
      return pos(293 - (j - 3) * 4, y + 2, 72 - (j - 3) * 6);
    }
    if (j === 0) return piece === 2 ? pos(-411.5, 0, 30.5) : pos(-325, piece === 3 ? 2 : piece, 88);
    const layer = piece === 2 ? 0 : piece === 3 ? 3 : piece + 1;
    if (j === 1) return piece === 2 ? pos(-362, 0, 57) : pos(-304, layer, 86);
    if (j === 2) return piece === 2 ? pos(-316, 4, 78) : pos(-292, layer + 4, 90);
    if (j === 7) return pos(-222, call ? 0 : layer, 46);
    // (the ante: no stack lies under it, so it comes down a layer a step to its let go on the felt)
    return pos(-293 + (j - 3) * 5, layer + 2 - (call ? j - 3 : 0), 80 - (j - 3) * 9.33);
  };
  // Start the skin solve with a spread grip on the two columns. Wrist
  // offsets from the active face in mm, then rotation vector relative
  // to the clip's hand in hundredths of a radian. Shared across skins.
  const spreadGrip: Record<number, [number, number, number, number, number, number]> = bet ? {
    3: [46.18, 86.63, -90, 22.8, 11.11, -32.21],
    4: [38.99, 71.91, -96.59, -8.41, -4.27, -6.9],
    5: [46.55, 86.63, -93.2, 15.82, 2.56, -28.75],
    6: [57.39, 97.34, -113.39, 17.49, 50.74, -17.14],
    7: [110.49, 84.81, -119.24, 18.77, 43.49, -28.86],
    8: [100.14, 65.46, -127.49, 7.45, 30.26, -20.08],
    9: [105, 83.52, -97, -0.89, 0, -1.3],
    10: [108, 80.53, -93, -1.41, 0, -2.04],
    11: [112, 77.54, -93, -2, 0, -2.86],
    12: [113, 74.55, -92, -2.74, 0, -3.82],
    13: [151.08, 81.25, -83.91, 3.87, -10.02, -2.23],
  } : {
    8: [-138.53, 116.27, 37.2, 13.23, -39.05, -7.42],
    9: [-146.14, 121.68, 30.38, -15.35, -5.11, 18.76],
    10: [-122.52, 94.7, 7.07, 15.97, 25.67, 1.37],
    11: [-127.17, 81.15, 37.3, -3.7, 27.55, 22.16],
    14: [-182, 85, 45, 0, 0, 0],
  };
  const atRoll = (x: unknown, y: unknown, z: unknown) =>
    typeof x === "number" && typeof y === "number" && typeof z === "number" &&
    Math.hypot(x - rollSpot[0], y - TABLE.feltY - radius, z - rollSpot[1]) < 1e-5;
  const fromBreak = (step: number, piece: number): THREE.Vector3 => {
    const pos = (x: number, y: number, z: number) => new THREE.Vector3(x, TABLE.feltY + y, z);
    if (piece === -1) return pos(rollSpot[0], radius, rollSpot[1]);
    const h = REACH.stackM * (piece + 0.5);
    if (step === 6) return pos(rollSpot[0], h, rollSpot[1]);
    if (step === 7) return pos(-0.322, h, 0.012);
    if (piece >= 4) {
      if (step === 8) return pos(-0.376, h, 0.005);
      if (step === 9) return pos(piece === 4 ? -0.389 : -0.408, h, 0.022);
      return piece === 4 ? pos(-0.394, 0.003, 0.025) : pos(-0.367, 0.009, 0.025);
    }
    const [x, z] = spots[1]!;
    if (step === 8) return pos(-0.318, h, 0.055);
    if (step === 9) return pos(x, h, z);
    if (step === 10) return pos(-0.297, 0.012 + h, 0.087);
    if (step === 16) return pos(-0.222, h, 0.046);
    return pos(-0.293, 0.006 + h, 0.080).lerp(pos(-0.280, 0.006 + h, 0.052), (step - 11) / 4);
  };

  const gF = new THREE.Vector3();
  const wF = new THREE.Vector3();
  const tF = new THREE.Quaternion();
  // Swing the right clavicle about its own joint on a reach beyond the
  // two-bone arm. The angle is the least that puts the wrist in range at
  // touch, eased in along the approach and unwound through the carry.
  const shoulder = bone("shoulder_R");
  // A single reserve pile lies under the second finger, not under whichever
  // of the two fingers hangs lower. Account for its changing curl relative
  // to the hold. The stamped touch and the giver's clock stay unchanged.
  const reserveLift = (track: Track, step: number) => {
    const grab = track.grabs[0]!;
    const finger = grab.fingers[1];
    const touch = track.pairs[0]![0];
    const at = track.hand[touch]!;
    const depth = grab.underM + _a.copy(track.pad.get(finger)![touch]!).applyMatrix4(at).y - _b.copy(grab.grip).applyMatrix4(at).y;
    return track.depth.get(finger)![step]! - depth;
  };
  const brace = (goal: THREE.Vector3, share: number) => {
    if (!shoulder || share <= 0) return;
    const pivot = shoulder.getWorldPosition(new THREE.Vector3());
    const joint = upper.getWorldPosition(new THREE.Vector3());
    const elbow = fore.getWorldPosition(new THREE.Vector3());
    const arm = (joint.distanceTo(elbow) + elbow.distanceTo(hand.getWorldPosition(new THREE.Vector3()))) * REACH.stretchMost;
    if (joint.distanceTo(goal) <= arm) return;
    const ray = goal.clone().sub(pivot);
    joint.sub(pivot);
    const cos = (joint.lengthSq() + ray.lengthSq() - arm * arm) / (2 * joint.length() * ray.length());
    const angle = joint.angleTo(ray) - Math.acos(THREE.MathUtils.clamp(cos, -1, 1));
    turnInRoom(shoulder, new THREE.Quaternion().setFromAxisAngle(joint.cross(ray).normalize(), angle * share));
  };
  /** The wrist's joint and the hand's turn at the clip's first touch, the reach whole: the grip hangs on the hand as in the hand's own frame, turned with it. */
  const wristAtFirst = (track: Track, tops: readonly number[], wheres: readonly Where[], out: THREE.Vector3, turn: THREE.Quaternion): void => {
    const first = track.pairs[0]![0];
    wantAt(track, first, tops, wheres, gF, turn);
    m.copy(track.hand[first]!).decompose(_c, qClip, _scale);
    out.copy(track.grabs[0]!.grip).multiply(_scale).applyQuaternion(turn).negate().add(gF);
  };
  /**
   * Rule (a): the steps the first touch is late by. The way is taken from the wrist of his home pose (the
   * giver knows no more of where the hand is than that; where the body's hand starts elsewhere the body's way
   * is another: tests/men.reach.test.ts counts those) to the wrist at the first touch for the highest stack
   * of the move. The clip's own way in has `first + 1` steps: from the step before the action's first to the touch.
   */
  const lateOn = (track: Track, top: Readonly<Vec3> | null): { late: number; wayM: number } => {
    if (!top) return { late: 0, wayM: 0 };
    const where = elsewhere(top[0], top[2]);
    wristAtFirst(
      track,
      track.pairs.map((_, q) => (q === 0 ? top[1] : NaN)),
      track.pairs.map((_, q) => (q === 0 ? where : null)),
      wF,
      tF,
    );
    const wayM = wF.distanceTo(homeAt);
    return { late: Math.max(0, Math.ceil((wayM + REACH.startM) / REACH.stepMostM - 1e-9) - (track.pairs[0]![0] + 1)), wayM };
  };
  /** The clip's step on a step of its performance: the way in stretched over `late` steps more, the rest that many steps later. */
  const stepOn = (track: Track, step: number, late: number): number => {
    const first = track.pairs[0]![0];
    return late <= 0 ? step : step <= first + late ? Math.round((step * first) / (first + late)) : step - late;
  };
  // VINCE'S RAISE OF SIX, ONE OF HIS LYING ON A RESERVE PILE, FIVE OUT OF HIS ROLL (the lead's B9875, Dec 17,
  // 2026: "try the two columns in scratch, no per-seed hand-tuned solution. Keep the finger/roll and continuity
  // controls"). His hand comes to the lying stack as his reach to a lying stack has it (the main pad over its
  // middle), holds it where it lies for the four ticks of that step and lets it go there: it goes to the pot
  // first, as the lowest of the six is. The hand stands there the step after, while the stack goes out from
  // under it, and then goes to his roll in equal steps: on step 14 that pad is on the roll, which is the five
  // from step 15, one column in its place under the pad, let go on the clip's own step 16. The touch is the
  // latest step, the clip's own (9) or sooner, from which the way to the roll is made in steps under the step's
  // most (`sixTouch`). No tick of the game is moved.
  // MEASURED before, two trials not kept (seed 9, 121028, as drawn): the lying stack held beside the five to
  // step 16 was over their outline, the table drew the five over it on their first tick alone, a step of 60.1
  // (rough) and 60.2 mm (film); let go beside the roll on step 14 it left under the ring's tip, 26 points of
  // skin 2.8 mm in it on one tick; let go where it lies with the hand gone on the same tick, 9 points of the
  // index's tip 2.4 mm in it on that tick.
  const SIX = { roll: 14, five: 15, letGo: 16, main: "middle",
    // (the five's column on the let go, the place his raise of four out of his roll lets go at; the pad from its middle there)
    letGoAt: [-0.222, 0.046] as const, padAtLetGo: [0.006, -0.006] as const,
    // (what a step may be for the shape to be taken: the wrist's under the step's most by what the reading of
    // the skin may add; the five's own, set where the plan has them, a tenth of a millimetre under it)
    stepM: REACH.stepMostM - 0.004, stackStepM: REACH.stepMostM - 0.0001 } as const;
  const sixTurn = new THREE.Quaternion();
  const sixA = new THREE.Vector3();
  const sixG = new THREE.Vector3();
  /** The hand's turn on a step as his reach to the lying stack has it (`sixTurn`), and the main pad's middle from the wrist in that turn (`sixA`). */
  const sixPads = (track: Track, lie: Readonly<Vec3>, s: number): void => {
    wantAt(track, s, track.pairs.map((_, q) => (q === 0 ? lie[1] : NaN)), track.pairs.map((_, q) => (q === 0 ? elsewhere(lie[0], lie[2]) : null)), sixG, sixTurn);
    m.copy(track.hand[s]!).decompose(_c, qClip, _scale);
    sixA.copy(track.pad.get(SIX.main)![s]!).multiply(_scale).applyQuaternion(sixTurn);
  };
  /** Where the main pad's middle goes over, on the top of what it is on: the lying stack (`at`: the steps before the roll's), the roll (14), the five (15), the five on the let go (16). */
  const sixMain = (lie: Readonly<Vec3>, at: number, out: THREE.Vector3): THREE.Vector3 =>
    at < SIX.roll ? out.set(lie[0], lie[1] + REACH.stackM / 2, lie[2]) :
    at === SIX.roll ? out.set(rollSpot[0], TABLE.feltY + 2 * radius, rollSpot[1]) :
    at === SIX.five ? out.set(rollSpot[0], TABLE.feltY + 5 * REACH.stackM, rollSpot[1]) :
    out.set(SIX.letGoAt[0] + SIX.padAtLetGo[0], TABLE.feltY + 5 * REACH.stackM, SIX.letGoAt[1] + SIX.padAtLetGo[1]);
  /** One of the five on a step: the column in the roll's place, on the let go at its let go's place. `layer` 0 the lowest. */
  const sixFive = (s: number, layer: number, out: THREE.Vector3): THREE.Vector3 =>
    s < SIX.letGo ? out.set(rollSpot[0], TABLE.feltY + (layer + 0.5) * REACH.stackM, rollSpot[1]) :
    out.set(SIX.letGoAt[0], TABLE.feltY + (layer + 0.5) * REACH.stackM, SIX.letGoAt[1]);
  /**
   * The wrist of the plan with the main pad on what step `at` has under it, in the pose of step `s`, before the
   * skin is read: the pad's middle over it, as high over it as the pad's lowest point hangs under its middle.
   * Leaves that step's turn in `sixTurn`.
   */
  const sixWrist = (track: Track, lie: Readonly<Vec3>, at: number, s: number, out: THREE.Vector3): THREE.Vector3 => {
    sixPads(track, lie, s);
    sixMain(lie, at, out).sub(sixA);
    out.y += track.depth.get(SIX.main)![s]! + REACH.clearM;
    return out;
  };
  const sixW = new THREE.Vector3();
  const sixQ = new THREE.Quaternion();
  const sixV = new THREE.Vector3();
  const sixTouches = new Map<string, number>();
  /**
   * The step of his touch of a stack lying there, -1 where the shape is not his hand's: the stack on a reserve
   * pile of his; the latest step, the clip's own touch or sooner, from which, the hand standing the step after
   * it, the wrist's way to the roll's step is made in equal steps of `SIX.stepM` at most, the way in from his home made in the clip's own steps before
   * it (rule (a), no late step); and the steps from the roll to the five's let go under the same. No place is
   * named: any that fits.
   */
  const sixTouch = (lie: Readonly<Vec3>): number => {
    const key = lie.map((v) => v.toFixed(5)).join(",");
    const known = sixTouches.get(key);
    if (known !== undefined) return known;
    let found = -1;
    const track = tracks.get(ownClip);
    if (seat === "Vince" && track && track.pad.has(SIX.main) && track.pairs[0]![0] < SIX.roll && track.pairs[0]![1] === SIX.letGo &&
        lie.every(Number.isFinite) && elsewhere(lie[0], lie[2]) && reserves.some((p) => Math.hypot(p.at[0] - lie[0], p.at[1] - lie[2]) <= REACH.pileM)) {
      let fits = sixFive(SIX.letGo, 0, sixV).distanceTo(sixFive(SIX.five, 0, sixW)) <= SIX.stackStepM;
      for (let s = SIX.roll; fits && s < SIX.letGo; s++)
        fits = sixWrist(track, lie, s + 1, s + 1, sixV).distanceTo(sixWrist(track, lie, s, s, sixW)) <= SIX.stepM;
      sixWrist(track, lie, SIX.roll, SIX.roll, sixV);
      for (let s = track.pairs[0]![0]; fits && found < 0 && s >= 1; s--) {
        sixWrist(track, lie, s, s, sixW);
        if (sixV.distanceTo(sixW) <= (SIX.roll - s - 1) * SIX.stepM && Math.ceil((sixW.distanceTo(homeAt) + REACH.startM) / REACH.stepMostM - 1e-9) <= s + 1) found = s;
      }
    }
    sixTouches.set(key, found);
    return found;
  };
  /** Whether his raise of six on his roll's break, one of his lying there, is his hand's. */
  const sixTakes = (lie: Readonly<Vec3>): boolean => sixTouch(lie) >= 0;
  /** His stacks on the move of the action he is doing: the top one of each grab, and the place of the highest of the move as the stamps have it. Null: none. */
  const onMove = (world: ThingsOf, s: Readonly<ManState>, track: Track): { tops: number[]; wheres: Where[]; top: Vec3 | null; last: number; own: boolean; single: boolean; separated: boolean; call: string; bare: boolean; two: boolean; under: number; six: { at: Vec3; yaw: number } | null } | null => {
    const tops: number[] = track.pairs.map(() => NaN);
    const wheres: Where[] = track.pairs.map(() => null);
    const lain: boolean[] = track.pairs.map(() => false);
    let top: Vec3 | null = null;
    let any = false, separated = false;
    let own = false, single = false, call = "", bare = false, two = false, under = 0;
    let six: { at: Vec3; yaw: number } | null = null;
    // The last grab of the move that takes a stack, as the stamps count the move's stacks (-1: none read).
    let last = -1;
    const firstTick = world.tick === s.actionSince;
    for (const t of world.things?.list ?? []) {
      const d = t?.data;
      if (!d || d.mvSeat !== seat || !PUSH_KINDS.has(d.mvKind as HandMoveKind)) continue;
      // THE ACTION'S FIRST TICK (TRIAL, the lead's B3063 (3), Dec 7, 2026): the table writes `mvSince` on the tick
      // after his action begins, but the stamp itself lies on the stack from the tick the table shows the move
      // (`mvFirst`: its place, its top), and a stamp with no `mvSince` is given to the action he is doing on the
      // table's next step (src/scenes/table/handsteps.ts, `stampMen`). So on the action's first tick his stacks
      // that carry a stamp and no `mvSince` are this action's, and the way's first share is drawn on that tick.
      if (d.mvSince !== s.actionSince && !(firstTick && typeof d.mvSince !== "number" && typeof d.mvFirst === "number")) continue;
      any = true;
      if (d.mvKind === (bet ? "bet" : "raise") && d.mvOf === (bet ? 2 : 4) && typeof d.mvOwn === "number" &&
          d.mvOwn === d.mvFirst && atRoll(d.mvOwnX, d.mvOwnY, d.mvOwnZ)) {
        single = d.mvOwnLying === (bet ? 1 : 3);
        own = single || !bet && d.mvOwnLying === 1;
      }
      if (callClips.has(String(d.mvKind)) && d.mvOf === 1 && d.mvFromHand === true && typeof d.mvOwn === "number" &&
          d.mvOwn === d.mvFirst && d.mvOwnLying === 0 && atRoll(d.mvOwnX, d.mvOwnY, d.mvOwnZ)) { own = single = true; call = String(d.mvKind); }
      // His bet of one stack out of his roll, none of his lying: the call's way on the bet's own clip and steps.
      if (bet && d.mvKind === "bet" && d.mvOf === 1 && d.mvFromHand === true && typeof d.mvOwn === "number" &&
          d.mvOwn === d.mvFirst && d.mvOwnLying === 0 && atRoll(d.mvOwnX, d.mvOwnY, d.mvOwnZ)) own = single = bare = true;
      // His bet of two stacks out of his roll, none of his lying: both out of his hand, on the same clip and steps.
      if (bet && d.mvKind === "bet" && d.mvOf === 2 && d.mvFromHand === true && typeof d.mvOwn === "number" &&
          d.mvOwn === d.mvFirst && d.mvOwnLying === 0 && atRoll(d.mvOwnX, d.mvOwnY, d.mvOwnZ)) own = single = bare = two = true;
      // His raise of three with one of his lying: two out of his roll over the lying one, on his raise's clip.
      if (bet && d.mvKind === "raise" && d.mvOf === 3 && typeof d.mvOwn === "number" &&
          d.mvOwn === d.mvFirst && d.mvOwnLying === 1 && atRoll(d.mvOwnX, d.mvOwnY, d.mvOwnZ)) { own = single = two = true; call = "raise"; under = 1; }
      // His raise of six, one of his lying on a reserve pile, five out of his roll: the two columns (`SIX`).
      if (!bet && seat === "Vince" && d.mvKind === "raise" && d.mvOf === 6 && d.mvNth === 0 && d.mvFromHand !== true && typeof d.mvOwn === "number" &&
          d.mvOwn === d.mvFirst && d.mvOwnLying === 1 && atRoll(d.mvOwnX, d.mvOwnY, d.mvOwnZ) &&
          typeof d.mvOwnLieX === "number" && typeof d.mvOwnLieY === "number" && typeof d.mvOwnLieZ === "number" && elsewhere(d.mvOwnLieX, d.mvOwnLieZ))
        six = { at: [d.mvOwnLieX, d.mvOwnLieY, d.mvOwnLieZ], yaw: typeof d.fromYaw === "number" && Number.isFinite(d.fromYaw) ? d.fromYaw : 0 };
      if (!top && TOP.every((key) => typeof d[key] === "number" && Number.isFinite(d[key]))) top = [Number(d[TOP[0]]), Number(d[TOP[1]]), Number(d[TOP[2]])];
      if (d.mvNth === 0) separated = splitRail(track, String(d.mvKind), Number(d.mvOf), top);
      const pair = pairOf(Number(d.mvNth), Number(d.mvOf), track.pairs.length);
      last = Math.max(last, pairOf(Number(d.mvOf) - 1, Number(d.mvOf), track.pairs.length));
      // A GRAB OF STACKS THAT LIE AND STACKS NOT OUT YET (the lead's B9764, B9772, B9779, Dec 16, 2026: "need actual
      // contact before it moves"; "hand reaching actual .14 on mixed real and in-hand six"). A stack he pulls out
      // for the push with no break of his own registered (`mvFromHand`, no `mvOwn`) lay nowhere: its place is his
      // hold point in the air, the highest of the move. Where the grab has a stack that lies, his hand goes to
      // that one. MEASURED before (night.first seed 9, his raise of six on 121028, one lying): his hand drawn at
      // the five's place; the lying one rode 335.8 mm from the nearest finger tip and slid to the hand alone.
      const inHand = d.mvFromHand === true && typeof d.mvOwn !== "number";
      if (inHand ? lain[pair]! || Number(d.mvFy) <= tops[pair]! : lain[pair]! && Number(d.mvFy) <= tops[pair]!) continue;
      if (!inHand) lain[pair] = true;
      tops[pair] = Number(d.mvFy);
      wheres[pair] = elsewhere(Number(d.mvFx), Number(d.mvFz));
    }
    return any ? { tops, wheres, top, last, own, single, separated, call, bare, two, under, six } : null;
  };
  /**
   * THE SLICE OF THE START WHOSE CLIP IS DRAWN (the lead's B2813 (2), Dec 7, 2026). A push that cut a sip is drawn
   * late, after the sip's steps home (src/scenes/men/drawn.ts), so its clock ends, and his rest begins, while its
   * clip is still drawn: his slice says "idle" and his stacks carry the push's own tick. MEASURED before this, the
   * cuts laid by hand (tests/men.moneyhand): on those steps the reach found no stack of "this action" and left
   * the hand on the clip's own pose, 70 to 147 mm from the stack that rode the hold the namer named (7 stacks of
   * Vince's, 6 of Donnie's, three nights). Where his rest began on a push whose clip is the one drawn, the reach
   * reads the slice as it stood in that push. Else his slice as it is.
   */
  const pushOf = (s: Readonly<ManState>, now: Readonly<NowLike>): Readonly<ManState> => {
    const b = s.before;
    // (his rest, or any start on the clock's end of the push's late clip: src/scenes/men/drawn.ts, `at`, B2920 (2))
    if (!b || b.action === "idle" || clipOf(b.action, b.variant) !== now.name || (s.action !== "idle" && clipOf(s.action, s.variant) === now.name)) return s;
    const befores = s.befores && s.befores.length > 0 ? s.befores.slice(1) : [];
    const long = s.beforesLong && s.beforesLong.length > 0 ? s.beforesLong.slice(1) : undefined;
    return { ...s, action: b.action, variant: b.variant, actionSince: b.since, actionUntil: s.actionSince, before: befores[0] ?? null, befores, ...(long ? { beforesLong: long } : {}) } as ManState;
  };
  /** Whether the clip of his start is joined at its own first step after a sip's steps home (`lateOfStart`). */
  const joinedLate = (s: Readonly<ManState>): boolean => !!lateOfStart && (lateOfStart(s, s.actionSince) ?? 0) > 0;

  const drawnOf = <T extends NowLike>(world: ThingsOf, s0: Readonly<ManState>, now: T, entered0?: (of?: Readonly<ManState>) => CameIn | null): T => {
    if (now.as !== "PLAYS") return now;
    const track = tracks.get(now.name);
    if (!track) return now;
    const s = pushOf(s0, now);
    const entered = entered0 && s !== s0 ? () => entered0(s) : entered0;
    const on = onMove(world, s, track);
    const late = on ? lateOn(track, on.top).late : (afterTopUp(track, entered)?.late ?? 0);
    if (late <= 0) return now;
    const stepOf = (step: number): number => (on ? stepOn(track, step, late) : stepAfterTopUp(track, now.name, step, late));
    const over = now.over && now.over.name === now.name ? { ...now.over, step: stepOf(now.over.step) } : now.over;
    return { ...now, step: stepOf(now.step), ...(over ? { over } : {}) };
  };

  // Where the hand came from into the action: the wrist and the hand's turn on the step before it.
  const cameWrist = new THREE.Vector3();
  const cameTurn = new THREE.Quaternion();
  const keepP = man.bones.map(() => new THREE.Vector3());
  const keepQ = man.bones.map(() => new THREE.Quaternion());
  const keepS = man.bones.map(() => new THREE.Vector3());

  /** Reads `cameWrist` and `cameTurn`: the hand in the pose of the step before the action's first. The bones are put back as they were. */
  const cameAt = (came: CameIn, poseBefore: (d: CameIn["before"]) => void): void => {
    for (let i = 0; i < man.bones.length; i++) {
      const o = man.bones[i]!;
      keepP[i]!.copy(o.position);
      keepQ[i]!.copy(o.quaternion);
      keepS[i]!.copy(o.scale);
    }
    poseBefore(came.before);
    man.root.updateMatrixWorld(true);
    hand.getWorldPosition(cameWrist);
    hand.getWorldQuaternion(cameTurn);
    for (let i = 0; i < man.bones.length; i++) {
      const o = man.bones[i]!;
      o.position.copy(keepP[i]!);
      o.quaternion.copy(keepQ[i]!);
      o.scale.copy(keepS[i]!);
    }
    man.root.updateMatrixWorld(true);
  };

  /**
   * THE PUSH AFTER A TOP UP (the lead's B843 (3), B926 (2), B965 (1), B1001 (1)): a push clip with no stack on
   * its own move, come into from his top-up clip (his stacks went with the top up before it). Nothing rides
   * the hand, so this is the body's alone:
   *   - the way in goes from where the wrist was to the clip's own wrist on its first touch's step, lifted so
   *     that the pads ride on the table's top; where the wrist came from under the rail's top (Donnie's
   *     pocket) it goes up outside the edge first (`edgeOverM` over the rail's top, `edgeOutM` out);
   *   - the way is re-timed on its own path: it has as many steps as its length needs at `stepMostM` a step
   *     (counted, as rule (a) counts, from the file's pose of the step he came from, and `startM` more), no
   *     fewer than the clip's own; the clip's steps after the touch come that many steps later;
   *   - through the rest of the clip the wrist is the clip's own, lifted where the pads would be under the
   *     table's top (the felt's level inside the felt's ring, the rail's top over the rail).
   */
  const topUps = new Set<string>();
  for (let variant = 0; variant < 8; variant++) {
    const name = clipOf("top up", variant);
    if (name) topUps.add(name);
  }
  const railTop = TABLE.feltY + TABLE.railRise;
  /** The table's top under a place, or null beyond the outer edge. */
  const topUnder = (x: number, z: number): number | null => {
    const r = Math.hypot(x, z);
    return r < TABLE.feltRadius ? TABLE.feltY : r <= TABLE.radius ? railTop : null;
  };
  const nominal = new Map<string, THREE.Vector3>();
  /** The wrist in the room as the file poses a step, with nothing laid on it. The bones are put back as they were. */
  const wristOfFile = (name: string, step: number): THREE.Vector3 => {
    const key = `${name}|${step}`;
    let at = nominal.get(key);
    if (!at) {
      for (let i = 0; i < man.bones.length; i++) {
        const o = man.bones[i]!;
        keepP[i]!.copy(o.position);
        keepQ[i]!.copy(o.quaternion);
        keepS[i]!.copy(o.scale);
      }
      man.pose(name, step);
      man.root.updateMatrixWorld(true);
      at = hand.getWorldPosition(new THREE.Vector3());
      for (let i = 0; i < man.bones.length; i++) {
        const o = man.bones[i]!;
        o.position.copy(keepP[i]!);
        o.quaternion.copy(keepQ[i]!);
        o.scale.copy(keepS[i]!);
      }
      man.root.updateMatrixWorld(true);
      nominal.set(key, at);
    }
    return at;
  };
  const padAt = new THREE.Vector3();
  /** The clip's own wrist and the hand's turn on a step, the wrist lifted so that the pads' lowest point is `padOverM` over the table's top under the pads. */
  const liftedAt = (track: Track, step: number, out: THREE.Vector3, turn: THREE.Quaternion): void => {
    const cs = Math.min(track.steps - 1, Math.max(0, step));
    m.copy(track.hand[cs]!).decompose(out, turn, _scale);
    let top: number | null = null;
    for (const list of track.pad.values()) {
      padAt.copy(list[cs]!).applyMatrix4(track.hand[cs]!);
      const t = topUnder(padAt.x, padAt.z);
      if (t !== null && (top === null || t > top)) top = t;
    }
    if (top !== null) out.y = Math.max(out.y, top + REACH.padOverM - track.low[cs]!);
  };
  /** The way's corner outside the edge for a wrist that came from under the height the edge is crossed at; false: the way is straight. */
  const edgeAt = new THREE.Vector3();
  const cornerOf = (from: THREE.Vector3): boolean => {
    if (from.y >= railTop + REACH.edgeOverM) return false;
    const r = Math.hypot(from.x, from.z);
    const out = r > 1e-6 ? Math.max(r, REACH.edgeOutM) / r : 1;
    edgeAt.set(from.x * out, railTop + REACH.edgeOverM, from.z * out);
    return true;
  };
  const wayLength = (from: THREE.Vector3, to: THREE.Vector3): number => (cornerOf(from) ? from.distanceTo(edgeAt) + edgeAt.distanceTo(to) : from.distanceTo(to));
  /** A push clip with no stack on its move, come into from his top up: how he came in, the steps its way in has and how many later than the clip's that is. Null: not such a clip. */
  const afterTopUp = (track: Track, entered?: () => CameIn | null): { came: CameIn; steps: number; late: number; wayM: number } | null => {
    const came = entered ? entered() : null;
    if (!came || !topUps.has(came.before.name)) return null;
    const first = track.pairs[0]![0];
    const own = first - came.step + 1;
    if (own < 1) return null;
    liftedAt(track, first, wF, tF);
    const wayM = wayLength(wristOfFile(came.before.name, came.before.step), wF);
    const steps = Math.max(own, Math.ceil((wayM + REACH.startM) / REACH.stepMostM - 1e-9));
    return { came, steps, late: steps - own, wayM };
  };
  /**
   * The clip's step on a step of such a performance. Its way in has `late` steps more than the clip's; they are
   * taken from the clip's steps after the first touch on which the wrist stands (under `stillM` from the step
   * before and to the step after: with no stack under the hand there is nothing to hold), the first ones, so
   * that the hand's way home is drawn whole. WHERE THE CLIP HAS FEWER SUCH STEPS THAN `late` (the lead's B1949 (2),
   * Dec 6, 2026): up to then its last steps were not drawn, as in rule (a), and those are the hand's way home:
   * MEASURED on 6dd87155, list read, Donnie's right wrist went home in one tick where the action after began,
   * 207.3 mm at seed 1987 tick 38888 (donnie.action.call.2, 5 steps late: the file's wrist goes 2.9 to 8.3 mm a
   * step from its touch to its let go, so no step of it stands under `stillM`, and the 5 steps home, 229 mm,
   * were the ones left out) and 141.4 mm at seed 3 tick 86216 (donnie.action.raise.2, 4 late, 1 standing).
   * Now the steps that are still to be left out are the ones the wrist goes least over: one at a time, the
   * step whose two neighbours that are drawn lie nearest to each other, the first of them where two are the
   * same, never the clip's last step, and none whose neighbours lie further apart than `stepMostM`. Only where
   * no such step is left are the clip's last steps not drawn.
   */
  const keptOf = new Map<string, number[]>();
  const stepAfterTopUp = (track: Track, name: string, step: number, late: number): number => {
    const first = track.pairs[0]![0];
    if (late <= 0 || step <= first + late) return stepOn(track, step, late);
    const key = `${name}|${late}`;
    let kept = keptOf.get(key);
    if (!kept) {
      const at = (c: number): THREE.Vector3 => new THREE.Vector3().setFromMatrixPosition(track.hand[c]!);
      kept = [];
      let left = late;
      for (let c = first + 1; c < track.steps; c++) {
        const still = c + 1 < track.steps && at(c).distanceTo(at(c - 1)) < REACH.stillM && at(c + 1).distanceTo(at(c)) < REACH.stillM;
        if (still && left > 0) left--;
        else kept.push(c);
      }
      // The steps still to be left out: the ones the wrist goes least over (B1949 (2)).
      for (; left > 0; left--) {
        let best = -1;
        let least = Infinity;
        for (let i = 0; i + 1 < kept.length; i++) {
          const gap = at(i === 0 ? first : kept[i - 1]!).distanceTo(at(kept[i + 1]!));
          if (gap < least) {
            least = gap;
            best = i;
          }
        }
        if (best < 0 || least > REACH.stepMostM) break;
        kept.splice(best, 1);
      }
      keptOf.set(key, kept);
    }
    return kept[Math.min(kept.length - 1, step - first - late - 1)] ?? track.steps - 1;
  };
  const padsOfHand = [...pads.values()].flat();
  /** How far the lowest point of the right hand's pads is under `padOverM` over the table's top under it, metres (0: none is), as he is posed now. */
  const padsShort = (): number => {
    man.root.updateMatrixWorld(true);
    const seen = new Set<THREE.Skeleton>();
    let short = 0;
    for (const q of padsOfHand) {
      if (!seen.has(q.mesh.skeleton)) {
        q.mesh.skeleton.update();
        seen.add(q.mesh.skeleton);
      }
      q.mesh.getVertexPosition(q.i, padAt).applyMatrix4(q.mesh.matrixWorld);
      const t = topUnder(padAt.x, padAt.z);
      if (t !== null) short = Math.max(short, t + REACH.padOverM - padAt.y);
    }
    return short;
  };
  // -------------------------------------------------------------------------------------------------
  // THE MONEY HE TOPPED UP WITH, IN HIS HAND ON THE PUSH'S WAY IN (the lead's B8024 (4)(ii), B8039 (2), Dec 15, 2026:
  // "the money comes into the hand on the push's way in after a top up; no stack is made in the air and none
  // flies with no hand").
  //
  // MEASURED before (df07a046d, seeds 1987 and 3, five top ups of the two): the top up is cut 24 to 28 ticks in by
  // the push it was for, on the clip's step 5 or 6, before his hand is back up. The table stamps all 20 stacks on
  // the top up's tick at one place in the air; the push's own (4 at Donnie's call of tick 38868) are restamped
  // with the push's kind, the others stay "top_up"; all carry the top up's action. No giver answered, so they
  // were drawn on the world's own way from the air: 1,232 stack ticks with no hand, 4,668 pair ticks through
  // one another on that top up.
  //
  // NOW, on a push after a top up whose stacks are in the world:
  //   - the stacks are his hand's from the push's first tick (the table does not draw them before): one wad
  //     under the middle of his palm, a stack on the other, the push's own on top, under them the
  //     top up's in the order they are let go, the first to go lowest;
  //   - the way in has the steps it had (`afterTopUp`: the late steps' table is not moved); it goes up outside
  //     the edge until the wad's underside is over the rail's top, then straight to the clip's first touch,
  //     lifted so that the wad's underside is over his piles;
  //   - from the first tick of the way's last step the top up's stacks are let go one a tick, and the table
  //     takes each to its place on his piles; the hand comes down a stack's height with each that goes;
  //   - the push's own stacks ride on and are let go on the clip's own let-go steps; then the hand comes down
  //     to the clip's own height, `BRING.downM` a step at the most.
  // The hold is a closed form of the way: the wrist and the hand's turn asked of the arm, and `palmOff`.
  // What it is made of is read where his body is drawn (`apply`: how he came in, the drawn wrist of the step
  // before) and kept by the tick the top up began; the namer answers from what is kept.
  // -------------------------------------------------------------------------------------------------
  interface Brought {
    /** The tick the top up began and the tick the push after it began. */
    since: number;
    push: number;
    name: string;
    track: Track;
    cameStep: number;
    steps: number;
    late: number;
    cameWrist: THREE.Vector3;
    cameTurn: THREE.Quaternion;
    /** The way's corner outside the edge (null: straight) and its end: the wrist and the turn on the way's last step. */
    corner: THREE.Vector3 | null;
    end: THREE.Vector3;
    endTurn: THREE.Quaternion;
    /** The top up's stacks in the order they are let go, the pile each goes to, how many the push takes, and how many lay on each pile before. */
    pile: string[];
    pileOf: number[];
    pushN: number;
    lying: readonly [number, number];
    /** The tick the world lays each of the top up's stacks (its own way's end; -Infinity: it lies). */
    laidAt: number[];
    /** The tick each of the top up's stacks is let go, none before the one under it. */
    dropAt: number[];
    /**
     * The wad: the let-go ticks of all its stacks from its lowest up, and where each of the top up's and of the
     * push's is in it, counted from the lowest. The first to go is the lowest, so a stack that leaves has none under it.
     */
    goes: number[];
    pileSlot: number[];
    pushSlot: number[];
    /** The tick each grab of the push lets go, the tick of the last let go of all, its step, and how far the wrist is over the clip's own on it. */
    letGoOf: number[];
    last: number;
    lastStep: number;
    liftLast: number;
    /**
     * The wrist's height on each step after the way in, through the step of the last let go: the clip's own,
     * no lower than `needY`, and on a step a stack left the wad since the step before, no lower than holds the
     * wad's underside where it was. A stack that has just left is still under his hand on its first tick: the
     * wad came down 18 mm onto it (MEASURED, Vince's top up of tick 28623, seed 3: 2 pairs through one another
     * 53 ticks in).
     */
    heldY: number[];
    /** The tick the push's drawn clip is cut, as his slice last said it (null: not cut). */
    cutAt: number | null;
  }
  const brought = new Map<number, Brought>();
  const _o = new THREE.Vector3();
  const wB = new THREE.Vector3();
  const tB = new THREE.Quaternion();
  const offOf = (turn: THREE.Quaternion, out: THREE.Vector3): THREE.Vector3 => out.copy(palmOff).applyQuaternion(turn);
  const isTopUp = (move: Readonly<HandMove>): boolean => {
    if (move.seat !== seat || move.thingKind !== "stack" || !(move.kind === "top_up" || (BRING.pushOwn && PUSH_KINDS.has(move.kind)))) return false;
    const name = clipOf(move.action, move.variant);
    return !!name && topUps.has(name);
  };
  /** His stacks of the top up that began on `since`, as the world's stamps have them; null: none. */
  const moneyOf = (world: ThingsOf, since: number): Pick<Brought, "pile" | "pileOf" | "laidAt" | "pushN" | "lying"> | null => {
    const pile: { id: string; nth: number; to: number; laid: number }[] = [];
    const lying: [number, number] = [0, 0];
    let pushN = 0;
    for (const t of world.things?.list ?? []) {
      const d = t?.data;
      if (!d || t.kind !== "stack") continue;
      if (d.mvSeat === seat && d.mvSince === since && (d.mvKind === "top_up" || d.mvFromHand === true)) {
        if (d.mvKind === "top_up") pile.push({ id: t.id, nth: Number(d.mvNth), to: d.pile === 1 ? 1 : 0, laid: d.path ? pathEnd(t as Parameters<typeof pathEnd>[0]) : -Infinity });
        else if (BRING.pushOwn && PUSH_KINDS.has(d.mvKind as HandMoveKind)) pushN++;
      } else if (t.owner === seat && d.spot === "pile" && (d.pile === 0 || d.pile === 1)) lying[d.pile]++;
    }
    if (pile.length + pushN === 0) return null;
    pile.sort((a, b) => a.nth - b.nth || (a.id < b.id ? -1 : 1));
    return { pile: pile.map((x) => x.id), pileOf: pile.map((x) => x.to), laidAt: pile.map((x) => x.laid), pushN, lying };
  };
  const tickOfStep = (b: Brought, step: number): number => b.push + (step - b.cameStep) * k;
  const stepOfTick = (b: Brought, tick: number): number => b.cameStep + Math.floor((tick - b.push) / k);
  /** How many of the top up's stacks have been let go before a tick. */
  const letGoBefore = (b: Brought, tick: number): number => {
    let n = 0;
    while (n < b.dropAt.length && b.dropAt[n]! < tick) n++;
    return n;
  };
  /**
   * The tick a stack of the push itself is let go: its grab's own let go, and `BRING.apartTicks` later for each
   * stack of the same grab under it in the wad. They leave from the bottom, as the top up's do: two that left
   * on one tick from one place went through one another on their first steps (MEASURED, Donnie's call of tick
   * 38868, seed 1987: 13 pair ticks).
   */
  const pushLetGo = (b: Brought, nth: number, of: number): number => {
    const grab = pairOf(nth, of, b.track.pairs.length);
    let under = 0;
    for (let n = nth + 1; n < of; n++) if (pairOf(n, of, b.track.pairs.length) === grab) under++;
    return b.letGoOf[grab]! + under * BRING.apartTicks;
  };
  /** How many stacks the wad is high on a tick, from its top to the lowest still in his hand. */
  const inHandAt = (b: Brought, tick: number): number => {
    let gone = 0;
    while (gone < b.goes.length && b.goes[gone]! < tick) gone++;
    return b.goes.length - gone;
  };
  /** The wrist's height that holds the wad's underside `clearM` over his piles through a step, as they stand when the step's let goes have landed. */
  const needY = (b: Brought, step: number, turn: THREE.Quaternion): number => {
    const tick = tickOfStep(b, step);
    if (inHandAt(b, tick) <= 0) return -Infinity;
    // As high as the wad was a step ago: a stack let go on the step before is still on its way out from under it.
    const n = inHandAt(b, tick - k);
    const gone = letGoBefore(b, tick + k);
    const on: [number, number] = [b.lying[0], b.lying[1]];
    for (let r = 0; r < gone; r++) on[b.pileOf[r]!]!++;
    const high = Math.max(on[0], on[1]);
    return TABLE.feltY + high * REACH.stackM + BRING.clearM + n * REACH.stackM + BRING.underM - offOf(turn, _o).y;
  };
  /** The wrist and the hand's turn asked of his arm on a step of the push, the money in his hand. */
  const roadAt = (b: Brought, step: number, w: THREE.Vector3, turn: THREE.Quaternion): void => {
    const gone = step - b.cameStep + 1;
    if (gone <= b.steps) {
      const along = Math.max(0, gone) / b.steps;
      const up = b.corner ? b.cameWrist.distanceTo(b.corner) : 0;
      const all = up + (b.corner ?? b.cameWrist).distanceTo(b.end);
      const at = along * all;
      if (b.corner && at <= up) w.lerpVectors(b.cameWrist, b.corner, up > 1e-9 ? at / up : 1);
      else w.lerpVectors(b.corner ?? b.cameWrist, b.end, all - up > 1e-9 ? (at - up) / (all - up) : 1);
      turn.copy(b.cameTurn).slerp(b.endTurn, along);
      return;
    }
    liftedAt(b.track, stepAfterTopUp(b.track, b.name, step, b.late), w, turn);
    if (step <= b.lastStep) w.y = Math.max(w.y, needY(b, step, turn), b.heldY[step - b.cameStep - b.steps] ?? -Infinity);
    else w.y += Math.max(0, b.liftLast - (step - b.lastStep) * BRING.downM);
  };
  /** Where a stack of the wad is on a tick: `down` stacks under its top. */
  const stackAt = (b: Brought, tick: number, down: number): Vec3 => {
    roadAt(b, Math.max(b.cameStep, stepOfTick(b, tick)), wB, tB);
    offOf(tB, _o);
    return [wB.x + _o.x, wB.y + _o.y - BRING.underM - (down + 0.5) * REACH.stackM, wB.z + _o.z];
  };
  /** What is kept of the push after the top up he is drawn in, made where it is not kept yet and on the way's first step. Null: no stack of the top up is in the world. */
  const bringOf = (
    world: ThingsOf,
    s: Readonly<ManState>,
    track: Track,
    now: Readonly<NowLike>,
    after: { came: CameIn; steps: number; late: number },
    poseBefore: (d: CameIn["before"]) => void,
  ): Brought | null => {
    const since = s.before ? s.before.since : null;
    if (since === null || !knuckle) return null;
    // THE TOP UP WHOLE (B8233): the top up he came from ran to its last step, the money went to his piles in it.
    const upSteps = man.clips.get(after.came.before.name)?.steps;
    if (upSteps !== undefined && s.actionSince - since >= upSteps * k) return null;
    const kept = brought.get(since);
    const same = !!kept && kept.push === s.actionSince && kept.name === now.name && kept.cameStep === after.came.step && kept.steps === after.steps;
    if (same && now.step !== after.came.step) return kept!;
    const money = moneyOf(world, since) ?? (same ? kept! : null);
    if (!money) return null;
    cameAt(after.came, poseBefore);
    const first = track.pairs[0]![0];
    liftedAt(track, first, wF, tF);
    const b: Brought = {
      since, push: s.actionSince, name: now.name, track, cameStep: after.came.step, steps: after.steps, late: after.late,
      cameWrist: cameWrist.clone(), cameTurn: cameTurn.clone(), corner: null, end: wF.clone(), endTurn: tF.clone(),
      pile: money.pile, pileOf: money.pileOf, pushN: money.pushN, lying: money.lying, laidAt: money.laidAt,
      dropAt: [], goes: [], pileSlot: [], pushSlot: [], letGoOf: [], last: 0, lastStep: 0, liftLast: 0, heldY: [], cutAt: null,
    };
    // The top up's stacks are let go from the first tick of the way's last step, one a tick, the lowest first;
    // none before the world has laid the one under it on its pile (the table lands a stack on its pile as
    // the world has the pile on that tick: cards.ts, `pathAt`), and none after his hand has left his piles.
    const dropFrom = s.actionSince + (after.steps - 1) * k + 1;
    let stay = b.cameStep + after.steps - 1;
    for (let step = stay + 1; step < first + after.late + track.steps; step++) {
      liftedAt(track, stepAfterTopUp(track, now.name, step, after.late), wB, tB);
      if (Math.hypot(wB.x - wF.x, wB.z - wF.z) > REACH.stepMostM) break;
      stay = step;
    }
    const stayTo = tickOfStep(b, stay) + k - 1;
    const under: [number, number] = [-Infinity, -Infinity];
    for (let r = 0; r < b.pile.length; r++) {
      const to = b.pileOf[r]!;
      const least = Math.max(dropFrom + r, r > 0 ? b.dropAt[r - 1]! + 1 : -Infinity);
      b.dropAt.push(Math.max(least, Math.min(under[to]! + 1, stayTo - (b.pile.length - 1 - r))));
      under[to] = b.laidAt[r]!;
    }
    // The push's own let goes: the step of the performance on which the clip's let-go step is drawn.
    for (const [, letGo] of track.pairs) {
      let step = first + after.late;
      while (step < first + after.late + track.steps && stepAfterTopUp(track, now.name, step, after.late) < letGo) step++;
      b.letGoOf.push(tickOfStep(b, step));
    }
    // The wad's order: the first to go lowest (of two on one tick the top up's; of the push's the later made).
    const wad: { at: number; pile: number; push: number }[] = [];
    for (let r = 0; r < b.pile.length; r++) wad.push({ at: b.dropAt[r]!, pile: r, push: -1 });
    for (let n = b.pushN - 1; n >= 0; n--) wad.push({ at: pushLetGo(b, n, b.pushN), pile: -1, push: n });
    wad.sort((x, y) => x.at - y.at || (x.pile < 0 ? 1 : 0) - (y.pile < 0 ? 1 : 0) || (x.pile >= 0 ? x.pile - y.pile : y.push - x.push));
    wad.forEach((x, slot) => {
      b.goes.push(x.at);
      if (x.pile >= 0) b.pileSlot[x.pile] = slot;
      else b.pushSlot[x.push] = slot;
    });
    b.last = b.goes.length ? b.goes[b.goes.length - 1]! : dropFrom;
    b.lastStep = stepOfTick(b, b.last);
    // The way's end: the clip's first touch, lifted until the whole wad is over his piles.
    b.end.y = Math.max(b.end.y, needY(b, b.cameStep + b.steps - 1, tF));
    // The corner outside the edge: where the wad's underside is over the rail's top (and the wrist over the edge, as with no money).
    const all = b.pile.length + b.pushN;
    const railY = railTop + BRING.railClearM + all * REACH.stackM + BRING.underM - Math.min(offOf(cameTurn, _o).y, offOf(tF, _o).y);
    const cornerY = cameWrist.y < railTop + REACH.edgeOverM ? Math.max(railY, railTop + REACH.edgeOverM) : railY;
    if (cameWrist.y < cornerY - 1e-6) {
      const r = Math.hypot(cameWrist.x, cameWrist.z);
      const out = r > 1e-6 ? Math.max(r, REACH.edgeOutM) / r : 1;
      b.corner = new THREE.Vector3(cameWrist.x * out, cornerY, cameWrist.z * out);
    }
    liftedAt(track, stepAfterTopUp(track, now.name, b.lastStep, b.late), wB, tB);
    // The wad's underside does not come down on the step after a stack left it.
    let underWas = b.end.y + offOf(tF, _o).y - BRING.underM - inHandAt(b, tickOfStep(b, b.cameStep + b.steps - 1)) * REACH.stackM;
    for (let step = b.cameStep + b.steps; step <= b.lastStep; step++) {
      const tick = tickOfStep(b, step);
      liftedAt(track, stepAfterTopUp(track, now.name, step, b.late), wB, tB);
      const hangs = BRING.underM + inHandAt(b, tick) * REACH.stackM - offOf(tB, _o).y;
      let y = Math.max(wB.y, needY(b, step, tB));
      if (inHandAt(b, tick) < inHandAt(b, tick - k)) y = Math.max(y, underWas + hangs);
      b.heldY.push(y);
      underWas = y - hangs;
    }
    liftedAt(track, stepAfterTopUp(track, now.name, b.lastStep, b.late), wB, tB);
    b.liftLast = b.lastStep > b.cameStep + b.steps - 1 ? Math.max(0, b.heldY[b.heldY.length - 1]! - wB.y) : Math.max(0, b.end.y - wF.y);

    if (brought.size > 32 && !kept) brought.clear();
    brought.set(since, b);
    return b;
  };
  /** What the namer says of a stack of a top up: his hand has it from the push's first tick. Null: nothing is kept of that top up (the stack is the table's). */
  const nameBrought = (move: Readonly<HandMove>, world: Readonly<World>): { touch: number; letGo: number; cutAt: number | null; holdAt(tick: number): Vec3 } | number | null => {
    if (move.cutAt === null) return null;
    // THE TOP UP WHOLE (B8233): his top up ran to its end; the money rode in it (`bringer`), none on the push after.
    if (wholeTicks(move) !== null && move.cutAt >= move.actionSince + wholeTicks(move)!) return null;
    const s = world.men?.[seat];
    const b = brought.get(move.actionSince);
    // His body is not drawn in that push yet (it is drawn on this tick): the stack is not out.
    if (!b || b.push !== move.cutAt) return s && s.actionSince === move.cutAt ? Infinity : null;
    const cutNow = s && cutOfStart ? cutOfStart(s, b.push) : undefined;
    if (cutNow !== undefined) b.cutAt = cutNow;
    let down: number;
    let letGo: number;
    if (move.kind === "top_up") {
      const nth = b.pile.indexOf(move.thing);
      if (nth < 0) return null;
      down = b.goes.length - 1 - b.pileSlot[nth]!;
      letGo = b.dropAt[nth]!;
    } else {
      const n = Math.max(0, Math.min(move.nth, b.pushN - 1));
      down = b.goes.length - 1 - b.pushSlot[n]!;
      letGo = pushLetGo(b, n, b.pushN);
    }
    // A stack that is not out yet lies nowhere before the touch: the table has it AT the hold (`HandMove.fromHand`,
    // the first table's builder's 200123526c, asked Dec 15, 1:08 AM MT). On a reader without it the stack sits in
    // the hold as it lay at the touch, so the hold of the touch's tick is said to be where it lay: nothing is laid on.
    const out = (move as { fromHand?: boolean }).fromHand === true;
    const push = b.push;
    return { touch: push, letGo, cutAt: b.cutAt, holdAt: (tick: number): Vec3 => (!out && tick <= push ? [move.from[0], move.from[1], move.from[2]] : stackAt(b, tick, down)) };
  };
  const broughtAt = (move: Readonly<HandMove>, tick: number, world: Readonly<World>): { touch: number; letGo: number; at: Vec3 } | null => {
    const named = isTopUp(move) ? nameBrought(move, world) : null;
    if (!named && isTopUp(move) && move.kind === "top_up") {
      const own = wholeOfMove(move) ? bringer(move) : null;
      if (own) return { touch: own.touch, letGo: own.letGo, at: own.holdAt(Math.min(Math.max(tick, own.touch), own.letGo)) };
    }
    return named && typeof named === "object" ? { touch: named.touch, letGo: named.letGo, at: named.holdAt(Math.min(Math.max(tick, named.touch), named.letGo)) } : null;
  };
  // -------------------------------------------------------------------------------------------------
  // THE TOP UP WHOLE (the lead's B8233, Dec 15, 2026: "Fix the actual top-up timing; do not register a cut").
  // The puppet no longer ends a top up for the push it was for (src/scenes/sal/puppet/system.ts, `orderedUntil`),
  // so the money is in his hand IN the top up: out with his hand on the clip's step of the touch (`TOP_UP_STEPS`),
  // one wad under the middle of his palm, the first to go lowest; let go one a tick over the steps of the clip on
  // which his palm is nearest his piles; each goes to its place on his piles by the table's own way.
  // His wrist's road is the file's with the table guard's row (tableguard.rows.ts), lifted so that the wad's
  // underside is over the rail's top and over his piles as they stand with what has landed, and so that no step
  // of it is longer than the reach's most. The hold is a closed form of that road.
  // -------------------------------------------------------------------------------------------------
  interface Whole {
    name: string;
    steps: number;
    touch: number;
    n: number;
    /** The tick after the action's first on which each stack is let go, by its number in the move (the first lowest). */
    goAt: number[];
    lastStep: number;
    wrist: THREE.Vector3[];
    turn: THREE.Quaternion[];
    /** How far the road is lifted over the file's with its guard row, metres, by step. */
    liftM: number[];
  }
  const wholes = new Map<string, Whole>();
  const wholeBy = new Map<number, Whole>();
  const fileHands = new Map<string, { p: THREE.Vector3; q: THREE.Quaternion }[]>();
  /** The hand in the room on every step of a clip as its file poses it, the guard's row laid on the wrist. The bones are put back. */
  const handsOfFile = (name: string): { p: THREE.Vector3; q: THREE.Quaternion }[] => {
    let list = fileHands.get(name);
    if (list) return list;
    list = [];
    const steps = man.clips.get(name)?.steps ?? 0;
    for (let i = 0; i < man.bones.length; i++) {
      const o = man.bones[i]!;
      keepP[i]!.copy(o.position);
      keepQ[i]!.copy(o.quaternion);
      keepS[i]!.copy(o.scale);
    }
    const rootTurn = new THREE.Quaternion();
    const row = TABLE_GUARD_ROWS[name];
    for (let st = 0; st < steps; st++) {
      man.pose(name, st);
      man.root.updateMatrixWorld(true);
      man.root.getWorldQuaternion(rootTurn);
      const at = { p: hand.getWorldPosition(new THREE.Vector3()), q: hand.getWorldQuaternion(new THREE.Quaternion()) };
      const by = row && row.side === "R" ? row.steps[st] : undefined;
      if (by) at.p.add(new THREE.Vector3(by[0], by[1], by[2]).applyQuaternion(rootTurn));
      // His hand into his jacket at his top up (A12.04; ./jacketreach.ts): the road and the money's hold go with it.
      const into = jacketReachAt(name, st);
      if (into) at.p.add(new THREE.Vector3(into[0], into[1], into[2]).applyQuaternion(rootTurn));
      list.push(at);
    }
    for (let i = 0; i < man.bones.length; i++) {
      const o = man.bones[i]!;
      o.position.copy(keepP[i]!);
      o.quaternion.copy(keepQ[i]!);
      o.scale.copy(keepS[i]!);
    }
    man.root.updateMatrixWorld(true);
    fileHands.set(name, list);
    return list;
  };
  /** How many of the wad are in his hand on a tick after the action's first. */
  const wholeInHand = (w: Pick<Whole, "goAt" | "n">, t: number): number => {
    let gone = 0;
    for (const g of w.goAt) if (g < t) gone++;
    return w.n - gone;
  };
  /** The road of a whole top up of `n` stacks, `lying` on his two piles before it, each going to pile `pileOf[nth]`. */
  const makeWhole = (name: string, n: number, lying: readonly [number, number], pileOf: readonly number[]): Whole | null => {
    const pair = TOP_UP_STEPS[name];
    const steps = man.clips.get(name)?.steps;
    if (!pair || !steps || !knuckle || n < 1) return null;
    const key = `${name}|${n}|${lying[0]},${lying[1]}|${pileOf.join("")}`;
    const had = wholes.get(key);
    if (had) return had;
    const [touch, letGo] = pair;
    const hands = handsOfFile(name);
    const palm = hands.map((h) => offOf(h.q, new THREE.Vector3()).add(h.p));
    const far = (st: number): number => Math.hypot(palm[st]!.x - midPiles[0], palm[st]!.z - midPiles[1]);
    // The steps he lets go on: as many as a stack a tick needs, the let-go step among them, his palm nearest his piles.
    const span = Math.max(1, Math.ceil(n / k));
    let from = Math.max(touch + 1, Math.min(letGo, steps - 1 - REACH.easeSteps - span + 1));
    let least = Infinity;
    for (let f = Math.max(touch + 1, letGo - span + 1); f <= letGo && f + span - 1 <= steps - 1 - REACH.easeSteps; f++) {
      let most = 0;
      for (let st = f; st < f + span; st++) most = Math.max(most, far(st));
      if (most < least - 1e-9) {
        least = most;
        from = f;
      }
    }
    const w: Whole = { name, steps, touch, n, goAt: [], lastStep: 0, wrist: hands.map((h) => h.p.clone()), turn: hands.map((h) => h.q), liftM: hands.map(() => 0) };
    for (let r = 0; r < n; r++) w.goAt.push(from * k + r);
    w.lastStep = Math.min(steps - 1, Math.floor(w.goAt[n - 1]! / k));
    // The least height of the wrist on each step with money in his hand.
    for (let st = touch; st <= w.lastStep; st++) {
      const held = wholeInHand(w, Math.max(touch * k, (st - 1) * k));
      if (held <= 0) continue;
      const on: [number, number] = [lying[0], lying[1]];
      for (let r = 0; r < n; r++) if (w.goAt[r]! < (st + 1) * k) on[pileOf[r] === 1 ? 1 : 0]!++;
      const r = Math.hypot(palm[st]!.x, palm[st]!.z);
      let floor = -Infinity;
      if (r - WAD_HALF_M < TABLE.radius && r + WAD_HALF_M > TABLE.feltRadius) floor = railTop + BRING.railClearM;
      if (r - WAD_HALF_M < TABLE.feltRadius) floor = Math.max(floor, TABLE.feltY + Math.max(on[0], on[1]) * REACH.stackM + BRING.clearM);
      if (floor === -Infinity) continue;
      const need = floor + held * REACH.stackM + BRING.underM - (palm[st]!.y - hands[st]!.p.y);
      if (need > w.wrist[st]!.y) w.wrist[st]!.y = need;
    }
    // No step of the road longer than the reach's most: the lower of two steps too far apart is lifted (not the
    // clip's first step nor its last: it is come into and left as it always was).
    for (let pass = 0; pass < 400; pass++) {
      let moved = false;
      for (let st = 0; st + 1 < steps; st++) {
        const a = w.wrist[st]!, b = w.wrist[st + 1]!;
        if (a.distanceTo(b) <= REACH.stepMostM - 1e-6) continue;
        const flat = Math.hypot(b.x - a.x, b.z - a.z);
        if (flat >= REACH.stepMostM) continue;
        const most = Math.sqrt(REACH.stepMostM * REACH.stepMostM - flat * flat) - 2e-6;
        const low = a.y < b.y ? st : st + 1;
        if (low === 0 || low === steps - 1) continue;
        w.wrist[low]!.y = Math.max(a.y, b.y) - most;
        moved = true;
      }
      if (!moved) break;
    }
    for (let st = 0; st < steps; st++) w.liftM[st] = w.wrist[st]!.y - hands[st]!.p.y;
    if (wholes.size > 64) wholes.clear();
    wholes.set(key, w);
    return w;
  };
  /** The ticks his top up's clip lasts, or null where the move's clip is no top up with steps of its own. */
  const wholeTicks = (move: Readonly<HandMove>): number | null => {
    const name = clipOf(move.action, move.variant);
    const steps = name && TOP_UP_STEPS[name] ? man.clips.get(name)?.steps : undefined;
    return steps ? steps * k : null;
  };
  /** His stacks of the top up that began on `since` as the world's stamps have them: how many, the pile of each by its number, and how many lay on each pile. */
  const wholeMoney = (world: ThingsOf, since: number): { n: number; pileOf: number[]; lying: [number, number] } | null => {
    const lying: [number, number] = [0, 0];
    const pileOf: number[] = [];
    let n = 0;
    for (const t of world.things?.list ?? []) {
      const d = t?.data;
      if (!d || t.kind !== "stack") continue;
      if (d.mvSeat === seat && d.mvSince === since && (d.mvKind === "top_up" || d.mvFromHand === true)) {
        n++;
        const nth = Number(d.mvNth);
        if (Number.isFinite(nth) && nth >= 0) pileOf[nth] = d.pile === 1 ? 1 : 0;
      } else if (t.owner === seat && d.spot === "pile" && (d.pile === 0 || d.pile === 1)) lying[d.pile]++;
    }
    if (n === 0) return null;
    for (let i = 0; i < Math.max(n, pileOf.length); i++) if (pileOf[i] === undefined) pileOf[i] = i % 2;
    return { n: Math.max(n, pileOf.length), pileOf, lying };
  };
  /** The road of the top up he is drawn in, made from the world's stamps the first time they are seen and kept by the tick it began. */
  const wholeOfDrawn = (world: ThingsOf, s: Readonly<ManState>, name: string): Whole | null => {
    const kept = wholeBy.get(s.actionSince);
    if (kept && kept.name === name) return kept;
    if (!TOP_UP_STEPS[name]) return null;
    const money = wholeMoney(world, s.actionSince);
    if (!money) return null;
    const w = makeWhole(name, money.n, money.lying, money.pileOf);
    if (!w) return null;
    if (wholeBy.size > 32) wholeBy.clear();
    wholeBy.set(s.actionSince, w);
    return w;
  };
  /** The road a move's stack rides: the one kept where his body was drawn in that top up, else one with nothing lying. */
  const wholeOfMove = (move: Readonly<HandMove>): Whole | null => {
    const name = clipOf(move.action, move.variant);
    if (!name || !TOP_UP_STEPS[name]) return null;
    const kept = wholeBy.get(move.actionSince);
    if (kept && kept.name === name) return kept;
    return makeWhole(name, Math.max(1, move.of), [0, 0], Array.from({ length: Math.max(1, move.of) }, (_, i) => i % 2));
  };
  const wholeHold = (w: Whole, nth: number, t: number): Vec3 => {
    const st = Math.min(w.lastStep, Math.max(w.touch, Math.floor(t / k)));
    offOf(w.turn[st]!, _o).add(w.wrist[st]!);
    const down = w.n - 1 - Math.max(0, Math.min(w.n - 1, nth));
    return [_o.x, _o.y - BRING.underM - (down + 0.5) * REACH.stackM, _o.z];
  };
  const bringer: StepsGiver = (move: Readonly<HandMove>): HandSteps | null => {
    if (!isTopUp(move)) return null;
    const w = move.kind === "top_up" ? wholeOfMove(move) : null;
    if (w) {
      // THE TOP UP WHOLE: out on the step of the touch, let go on its own tick, in his hand between.
      const nth = Math.max(0, Math.min(w.n - 1, move.nth));
      const touch = Math.max(move.first, move.actionSince + w.touch * k);
      const letGo = Math.max(touch, move.actionSince + w.goAt[nth]!);
      return { touch, letGo, holdAt: (tick: number): Vec3 => wholeHold(wholeOfMove(move) ?? w, nth, tick - move.actionSince) };
    }
    const steps = man.clips.get(clipOf(move.action, move.variant)!)?.steps ?? 1;
    const at = Math.max(move.first, move.actionSince + (steps - 1) * k);
    return { touch: at, letGo: at, holdAt: (): Vec3 => [move.from[0], move.from[1], move.from[2]] };
  };
  /** His arm in a top up's clip: the wrist on the road of the wad from `easeSteps` before the touch to as many after the last let go. */
  const applyTopUp = (world: ThingsOf, s: Readonly<ManState>, now: Readonly<NowLike>): Reached | null => {
    const w = wholeOfDrawn(world, s, now.name);
    if (!w) return null;
    const st = Math.min(w.steps - 1, Math.max(0, now.step));
    // The lift is the road's own on every step (it is 0 on the clip's first and last, and no step of it is over the
    // most); the share lays only the file's place over where the chest's turn and the breath have carried the hand.
    const share = Math.max(0, st < w.touch ? (st - (w.touch - REACH.easeSteps)) / REACH.easeSteps : st <= w.lastStep ? 1 : 1 - (st - w.lastStep) / REACH.easeSteps);
    const lift = w.liftM[st]!;
    if (!(share > 0) && !(lift > 1e-6)) return null;
    man.root.updateMatrixWorld(true);
    hand.getWorldPosition(wNow);
    hand.getWorldQuaternion(qNow);
    wrist.copy(w.wrist[st]!);
    wrist.y -= lift;
    wrist.lerpVectors(wNow, wrist, Math.min(1, share));
    wrist.y += lift;
    t0.copy(qNow).slerp(w.turn[st]!, Math.min(1, share));
    const shortM = solveArm(upper, fore, hand, wrist, t0);
    const t = typeof world.tick === "number" ? world.tick - s.actionSince : st * k;
    return { share: Math.min(1, share), shortM, late: 0, money: Math.max(0, st < w.touch ? 0 : wholeInHand(w, t)) };
  };

  const pushAfterTopUp = (track: Track, now: Readonly<NowLike>, entered?: () => CameIn | null, poseBefore?: (d: CameIn["before"]) => void, world?: ThingsOf, s?: Readonly<ManState>): Reached | null => {
    const after = afterTopUp(track, entered);
    if (!after || !poseBefore || now.step < after.came.step) return null;
    const first = track.pairs[0]![0];
    const gone = now.step - after.came.step + 1;
    let along = 1;
    const b = world && s ? bringOf(world, s, track, now, after, poseBefore) : null;
    if (b) {
      // The money in his hand: the way that carries the wad over the edge and over his piles.
      roadAt(b, now.step, wrist, t0);
      along = Math.min(1, gone / after.steps);
    } else if (gone <= after.steps) {
      // The way in: the same length on every one of its steps, from where the wrist was drawn.
      cameAt(after.came, poseBefore);
      liftedAt(track, first, wF, tF);
      along = gone / after.steps;
      const corner = cornerOf(cameWrist);
      const up = corner ? cameWrist.distanceTo(edgeAt) : 0;
      const all = up + (corner ? edgeAt : cameWrist).distanceTo(wF);
      const at = along * all;
      if (corner && at <= up) wrist.lerpVectors(cameWrist, edgeAt, up > 1e-9 ? at / up : 1);
      else wrist.lerpVectors(corner ? edgeAt : cameWrist, wF, all - up > 1e-9 ? (at - up) / (all - up) : 1);
      t0.copy(qNow.copy(cameTurn).slerp(tF, along));
    } else liftedAt(track, stepAfterTopUp(track, now.name, now.step, after.late), wrist, t0);
    let shortM = solveArm(upper, fore, hand, wrist, t0);
    // The pads as they are drawn (the fingers are the pose's, and a pose going over from another has them between two): lifted where they are under the top.
    for (let pass = 0; pass < 2; pass++) {
      const short = padsShort();
      if (short <= 1e-5) break;
      wrist.y += short;
      shortM = solveArm(upper, fore, hand, wrist, t0);
    }
    return { share: along, shortM, late: after.late, ...(b ? { money: inHandAt(b, typeof world?.tick === "number" ? world.tick : tickOfStep(b, now.step)) } : {}) };
  };

  const apply = (world: ThingsOf, s0: Readonly<ManState>, now: Readonly<NowLike>, entered0?: (of?: Readonly<ManState>) => CameIn | null, poseBefore?: (d: CameIn["before"]) => void): Reached | null => {
    if (now.as !== "PLAYS") return null;
    const track = tracks.get(now.name);
    if (!track) return topUps.has(now.name) && s0.action === "top up" ? applyTopUp(world, s0, now) : null;
    // (his rest begun while the push's clip, joined late, is still drawn: the push's own slice, `pushOf`)
    const s = pushOf(s0, now);
    const entered = entered0 && s !== s0 ? () => entered0(s) : entered0;
    // His stacks on this action's move, and the top one of each grab.
    const on = onMove(world, s, track);
    if (!on) {
      const after = pushAfterTopUp(track, now, entered, poseBefore, world, s);
      if (after) return after;
      // THE ACTION'S FIRST TICK: the table stamps his stacks with this action on the tick after it begins, so
      // on this one tick no stack is on its move and where the way ends is not known. The arm was the clip's
      // own going-over then (Vince's wrist a fifth of the gap to the clip's first step, 38.8 mm at seed 1987
      // tick 61600, MEASURED Dec 6) and on the next tick it went from there to the way's first share, a step
      // longer than the way's even step. The wrist is held where it was on the step before, for this tick alone;
      // the way begins on the next with the same start.
      if (world.tick === s.actionSince && entered && poseBefore) {
        const came = entered();
        if (came && now.step >= came.step && track.pairs[0]![0] > came.step) {
          cameAt(came, poseBefore);
          return { share: 0, shortM: solveArm(upper, fore, hand, wrist.copy(cameWrist), t0.copy(cameTurn)), late: 0, from: [cameWrist.x, cameWrist.y, cameWrist.z] };
        }
      }
      return null;
    }
    const { tops, wheres } = on;
    // The first touch, later by the steps the way needs (rule (a)); the clip's step that is drawn.
    const late = lateOn(track, on.top).late;
    const first = track.pairs[0]![0] + late;
    const step = stepOn(track, now.step, late);
    const shares = sharesAt(track, step);
    // The way in from where the hand was: every step to the first touch, not the last `easeSteps` alone.
    // (Vince's ante out of his roll: its clip's own touch is step 3, the roll's is step 5: the way in goes to that)
    const asCall = on.call !== "" && now.name === callClips.get(on.call);
    const came0 = entered && poseBefore && now.step <= (asCall ? Math.max(first, meet - 4 + late) : first) ? entered() : null;
    // (a) of B2813 (2): "The reach starts from where the hand is on its way home, not from home." A clip joined at
    // its own first step after a sip's steps home: the way in is paced from the pose of the walk's last step
    // (`came.before`) and from the clip's step 0; `came.step` is there the walk's length on the action's clock.
    const came = came0 && joinedLate(s) ? { ...came0, step: 0 } : came0;
    const paced = came !== null && now.step >= came.step && first > came.step;
    // (on the call's and the ante's clip the exchange's steps are the clip's own after its late steps, rule (a))
    const ahead = asCall && on.under > 0 ? 1 : 0;
    const st = asCall ? now.step - late + ahead : step;
    const sixAt = on.six && now.name === ownClip && now.step <= SIX.letGo ? sixTouch(on.six.at) : -1;
    if (on.six && sixAt >= 0) {
      // His raise of six on his roll's break, one lying on a reserve pile (`SIX`): his hand on the plan's own steps.
      const lie = on.six.at, T = sixAt;
      const c0 = entered && poseBefore && now.step <= T ? entered() : null;
      const cameIn = c0 && joinedLate(s) ? { ...c0, step: 0 } : c0;
      if (cameIn && now.step >= cameIn.step && T > cameIn.step) cameAt(cameIn, poseBefore!);
      const part = cameIn && now.step < T ? Math.min(1, (now.step - cameIn.step + 1) / (T - cameIn.step + 1)) : 1;
      if (now.step <= T + 1) {
        sixWrist(track, lie, T, T, wrist);
        t0.copy(sixTurn);
        if (now.step < T && cameIn) {
          wrist.lerpVectors(cameWrist, wrist, part);
          t0.copy(qNow.copy(cameTurn).slerp(t0, part));
        }
      } else if (now.step < SIX.roll) {
        // (from the lying stack to the roll: straight, in equal steps)
        const u = (now.step - T - 1) / (SIX.roll - T - 1);
        sixWrist(track, lie, T, T, sixW);
        sixQ.copy(sixTurn);
        sixWrist(track, lie, SIX.roll, SIX.roll, wrist);
        wrist.lerpVectors(sixW, wrist, u);
        t0.copy(sixQ.slerp(sixTurn, u));
      } else {
        sixWrist(track, lie, now.step, now.step, wrist);
        t0.copy(sixTurn);
      }
      brace(wrist, 1);
      let shortM = solveArm(upper, fore, hand, wrist, t0);
      // Read the posed skin. On his touch's step the pads over the lying stack, in its own turn (it is drawn
      // lying as it lay, the table's `qLying` of its own yaw), come onto its top; on the roll's step the pads over
      // the roll (a lying cylinder) come onto it, then onto the five's top. On the steps between no pad comes
      // into the stack (his way in) or the roll (his way to it): the hand is only ever lifted off them there.
      const qLie = new THREE.Quaternion(...qLying(on.six.yaw)).invert();
      const onStack = now.step <= T + 1, onRoll = !onStack && now.step <= SIX.roll;
      const liftOnly = now.step !== T && now.step < SIX.roll;
      const top = sixMain(lie, now.step, sixV).y;
      const mx = onRoll || now.step === SIX.five ? rollSpot[0] : SIX.letGoAt[0], mz = onRoll || now.step === SIX.five ? rollSpot[1] : SIX.letGoAt[1];
      for (let pass = 0; pass < 8; pass++) {
        const seen = new Set<THREE.Skeleton>();
        let y = Infinity;
        for (const p of padsOfHand) {
          if (!seen.has(p.mesh.skeleton)) { p.mesh.skeleton.update(); seen.add(p.mesh.skeleton); }
          p.mesh.getVertexPosition(p.i, padAt).applyMatrix4(p.mesh.matrixWorld);
          if (onStack) {
            _a.set(padAt.x - lie[0], 0, padAt.z - lie[2]).applyQuaternion(qLie);
            if (Math.abs(_a.x) <= stackWidth / 2 && Math.abs(_a.z) <= stackDepth / 2) y = Math.min(y, padAt.y - lie[1] - REACH.stackM / 2 - REACH.clearM);
          } else if (onRoll) {
            const dz = padAt.z - mz, r = radius + REACH.clearM;
            if (Math.abs(padAt.x - mx) <= rollWidth / 2 && Math.abs(dz) <= radius) y = Math.min(y, padAt.y - (TABLE.feltY + radius) - Math.sqrt(Math.max(0, r * r - dz * dz)));
          } else if (Math.abs(padAt.x - mx) <= stackWidth / 2 && Math.abs(padAt.z - mz) <= stackDepth / 2) y = Math.min(y, padAt.y - top - REACH.clearM);
        }
        if (!Number.isFinite(y) || (liftOnly ? y > -1e-6 : Math.abs(y) < 1e-6)) break;
        wrist.y -= y;
        brace(wrist, 1);
        shortM = solveArm(upper, fore, hand, wrist, t0);
      }
      return { share: part, shortM, late: 0, ...(cameIn ? { from: [cameWrist.x, cameWrist.y, cameWrist.z] as Vec3 } : {}) };
    }
    if ((bet || seat === "Vince") && (asCall || now.name === ownClip && !on.call) && on.own && st <= meet + (asCall && !ahead ? 6 : 7)) {
      // (the call: the bet's clip's hand and pads on the bet's steps, the call's own body and fingers)
      const touch = meet - 4, change = on.single ? 7 : 5;
      const path = asCall || on.bare ? (st: number, piece: number) => onePaid(st, piece, true, on.two ? 2 : 1, on.under) : on.single ? onePaid : fromBreak;
      const key = asCall && !ahead ? callKey(Math.max(touch, st)) : Math.max(touch, st);
      const ownTrack = asCall ? tracks.get(ownClip)! : track;
      const ownTo = asCall ? sharesAt(ownTrack, key).to : shares.to;
      const roll = key === touch;
      const target = path(key, roll ? -1 : key < meet - 1 ? change : on.two ? 4 : 3);
      target.y += (roll ? radius : REACH.stackM / 2) + REACH.clearM;
      // (Vince's ante: the fingers drawn are its own clip's, so at the roll and the column of five, to the split's
      // first step, the hand's turn and the pad are that clip's on its own step. MEASURED with the raise's there:
      // a tip 40.7 mm from the roll, 35.8 mm from the paid stack; with its own 27.6 and 21.7 mm.)
      const itsOwn = asCall && !bet && key < meet - 1;
      const padTrack = itsOwn ? track : ownTrack;
      const padStep = itsOwn ? Math.min(track.steps - 1, Math.max(track.pairs[0]![0], st)) : key;
      const finger = padTrack.grabs[0]!.fingers[1];
      if (paced && came) cameAt(came, poseBefore!);
      reachAt(padTrack, itsOwn ? padStep : Math.max(meet, key), 0, itsOwn || key <= meet ? 1 : ownTo, target.y, spots[1]!, g0, t0);
      wrist.copy(target).sub(_a.copy(padTrack.pad.get(finger)![padStep]!).multiply(_scale).applyQuaternion(t0));
      if (key === 8 && !itsOwn) wrist.x += 0.008;
      wrist.y += 0.01;
      const offset = on.single && !itsOwn && spreadGrip[key];
      if (offset) {
        const [x, y, z, a, b, c] = offset;
        wrist.set(x, y, z).multiplyScalar(0.001).add(target);
        // (the three on the felt on the change's let go: the wrist 18 mm nearer him. MEASURED without: its step
        // there 78.1 mm.)
        if (on.under && key === 8) wrist.x += 0.018;
        const axis = new THREE.Vector3(a, b, c);
        const angle = axis.length() / 100;
        t0.premultiply(new THREE.Quaternion().setFromAxisAngle(axis.normalize(), angle));
      }
      const part = Math.min(1, asCall ? (now.step + 1) / (touch - ahead + late + 1) : (step + 1) / (touch + 1));
      if (st < touch && came) {
        wrist.lerpVectors(cameWrist, wrist, part);
        t0.copy(qNow.copy(cameTurn).slerp(t0, part));
      }
      brace(wrist, 1);
      let shortM = solveArm(upper, fore, hand, wrist, t0);
      const split = key >= meet - 1 && key <= meet + (on.single ? 2 : 1);
      const second = path(key, change);
      second.y += REACH.stackM / 2 + REACH.clearM;
      // Read the actual posed skin. On the split steps, move vertically
      // onto the first face and tip around that contact onto the second.
      // The roll is a horizontal cylinder, not a flat rectangular face.
      if (st >= touch) for (let pass = 0; pass < 6; pass++) {
        const seen = new Set<THREE.Skeleton>();
        let y = Infinity, y2 = Infinity;
        const main = new THREE.Vector3(), other = new THREE.Vector3();
        for (const p of padsOfHand) {
          if (!seen.has(p.mesh.skeleton)) { p.mesh.skeleton.update(); seen.add(p.mesh.skeleton); }
          p.mesh.getVertexPosition(p.i, padAt).applyMatrix4(p.mesh.matrixWorld).sub(target);
          if (Math.abs(padAt.x) <= (roll ? rollWidth : stackWidth) / 2 && Math.abs(padAt.z) <= (roll ? radius : stackDepth / 2)) {
            const r = radius + REACH.clearM;
            const gap = roll ? padAt.y + r - Math.sqrt(r * r - padAt.z * padAt.z) : padAt.y;
            if (gap < y) {
              y = gap;
              main.copy(padAt).add(target);
            }
          }
          if (split) {
            padAt.add(target).sub(second);
            if (Math.abs(padAt.x) <= stackWidth / 2 && Math.abs(padAt.z) <= stackDepth / 2 && padAt.y < y2) {
              y2 = padAt.y;
              other.copy(padAt).add(second);
            }
          }
        }
        if (!Number.isFinite(y) || Math.abs(y) < 1e-6 && (!split || Math.abs(y2) < 1e-6)) break;
        wrist.y -= y;
        if (split && Number.isFinite(y2)) {
          const v = other.sub(main).setY(0);
          if (v.lengthSq() < 1e-12) break;
          const angle = Math.atan((y - y2) / v.length());
          const q = new THREE.Quaternion().setFromAxisAngle(v.cross(UP).normalize(), angle);
          main.y -= y;
          wrist.sub(main).applyQuaternion(q).add(main);
          t0.premultiply(q);
        }
        brace(wrist, 1);
        shortM = solveArm(upper, fore, hand, wrist, t0);
      }
      return { share: part, shortM, late, ...(came ? { from: [cameWrist.x, cameWrist.y, cameWrist.z] as Vec3 } : {}) };
    }
    // Donnie's off-pile bets can arrive later than the clip's standing tail.
    // Advance the free wrist's return keys over the stationary follow after
    // release. Keep the original ease and follow corrections underneath and
    // leave the shoulder, body, and head on their original delayed steps.
    const returning = (seat === "Donnie" || pacedReserve(track, wheres[0])) && late > track.tail && step > track.pairs[track.pairs.length - 1]![1];
    if (shares.abs <= 0 && !paced && !returning) return null;
    if (paced && came) {
      // Where the wrist was: the pose of the step before the action's first, with what this drawing laid on
      // its own pose (the shoulders' turn and the breath move the hand and are not in a pose). The bones are
      // put back as they were.
      cameAt(came, poseBefore!);
      // The wrist at the first touch, the reach whole; then as far along the straight way to it from where it
      // was as the steps drawn are of the steps there are: the same length on every step.
      wristAtFirst(track, tops, wheres, wrist, t0);
      const count = first - came.step + 1;
      let along = (now.step - came.step + 1) / count;
      // When the look changes on entry, the sampled turn is already the
      // new one. Leave one share of the start allowance on the first
      // stride and pay it back evenly over the other strides by touch.
      if (seat === "Donnie" && wheres[0] && s.lookSince === s.actionSince && came.step === 0) {
        const length = cameWrist.distanceTo(wrist);
        if (length > REACH.startM) along -= (1 - along) * REACH.startM / ((count - 1) * length);
      }
      if (pacedReserve(track, wheres[0])) {
        wrist.y += reserveLift(track, track.pairs[0]![0]);
        brace(wrist, along);
      }
      wrist.lerpVectors(cameWrist, wrist, along);
      t0.copy(qNow.copy(cameTurn).slerp(t0, along));
      // Over the table the wrist's joint is kept over the felt's top.
      if (Math.hypot(wrist.x, wrist.z) < TABLE.feltRadius + REACH.railM) wrist.y = Math.max(wrist.y, TABLE.feltY + REACH.wristOverM);
      return { share: along, shortM: solveArm(upper, fore, hand, wrist, t0), late, from: [cameWrist.x, cameWrist.y, cameWrist.z] };
    }
    if (on.top && on.separated && step <= track.pairs[0]![1]) {
      const [touch] = track.pairs[0]!;
      const two = step >= touch + 2;
      const high = halfAt(track, on.top, step, false);
      const goal = high.clone().addScaledVector(inward, two ? -0.018 : 0.012);
      // Lead the final shove by 4 mm in the palm while the fingers curl.
      if (step === track.pairs[0]![1] - 1) goal.x += 0.004;
      goal.y += REACH.stackM / 2 + REACH.clearM;
      const finger = track.grabs[0]!.fingers[1];
      reachAt(track, step, 0, shares.to, tops[0]!, wheres[0]!, g0, t0);
      wrist.copy(goal).sub(_a.copy(track.pad.get(finger)![step]!).multiply(_scale).applyQuaternion(t0));
      wrist.y += track.depth.get(finger)![step]!;
      let shortM = 0;
      // The two pads are not level in the authored grip. Roll the wrist
      // about the inner contact by the slope between the two actual skin
      // minima; remeasure because the lowest vertex can change.
      for (let pass = 0; pass < 6; pass++) {
        brace(wrist, 1);
        shortM = solveArm(upper, fore, hand, wrist, t0);
        const seen = new Set<THREE.Skeleton>();
        let y = Infinity, z = 0, y2 = Infinity, z2 = 0;
        for (const p of padsOfHand) {
          if (!seen.has(p.mesh.skeleton)) { p.mesh.skeleton.update(); seen.add(p.mesh.skeleton); }
          p.mesh.getVertexPosition(p.i, padAt).applyMatrix4(p.mesh.matrixWorld).sub(high);
          const dx = padAt.dot(tangent), dz = padAt.dot(inward), dy = padAt.y - REACH.stackM / 2 - REACH.clearM;
          if (Math.abs(dx) <= stackWidth / 2 && Math.abs(dz) <= stackDepth / 2 && dy < y) { y = dy; z = dz; }
          if (two && Math.abs(dx + trailM) <= stackWidth / 2 && Math.abs(dz + spreadM) <= stackDepth / 2 && dy < y2) { y2 = dy; z2 = dz; }
        }
        if (!Number.isFinite(y) || (Math.abs(y) < 1e-6 && (!two || Math.abs(y2) < 1e-6))) break;
        if (pass === 5) break;
        wrist.y -= y;
        if (two && Number.isFinite(y2)) {
          const turn = new THREE.Quaternion().setFromAxisAngle(tangent, Math.atan((y - y2) / (z - z2)));
          const pivot = high.clone().addScaledVector(inward, z);
          pivot.y = goal.y;
          wrist.sub(pivot).applyQuaternion(turn).add(pivot);
          t0.premultiply(turn);
        }
      }
      return { share: shares.abs, shortM, late };
    }
    wantAt(track, step, tops, wheres, g0, t0);
    man.root.updateMatrixWorld(true);
    hand.getWorldPosition(wNow);
    hand.getWorldQuaternion(qNow);
    gNow.copy(track.grabs[shares.pair]!.grip).applyMatrix4(hand.matrixWorld);
    g0.lerpVectors(gNow, g0, shares.abs);
    t0.copy(qNow.clone().slerp(t0, shares.abs));
    // The wrist for that grip and turn: the grip hangs on the hand as it does now, turned with the hand.
    _a.copy(gNow).sub(wNow).applyQuaternion(_q.copy(qNow).invert()).applyQuaternion(t0);
    wrist.copy(g0).sub(_a);
    // TRIAL, the fourth form of the follow: after the last let go of a move that takes a stack the wrist goes on
    // at once, in equal drawn steps along the reach's own wanted way (`REACH.goOnSteps`). The turn is the clip's own step's.
    if (on.last >= 0 && step > track.pairs[on.last]![1]) {
      const way = goOnOf(track, now.name, on.last);
      if (way && goOnAt(way, step - track.pairs[on.last]![1], gOn)) wrist.add(gOn);
      // A one-stack payment can use the first half of a two-grab clip.
      // Ease the earlier shove's offset out on the way to the second grab.
      if (seat === "Vince" && on.last === 0 && track.pairs.length > 1 && pacedReserve(track, wheres[0])) {
        const end = track.pairs[0]![1];
        const ease = Math.min(REACH.easeSteps, track.pairs[1]![0] - end);
        if (step < end + ease) {
          wantAt(track, end, tops, wheres, gF, tF);
          reachAt(track, end, 0, 0, 0, null, gOn, tF);
          wrist.addScaledVector(gF.sub(gOn), 1 - (step - end) / ease);
        }
      }
    }
    if (returning) {
      const target = Math.min(track.steps - track.tail, step + late - track.tail + 1);
      m.copy(track.hand[step]!).invert().premultiply(hand.matrixWorld).multiply(track.hand[target]!);
      m.decompose(_a, qClip, _scale);
      wrist.add(_a.sub(wNow));
      t0.multiply(qNow.invert()).multiply(qClip);
      if (seat === "Vince") {
        const end = track.pairs[0]![1];
        wantAt(track, end, tops, wheres, gF, tF);
        track.hand[end]!.decompose(_c, qClip, _scale);
        wF.copy(track.grabs[0]!.grip).multiply(_scale).applyQuaternion(tF).negate().add(gF);
        wF.y += reserveLift(track, end);
        const fraction = (step - end) / (track.steps - late - end - 1);
        wrist.lerp(wF.lerp(homeAt, fraction), 2 / 3);
      }
    }
    if (pacedReserve(track, wheres[0]) && step <= track.pairs[0]![1]) {
      const [touch, end] = track.pairs[0]!;
      if (step >= touch) {
        wrist.y += reserveLift(track, step);
        wristAtFirst(track, tops, wheres, wF, tF);
        wF.y += reserveLift(track, touch);
        brace(wF, (end - step) / (end - touch));
      }
    }
    if (on.separated) {
      // Ease out the shorter release along the original follow-through.
      const end = track.pairs[0]![1];
      reachAt(track, end, 0, 0, 0, null, gF, tF);
      const offset = railRelease.x - gF.add(padFromGrip(track, 0, end)).x;
      wrist.x += offset * share(1 - (step - end) / REACH.easeSteps);
    }
    let shortM = solveArm(upper, fore, hand, wrist, t0);
    if (seat === "Vince" && pacedReserve(track, wheres[0]) && step > track.pairs[0]![0] && step <= track.pairs[0]![1]) {
      const top = world.things?.list.find(o => o.data.mvSeat === seat && o.data.mvSince === s.actionSince && o.data.mvFy === tops[0]);
      const yaw = Number(top?.data.fromYaw ?? 0);
      const [width, height, depth] = kindOf("stack").size;
      const point = padFromGrip(track, 0, step).add(g0);
      point.y = laidHeight(track, step, tops[0]!, Number(top?.data.mvOf ?? 1)) + height / 2 + REACH.clearM;
      if (shortM > 1e-6) {
        brace(wrist, 1);
        shortM = solveArm(upper, fore, hand, wrist, t0);
      }
      const seen = new Set<THREE.Skeleton>();
      let low = Infinity;
      for (const p of padsOfHand) {
        if (!seen.has(p.mesh.skeleton)) { p.mesh.skeleton.update(); seen.add(p.mesh.skeleton); }
        p.mesh.getVertexPosition(p.i, padAt).applyMatrix4(p.mesh.matrixWorld).sub(point).applyAxisAngle(UP, -yaw);
        if (Math.abs(padAt.x) <= width / 2 && Math.abs(padAt.z) <= depth / 2) low = Math.min(low, padAt.y);
      }
      if (Number.isFinite(low) && Math.abs(low) > 1e-6) {
        wrist.y -= low;
        brace(wrist, 1);
        shortM = solveArm(upper, fore, hand, wrist, t0);
      }
    }
    return { share: shares.abs, shortM, late };
  };

  const giver: StepsGiver = (move: Readonly<HandMove>): HandSteps | null => stepsOf(move, null);
  /**
   * The lying stack a stack not out yet rides over (`onMove`: the grab's lying stack his hand goes to), read off
   * the world's stamps as `onMove` reads them, and how many of the grab's stacks not out yet it is over that one
   * (1: the first). Null: the move is no such stack, or its grab has no stack that lies.
   */
  const lainUnder = (move: Readonly<HandMove>, world: Readonly<World>, track: Track): { at: Vec3; nth: number; over: number } | null => {
    if (!move.fromHand || move.ownBreak !== undefined || move.thingKind !== "stack" || !PUSH_KINDS.has(move.kind)) return null;
    const pair = pairOf(move.nth, move.of, track.pairs.length);
    let at: Vec3 | null = null, nth = 0, over = 1;
    for (const t of world.things?.list ?? []) {
      const d = t?.data;
      if (!d || d.mvSeat !== seat || d.mvKind !== move.kind || d.mvFirst !== move.first || d.mvOf !== move.of ||
          pairOf(Number(d.mvNth), Number(d.mvOf), track.pairs.length) !== pair) continue;
      if (d.mvFromHand === true && typeof d.mvOwn !== "number") {
        if (Number(d.mvNth) < move.nth) over++;
      } else if (!at || Number(d.mvFy) > at[1]) {
        at = [Number(d.mvFx), Number(d.mvFy), Number(d.mvFz)];
        nth = Number(d.mvNth);
      }
    }
    return at && at.every(Number.isFinite) ? { at, nth, over } : null;
  };
  const stepsOf = (move: Readonly<HandMove>, lies: { at: Vec3; nth: number; over: number } | null): HandSteps | null => {
    if ((bet || seat === "Vince") && move.seat === seat && move.action === (bet ? "push a bet" : "raise") &&
        clipOf(move.action, move.variant) === ownClip && move.ownLying === (bet ? 1 : 3) &&
        move.ownBreak === move.first && move.ownRoll && atRoll(...move.ownRoll)) {
      const n = move.nth, count = bet ? 2 : 4;
      const paying = move.kind === (bet ? "bet" : "raise");
      if (!Number.isInteger(n) || (!(paying && n < count - 1) && !atRoll(...move.from))) return null;
      let piece: number;
      if (move.kind === "roll_in" && move.thingKind === "roll" && !move.fromHand && n === 0 && move.of === 1) piece = -1;
      else if (move.thingKind !== "stack") return null;
      else if (move.kind === "change_out" && move.of === 5 && n >= 1 && n <= 4 && move.fromHand) piece = n + 3;
      else if (paying && move.of === count && n >= 0 && n < count && !!move.fromHand === (n === count - 1)) {
        const [x, y, z] = move.from;
        const near = (pile: number, layer: number) => Math.hypot(x - spots[pile]![0], z - spots[pile]![1]) <= 0.005 &&
          Math.abs(y - TABLE.feltY - (layer + 0.5) * REACH.stackM) < 1e-5;
        if (move.fromHand) piece = 3;
        else if (!bet && n === 0 && near(1, 1)) piece = 1;
        else if (!bet && n > 0 && near(0, 0)) piece = 2;
        else if ((bet || n > 0) && near(1, 0)) piece = 0;
        else return null;
      } else return null;
      return {
        touch: move.actionSince + (piece < 0 ? meet - 4 : piece < 3 ? meet : meet - 3) * k,
        letGo: move.actionSince + (piece < 0 ? (meet - 3) * k - 1 : (piece >= 4 ? meet + 2 : meet + 7) * k),
        holdAt: tick => onePaid(Math.floor((tick - move.actionSince) / k), piece).toArray(),
      };
    }
    // (his bet of one stack with none lying: the same pieces on the bet's own clip, its steps and its let go)
    const callClip = callClips.get(move.action);
    const asCall = callClip !== undefined && clipOf(move.action, move.variant) === callClip;
    const asBet = bet && move.action === "push a bet" && clipOf(move.action, move.variant) === ownClip;
    // (his raise of three with one lying, on his raise's clip: the lying one his hand's from the meeting step)
    if (bet && move.seat === seat && asCall && move.action === "raise" && move.ownLying === 1 &&
        move.ownBreak === move.first && move.ownRoll && atRoll(...move.ownRoll) && Number.isInteger(move.nth)) {
      let piece: number;
      if (move.kind === "roll_in" && move.thingKind === "roll" && !move.fromHand && move.nth === 0 && move.of === 1 && atRoll(...move.from)) piece = -1;
      else if (move.thingKind !== "stack") return null;
      else if (move.kind === "change_out" && move.of === 5 && move.nth >= 2 && move.nth <= 4 && move.fromHand && atRoll(...move.from)) piece = move.nth + 3;
      else if (move.kind === "raise" && move.of === 3 && (move.nth === 1 || move.nth === 2) && move.fromHand && atRoll(...move.from)) piece = move.nth + 2;
      else if (move.kind === "raise" && move.of === 3 && move.nth === 0 && !move.fromHand &&
          Math.hypot(move.from[0] - spots[1]![0], move.from[2] - spots[1]![1]) <= 0.005 &&
          Math.abs(move.from[1] - TABLE.feltY - 0.5 * REACH.stackM) < 1e-5) piece = 0;
      else return null;
      // (every step of the bet's way one step of his body sooner: the clip's own steps)
      const by = lateOn(tracks.get(callClip!)!, [move.ownRoll[0], move.ownRoll[1], move.ownRoll[2]]).late - 1;
      return {
        touch: move.actionSince + ((piece < 0 ? meet - 4 : piece === 0 ? meet : meet - 3) + by) * k,
        letGo: move.actionSince + (piece < 0 ? (meet - 3 + by) * k - 1 : piece >= 5 ? (meet + 3 + by) * k - 1 : (meet + 7 + by) * k),
        holdAt: tick => onePaid(Math.floor((tick - move.actionSince) / k) - by, piece, true, 2, 1).toArray(),
      };
    }
    if ((bet || seat === "Vince") && move.seat === seat && (asCall || asBet) && move.ownLying === 0 &&
        move.ownBreak === move.first && move.ownRoll && atRoll(...move.ownRoll) && atRoll(...move.from) && Number.isInteger(move.nth)) {
      let piece: number, paid = 1;
      if (move.kind === "roll_in" && move.thingKind === "roll" && !move.fromHand && move.nth === 0 && move.of === 1) piece = -1;
      else if (move.thingKind !== "stack" || !move.fromHand) return null;
      else if (move.kind === "change_out" && move.of === 5 && move.nth >= 1 && move.nth <= 4) piece = move.nth + 3;
      else if (move.kind === (asCall ? move.action : "bet") && move.of === 1 && move.nth === 0) piece = 3;
      else if (asBet && move.kind === "bet" && move.of === 2 && (move.nth === 0 || move.nth === 1)) { piece = 3 + move.nth; paid = 2; }
      else return null;
      // (rule (a): the clip's late steps for the way to his roll, as his body is drawn; Donnie's call has none)
      const lateBy = asCall ? lateOn(tracks.get(callClip!)!, [move.ownRoll[0], move.ownRoll[1], move.ownRoll[2]]).late : 0;
      const keyOf = (step: number): number => (asCall ? callKey(step - lateBy) : step);
      return {
        touch: move.actionSince + ((piece < 0 ? meet - 4 : meet - 3) + lateBy) * k,
        letGo: move.actionSince + (piece < 0 ? (meet - 3 + lateBy) * k - 1 : ((move.kind === "change_out" ? meet + 2 : asCall ? meet + 6 : meet + 7) + lateBy) * k),
        holdAt: tick => onePaid(keyOf(Math.floor((tick - move.actionSince) / k)), piece, true, paid).toArray(),
      };
    }
    // (his raise of six, one lying on a reserve pile, five out of his roll: `SIX`)
    if (seat === "Vince" && move.seat === seat && move.ownLying === 1 && move.action === "raise" && clipOf(move.action, move.variant) === ownClip &&
        move.ownBreak === move.first && move.ownRoll && atRoll(...move.ownRoll) && move.ownLieAt && elsewhere(move.ownLieAt[0], move.ownLieAt[2])) {
      const lie = move.ownLieAt, at = sixTouch(lie);
      if (at < 0) return null;
      if (move.kind === "roll_in" && move.thingKind === "roll" && move.nth === 0 && move.of === 1 && atRoll(...move.from))
        return { touch: move.actionSince + SIX.roll * k, letGo: move.actionSince + SIX.five * k - 1, holdAt: () => [rollSpot[0], TABLE.feltY + radius, rollSpot[1]] };
      if (move.kind !== "raise" || move.thingKind !== "stack" || move.of !== 6 || !Number.isInteger(move.nth)) return null;
      // (the lying stack: held where it lies for the four ticks of his touch's step, let go there)
      if (move.nth === 0 && !move.fromHand)
        return { touch: move.actionSince + at * k, letGo: move.actionSince + (at + 1) * k - 1, holdAt: () => [lie[0], lie[1], lie[2]] };
      if (move.nth >= 1 && move.nth <= 5 && move.fromHand && atRoll(...move.from))
        return { touch: move.actionSince + SIX.five * k, letGo: move.actionSince + SIX.letGo * k, holdAt: (tick) => sixFive(Math.floor((tick - move.actionSince) / k), move.nth - 1, new THREE.Vector3()).toArray() };
      return null;
    }
    if (seat === "Vince" && move.seat === seat && move.ownLying === 1 && move.action === "raise" && clipOf(move.action, move.variant) === "vince.action.raise.3" &&
        move.ownBreak === move.first && move.ownRoll && atRoll(...move.ownRoll) &&
        (move.kind === "raise" && move.nth === 0 || atRoll(...move.from)) && (
          move.kind === "roll_in" && move.thingKind === "roll" && move.nth === 0 && move.of === 1 ||
          move.kind === "change_out" && move.thingKind === "stack" && move.of === 5 && (move.nth === 3 || move.nth === 4) && move.fromHand ||
          move.kind === "raise" && move.thingKind === "stack" && move.of === 4 && (move.nth === 0 ? !move.fromHand : move.nth >= 1 && move.nth <= 3 && move.fromHand)
        )) {
      const piece = move.kind === "roll_in" ? -1 : move.kind === "change_out" ? move.nth + 1 : move.nth;
      // A let go is inclusive. The last tick with the roll is therefore
      // the tick BEFORE the first one with the five stacks in its place.
      return {
        touch: move.actionSince + (piece === -1 ? 5 : piece === 0 ? 9 : 6) * k,
        letGo: move.actionSince + (piece === -1 ? 6 * k - 1 : (piece >= 4 ? 10 : 16) * k),
        holdAt: tick => fromBreak(Math.floor((tick - move.actionSince) / k), piece).toArray(),
      };
    }
    if (move.seat !== seat || !PUSH_KINDS.has(move.kind)) return null;
    const name = clipOf(move.action, move.variant);
    const track = name ? tracks.get(name) : undefined;
    if (!track) return null;
    const pair = pairOf(move.nth, move.of, track.pairs.length);
    const [touchStep, letGoStep] = track.pairs[pair]!;
    const grab = track.grabs[pair]!;
    // A stack not out yet over a lying stack of its grab (`lainUnder`): his hand is at the lying one, as that
    // one's own steps have it, and this one is in it a stack's height over the one before, the first on the lying
    // one, from his touch to his let go (`holdAt`).
    const from: Readonly<Vec3> = lies ? lies.at : move.from;
    const pile = Math.hypot(from[0] - spots[0]![0], from[2] - spots[0]![1]) <= Math.hypot(from[0] - spots[1]![0], from[2] - spots[1]![1]) ? 0 : 1;
    const where = elsewhere(from[0], from[2]);
    const top = where ? from[1] : from[1] + REACH.stackM * Math.floor(((lies ? lies.nth : move.nth) - firstOf(pair, move.of)) / 2);
    // Rule (a): the first touch later by the steps the way to the highest stack of the move needs, and all after it with it.
    const late = lateOn(track, topOfMove(move)).late;
    const column = topOfMove(move);
    const split = splitRail(track, move.kind, move.of, column);
    const outer = move.nth < 3;
    const touch = Math.max(move.first, move.actionSince + (touchStep + late + (split && !outer ? 2 : 0)) * k);
    const letGo = Math.max(touch, move.actionSince + (letGoStep + late) * k);
    const stamp = pacedReserve(track, where) ? topOfMove(move) : null;
    const tops = track.pairs.map((_, q) => (q === pair ? stamp?.[1] ?? top : NaN));
    const wheres = track.pairs.map((_, q) => (q === pair ? stamp ? elsewhere(stamp[0], stamp[2]) : where : null));
    /** The pad over the stack's pile on a whole step, the reach whole. */
    const padAt = (step: number, out: THREE.Vector3): THREE.Vector3 => {
      wantAt(track, step, tops, wheres, g1, t1);
      m.copy(track.hand[Math.min(track.steps - 1, Math.max(0, step))]!).decompose(_c, qClip, _scale);
      // The pad hangs on the grip as in the hand's own frame on this step, turned with the hand.
      const s = Math.min(track.steps - 1, Math.max(0, step));
      out.copy(track.pad.get(grab.fingers[where ? 1 : pile]!)![s]!).sub(grab.grip).multiply(_scale).applyQuaternion(t1).add(g1);
      // The hold is the pad's foot, where it meets the pile: as far under the pad's middle as the pads' lowest point at the touch.
      out.y -= grab.underM;
      // On the wind-up the stack trails the pad centre by the roll;
      // the release is still directly under the pad at its original spot.
      if (seat === "Donnie" && s === letGoStep - 1 && s > touchStep) {
        out.addScaledVector(shove, -padRollM / REACH.shoveM);
      }
      return out;
    };
    const pa = new THREE.Vector3();
    return {
      // The clock's touch, let go and hold: a closed form of the move, with nothing of a way home in it. Where a
      // sip's steps home are drawn before the clip, the namer says all three later (`namer` below).
      touch,
      letGo,
      // On whole steps, as his body is drawn: between two steps the hand stands, and so does what it holds.
      holdAt: (tick: number): Vec3 => {
        const step = stepOn(track, Math.floor((tick - move.actionSince) / k), late);
        if (split && column) {
          const at = halfAt(track, column, step, outer);
          return [at.x, at.y, at.z];
        }
        padAt(step, pa);
        if (seat === "Vince" && stamp && pair === 0) pa.y = laidHeight(track, step, stamp[1], move.of);
        if (lies) pa.y += REACH.stackM * lies.over;
        return [pa.x, pa.y, pa.z];
      },
    };
  };

  // What the namer last read off his slice for his action that began on a tick (the key): the drawn steps of the
  // sip's way home drawn before its clip, and the tick its drawn clip is cut. Read again only when his slice no
  // longer holds the start (the table: "Once it has named a tick that is past, it must go on naming that tick").
  const past = new Map<number, { steps: number; cutAt: number | null }>();

  const namer: TouchNamer = (move, _tick, world) => {
    // A stack of his top up: his hand has it on the push's way in (`Brought`).
    if (isTopUp(move)) return nameBrought(move, world);
    if (move.seat !== seat || (move.ownBreak === undefined && (move.thingKind !== "stack" || !PUSH_KINDS.has(move.kind)))) return null;
    const s = world.men?.[seat];
    const lateTicks = s && lateOfStart ? lateOfStart(s, move.actionSince) : null;
    const kept = past.get(move.actionSince);
    const steps = lateTicks === null ? (kept?.steps ?? 0) : Math.max(0, Math.round(lateTicks / k));
    // (null: the drawn clip plays to its last step)
    const cutNow = s && cutOfStart && lateTicks !== null ? cutOfStart(s, move.actionSince) : undefined;
    const cutAt = cutNow === undefined ? (kept?.cutAt ?? null) : cutNow;
    if (lateTicks !== null) {
      if (steps > 0) {
        if (past.size > 64 && !kept) past.clear();
        past.set(move.actionSince, { steps, cutAt });
      } else past.delete(move.actionSince);
    }
    // A stack not out yet over a lying stack of its grab: its hold is his hand's at the lying one (`lainUnder`).
    const name = move.fromHand && move.ownBreak === undefined ? clipOf(move.action, move.variant) : null;
    const track = name ? tracks.get(name) : undefined;
    const lies = track ? lainUnder(move, world, track) : null;
    if (steps <= 0 && !lies) return null;
    const own = stepsOf(move, lies);
    if (!own) return null;
    if (steps <= 0) return { touch: own.touch, holdAt: own.holdAt };
    const late = steps * k;
    return { touch: own.touch + late, letGo: own.letGo + late, holdAt: (tick: number): Vec3 => own.holdAt(tick - late), cutAt };
  };

  const lateOf = (clip: string, top: Readonly<Vec3> | null) => {
    const track = tracks.get(clip);
    return track ? { ...lateOn(track, top), first: track.pairs[0]![0], tail: track.tail } : null;
  };
  const clipStepOf = (clip: string, step: number, late: number): number => {
    const track = tracks.get(clip);
    return track ? stepOn(track, step, late) : step;
  };
  /** What `lateOn`, `afterTopUp` and `stepAfterTopUp` read of the clips, as numbers (see `Reach.lateTable`). */
  const lateTable = (): LateTable => {
    const clips: Record<string, LateClip> = {};
    const at = new THREE.Vector3();
    const turnAt = new THREE.Quaternion();
    const sizeAt = new THREE.Vector3();
    for (const [name, track] of tracks) {
      const first = track.pairs[0]![0];
      const grab = track.grabs[0]!;
      const sh = sharesAt(track, first);
      if (sh.pair !== 0 || sh.to !== 1) throw new Error(`${name}: the reach is not whole on the first touch's step (${JSON.stringify(sh)}): the late steps' table takes it whole`);
      // As `reachAt` and `wristAtFirst` have the first touch, the reach whole.
      const hand0 = track.hand[first]!;
      hand0.decompose(at, turnAt, sizeAt);
      const grip = grab.grip.clone().applyMatrix4(hand0);
      const pad = track.pad.get(grab.fingers[1])![first]!.clone().applyMatrix4(hand0).sub(grip).applyAxisAngle(UP, grab.yaw);
      const turn = new THREE.Quaternion().setFromAxisAngle(UP, grab.yaw).multiply(turnAt);
      const toGrip = grab.grip.clone().multiply(sizeAt).applyQuaternion(turn);
      const floorY = TABLE.feltY + Math.max(REACH.wristOverM, REACH.clearM - track.low[first]!) + (grip.y - at.y);
      // A push after a top up: the way from each step of each top up's clip to the lifted wrist at the first touch.
      liftedAt(track, first, wF, tF);
      const lifted = wF.clone();
      const ways: Record<string, number[]> = {};
      let lateMost = 0;
      for (const up of [...topUps].sort()) {
        const steps = man.clips.get(up)?.steps;
        if (!steps) continue;
        ways[up] = Array.from({ length: steps }, (_, st) => wayLength(wristOfFile(up, st), lifted));
        for (const wayM of ways[up]!) lateMost = Math.max(lateMost, Math.ceil((wayM + REACH.startM) / REACH.stepMostM - 1e-9) - 1);
      }
      const kept: number[][] = [];
      for (let late = 1; late <= lateMost; late++) {
        stepAfterTopUp(track, name, first + late + 1, late);
        kept.push([...keptOf.get(`${name}|${late}`)!]);
      }
      clips[name] = { first, steps: track.steps, pad: [pad.x, pad.z], grip: [toGrip.x, toGrip.y, toGrip.z], yUp: REACH.stackM / 2 + REACH.clearM + grab.underM, floorY, ways, kept };
    }
    return {
      seat,
      home: [homeAt.x, homeAt.y, homeAt.z],
      piles: spots.map((p) => [p[0], p[1]]),
      mid: [midPiles[0], midPiles[1]],
      pileM: REACH.pileM,
      stepMostM: REACH.stepMostM,
      startM: REACH.startM,
      feltInM: TABLE.feltRadius + REACH.railM,
      clips,
    };
  };
  return { seat, piles: spots, clips: names, grabsOf: (clip) => tracks.get(clip)?.grabs ?? [],
    goOnOf: (clip, grab) => {
      const t = tracks.get(clip);
      const way = t ? goOnOf(t, clip, grab) : null;
      if (!way) return null;
      const steps = (p: readonly THREE.Vector3[]): number[] => p.slice(1).map((q, i) => q.distanceTo(p[i]!));
      return { n: way.n, stepsM: steps(way.pts), todayM: steps(way.at), aheadM: way.by.slice(1).map((b) => b.length()), underM: Math.max(0, way.underM) };
    },
    apply, drawnOf, lateOf, clipStepOf, homeWrist: [homeAt.x, homeAt.y, homeAt.z], sixTakes, giver, bringer, broughtAt, namer, lateTable };
};

/** Registers a reach's giver and its namer of the touch with the table. Returns what takes both away again. */
export const registerReach = (reach: Reach): (() => void) => {
  const offSteps = registerHandSteps(reach.seat, (move) => reach.giver(move) ?? reach.bringer(move));
  const offTouch = registerTouchTick(reach.seat, reach.namer);
  const places = moneySpots(reach.seat);
  const bet = reach.seat === "Donnie";
  const offOwn = bet || reach.seat === "Vince" ? registerOwnBreak(reach.seat, bet ? "bet" : "raise",
    ({ stacks, worth, lying, loose, lyingAt, rollAt }) => {
      // Donnie's bet of one stack, or of two, on his roll, none of his lying, the roll in its place (as his call below).
      const [p, q] = places.roll.at;
      // Vince's raise of six, one of his lying on a reserve pile his hand comes to and from there to his roll (`SIX`).
      if (!bet && stacks === 6 && worth === 5 && lying === 1 && loose === 1 && lyingAt.length === 1 && reach.sixTakes(lyingAt[0]!))
        return Math.hypot(rollAt[0] - p, rollAt[1] - TABLE.feltY - kindOf("roll").size[1] / 2, rollAt[2] - q) < 1e-5;
      if (bet && (stacks === 1 || stacks === 2) && worth === 5 && lying === 0 && loose === 0 && lyingAt.length === 0)
        return Math.hypot(rollAt[0] - p, rollAt[1] - TABLE.feltY - kindOf("roll").size[1] / 2, rollAt[2] - q) < 1e-5;
      if (stacks !== (bet ? 2 : 4) || worth !== 5 || (lying !== 1 && (bet || lying !== 3)) ||
          loose !== lying || lyingAt.length !== lying) return false;
      const at = (pile: number, layer: number) => {
        const [a, b] = places.stacks[pile]!.at;
        return lyingAt.some(([x, y, z]) => Math.hypot(x - a, z - b) <= 0.005 &&
          Math.abs(y - TABLE.feltY - REACH.stackM * (layer + 0.5)) < 1e-5);
      };
      const [u, v] = places.roll.at;
      return at(1, 0) && (lying === 1 || at(0, 0) && at(1, 1)) &&
        Math.hypot(rollAt[0] - u, rollAt[1] - TABLE.feltY - kindOf("roll").size[1] / 2, rollAt[2] - v) < 1e-5;
    }) : null;
  // B9404: Donnie's call of one stack on his roll, none of his lying, the roll in its place.
  // Vince's ante of one stack on his roll, none of his lying, the roll in its place: the same.
  // His call of one stack the same.
  const offCall = (bet ? ["call"] as const : reach.seat === "Vince" ? ["ante", "call"] as const : []).map((kind) => registerOwnBreak(reach.seat, kind, ({ stacks, worth, lying, loose, lyingAt, rollAt }) => {
    const [u, v] = places.roll.at;
    return stacks === 1 && worth === 5 && lying === 0 && loose === 0 && lyingAt.length === 0 &&
      Math.hypot(rollAt[0] - u, rollAt[1] - TABLE.feltY - kindOf("roll").size[1] / 2, rollAt[2] - v) < 1e-5;
  }));
  // Donnie's raise of three stacks on his roll, one of his lying (the bottom of his second pile), the roll in its place.
  if (bet) offCall.push(registerOwnBreak(reach.seat, "raise", ({ stacks, worth, lying, loose, lyingAt, rollAt }) => {
    const [u, v] = places.roll.at, [a, b] = places.stacks[1]!.at;
    return stacks === 3 && worth === 5 && lying === 1 && loose === 1 && lyingAt.length === 1 &&
      Math.hypot(lyingAt[0]![0] - a, lyingAt[0]![2] - b) <= 0.005 && Math.abs(lyingAt[0]![1] - TABLE.feltY - REACH.stackM * 0.5) < 1e-5 &&
      Math.hypot(rollAt[0] - u, rollAt[1] - TABLE.feltY - kindOf("roll").size[1] / 2, rollAt[2] - v) < 1e-5;
  }));
  return () => {
    offCall.forEach((off) => off());
    offOwn?.();
    offSteps();
    offTouch();
  };
};
