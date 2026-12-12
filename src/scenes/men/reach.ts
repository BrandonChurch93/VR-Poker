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
import { registerHandSteps, registerTouchTick, STEPS, type HandMove, type HandMoveKind, type HandSteps, type StepsGiver, type TouchNamer } from "../table/handsteps";
import { moneySpots, placeOf, TABLE } from "../table/layout";
import type { Drawn } from "./drawn";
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
  giver: StepsGiver;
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
    const track: Track = { steps, pairs, hand: [], pad: new Map(fingers.map((f) => [f, []])), grabs: [], low: [], tail: 1 };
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
  const pot = placeOf("pot").at;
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
    if (!takes || s <= touch || s >= letGo) {
      reachAt(track, s, q, takes ? sh.to : 0, takes ? tops[q]! : 0, wheres[q] ?? null, grip_, turn);
      return;
    }
    reachAt(track, touch, q, 1, tops[q]!, wheres[q] ?? null, gA, tAB);
    reachAt(track, letGo, q, 0, tops[q]!, wheres[q] ?? null, gB, tAB);
    const far = Math.hypot(pot[0] - gB.x, pot[1] - gB.z) || 1;
    gB.x -= ((pot[0] - gB.x) / far) * REACH.shoveM;
    gB.z -= ((pot[1] - gB.z) / far) * REACH.shoveM;
    gA.lerp(gB, letGo - 1 > touch ? (s - touch) / (letGo - 1 - touch) : 1);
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

  const gF = new THREE.Vector3();
  const wF = new THREE.Vector3();
  const tF = new THREE.Quaternion();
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
  /** His stacks on the move of the action he is doing: the top one of each grab, and the place of the highest of the move as the stamps have it. Null: none. */
  const onMove = (world: ThingsOf, s: Readonly<ManState>, track: Track): { tops: number[]; wheres: Where[]; top: Vec3 | null; last: number; first: number } | null => {
    const tops: number[] = track.pairs.map(() => NaN);
    const wheres: Where[] = track.pairs.map(() => null);
    let top: Vec3 | null = null;
    let any = false;
    // The last grab of the move that takes a stack, as the stamps count the move's stacks (-1: none read).
    let last = -1;
    // (R2, a scratch trial, B6841) The tick the move's stamps were laid on, the least of them.
    let laid = Infinity;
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
      if (typeof d.mvFirst === "number" && d.mvFirst < laid) laid = d.mvFirst;
      if (!top && TOP.every((key) => typeof d[key] === "number" && Number.isFinite(d[key]))) top = [Number(d[TOP[0]]), Number(d[TOP[1]]), Number(d[TOP[2]])];
      const pair = pairOf(Number(d.mvNth), Number(d.mvOf), track.pairs.length);
      last = Math.max(last, pairOf(Number(d.mvOf) - 1, Number(d.mvOf), track.pairs.length));
      if (Number(d.mvFy) <= tops[pair]!) continue;
      tops[pair] = Number(d.mvFy);
      wheres[pair] = elsewhere(Number(d.mvFx), Number(d.mvFz));
    }
    return any ? { tops, wheres, top, last, first: laid } : null;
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
    // (R2, a scratch trial, B6841: `heldOf`) A held push is the form with no stacks up to its step `hs`.
    const held = on ? heldOf(track, now.name, s.actionSince, on.first, on.top, cameFrom(entered)) : null;
    const alpha = held !== null && held.alpha;
    const bare = !on || alpha ? (afterTopUp(track, entered)?.late ?? 0) : 0;
    const late = !on ? bare : held ? held.late : lateOn(track, on.top).late;
    if (!alpha && late <= 0) return now;
    const stepOf = (step: number): number =>
      !on || (alpha && step < held!.hs) ? (bare > 0 ? stepAfterTopUp(track, now.name, step, bare) : step) : held ? stepHeld(track, now.name, step, held) : stepOn(track, step, late);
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
    // (The top up's rise, a scratch trial, B7042 (1)) He came from a step of his top up: the wrist was drawn risen there (`risenInTopUp`), so the way begins from the risen wrist.
    if (RISES && topUps.has(came.before.name)) cameWrist.y += padsShort();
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
  /**
   * R2, A SCRATCH TRIAL (the lead's B6833 and B6841, Dec 12, 2026; PAPER.B6833 and PAPER.B6841.0 on
   * scratch/men_builder-holds; not offered). On the first table's trial 993a2475 a man's payment on the tick of his
   * top up is held and pushed later: his stacks are stamped after his paying action has begun, or on its first tick
   * with his hand still in the top up's pose. Up to then the form with no stacks drew him (`pushAfterTopUp`); the
   * form with stacks then counted its way from his home pose and went straight, and the wrist went 195.2 mm in one
   * tick (seed 2 tick 47,421, MEASURED by the first table's builder and by tests/men.heldpush on 993a2475).
   *   - (alpha) the stamps were laid more than one tick after the action began: from the first whole step after
   *     the stamp's tick (`hs`) the way goes from where the wrist was drawn on the step before to the wrist at the
   *     stacks, the same length on every step, over as many steps as that length and `startM` need at `stepMostM`;
   *     by the corner of the form with no stacks where that corner is still ahead.
   *   - (beta) the stamps lie on the action's first tick or the tick after and he came in from a top up: the
   *     standing count is kept where the way from the top up's pose by the corner is at most `stepMostM` a step
   *     in it; where it is over, the count is the way's and `startM`, and the way goes by the corner.
   * The count is made from the clips' files alone, so the arm, the body's step and the giver make the same one;
   * the giver is not handed the top up he came from, and the namer says the difference (`cameOfSlice`).
   * Null: neither; the standing lines run and no number of theirs is changed.
   */
  interface Held {
    alpha: boolean;
    /** The first step of the action's clock on which the way to the stacks is drawn. */
    hs: number;
    /** How many steps later than the clip's the first touch comes. */
    late: number;
    /** The clip's step the body was drawn in on the step before `hs`. */
    b0: number;
  }
  /** The top up's clip he came into the action from, its step, and the step of the action's clock drawn first; null: no top up. */
  type CameFrom = { name: string; step: number; at: number } | null;
  const cameFrom = (entered?: () => CameIn | null): CameFrom => {
    const c = entered ? entered() : null;
    return c && topUps.has(c.before.name) ? { name: c.before.name, step: c.before.step, at: c.step } : null;
  };
  const hW = new THREE.Vector3();
  const hEnd = new THREE.Vector3();
  const hEdge = new THREE.Vector3();
  // (The corner moved, a scratch trial, B7000 (3)) STARTING NUMBERS of the trial, by the sum of PAPER.B7000.1.
  const hGate = new THREE.Vector3();
  const CORNER_IN_M = 0.05;
  const CORNER_OVER_M = 0.132;
  const hT = new THREE.Quaternion();
  /** Where the form with no stacks has the wrist after `gone` of the `steps` of its way in from `o` (as `pushAfterTopUp` goes). True: the way's corner (`edgeAt`) is still ahead of it. */
  const onWayIn = (track: Track, o: THREE.Vector3, gone: number, steps: number, out: THREE.Vector3): boolean => {
    liftedAt(track, track.pairs[0]![0], wF, tF);
    const corner = cornerOf(o);
    const up = corner ? o.distanceTo(edgeAt) : 0;
    const all = up + (corner ? edgeAt : o).distanceTo(wF);
    const at = Math.min(1, Math.max(0, gone / steps)) * all;
    if (corner && at <= up) {
      out.lerpVectors(o, edgeAt, up > 1e-9 ? at / up : 1);
      return at < up - 1e-9;
    }
    out.lerpVectors(corner ? edgeAt : o, wF, all - up > 1e-9 ? (at - up) / (all - up) : 1);
    return false;
  };
  /** The length of a way from `from` to `to`, by the corner `edge` where it is still ahead. */
  const wayBy = (from: THREE.Vector3, ahead: boolean, edge: THREE.Vector3, to: THREE.Vector3): number => (ahead ? from.distanceTo(edge) + edge.distanceTo(to) : from.distanceTo(to));
  /** The point `along` (0 to 1) such a way. `out` may be `to`. */
  const alongBy = (from: THREE.Vector3, ahead: boolean, edge: THREE.Vector3, to: THREE.Vector3, along: number, out: THREE.Vector3): THREE.Vector3 => {
    if (!ahead) return out.lerpVectors(from, to, along);
    const up = from.distanceTo(edge);
    const all = up + edge.distanceTo(to);
    const at = along * all;
    return at <= up ? out.lerpVectors(from, edge, up > 1e-9 ? at / up : 1) : out.lerpVectors(edge, to, all - up > 1e-9 ? (at - up) / (all - up) : 1);
  };
  const heldOf = (track: Track, name: string, since: number, laid: number, top: Readonly<Vec3> | null, came: CameFrom): Held | null => {
    if (!top || !Number.isFinite(laid)) return null;
    const p = track.pairs[0]![0];
    const own = came ? p - came.at + 1 : 0;
    const alpha = laid - since > 1;
    if (!alpha && own < 1) return null;
    // (it leaves the wrist at the stacks in `wF`)
    const late0 = lateOn(track, top).late;
    hEnd.copy(wF);
    if (!alpha) {
      const o = wristOfFile(came!.name, came!.step);
      const ahead = cornerOf(o);
      const wayM = wayBy(o, ahead, edgeAt, hEnd);
      if (wayM <= (p + late0 - came!.at + 1) * REACH.stepMostM + 1e-9) return null;
      const n = Math.ceil((wayM + REACH.startM) / REACH.stepMostM - 1e-9);
      return { alpha: false, hs: came!.at, late: Math.max(late0, came!.at + n - 1 - p), b0: came!.at - 1 };
    }
    // The stamp is read by the drawing of the tick after it is laid: the first whole step after the stamp's tick.
    const hs = Math.floor((laid - since) / k) + 1;
    let ahead = false;
    let b0 = Math.min(track.steps - 1, hs - 1);
    if (own >= 1) {
      const o = wristOfFile(came!.name, came!.step);
      liftedAt(track, p, wF, tF);
      const steps = Math.max(own, Math.ceil((wayLength(o, wF) + REACH.startM) / REACH.stepMostM - 1e-9));
      const gone = hs - came!.at;
      b0 = stepAfterTopUp(track, name, hs - 1, steps - own);
      if (gone > steps) liftedAt(track, b0, hW, hT);
      else {
        ahead = onWayIn(track, o, gone, steps, hW);
        if (ahead) hEdge.copy(edgeAt);
      }
    } else hW.copy(wristOfFile(name, b0));
    const n = Math.max(1, Math.ceil((wayBy(hW, ahead, hEdge, hEnd) + REACH.startM) / REACH.stepMostM - 1e-9));
    return { alpha: true, hs, late: Math.max(late0, hs + n - 1 - p), b0 };
  };
  /**
   * The clip's steps after its last let go that are drawn where the push is `late` steps late: the ones left out
   * are the ones the wrist goes least over (the rule of `stepAfterTopUp`, B1949 (2), from the last let go on: no
   * stack is in the hand there), so that the hand's way home is drawn whole where the clip has such steps.
   */
  const keptHeld = new Map<string, number[]>();
  const keptAfterLetGo = (track: Track, name: string, late: number): number[] => {
    const key = `${name}|${late}`;
    let kept = keptHeld.get(key);
    if (!kept) {
      const from = track.pairs[track.pairs.length - 1]![1];
      const at = (c: number): THREE.Vector3 => new THREE.Vector3().setFromMatrixPosition(track.hand[c]!);
      kept = [];
      for (let c = from + 1; c < track.steps; c++) kept.push(c);
      for (let left = late; left > 0; left--) {
        let best = -1;
        let least = Infinity;
        for (let i = 0; i + 1 < kept.length; i++) {
          const gap = at(i === 0 ? from : kept[i - 1]!).distanceTo(at(kept[i + 1]!));
          if (gap < least) {
            least = gap;
            best = i;
          }
        }
        if (best < 0 || least > REACH.stepMostM) break;
        kept.splice(best, 1);
      }
      keptHeld.set(key, kept);
    }
    return kept;
  };
  /** The clip's step on a step of a held push's performance from its `hs` on: (alpha) evenly from the step drawn before it to the clip's first touch; then `late` steps later to the last let go; after it the steps kept. */
  const stepHeld = (track: Track, name: string, step: number, held: Held): number => {
    const p = track.pairs[0]![0];
    const touch = p + held.late;
    if (step <= touch) return held.alpha ? Math.round(held.b0 + ((p - held.b0) * (Math.max(held.hs, step) - held.hs + 1)) / (touch - held.hs + 1)) : stepOn(track, step, held.late);
    const letGo = track.pairs[track.pairs.length - 1]![1];
    if (step <= letGo + held.late) return step - held.late;
    const kept = keptAfterLetGo(track, name, held.late);
    return kept[Math.min(kept.length - 1, step - letGo - held.late - 1)] ?? track.steps - 1;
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
  /**
   * (The lift L-b, a scratch trial, B6914 (2)) How far the lowest point of the right hand's pads is under `clearM`
   * over the felt's top inside the rail, metres (0: none is), as he is posed now. The pads, the felt and the rail
   * as tests/men.reach.helpers.ts reads them.
   */
  const padsUnderFelt = (): number => {
    man.root.updateMatrixWorld(true);
    const seen = new Set<THREE.Skeleton>();
    let short = 0;
    for (const q of padsOfHand) {
      if (!seen.has(q.mesh.skeleton)) {
        q.mesh.skeleton.update();
        seen.add(q.mesh.skeleton);
      }
      q.mesh.getVertexPosition(q.i, padAt).applyMatrix4(q.mesh.matrixWorld);
      if (Math.hypot(padAt.x, padAt.z) < TABLE.feltRadius + REACH.railM) short = Math.max(short, TABLE.feltY + REACH.clearM - padAt.y);
    }
    return short;
  };
  /** (The lift L-b) On the way in, the arm solved: where a pad as drawn is under the felt, the wrist is raised by that much and the arm solved once more. Gives the arm's shortfall. */
  const liftedIn = (shortM: number): number => {
    const under = padsUnderFelt();
    if (under <= 1e-5) return shortM;
    wrist.y += under;
    return solveArm(upper, fore, hand, wrist, t0);
  };
  /**
   * THE TOP UP'S RISE (a scratch trial, the lead's B7042 (1), Dec 12, 2026). Vince alone. His top-up clip has no
   * track, so nothing of the reach moved his wrist in it, and on its way to the pocket points of the right hand's
   * pads were drawn under the rail's top (the first table's builder's reading). Here: as he is posed now, where a
   * pad point is under the table's top and `padOverM` (`padsShort`: the felt's level inside the felt's ring, the
   * rail's top over the rail, nothing beyond the edge), the wrist is raised by that much and the arm solved with
   * the hand's turn as posed. Null: no point is under and nothing is moved, the drawing is the clip's own.
   */
  const RISES = seat === "Vince";
  const risenInTopUp = (name: string): Reached | null => (RISES && topUps.has(name) ? risenAsPosed() : null);
  /**
   * THE WAY HOME'S RISE (a scratch trial, the lead's B7075 (4), Dec 12, 2026). Vince alone. After a push clip's last
   * let go, once the reach's share is 0, nothing of the reach moved his wrist and the clip's own pose was drawn
   * (film, seed 3's ante: a pad point under the rail's drawn face on 8 of 20 ticks). The same rise as in his top up,
   * on the clip's steps after its last let go alone. `step`: the clip's step drawn.
   */
  const risenHome = (track: Track, step: number): Reached | null => (RISES && step > track.pairs[track.pairs.length - 1]![1] ? risenAsPosed() : null);
  const risenAsPosed = (): Reached | null => {
    let shortM = 0;
    let risen = false;
    for (let pass = 0; pass < 2; pass++) {
      const short = padsShort();
      if (short <= 1e-5) break;
      if (!risen) {
        hand.getWorldPosition(wrist);
        hand.getWorldQuaternion(t0);
        risen = true;
      }
      wrist.y += short;
      shortM = solveArm(upper, fore, hand, wrist, t0);
    }
    return risen ? { share: 0, shortM, late: 0 } : null;
  };
  const pushAfterTopUp = (track: Track, now: Readonly<NowLike>, entered?: () => CameIn | null, poseBefore?: (d: CameIn["before"]) => void): Reached | null => {
    const after = afterTopUp(track, entered);
    if (!after || !poseBefore || now.step < after.came.step) return null;
    const first = track.pairs[0]![0];
    const gone = now.step - after.came.step + 1;
    let along = 1;
    if (gone <= after.steps) {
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
    return { share: along, shortM, late: after.late };
  };

  /** Reads `cameWrist` and `cameTurn` for a held push (R2, `heldOf`): the wrist and the hand's turn as the form with no stacks drew them on the step before `held.hs`. True: the corner of that form's way is still ahead (`hEdge`). */
  const wristBefore = (track: Track, now: Readonly<NowLike>, held: Held, entered: (() => CameIn | null) | undefined, poseBefore: (d: CameIn["before"]) => void): boolean => {
    const after = afterTopUp(track, entered);
    if (!after) {
      // No top up before it: the clip's own pose of that step as the file has it, the hand's turn as it is posed now.
      man.root.updateMatrixWorld(true);
      hand.getWorldQuaternion(cameTurn);
      cameWrist.copy(wristOfFile(now.name, Math.min(track.steps - 1, held.hs - 1)));
      return false;
    }
    const gone = held.hs - after.came.step;
    cameAt(after.came, poseBefore);
    let ahead = false;
    if (gone <= after.steps) {
      ahead = onWayIn(track, cameWrist, gone, after.steps, hW);
      if (ahead) hEdge.copy(edgeAt);
    }
    if (gone >= 1 && pushAfterTopUp(track, { ...now, step: held.hs - 1 }, entered, poseBefore)) {
      cameWrist.copy(wrist);
      cameTurn.copy(t0);
    }
    return ahead;
  };

  const apply = (world: ThingsOf, s0: Readonly<ManState>, now: Readonly<NowLike>, entered0?: (of?: Readonly<ManState>) => CameIn | null, poseBefore?: (d: CameIn["before"]) => void): Reached | null => {
    if (now.as !== "PLAYS") return null;
    const track = tracks.get(now.name);
    if (!track) return risenInTopUp(now.name);
    // (his rest begun while the push's clip, joined late, is still drawn: the push's own slice, `pushOf`)
    const s = pushOf(s0, now);
    const entered = entered0 && s !== s0 ? () => entered0(s) : entered0;
    // His stacks on this action's move, and the top one of each grab.
    const on = onMove(world, s, track);
    /** The form with no stack on his move. */
    const bare = (): Reached | null => {
      const after = pushAfterTopUp(track, now, entered, poseBefore);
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
      return risenHome(track, now.step);
    };
    if (!on) return bare();
    // (R2, a scratch trial, B6841: `heldOf`) A held push is the form with no stacks up to its step `hs`.
    const held = heldOf(track, now.name, s.actionSince, on.first, on.top, cameFrom(entered));
    if (held && held.alpha && now.step < held.hs) return bare();
    const { tops, wheres } = on;
    // The first touch, later by the steps the way needs (rule (a)); the clip's step that is drawn.
    const late = held ? held.late : lateOn(track, on.top).late;
    const first = track.pairs[0]![0] + late;
    const step = held ? stepHeld(track, now.name, now.step, held) : stepOn(track, now.step, late);
    const shares = sharesAt(track, step);
    // The way in from where the hand was: every step to the first touch, not the last `easeSteps` alone.
    const came0 = entered && poseBefore && now.step <= first ? entered() : null;
    // (a) of B2813 (2): "The reach starts from where the hand is on its way home, not from home." A clip joined at
    // its own first step after a sip's steps home: the way in is paced from the pose of the walk's last step
    // (`came.before`) and from the clip's step 0; `came.step` is there the walk's length on the action's clock.
    const came = held && held.alpha ? (came0 ? { ...came0, step: held.hs } : null) : came0 && joinedLate(s) ? { ...came0, step: 0 } : came0;
    const paced = came !== null && now.step >= came.step && first > came.step;
    if (shares.abs <= 0 && !paced) return risenHome(track, step);
    if (paced && came) {
      // Where the wrist was: the pose of the step before the action's first, with what this drawing laid on
      // its own pose (the shoulders' turn and the breath move the hand and are not in a pose). The bones are
      // put back as they were.
      let ahead = false;
      if (held && held.alpha) ahead = wristBefore(track, now, held, entered, poseBefore!);
      else {
        cameAt(came, poseBefore!);
        if (held) {
          ahead = cornerOf(cameWrist);
          if (ahead) hEdge.copy(edgeAt);
        }
      }
      // The wrist at the first touch, the reach whole; then as far along the straight way to it from where it
      // was as the steps drawn are of the steps there are: the same length on every step.
      wristAtFirst(track, tops, wheres, wrist, t0);
      const along = (now.step - came.step + 1) / (first - came.step + 1);
      // (The corner moved, a scratch trial, B7000 (3)) A held payment's way with its corner still ahead goes in
      // while it rises: the corner stands CORNER_IN_M nearer the first touch (level) and CORNER_OVER_M over the
      // felt's top, so the pads are over the rail's top when they come over it.
      let corner = hEdge;
      if (held && ahead) {
        const gx = wrist.x - hEdge.x, gz = wrist.z - hEdge.z, gl = Math.hypot(gx, gz);
        if (gl > CORNER_IN_M) corner = hGate.set(hEdge.x + (gx / gl) * CORNER_IN_M, TABLE.feltY + CORNER_OVER_M, hEdge.z + (gz / gl) * CORNER_IN_M);
      }
      // (The gate for a wrist past the corner, a scratch trial, B7025 (1)) A held payment whose wrist is past its
      // corner, or came in over it, and is still outside the table's edge (`edgeOutM`) and under the gate's height
      // takes the same gate from where it stands.
      let byCorner = ahead;
      if (held && !ahead && Math.hypot(cameWrist.x, cameWrist.z) >= REACH.edgeOutM && cameWrist.y < TABLE.feltY + CORNER_OVER_M) {
        const gx = wrist.x - cameWrist.x, gz = wrist.z - cameWrist.z, gl = Math.hypot(gx, gz);
        if (gl > CORNER_IN_M) {
          corner = hGate.set(cameWrist.x + (gx / gl) * CORNER_IN_M, TABLE.feltY + CORNER_OVER_M, cameWrist.z + (gz / gl) * CORNER_IN_M);
          byCorner = true;
        }
      }
      if (held) alongBy(cameWrist, byCorner, corner, wrist, along, wrist);
      else wrist.lerpVectors(cameWrist, wrist, along);
      t0.copy(qNow.copy(cameTurn).slerp(t0, along));
      // Over the table the wrist's joint is kept over the felt's top.
      if (Math.hypot(wrist.x, wrist.z) < TABLE.feltRadius + REACH.railM) wrist.y = Math.max(wrist.y, TABLE.feltY + REACH.wristOverM);
      return { share: along, shortM: liftedIn(solveArm(upper, fore, hand, wrist, t0)), late, from: [cameWrist.x, cameWrist.y, cameWrist.z] };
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
    }
    const shortM = solveArm(upper, fore, hand, wrist, t0);
    // (The lift L-b) Before the first touch alone; from the touch on the step's own pose keeps the pads up (`floorAt`).
    return { share: shares.abs, shortM: step < track.pairs[0]![0] ? liftedIn(shortM) : shortM, late };
  };

  /**
   * (Way one, a scratch trial, B6886) The top up he came into the move's action from, as the move says it
   * (`HandMove.came`, the table's WAY S): null, none. The same sum as `cameOfSlice`, so that the giver counts a
   * held push as the drawn reach does.
   */
  const cameOfMove = (move: Readonly<HandMove>): CameFrom => {
    const b = move.came;
    const name = b ? clipOf(b.action, b.variant) : null;
    if (!b || !name || !topUps.has(name)) return null;
    const steps = man.clips.get(name)?.steps ?? 1;
    return { name, step: Math.min(steps - 1, Math.max(0, Math.floor((move.actionSince - k - b.since) / k))), at: 0 };
  };
  const giver: StepsGiver = (move: Readonly<HandMove>): HandSteps | null => {
    if (move.seat !== seat || !PUSH_KINDS.has(move.kind)) return null;
    const name = clipOf(move.action, move.variant);
    const track = name ? tracks.get(name) : undefined;
    if (!track) return null;
    const pair = pairOf(move.nth, move.of, track.pairs.length);
    const [touchStep, letGoStep] = track.pairs[pair]!;
    const grab = track.grabs[pair]!;
    const pile = Math.hypot(move.from[0] - spots[0]![0], move.from[2] - spots[0]![1]) <= Math.hypot(move.from[0] - spots[1]![0], move.from[2] - spots[1]![1]) ? 0 : 1;
    const where = elsewhere(move.from[0], move.from[2]);
    const top = where ? move.from[1] : move.from[1] + REACH.stackM * Math.floor((move.nth - firstOf(pair, move.of)) / 2);
    // Rule (a): the first touch later by the steps the way to the highest stack of the move needs, and all after it with it.
    // (R2, a scratch trial, B6841; way one, B6886) A held push, with the top up the move says he came from.
    const held = heldOf(track, name ?? "", move.actionSince, move.first, topOfMove(move), cameOfMove(move));
    const late = held ? held.late : lateOn(track, topOfMove(move)).late;
    const touch = Math.max(move.first, move.actionSince + (touchStep + late) * k);
    const letGo = Math.max(touch, move.actionSince + (letGoStep + late) * k);
    const tops = track.pairs.map((_, q) => (q === pair ? top : NaN));
    const wheres = track.pairs.map((_, q) => (q === pair ? where : null));
    /** The pad over the stack's pile on a whole step, the reach whole. */
    const padAt = (step: number, out: THREE.Vector3): THREE.Vector3 => {
      wantAt(track, step, tops, wheres, g1, t1);
      m.copy(track.hand[Math.min(track.steps - 1, Math.max(0, step))]!).decompose(_c, qClip, _scale);
      // The pad hangs on the grip as in the hand's own frame on this step, turned with the hand.
      const s = Math.min(track.steps - 1, Math.max(0, step));
      out.copy(track.pad.get(grab.fingers[where ? 1 : pile]!)![s]!).sub(grab.grip).multiply(_scale).applyQuaternion(t1).add(g1);
      // The hold is the pad's foot, where it meets the pile: as far under the pad's middle as the pads' lowest point at the touch.
      out.y -= grab.underM;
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
        const st = Math.floor((tick - move.actionSince) / k);
        padAt(held ? stepHeld(track, name ?? "", st, held) : stepOn(track, st, late), pa);
        return [pa.x, pa.y, pa.z];
      },
    };
  };

  // What the namer last read off his slice for his action that began on a tick (the key): the drawn steps of the
  // sip's way home drawn before its clip, and the tick its drawn clip is cut. Read again only when his slice no
  // longer holds the start (the table: "Once it has named a tick that is past, it must go on naming that tick").
  const past = new Map<number, { steps: number; cutAt: number | null; more?: number }>();
  /** (R2, `heldOf`) The top up he came into the action begun on `since` from, read off his slice: null, none; undefined, the slice no longer holds that start. */
  const cameOfSlice = (s: Readonly<ManState>, since: number): CameFrom | undefined => {
    const b = s.actionSince === since ? s.before : s.before && s.before.since === since && s.befores && s.befores.length > 1 ? s.befores[1]! : undefined;
    if (b === undefined) return undefined;
    const name = b ? clipOf(b.action, b.variant) : null;
    if (!b || !name || !topUps.has(name)) return null;
    const steps = man.clips.get(name)?.steps ?? 1;
    return { name, step: Math.min(steps - 1, Math.max(0, Math.floor((since - k - b.since) / k))), at: 0 };
  };
  /** (R2) How many steps later than the giver's a held push's touch is where he came into it from a top up; null: his slice no longer says. */
  const saidMore = new Set<string>();
  const moreOf = (move: Readonly<HandMove>, s: Readonly<ManState>): number | null => {
    const came = cameOfSlice(s, move.actionSince);
    if (came === undefined) return null;
    const name = clipOf(move.action, move.variant);
    const track = name ? tracks.get(name) : undefined;
    if (!came || !name || !track) return 0;
    const top = topOfMove(move);
    const full = heldOf(track, name, move.actionSince, move.first, top, came);
    if (!full) return 0;
    // (Way one) Against the giver's own count: 0 where the slice and the move say the same top up.
    const own = heldOf(track, name, move.actionSince, move.first, top, cameOfMove(move));
    const ownLate = own ? own.late : lateOn(track, top).late;
    const more = Math.max(0, full.late - ownLate);
    // A SCRATCH LINE OF THIS TRIAL (B6886: "print how often more is not 0"), once a held stack; it goes before anything is offered.
    const said = `${move.thing}|${move.first}|${move.actionSince}`;
    if (!saidMore.has(said)) {
      if (saidMore.size > 4096) saidMore.clear();
      saidMore.add(said);
      console.log(`HELD MORE ${seat} ${move.thing} since ${move.actionSince}: more ${more} (the slice's late ${full.late}, the giver's ${ownLate})`);
    }
    return more;
  };

  const namer: TouchNamer = (move, _tick, world) => {
    if (move.seat !== seat || move.thingKind !== "stack" || !PUSH_KINDS.has(move.kind)) return null;
    const s = world.men?.[seat];
    const lateTicks = s && lateOfStart ? lateOfStart(s, move.actionSince) : null;
    const kept = past.get(move.actionSince);
    const steps = lateTicks === null ? (kept?.steps ?? 0) : Math.max(0, Math.round(lateTicks / k));
    const moreNow = s ? moreOf(move, s) : null;
    const more = moreNow === null ? (kept?.more ?? 0) : moreNow;
    // (null: the drawn clip plays to its last step)
    const cutNow = s && cutOfStart && lateTicks !== null ? cutOfStart(s, move.actionSince) : undefined;
    const cutAt = cutNow === undefined ? (kept?.cutAt ?? null) : cutNow;
    if (lateTicks !== null || moreNow !== null) {
      if (steps > 0 || more > 0) {
        if (past.size > 64 && !kept) past.clear();
        past.set(move.actionSince, { steps, cutAt, ...(more > 0 ? { more } : {}) });
      } else past.delete(move.actionSince);
    }
    if (steps + more <= 0) return null;
    const own = giver(move);
    if (!own) return null;
    const late = (steps + more) * k;
    // (with no steps of a sip's way home the clip's cut is the table's own reading)
    return { touch: own.touch + late, letGo: own.letGo + late, holdAt: (tick: number): Vec3 => own.holdAt(tick - late), ...(steps > 0 ? { cutAt } : {}) };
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
    apply, drawnOf, lateOf, clipStepOf, homeWrist: [homeAt.x, homeAt.y, homeAt.z], giver, namer, lateTable };
};

/** Registers a reach's giver and its namer of the touch with the table. Returns what takes both away again. */
export const registerReach = (reach: Reach): (() => void) => {
  const offSteps = registerHandSteps(reach.seat, reach.giver);
  const offTouch = registerTouchTick(reach.seat, reach.namer);
  return () => {
    offSteps();
    offTouch();
  };
};
