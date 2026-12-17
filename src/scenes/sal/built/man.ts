// THE BUILT SAL, JOINED: his body's file, his head's file and the face player, posed for one tick.
// three.js and no drawing: the browser and Node both run it (tests/scene.sal.*.test.ts).
// Each drawn frame, in the order of src/faces/CONTRACT.md, section 11:
//   0. the cigar changes hands, when the performance's step says so (cigar.json, made from the body's record)
//   1. the body's performance writes EVERY bone, `neck` and `head` too, from the file's rest pose: nothing is
//      left from the frame before
//   2. faceAt   3. applyFace   4. applyBody
//   5. the shoulders by face.shoulders.yaw and the chest by face.breath, on top of the performance
// The pose is a function of world.men.Sal, the seed and the tick alone: it changes only on a puppet step
// (the face on its own step), so frames may be drawn in any order and twice.
import { markPainter } from "../../men/marks";
import { makeLinePlay } from "../../men/lineplay";
import { makeCashReach } from "./cashreach";
import * as THREE from "three";
import { clockNumbers, type ShowcaseConfig } from "../../../core/config";
import type { ShopServe, Thing, World } from "../../../core/world";
import { speakingOnStep } from "./steptalk";
import { applyBody, bodyOf, mountHead, moveOwnThing, type Body } from "../../../faces/body";
import { faceAt } from "../../../faces/face";
import { applyFace, type Head } from "../../../faces/head";
import { applyHair, shopHairOf } from "../../../faces/hair";
import { rideOf } from "../../../faces/names";
import type { Face, FaceWorld, Performance, Seat } from "../../../faces/types";
import { SAL } from "../character";
import { aheadOf, faceBodyOf, frameOf, poseOf } from "../puppet/pose";
import { seatedHead } from "../puppet/rest";
import cigarSteps from "./cigar.json";
import glassSteps from "./glass.json";
import handSkin from "./handskin.json";
import puffSteps from "./puff.json";
import { actFor, playingPose, HOME_PERFORMANCE, performanceAt, playedFor, stepTicksOf, tellFor, TELL_PERFORMANCE, type CigarStepsRow, type Now, type TellSlice } from "./played";
import { DRAW_PICK, DRAW_UP, drawPacket, throwShare, type DrawStroke } from "../draw";
import { makeServeRig, MAX_LEAN_RAD, SERVE_ARM_EASE_TICKS, serveAfterOf, serveLeanAt, servePlanAt, type ServePlan } from "./serve";
import { kindOf } from "../../table/kinds";
import { tiltOf } from "../../table/glass";
import { carriedGlassOf, type GlassHoldWorld } from "../../table/glasshold";
import { FINE_PIVOTS, fineOn, fineRoom, fineStepAt, type FineStep } from "./fine";
import { backHoldAt } from "./back";
import { DEAL_REACH_STEP_MOST_M, DEAL_RIDE_OUT_STEPS, dealCollarTurn, dealReachShare, dealRideHeld, dealRideShare, dealRideWindow, isDealRideClip } from "./dealride";
import { makePayArm, payHoldAt } from "./pay";
import { fineSeamOf, makeFineRig } from "./finerig";
import { makeTakeOffTracker, takeOffTrunkYawRad, type ShopTakeOff } from "./takeoff";
import { SLIDE_BACK, slideBackIn, slideBackLeanAt, slideBackMendAt, slideBackPlanAt } from "./slideback";
import { KEYS_TAKE, keysLeanAt, keysMendAt, keysPlanAt, keysTakeIn, keysTurnAt } from "./keys";
import { rollBreakIn, rollBreakLeanAt, rollBreakMendAt, rollBreakPlanAt, rollBreakSquareAt } from "./rollbreak";
import { makeSipRig, RIGHT_CLEAR_CUSHION_M, SIP_LIPS_WINDOWS, sipLipsWeight, type RightClear, type RightWatch } from "./sip";
import { comingDrawnLanded, hisStacksLeavingElsewhere, stoodOnLastStep, moneyLiftShare, moneyOnWay, moneyShareByStep, moneyTopOver, moneyTopWithWay, type MoneyOnWay } from "./moneyway";
import { makeHeadFit } from "./headfit";
import { askCheck, posedCheck } from "./posedcheck";
import { plainName } from "./wear";
import { makeWristGuard } from "./wrist";
import { faceRowWorld, withBodyBreath } from "../../men/facerow";
import { laidOverOf, makeLaughOver, noteLaid, type LaughOverBody } from "../../men/laughover";
import { cardOnWay, onHoldsWay, shouldersYawAt, sinceBodyStep, withShouldersHeld } from "../../men/lookhold";
import { ACT_OF_LINE } from "./played";

/**
 * Puppet steps over which a transition from `world.men.Sal.before` (mid-clip interrupt or clip-to-clip handoff)
 * eases into the current performance (0.6 s at 15 Hz, matching BEFORES_STEPS / CUT_MOVE_MOST_SECONDS).
 * Pure function of `(world.men.Sal, tick)`: no cross-frame history, changes only on puppet steps.
 */
export const TRANSITION_BLEND_STEPS = 9;
/**
 * The shares a mix keeps of what the standing glass's guard moved his left wrist one, two and three steps
 * before, so that the guard lets go over steps and not in one (B2220 (4), B2517 (3)).
 */
const GLASS_CARRY: readonly number[] = [0.64, 0.4, 0.16];
/** The performance whose first step is his arm's rest beside a slide back (./slideback.ts). */
const SLIDE_REST_CLIP = "sal.action.idle-at-the-table.1";
/** The puppet steps after the one that cut a reaching sip on which the glass's guard keeps the grip's weight. */
const CUT_HELD_STEPS = 2;
/**
 * B2105 (3): the puppet steps of the ease that ends a cut sip's walk home, where the state names the cut sip
 * (`homing`). Longer than TRANSITION_BLEND_STEPS: his right wrist comes down from his mouth to the rail in it,
 * and no wrist may move over 60 mm in a drawn step (tests/scene.sal.walkhome).
 */
export const CUT_SIP_EASE_STEPS = 16;
/** Over how many puppet steps the clearing of his empty hand over the standing glass comes on, and goes, in that ease. */
const CLEAR_EASE_STEPS = 4;
/**
 * The share of the pose he walks home to, for a walk the state names: speeding up over the first quarter,
 * even over the middle half, slowing over the last quarter. Its fastest is 4/3 of an even walk's where a
 * smoothstep's is 3/2 (61.1 mm of his left wrist in one drawn step under "deal the draw", 54.3 mm so).
 */
/**
 * How much of the glass's clearance is asked `after` steps into an ease of `steps`: on over the first
 * CLEAR_EASE_STEPS since his hand let the glass go (`sinceDown`: the sip's own steps after the glass is down
 * count, so the lift is begun before his hand is carried across), off over the ease's last.
 */
const clearShare = (sinceDown: number, after: number, steps: number): number => {
  const ss = (u: number): number => {
    const x = Math.max(0, Math.min(1, u));
    return x * x * (3 - 2 * x);
  };
  return ss(sinceDown / CLEAR_EASE_STEPS) * (1 - ss((after - (steps - CLEAR_EASE_STEPS)) / (CLEAR_EASE_STEPS + 1)));
};
const homeShare01 = (t: number): number => {
  const x = Math.max(0, Math.min(1, t));
  const r = 0.25;
  if (x < r) return (x * x) / (2 * r * (1 - r));
  if (x > 1 - r) return 1 - ((1 - x) * (1 - x)) / (2 * r * (1 - r));
  return (x - r / 2) / (1 - r);
};

/**
 * Puff intensity (0..1) aligned to the body's own draw beats for Sal's built cigar-puff performances,
 * generated by `npm run sal:built` into `src/scenes/sal/built/puff.json`.
 * Drives both `faceAt`'s `body.puff` (`puffMix`: `mouthPucker` + `cheekSquint`) and the cigar ember glow.
 */
const PUFF_WINDOWS = puffSteps.performances as Readonly<Record<string, { steps: number; knots: readonly (readonly number[])[] }>>;
/**
 * The puff his face is told: the stand-in's word or the built performance's, whichever is more. While the
 * tell's performance plays it is the performance's three played beats alone: the stand-in's one long draw
 * laid over them would fill the gaps between the quick ones.
 */
export const puffTold = (told: number, now: Readonly<Now>): number =>
  now.as === "PLAYS" && now.name === TELL_PERFORMANCE ? builtPuffAt(now) : Math.max(told, builtPuffAt(now));
export const builtPuffAt = (now: Readonly<Now>): number => {
  if (now.as !== "PLAYS" || !Number.isFinite(now.step)) return 0;
  const row = PUFF_WINDOWS[now.name];
  if (!row || row.knots.length === 0) return 0;
  const s = now.step;
  const knots = row.knots;
  if (s <= knots[0]![0]!) return knots[0]![1]!;
  for (let i = 1; i < knots.length; i++) {
    const s0 = knots[i - 1]![0]!;
    const v0 = knots[i - 1]![1]!;
    const s1 = knots[i]![0]!;
    const v1 = knots[i]![1]!;
    if (s <= s1) {
      const span = s1 - s0;
      return span > 0 ? v0 + ((s - s0) / span) * (v1 - v0) : v1;
    }
  }
  return knots[knots.length - 1]![1]!;
};

/**
 * How far the chest rises at a full breath in, metres. A STARTING NUMBER, not the kit's: the kit and the
 * config give face.breath as -1 to 1 and no size. It is the stand-in's own (src/scenes/sal/character.ts,
 * idle.breathM), read from there, so the two men breathe by one number until the kit names one.
 */
export const BREATH_M = SAL.idle.breathM;
/**
 * How far his chest's rise by his breath may stand from where it stood on his body's last step and the left hand's
 * calls still be made on the step's breath, metres (the men's builder's, Dec 7, 2026). 1 mm is the margin
 * `clearStandingGlass` keeps over the glass's own surface (src/scenes/sal/built/sip.ts, `safeR`), and the lift's
 * clearance keeps 2 mm over the table's top: a hand solved clear and then carried by no more of his breath than
 * this stays out of both. MEASURED: his breath moves his chest up to 0.19 mm a tick (three ticks between two steps),
 * a laugh's first step 3.4 mm in one tick. At 0.5 mm the bound was crossed by his plain breath on the third tick
 * after a step and the hold stepped 28.0 mm there (seed 2, tick 42,171; tests/men.salholdstands).
 */
export const STEP_BREATH_RIDE_M = 0.001;
const NO_WAY: readonly MoneyOnWay[] = [];

/** Past this tick his face is asked for a tick counted from the last whole multiple of it (`drawAt`), and his ticks with it. */
export const MAX_FACE_TICK = 360_000;
/**
 * His state with every tick the face reads moved back by `shift` (the rollover of `drawAt`): his action, his look,
 * his line, his last hit and the earlier hits kept with it (`startledBefore`, the lead's B8611 and B8618). With
 * no shift it is the same object; a state with no list gets none.
 */
export const shiftManTicks = (m: FaceWorld["men"]["Sal"], shift: number): FaceWorld["men"]["Sal"] =>
  shift === 0
    ? m
    : {
        ...m,
        actionSince: m.actionSince - shift,
        actionUntil: m.actionUntil - shift,
        lookSince: m.lookSince - shift,
        lookUntil: m.lookUntil - shift,
        lineSince: m.lineSince - shift,
        lineUntil: m.lineUntil - shift,
        startledAt: m.startledAt == null ? m.startledAt : m.startledAt - shift,
        ...(m.startledBefore ? { startledBefore: m.startledBefore.map((t) => t - shift) } : {}),
      };

/**
 * The top of the money standing in his stacks' place on the table (stacks, the roll, bills), metres up in the
 * room; 0 with none. His right hand is lifted clear of it (`liftBlendClearance`). Read from the world's things on
 * the tick drawn, so it changes on the tick the money lands or leaves, whole step of his body or not
 * (tests/scene.sal.body-wholestep tells those ticks apart by this number).
 */
export const moneyTopInSalsPlace = (world: unknown): number => {
  const list = (world as { things?: { list?: readonly Thing[] } } | null | undefined)?.things?.list;
  let top = 0;
  if (list) {
    for (const t of list) {
      if (!t || t.where !== "table") continue;
      if (t.kind !== "stack" && t.kind !== "roll" && t.kind !== "bill") continue;
      if (t.p[0] >= -0.45 && t.p[0] <= -0.04 && t.p[2] >= -0.46 && t.p[2] <= -0.12) {
        const topY = t.p[1] + (t.kind === "roll" ? 0.052 : 0.032);
        if (topY > top) top = topY;
      }
    }
  }
  return top;
};
/** The bone the shoulders' turn and the breath go on: it carries both arms and the neck. */
export const CHEST = "chest";

interface Track {
  node: THREE.Object3D;
  to: "quaternion" | "position" | "scale";
  times: ArrayLike<number>;
  values: ArrayLike<number>;
}
export interface Clip {
  name: string;
  /** Puppet steps in it: the last step is the pose it ends in. */
  steps: number;
  tracks: Track[];
}
/** Where the cigar is, by the body's record (cigar.json): in his mouth, or in a hand from step `out` up to step `back`. */
export const CIGAR: Readonly<Record<string, CigarStepsRow>> = cigarSteps.performances as Record<string, CigarStepsRow>;

/**
 * THE LOOK HELD STILL WHILE A HAND IS AT HIS MOUTH (the lead, Dec 2, 2026, B191). The numbers, in one place.
 * The cigar is taken at the pose of the step the body's record names, with the head as the performance
 * leaves it. So the live look's turn of the neck and head is weighted to 0 for `stillSteps` puppet steps
 * each side of the step the cigar leaves his mouth and of the step it is back, and eases from and to 1
 * over `easeSteps` steps outside that. What the head gives up the eyes take, up to their own limits (the
 * lids' follow shapes stay as faceAt gave them). A function of the performance's step alone: no history.
 * STARTING NUMBERS: 6 steps is 0.4 s at 15 steps a second.
 */
export const LOOK_STILL = { stillSteps: 1, easeSteps: 6 } as const;
/** 0 to 1: how much of the live look's head turn is laid on at this step of a performance whose cigar steps are `row`. */
export const lookWeight = (step: number, row: Readonly<CigarStepsRow> | undefined): number => {
  if (!row || !Number.isFinite(step)) return 1;
  const near = Math.min(Math.abs(step - row.out), Math.abs(step - row.back));
  const t = Math.max(0, Math.min(1, (near - LOOK_STILL.stillSteps) / LOOK_STILL.easeSteps));
  return t * t * (3 - 2 * t);
};

/**
 * Sip look-ease (B707, coordinated with Vince and Donnie): 6 drawn steps (0.4 s at 15 Hz, matching LOOK_STILL.easeSteps).
 * Eases head, neck and shoulders look turn out over `grab - 6 .. grab`, holds nil (0) over `grab .. back` inclusive,
 * and eases back in over `back .. back + 6`; eyes keep their share.
 */
export const SIP_LOOK_EASE_STEPS = 6;
export interface SipGlassRow {
  grab: number;
  back: number;
  steps: number;
}
const SIP_GLASS_WINDOWS = glassSteps.performances as Readonly<Record<string, SipGlassRow>>;
/** 0 to 1: how much of the live look's head/neck/shoulders turn is laid on at this step of a sip performance. */
export const sipLookWeight = (step: number, row: Readonly<SipGlassRow> | undefined): number => {
  if (!row || !Number.isFinite(step)) return 1;
  if (step >= row.grab && step <= row.back) return 0;
  if (step < row.grab) {
    const span = Math.min(SIP_LOOK_EASE_STEPS, Math.max(1, row.grab));
    const start = row.grab - span;
    if (step <= start) return 1;
    const t = (step - start) / span;
    return 1 - t * t * (3 - 2 * t);
  }
  const span = Math.min(SIP_LOOK_EASE_STEPS, Math.max(1, row.steps - 1 - row.back));
  if (step >= row.back + span) return 1;
  const t = (step - row.back) / span;
  return t * t * (3 - 2 * t);
};

/**
 * THE CIGAR IN HIS HAND KEEPS THE LIPS' RIDE AT THE TAKE AND AT THE RETURN (the lead, Dec 2, 2026, 3:10 PM MT).
 * In his mouth the cigar rides the lips (the head file's `rideM`, src/faces/head.ts): it is not at its rest
 * place. So the hand takes it from where it rides at that tick, and puts it back to where it rides: in the
 * hand its place is the rest place plus the ride the face gives at this tick, times a weight that is 1 on the
 * step of the take and on the last step before the return, and eases to 0 over `easeSteps` steps between. With
 * a face that moves nothing the tip does not step at the take or at the return, whatever the head's scale.
 * A function of the performance's step alone: no history.
 * STARTING NUMBER: 6 steps is 0.4 s, the same as LOOK_STILL's ease.
 */
export const RIDE_IN_HAND = { easeSteps: 6 } as const;
/** 0 to 1: how much of the lips' ride the cigar keeps in his hand at this step; 0 when the row does not hold it in a hand then. */
export const rideWeight = (step: number, row: Readonly<CigarStepsRow> | undefined): number => {
  if (!row || !Number.isFinite(step) || step < row.out || step >= row.back) return 0;
  const t = Math.max(0, 1 - Math.min(step - row.out, row.back - 1 - step) / RIDE_IN_HAND.easeSteps);
  return t * t * (3 - 2 * t);
};
/** 0 to 1: how much of a mouth-hold-only cigar lift remains during a hand span (B5520 (2): 2-step ease at out..out+1 and back-2..back-1). */
export const mouthLiftWeight = (step: number, row: Readonly<CigarStepsRow> | undefined): number => {
  if (!row || !Number.isFinite(step) || step < row.out || step >= row.back) return 1;
  const d = Math.min(step - row.out, row.back - 1 - step);
  return d === 0 ? 1 : d === 1 ? 0.5 : 0;
};
/** 0 to 1: how much of the extra mouth-hold cigar lift above +3.0 deg remains before take / after return (B5539 (4) / B5569 (7): linear ramp inside mouth hold landing at out-1 over min(6, out-1) steps so s0 === rest and s(out-1)->s(out) is 0.00 mm). */
export const mouthExtraWeight = (step: number, row: Readonly<CigarStepsRow> | undefined): number => {
  if (!row || !Number.isFinite(step)) return 1;
  if (step >= row.out && step < row.back) return 0;
  if (step < row.out) {
    const land = row.out - 1;
    const span = Math.min(6, Math.max(1, land));
    return Math.min(1, Math.max(0, (land - step) / span));
  }
  return Math.min(1, Math.max(0, (step - row.back) / 6));
};

export interface JoinOptions {
  config: ShowcaseConfig;
  /** The body file's scene and its performances, as GLTFLoader gives them. */
  body: THREE.Object3D;
  animations: readonly THREE.AnimationClip[];
  head: Head;
  /** The baked face files of his lines (src/faces/store.ts). Left out: every line plays with a resting mouth. */
  lines?: { get(id: string | null | undefined): Performance | null };
  /** The cigar's steps, read from the body's record beside the file (the tests do). Left out: cigar.json, made from the record by `npm run sal:played`. */
  cigar?: Readonly<Record<string, CigarStepsRow>>;
  /** Face steps (true, and left out) or smooth (false): what a capture sets (kit/14; src/faces/HANDOVER.md, section 8). */
  stepped?: boolean;
}
export interface DrawOptions {
  /** For the tests alone (B2824): false turns the standing glass's guard's side toward the grip in full for a sip begun out of an idle, as before B2798. Left out: by the sip's share of the mix. */
  sipGuardByShare?: boolean;
  /** For a bench: play this performance at this step, whatever world.men.Sal says. */
  play?: { name: string; step: number };
  /** For a bench and the tests: this face in place of faceAt's. */
  face?: Face;
  /** False: the laugh is not laid over the action (src/scenes/men/laughover.ts): the action alone, for the tests. */
  laughOver?: false;
}
export interface Shown {
  now: Now;
  face: Face;
  cigar: "head" | "L" | "R";
  /** 0 to 1: how much of the look's head turn was laid on (LOOK_STILL); 1 away from the cigar's take. */
  look: number;
  /** What was done, in the order it was done: the tests read it. */
  order: string[];
  /**
   * The mix he was posed from, null where `now` alone posed him: the pose under the chain and the poses laid over
   * it, newest first, each laid over the mix below it by its weight. The row of ./plan.ts reads it (B2923 (3)).
   */
  mix: { base: Now; chain: { pose: Now; weight: number }[] } | null;
}
export interface BuiltSal {
  /** Everything of his hangs under this; place it in the room with `seatSal`. */
  root: THREE.Group;
  body: Body;
  head: Head;
  /** Every performance name of the body's file. */
  names: ReadonlySet<string>;
  clips: ReadonlyMap<string, Clip>;
  /** The bones the performance writes: every bone of the body's file. */
  bones: readonly THREE.Object3D[];
  /** The cigar's steps he was joined with. */
  cigar: Readonly<Record<string, CigarStepsRow>>;
  /** The face in steps (true) or smooth (false); may be changed between frames. */
  stepped: boolean;
  drawAt(world: Readonly<FaceWorld>, tick: number, options?: DrawOptions): Shown;
  /** Step 1 alone: the performance's pose on every bone. */
  pose(name: string, step: number): void;
  /**
   * True where two steps are the same pose (every bone within 0.1 mm and the same turn, and his right hand's rest
   * weight the same): what the mix asks before it eases a start. For `npm run sal:headsteps`, which writes it down
   * for code that holds no file (B2923 (3)). It leaves the bones posed at one of the two.
   */
  posesMatch(a: Now, b: Now): boolean;
  /** Disposes every geometry, material, and owned texture under `root` and detaches it from its parent. */
  dispose(): void;
}

/** How far over the table's top a point of his left hand's skin is held at the least, metres (the guard in `buildSal`). */
export const SKIN_OVER_M = 0.0015;
/**
 * THE RISE OF HIS LEFT HAND OVER THE RAIL, metres (Dec 15, 2026). At rest on the rail his palm stood to 5.7 mm in
 * it, by the keys of every clip that rests it there. Held on a floor over the top instead (tried), the hand lost
 * its own rise and fall and turned about its heel: its hold of his cards went down 0.06 mm in one tick of their way
 * up to it (tests/scene.sal.actions-props, "no lower than a tick before"). So the hand is not held: with its wrist
 * over the rail the whole hand is carried up by this much, as one step of the wrist with the hand's turn kept, and
 * it rises and falls there as its keys have it. The share goes from 0 with the wrist over the felt's edge to 1 at
 * REST_RISE_RAMP_M outside it (the rail is a step of 12 mm there; a ramp begun inside the felt put 7.4 mm more into
 * one step of the wrist on its way out, 60.4 mm of the 60 of tests/scene.sal.idle-start). The guard lets the skin
 * stand under the rail's top by what the rise then gives back less SKIN_OVER_M, so that it ends over the top.
 */
export const REST_RISE_M = 0.0075;
export const REST_RISE_RAMP_M = 0.03;
/**
 * Toward a sip's grab and from its setting back the rise goes and comes over this many steps of his body: from the
 * grab to the setting back his hand is the glass's place (lifted there it took the glass up off the felt: 18.2 mm
 * at the handing over, tests/scene.sal.sip-glass and scene.sal.walkhome), and there the keys stand it to 9.4 mm in
 * the rail, which is left. GLASS_SINK_M: what the guard lets the skin stand under the top by, more, as the rise goes.
 */
export const GLASS_EASE_STEPS = 4;
export const GLASS_SINK_M = 0.012;
/** A point of his skin for the table's guard: for each joint that carries it, the joint's place in the room (its matrix's numbers), its weight, and the point in the joint's axes. */
type SkinPoint = { e: ArrayLike<number>; w: number; x: number; y: number; z: number }[];
/**
 * The points of his left hand's skin for the table's guard: the made table (./handskin.json, by ./handskin.tool.ts
 * from the two bodies' files; the same points on both tiers) laid on this body's bones as the skin itself is laid
 * (each point by the joints that carry it and their weights). A point with a joint the body has not is left out.
 */
const handSkinOn = (bones: readonly THREE.Object3D[]): SkinPoint[] => {
  const table = handSkin as unknown as { joints?: string[]; L?: number[][] };
  const joints = (table.joints ?? []).map((name) => bones.find((b) => b.name === name));
  const out: SkinPoint[] = [];
  // (An empty table makes a man with no points of skin asked: the tool that makes the table makes him first.)
  for (const row of Array.isArray(table.L) ? table.L : []) {
    const point: SkinPoint = [];
    for (let i = 0; i + 4 < row.length; i += 5) {
      const bone = joints[row[i]!];
      if (bone) point.push({ e: bone.matrixWorld.elements, w: row[i + 1]!, x: row[i + 2]!, y: row[i + 3]!, z: row[i + 4]! });
    }
    if (point.length * 5 === row.length) out.push(point);
  }
  return out;
};

const _man = new THREE.Quaternion();
const _back = new THREE.Quaternion();
const _about = new THREE.Quaternion();
const _now = new THREE.Quaternion();
const _parent = new THREE.Quaternion();
const _want = new THREE.Quaternion();
const _v = new THREE.Vector3();
const _a = new THREE.Vector3();
const _b = new THREE.Vector3();
const _n = new THREE.Matrix4();
const _h = new THREE.Matrix4();
const _m1 = new THREE.Matrix4();
const _m2 = new THREE.Matrix4();
const _p0 = new THREE.Vector3();
const _p1 = new THREE.Vector3();
const _s0 = new THREE.Vector3();
const _s1 = new THREE.Vector3();
const _q0 = new THREE.Quaternion();
const _q1 = new THREE.Quaternion();
const _rSh = new THREE.Vector3();
const _rEl = new THREE.Vector3();
const _rWr = new THREE.Vector3();
const _rA = new THREE.Vector3();
const _rB = new THREE.Vector3();
const _rAxis = new THREE.Vector3();
const _rQ = new THREE.Quaternion();
const _rParent = new THREE.Quaternion();
const _rNow = new THREE.Quaternion();
const UP = new THREE.Vector3(0, 1, 0);
const DISPOSED_SHOWN: Shown = {
  now: { name: HOME_PERFORMANCE, step: 0, as: "HOLD" },
  face: {
    man: "Sal",
    tick: 0,
    step: 0,
    shapes: {},
    eyes: { left: { yaw: 0, pitch: 0 }, right: { yaw: 0, pitch: 0 } },
    head: { yaw: 0, pitch: 0, roll: 0 },
    shoulders: { yaw: 0 },
    breath: { chest: 0, depth: 1, beat: 0 },
    blink: 0,
    gaze: { point: [0, 0, 0], held: false, away: false },
    line: { id: null, state: "none", frame: -1, closed: false, silent: false, mood: null },
    layers: { mouth: "live", lids: "live", ease: 0 },
  },
  cigar: "head",
  look: 1,
  order: [],
  mix: null,
};

const clipsOf = (root: THREE.Object3D, animations: readonly THREE.AnimationClip[], stepHz: number): Map<string, Clip> => {
  const clips = new Map<string, Clip>();
  for (const a of animations) {
    const tracks: Track[] = [];
    let last = 0;
    for (const t of a.tracks) {
      const dot = t.name.lastIndexOf(".");
      const node = root.getObjectByName(t.name.slice(0, dot));
      const to = t.name.slice(dot + 1);
      if (!node) throw new Error(`built Sal: the performance ${a.name} moves ${t.name}, which is not in the body's file`);
      if (to !== "quaternion" && to !== "position" && to !== "scale") throw new Error(`built Sal: the performance ${a.name} has a channel this player does not read: ${t.name}`);
      tracks.push({ node, to, times: t.times, values: t.values });
      if (t.times.length > 0) last = Math.max(last, t.times[t.times.length - 1]!);
    }
    clips.set(a.name, { name: a.name, steps: Math.round(last * stepHz) + 1, tracks });
  }
  return clips;
};

/** The key that holds at `time`: the last one at or before it (the file's samplers are STEP). */
const keyAt = (times: ArrayLike<number>, time: number): number => {
  let lo = 0;
  let hi = times.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (times[mid]! <= time) lo = mid;
    else hi = mid - 1;
  }
  return lo;
};

/** Joins a loaded body and a loaded head. Fails loudly, with the name, when a name of the contract is missing. */
export const joinSal = (options: JoinOptions): BuiltSal => {
  const c = options.config;
  const clock = clockNumbers(c);
  const k = clock.tickHz / clock.puppetStepHz;
  const root = new THREE.Group();
  root.name = "sal.built";
  root.add(options.body);
  const body = bodyOf("Sal", root, { config: c });
  const chest = options.body.getObjectByName(CHEST);
  if (!chest) throw new Error(`built Sal: the body's file holds no bone named ${CHEST}`);
  const bones: THREE.Object3D[] = [];
  options.body.traverse((o) => void ((o as THREE.Bone).isBone && bones.push(o)));
  const rest = bones.map((o) => ({ p: o.position.clone(), q: o.quaternion.clone(), s: o.scale.clone() }));
  const clips = clipsOf(options.body, options.animations, clock.puppetStepHz);
  const names: ReadonlySet<string> = new Set(clips.keys());
  const head = options.head;
  const cigar = options.cigar ?? CIGAR;
  mountHead(body, head);
  // VR frustum-culling safety: skinned meshes deform far outside bind-pose bounds (e.g. sal_ring, hands, jacket)
  // and morph-target head meshes deform beyond rest vertices; rigid meshes (eyes, cigar) keep valid finite bounds.
  // B1815 (2): collect body meshes carrying the `collarYield` morph target so Sal's collar wings and tie top
  // yield smoothly under his jaw when his head pitches down or his jaw opens (strictly 0 mm at rest).
  const collarYieldMeshes: { mesh: THREE.Mesh; index: number }[] = [];
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    const dict = mesh.morphTargetDictionary;
    if (dict && typeof dict.collarYield === "number" && mesh.morphTargetInfluences) {
      collarYieldMeshes.push({ mesh, index: dict.collarYield });
      mesh.morphTargetInfluences[dict.collarYield] = 0;
    }
    if ((mesh as THREE.SkinnedMesh).isSkinnedMesh || (mesh.morphTargetInfluences && mesh.morphTargetInfluences.length > 0)) {
      mesh.frustumCulled = false;
    } else if (mesh.geometry && !mesh.geometry.boundingSphere) {
      mesh.geometry.computeBoundingSphere();
    }
  });
  const _cyHeadQ = new THREE.Quaternion();
  const _cyChestQ = new THREE.Quaternion();
  const _cyFwd = new THREE.Vector3();
  // Collect the cigar's ember material(s) so puffing flares the glowing red-orange tip.
  const embers: { mat: THREE.MeshStandardMaterial; baseColor: THREE.Color; baseIntensity: number }[] = [];
  if (head.own) {
    head.own.node.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh || !mesh.material) return;
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const m of mats) {
        if (plainName(m.name) === "clay_ember" && (m as THREE.MeshStandardMaterial).emissive) {
          const std = m as THREE.MeshStandardMaterial;
          if (!embers.some((e) => e.mat === std)) {
            embers.push({ mat: std, baseColor: std.emissive.clone(), baseIntensity: std.emissiveIntensity });
          }
        }
      }
    });
  }
  const EMBER_HOT = new THREE.Color(1.0, 0.22, 0.02);
  const headRest = new THREE.Quaternion();
  const wristGuard = makeWristGuard(options.body);
  const serveRig = makeServeRig(root, body);
  // His take of money owed (./fine.ts, ./finerig.ts): he stands, leans over the felt, and his right hand takes it.
  const fineRig = makeFineRig(root, body.holds.R);
  const payArm = makePayArm(root);
  const _fineSeat = new THREE.Vector3();
  const _fineZ = new THREE.Vector3();
  const takeOffTracker = makeTakeOffTracker();
  // The collarbones, for the slide back's arm (./slideback.ts): the serve's rig sets both to rest when it is
  // asked, and the hand that does not slide keeps what his performance gave it.
  const slideCollar = { L: root.getObjectByName("shoulder_L") ?? null, R: root.getObjectByName("shoulder_R") ?? null };
  const _slideCollarQ = new THREE.Quaternion();
  const _slideCollarQ2 = new THREE.Quaternion();
  const _slideOtherP = new THREE.Vector3();
  const _slideOtherQ = new THREE.Quaternion();
  // B9808: his free hand under a serve's lean, where it stood in the room before the lean and how it was turned.
  // Kept by no draw: written and read in one.
  const _serveFreeP = new THREE.Vector3();
  const _serveFreeQ = new THREE.Quaternion();
  const restHoldV = new THREE.Vector3();
  // The keys (./keys.ts): nothing of one draw is kept for the next (the lead's B9620).
  // Whether this draw's plan is the keys' (its hold is asked more often, below), and the bones of each arm the
  // rig turns, with a place to keep them, within the one draw, as the nearest asking left them.
  let keysMendMore = false;
  const keysArmBones = (["L", "R"] as const).reduce(
    (o, side) => {
      o[side] = [`shoulder_${side}`, `upper_arm_${side}`, `forearm_${side}`, `hand_${side}`].map((n) => root.getObjectByName(n)).filter((b): b is THREE.Object3D => !!b);
      return o;
    },
    { L: [] as THREE.Object3D[], R: [] as THREE.Object3D[] },
  );
  const keysArmQ = [new THREE.Quaternion(), new THREE.Quaternion(), new THREE.Quaternion(), new THREE.Quaternion()];
  root.updateMatrixWorld(true);
  // How the bone `head` stands at rest, seen from the man's own axes: his look "before any look is added" is read against it.
  root.getWorldQuaternion(_man);
  body.head.getWorldQuaternion(headRest).premultiply(_man.invert());

  const fromPos = bones.map(() => new THREE.Vector3());
  const fromQuat = bones.map(() => new THREE.Quaternion());
  const fromScale = bones.map(() => new THREE.Vector3());
  // Room for the poses a draw's mixes ask more than once (see `posed`). Only room: a draw begins with none kept
  // and reads no number an earlier draw wrote.
  const keptPoses: { name: string; step: number; as: string; stroke?: DrawStroke; n: Float64Array }[] = [];
  const keptObjs: THREE.Object3D[] = [];

  // Stateless table-surface clearance guard so hand/finger bones and fingertips never dip through the felt or rail.
  // THE SKIN OF HIS LEFT HAND TOO (Dec 15, 2026, the men's builder, after the lead's B8024 (4)(i)). The probes below
  // are joints and fingertips; his hand is thick, and stood on its edge its skin hangs to 75 mm under the wrist's
  // joint. MEASURED before (src/scenes/men/handsunder.tool.ts, night.first seed 1987, every 4th tick): his left
  // hand's skin under the top on 8,651 of 30,577 reads, to 28.6 mm (tick 112,688, the palm's edge in the rail on the
  // way between two poses), his right on 3, to 0.8 mm. So the points of the left hand's skin are asked as well
  // (`handSkinOn`: the points of the skin of the hand and its fingers, laid on the bones as the skin is; a made
  // table), in the draw's last call for that hand (`withSkin`), and are held SKIN_OVER_M over the top; over the rail
  // they may stand under it by `railSink`, which the rise of the hand there gives back (REST_RISE_M). Nothing is kept
  // by a draw.
  const tableRadius = c.seat.tableDiameterM / 2;
  const feltRadius = tableRadius - 0.083;
  const feltY = c.seat.tableHeightM;
  const railY = feltY + 0.012;
  const blendArms = (["L", "R"] as const).map((side) => ({
    side,
    arm: options.body.getObjectByName(`upper_arm_${side}`) ?? null,
    probes: [
      body.holds[side],
      ...bones.filter((b) => new RegExp(`^(?:hand|index_[23]|middle_[23]|ring_[23]|little_[23]|thumb_3)_${side}$`).test(b.name)),
    ],
    tips: bones.filter((b) => new RegExp(`^(?:index|middle|ring|little|thumb)_3_${side}$`).test(b.name)),
    skin: side === "L" ? handSkinOn(bones) : [],
  }));
  /**
   * What the standing glass's guard moved his left wrist on the steps before, of which a share is kept by a
   * mix (`GLASS_CARRY`). Set to nothing at the start of each draw and read in the same draw: kept by no draw.
   */
  const glassCarry = new THREE.Vector3();
  const glassFrom = new THREE.Vector3();
  /**
   * What the lift over his money raised his right wrist on the steps before, of which a share is kept by the
   * ease of a cut sip's walk home (`GLASS_CARRY`). Set to nothing in each draw and read in the same draw.
   */
  const moneyCarry = new THREE.Vector3();
  const moneyFrom = new THREE.Vector3();
  /**
   * His two wrists in a mix of poses. A mix of joint turns carries a wrist along a bow: fastest in its
   * middle, and down through the felt between two poses that both stand over it (47 mm of his left wrist on
   * one drawn step of a walk home whose share moves 31 mm of the straight way; the lift out of the felt and
   * the lift over the glass then lay theirs on top: 64.9 mm). `at` is where the wrist stands when the poses'
   * own wrists are mixed by the same shares: the straight way. Kept by no draw: written and read in one mix.
   */
  const reachArms = (["L", "R"] as const).map((side) => ({
    upper: options.body.getObjectByName(`upper_arm_${side}`) ?? null,
    fore: options.body.getObjectByName(`forearm_${side}`) ?? null,
    hand: options.body.getObjectByName(`hand_${side}`) ?? null,
    at: new THREE.Vector3(),
    shed: new THREE.Vector3(),
  }));
  /** The bones the clear of his right arm out of his money may turn (B1344 (3); the wrist guard after it may turn the left arm's), and their turns kept within one draw (B2905 (A)). Kept by no draw. */
  const clearBones = reachArms.flatMap((arm) => (arm.upper && arm.fore && arm.hand ? [arm.upper, arm.fore, arm.hand] : []));
  const clearPoses: THREE.Quaternion[] = [];
  /** The mixed clear's guard (B2905 (A)): his arm may stand this deep in a standing thing's box with the clear's 2.5 mm about it, which is 0.1 mm short of the thing's own box. */
  const CLEAR_GUARD_M = RIGHT_CLEAR_CUSHION_M - 0.0001;
  const CLEAR_GUARD_STEPS = 16;
  const _clearDid: RightClear = { pl: -1, lift: 0, pen: 0 };
  const _clearSeen: RightClear = { pl: -1, lift: 0, pen: 0, only: true };
  const _clearWas = [0, 0, 0, 0, 0, 0];
  const _clearNow = [0, 0, 0, 0, 0, 0];
  const _clearMix = [0, 0, 0, 0, 0, 0];
  /**
   * B9815 (the lead, Dec 16, 2026): HIS SPARE ARM KEEPS OUT OF HIS OWN STANDING GLASS on its way to its ready
   * hold and home (./serve.ts `sideOut`; `readyHold` itself is not touched). MEASURED before, on the lead's
   * 37a573629 with B9808 (tests/talk.glassserve.test.ts, rough, night.first with five buys, the dice): the tips
   * of his left middle and ring fingers come down in front of the glass 12.3, 10.1, 1.5 and 8.1 mm from its
   * solid on ticks 2652 to 2655, his spare hand's last four ticks home (the bar is 20).
   *
   * THE GLASS IS READ WHERE IT STANDS: the thing glass.Sal of this draw's world, its own place and its kind's
   * size (src/scenes/table/kinds.ts). Not asked while it is off the table, in a hand, carried by his sip or
   * gone over (SPARE_GLASS.uprightRad): then nothing moves.
   *
   * THE RULE, from this draw's pose alone, nothing kept: the points are his wrist, the fifteen bones of his
   * fingers, his five fingertips and three points along his forearm. A point nearer the solid than `clearM`
   * (beside it, or over its rim by less than that) asks his wrist back, level, ALONG ONE LINE: from the
   * glass's axis toward his own shoulder, by just what brings that point `clearM` from the solid. The wrist
   * goes by the most any point asks (`reachWrist`), his hand's turn in the room kept; asked again `passes`
   * times at the most (his forearm's points do not go by as much as his wrist). The line does not turn with
   * his hand (MEASURED with a push straight out from the axis instead: his hand slid round the glass and his
   * wrist stepped 62.3, 95.6 and 85.3 mm). What a point asks is 0 where it is clear and grows as it comes in
   * from his side of the glass, so the pull comes on and goes with his hand's own way.
   * NOT COVERED, said plainly: a point that comes in from the far side of the glass, or straight down onto its
   * top, is asked across the whole glass at once. No tick of the three nights of the test has that.
   *
   * NUMBER THE KIT AND config/showcase.json DO NOT HOLD (the gap is named in the report), kept here only:
   * `clearM` is the bar of the take-off's own glass rule (./takeoff.ts CLEAR_M, 20 mm) with 2 mm over it, for
   * the way between two ticks.
   */
  const SPARE_GLASS = { clearM: 0.022, uprightRad: 0.25, passes: 3, forearmAt: [0.25, 0.5, 0.75] } as const;
  const GLASS_SOLID = kindOf("glass").size;
  const spareGlassArms = (["L", "R"] as const).map((side) => ({
    side,
    points: bones.filter((b) => new RegExp(`^(?:hand|(?:thumb|index|middle|ring|little)_[123])_${side}$`).test(b.name)),
    tips: bones.filter((b) => new RegExp(`^(?:thumb|index|middle|ring|little)_3_${side}$`).test(b.name)),
  }));
  const _sgP = new THREE.Vector3();
  const _sgEl = new THREE.Vector3();
  const _sgWr = new THREE.Vector3();
  const _sgQ = new THREE.Quaternion();
  const _sgParent = new THREE.Quaternion();
  /** Returns how far it moved his wrist in all (m): 0 where nothing asked. Names nothing in the draw's `order`. */
  const spareGlassClear = (side: "L" | "R", world: unknown, tick: number): number => {
    const arm = reachArms[side === "L" ? 0 : 1]!;
    const set = spareGlassArms[side === "L" ? 0 : 1]!;
    const things = (world as { things?: { list?: readonly Thing[] } } | null | undefined)?.things?.list;
    if (!things || !arm.upper || !arm.fore || !arm.hand?.parent) return 0;
    let glass: Thing | undefined;
    for (const t of things) if (t && t.id === "glass.Sal") { glass = t; break; }
    if (!glass || glass.where !== "table" || glass.heldBy !== null) return 0;
    if (carriedGlassOf(world as GlassHoldWorld, glass, tick) !== null || tiltOf(glass) >= SPARE_GLASS.uprightRad) return 0;
    const gx = glass.p[0], gz = glass.p[2];
    const top = glass.p[1] + GLASS_SOLID[1] / 2, bottom = glass.p[1] - GLASS_SOLID[1] / 2;
    const r = GLASS_SOLID[0] / 2, clear = SPARE_GLASS.clearM;
    root.updateMatrixWorld(true);
    // The one line: from the glass's axis toward his shoulder, level.
    arm.upper.getWorldPosition(_sgP);
    let lx = _sgP.x - gx, lz = _sgP.z - gz;
    const ll = Math.hypot(lx, lz);
    if (ll < 1e-6) return 0;
    lx /= ll; lz /= ll;
    let moved = 0;
    for (let pass = 0; pass < SPARE_GLASS.passes; pass++) {
      if (pass > 0) root.updateMatrixWorld(true);
      let most = 0;
      const ask = (p: THREE.Vector3): void => {
        const off = Math.max(0, p.y - top, bottom - p.y);
        if (off >= clear) return;
        const need = r + Math.sqrt(clear * clear - off * off);
        const dx = p.x - gx, dz = p.z - gz;
        const d2 = dx * dx + dz * dz;
        if (d2 >= need * need) return;
        const along = dx * lx + dz * lz;
        const want = -along + Math.sqrt(along * along + need * need - d2);
        if (want > most) most = want;
      };
      for (const b of set.points) ask(b.getWorldPosition(_sgP));
      for (const t of set.tips) ask(_sgP.set(0, 0.035, 0).applyMatrix4(t.matrixWorld));
      arm.fore.getWorldPosition(_sgEl);
      arm.hand.getWorldPosition(_sgWr);
      for (const at of SPARE_GLASS.forearmAt) ask(_sgP.lerpVectors(_sgEl, _sgWr, at));
      if (most < 1e-4) break;
      arm.hand.getWorldQuaternion(_sgQ);
      _sgWr.x += lx * most;
      _sgWr.z += lz * most;
      reachWrist(arm, _sgWr);
      arm.hand.parent.getWorldQuaternion(_sgParent);
      arm.hand.quaternion.copy(_sgParent.invert()).multiply(_sgQ);
      arm.hand.updateMatrixWorld(true);
      moved += most;
    }
    return moved;
  };
  /**
   * Brings a wrist to `target` with the least change of the arm: the elbow is bent or opened in its own
   * plane until the wrist is as far from the shoulder as the target, then the whole arm is swung about the
   * shoulder. The hand keeps its turn on the forearm; with the wrist already there nothing moves.
   */
  const reachWrist = (arm: { upper: THREE.Object3D | null; fore: THREE.Object3D | null; hand: THREE.Object3D | null }, target: THREE.Vector3): void => {
    const { upper, fore, hand } = arm;
    if (!upper || !fore || !hand || !upper.parent || !fore.parent) return;
    upper.updateWorldMatrix(true, true);
    upper.getWorldPosition(_rSh);
    fore.getWorldPosition(_rEl);
    hand.getWorldPosition(_rWr);
    const l1 = _rSh.distanceTo(_rEl);
    const l2 = _rEl.distanceTo(_rWr);
    if (l1 < 1e-4 || l2 < 1e-4) return;
    const d = Math.min((l1 + l2) * 0.996, Math.max(Math.abs(l1 - l2) + 0.01, _rSh.distanceTo(target)));
    _rA.subVectors(_rSh, _rEl).normalize();
    _rB.subVectors(_rWr, _rEl).normalize();
    _rAxis.crossVectors(_rA, _rB);
    if (_rAxis.lengthSq() > 1e-10) {
      const bendNow = Math.acos(Math.max(-1, Math.min(1, _rA.dot(_rB))));
      const bendWant = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2))));
      _rQ.setFromAxisAngle(_rAxis.normalize(), bendWant - bendNow);
      fore.parent.getWorldQuaternion(_rParent);
      fore.getWorldQuaternion(_rNow);
      fore.quaternion.copy(_rParent.invert()).multiply(_rQ).multiply(_rNow);
      fore.updateWorldMatrix(false, true);
      hand.getWorldPosition(_rWr);
    }
    _rA.subVectors(_rWr, _rSh).normalize();
    _rB.subVectors(target, _rSh).normalize();
    _rQ.setFromUnitVectors(_rA, _rB);
    upper.parent.getWorldQuaternion(_rParent);
    upper.getWorldQuaternion(_rNow);
    upper.quaternion.copy(_rParent.invert()).multiply(_rQ).multiply(_rNow);
    upper.updateWorldMatrix(false, true);
  };
  // B9802: with a purchase on its way over the rail either elbow can go through the table, even
  // when both hands are clear. Swing the elbow on its shoulder-to-wrist circle. Rotate the hand
  // back in the room, keeping the actual finger contacts, wrist path, bone lengths and elbow bend.
  const _carryTurn = new THREE.Quaternion();
  const _carryHand = new THREE.Quaternion();
  const clearCarryElbows = (share: number, carrying: ServePlan["side"]): void => {
    for (let i = 0; i < reachArms.length; i++) {
      const { upper, fore, hand } = reachArms[i]!;
      if (!upper?.parent || !fore || !hand?.parent) continue;
      fore.getWorldPosition(_rEl);
      const height = railY + 0.024;
      // A height test alone alternates between the two sides of the swivel
      // circle as the wrist passes his glass. Stay on the outside throughout
      // the carry. The spare arm only needs its existing clearance.
      const active = i === (carrying === "L" ? 0 : 1);
      if (!active && _rEl.y >= height) continue;
      upper.getWorldPosition(_rSh);
      hand.getWorldPosition(_rWr);
      _rA.subVectors(_rWr, _rSh).normalize();
      _rB.subVectors(_rEl, _rSh);
      const side = i === 0 ? 1 : -1;
      const centre = _rSh.y + _rA.y * _rB.dot(_rA);
      // Height after turning outward by t: centre + a*cos(t) + b*sin(t).
      const a = _rEl.y - centre;
      const b = side * (_rA.z * _rB.x - _rA.x * _rB.z);
      const r = Math.hypot(a, b);
      if (r < 1e-6) continue;
      const summit = Math.atan2(b, a);
      // On the outside keep the elbow within about 19 degrees below
      // horizontal even when the rail is lower. Choose the short arc for
      // the blend on entry, release and interruption, not a full revolution.
      const cos = Math.min(1, Math.max(active ? -0.32 : -1, (height - centre) / r));
      const angle = summit - Math.acos(cos);
      const turn = angle < -Math.PI ? angle + 2 * Math.PI : angle;
      if (!active && turn <= 0) continue;
      hand.getWorldQuaternion(_carryHand);
      _carryTurn.setFromAxisAngle(_rA, side * turn * share);
      upper.parent.getWorldQuaternion(_rParent);
      upper.getWorldQuaternion(_rNow);
      upper.quaternion.copy(_rParent.invert()).multiply(_carryTurn).multiply(_rNow);
      upper.updateWorldMatrix(false, true);
      hand.parent.getWorldQuaternion(_rParent);
      hand.quaternion.copy(_rParent.invert()).multiply(_carryHand);
      hand.updateMatrixWorld(true);
    }
  };
  /** How much of the lift over his money there is on this draw (B2905 (A); `moneyLiftShare`): 1 with money standing in his place. */
  let salMoneyShare = 1;
  const _beforeRelease = new THREE.Quaternion();
  const liftBlendClearance = (onlySide?: "L" | "R", salStacksTopY = 0, restRightWeight = 0, stackShare = 1, withSkin = false, railSink = 0, share = 1): void => {
    root.updateMatrixWorld(true);
    for (const { side, arm, probes, tips, skin } of blendArms) {
      if (!arm || (onlySide && side !== onlySide)) continue;
      if (share < 1) _beforeRelease.copy(arm.quaternion);
      for (let iter = 0; iter < 5; iter++) {
        let maxDip = 0;
        let worstX = 0;
        let worstY = 0;
        let worstZ = 0;
        const checkPoint = (x: number, y: number, z: number, ofSkin = false): void => {
          const r = Math.hypot(x, z);
          if (r > tableRadius) return;
          let top = r <= feltRadius ? feltY : railY;
          // B1000 (1) + B1038 (4): clear Sal's stack/roll piles whenever his right hand is over his money
          // (and not actively pushing/pulling a bet) so his way into rest arcs OVER his piles with zero
          // boundary jump (smooth 100 mm horizontal taper at box edges).
          let stackW = 0;
          if (side === "R" && salStacksTopY > top) {
            const dx = x < -0.45 ? -0.45 - x : x > -0.04 ? x - -0.04 : 0;
            const dz = z < -0.46 ? -0.46 - z : z > -0.12 ? z - -0.12 : 0;
            const edgeDist = Math.hypot(dx, dz);
            if (edgeDist < 0.1) {
              stackW = (1 - smoothstep01(edgeDist / 0.1)) * stackShare * salMoneyShare;
              const stackTop = top + (salStacksTopY - top) * stackW;
              if (stackTop > top) top = stackTop;
            }
          }
          // For Sal's right hand at rest (B1000 (1) + B1038 (4) + B1089 (1)), ease the bone-to-surface margin
          // smoothly to 32 mm (covering ~18 mm skinned finger pad + padded rail crest) so pads clear both the
          // drawn table top and Sal's stacks with 0 ticks > 2 mm and zero step jump at clip boundaries.
          const margin = side === "R" ? 0.002 + 0.03 * Math.max(stackW, restRightWeight) : 0.002;
          // A point of his skin stands SKIN_OVER_M over the top (over the rail less `railSink`); a joint or a fingertip stands its margin over it.
          const dip = ofSkin ? top + SKIN_OVER_M - (r <= feltRadius ? 0 : railSink) - y : top + margin - y;
          if (dip > maxDip) {
            maxDip = dip;
            worstX = x;
            worstY = y;
            worstZ = z;
          }
        };
        for (const p of probes) {
          p.getWorldPosition(_v);
          checkPoint(_v.x, _v.y, _v.z);
        }
        for (const t of tips) {
          _v.set(0, 0.035, 0).applyMatrix4(t.matrixWorld);
          checkPoint(_v.x, _v.y, _v.z);
        }
        if (withSkin) {
          // The height first: a point over the rail's top by its margin is under no top, and most are.
          const lim = railY + SKIN_OVER_M;
          for (const q of skin) {
            let y = 0;
            for (const c of q) y += c.w * (c.e[1]! * c.x + c.e[5]! * c.y + c.e[9]! * c.z + c.e[13]!);
            if (y >= lim) continue;
            let x = 0;
            let z = 0;
            for (const c of q) {
              x += c.w * (c.e[0]! * c.x + c.e[4]! * c.y + c.e[8]! * c.z + c.e[12]!);
              z += c.w * (c.e[2]! * c.x + c.e[6]! * c.y + c.e[10]! * c.z + c.e[14]!);
            }
            checkPoint(x, y, z, true);
          }
        }
        if (maxDip <= 1e-4) break;
        arm.getWorldPosition(_a);
        _b.set(worstX - _a.x, worstY - _a.y, worstZ - _a.z);
        const horiz = Math.hypot(_b.x, _b.z);
        if (horiz < 1e-4) break;
        // Horizontal axis perpendicular to arm->tip vector so positive angle lifts the tip along +Y.
        _v.set(-_b.z / horiz, 0, _b.x / horiz);
        const angle = Math.min(0.35, Math.atan2(maxDip, horiz) * 1.15);
        _about.setFromAxisAngle(_v, angle);
        arm.getWorldQuaternion(_now);
        _want.copy(_about).multiply(_now);
        if (arm.parent) arm.parent.getWorldQuaternion(_parent);
        else _parent.identity();
        arm.quaternion.copy(_parent.invert()).multiply(_want);
        arm.updateMatrixWorld(true);
      }
      // Ease the whole correction, not each iteration (that would apply the share up to five times).
      if (share < 1) {
        arm.quaternion.slerp(_beforeRelease, 1 - share);
        arm.updateMatrixWorld(true);
      }
    }
  };

  const _riseAt = new THREE.Vector3();
  const _riseQ = new THREE.Quaternion();
  const _riseP = new THREE.Quaternion();
  /** The share of REST_RISE_M his left hand has where its wrist stands now: 0 inside the felt's edge, 1 from REST_RISE_RAMP_M outside it. */
  const restRiseShare = (): number => {
    const hand = reachArms[0]!.hand;
    if (!hand) return 0;
    root.updateMatrixWorld(true);
    hand.getWorldPosition(_riseAt);
    return smoothstep01((Math.hypot(_riseAt.x, _riseAt.z) - feltRadius) / REST_RISE_RAMP_M);
  };
  /** Carries his left hand up by `riseM`: one step of the wrist (the arm follows as in `reachWrist`), the hand's turn in the room kept. */
  const riseLeft = (riseM: number): void => {
    const arm = reachArms[0]!;
    if (!arm.hand || !arm.hand.parent || riseM <= 0) return;
    root.updateMatrixWorld(true);
    arm.hand.getWorldPosition(_riseAt);
    arm.hand.getWorldQuaternion(_riseQ);
    _riseAt.y += riseM;
    reachWrist(arm, _riseAt);
    arm.hand.parent.getWorldQuaternion(_riseP);
    arm.hand.quaternion.copy(_riseP.invert()).multiply(_riseQ);
    arm.hand.updateMatrixWorld(true);
  };

  const poseRaw = (name: string, step: number): void => {
    for (let i = 0; i < bones.length; i++) {
      const o = bones[i]!;
      const r = rest[i]!;
      o.position.copy(r.p);
      o.quaternion.copy(r.q);
      o.scale.copy(r.s);
    }
    const clip = clips.get(name);
    if (!clip) return;
    // The two short arm strokes in the ball recoil use most of their
    // distance in their first key. Borrow from the still keys either side,
    // without changing the action clock, its endpoints or the hold.
    if (name === "sal.answer.use.ball.hit.sal.1") {
      if (step === 6) step = 6.31;
      else if (step === 7) step = 6.95;
      else if (step === 8) step = 7.8;
      else if (step === 15) step = 15.46;
      else if (step === 16) step = 15.92;
      else if (step === 17) step = 16.76;
    }
    // The two knocks before he pays are squeezed to the game's call window.
    // On the way from the second knock to the grab he draws keys 16, 18, 20.
    // Split the palm turn over the latter two instead of snapping into the claw.
    if (name === "sal.action.call.2" && step === 18) step = 17;
    // On the first toss he turns the whole palm in the last step before the
    // cut. Start that turn one step earlier. Keep both the grab and release
    // keys and the last pose a following action blends from.
    if (name === "sal.action.raise.3" && step === 12) step = 12.4;
    const safeStep = Number.isFinite(step) ? Math.min(Math.max(step, 0), clip.steps - 1) : 0;
    const lo = Math.floor(safeStep);
    const frac = safeStep - lo;
    if (frac <= 1e-6 || lo >= clip.steps - 1) {
      const time = (lo + 0.25) / clock.puppetStepHz;
      for (const t of clip.tracks) {
        const at = keyAt(t.times, time);
        if (t.to === "quaternion") t.node.quaternion.fromArray(t.values as number[], at * 4);
        else t.node[t.to].fromArray(t.values as number[], at * 3);
      }
    } else {
      const time0 = (lo + 0.25) / clock.puppetStepHz;
      const time1 = (lo + 1 + 0.25) / clock.puppetStepHz;
      const q0 = new THREE.Quaternion();
      const q1 = new THREE.Quaternion();
      const v0 = new THREE.Vector3();
      const v1 = new THREE.Vector3();
      for (const t of clip.tracks) {
        const at0 = keyAt(t.times, time0);
        const at1 = keyAt(t.times, time1);
        if (t.to === "quaternion") {
          q0.fromArray(t.values as number[], at0 * 4);
          q1.fromArray(t.values as number[], at1 * 4);
          t.node.quaternion.copy(q0).slerp(q1, frac);
        } else {
          v0.fromArray(t.values as number[], at0 * 3);
          v1.fromArray(t.values as number[], at1 * 3);
          t.node[t.to].copy(v0).lerp(v1, frac);
        }
      }
    }
  };

  // The slide back (./slideback.ts): his arm that does not slide rests as his idle has it, from the collarbone
  // down. Read once here from the idle's first step, and every bone set back to its rest; each draw lays them all again.
  const slideRest: Record<"L" | "R", { bones: THREE.Object3D[]; q: THREE.Quaternion[] }> = { L: { bones: [], q: [] }, R: { bones: [], q: [] } };
  if (clips.has(SLIDE_REST_CLIP)) {
    poseRaw(SLIDE_REST_CLIP, 0);
    for (const side of ["L", "R"] as const) {
      slideCollar[side]?.traverse((o) => {
        slideRest[side].bones.push(o);
        slideRest[side].q.push(o.quaternion.clone());
      });
    }
    for (let i = 0; i < bones.length; i++) {
      const o = bones[i]!;
      const r = rest[i]!;
      o.position.copy(r.p);
      o.quaternion.copy(r.q);
      o.scale.copy(r.s);
    }
  }

  let disposed = false;

  const poseBase = (name: string, step: number): void => {
    poseRaw(name, step);
    wristGuard.apply();
  };
  const headFit = makeHeadFit(root, body, head, clips, poseBase, c);
  for (let i = 0; i < bones.length; i++) {
    const o = bones[i]!;
    const r = rest[i]!;
    o.position.copy(r.p);
    o.quaternion.copy(r.q);
    o.scale.copy(r.s);
  }
  root.updateMatrixWorld(true);

  // B1000 (1): In approved V1, Sal's right hand rests on the padded leather rail behind his money stacks
  // (stacks occupy z >= -0.362 m; baked idle-at-the-table.1..5 park sal_hold_R at [-0.217, 0.794, -0.487]
  // with pads reaching z = -0.336 m into stack 0 / roll). A gentle local-bone pull-back on upper_arm_R
  // and forearm_R keeps his natural resting palm pose intact while moving his right hand cleanly onto the
  // padded leather rail behind all stacks (with smooth 6-step ease-out/in at the start/end of non-idle clips).
  const restUpperArmR = options.body.getObjectByName("upper_arm_R") ?? null;
  const restForearmR = options.body.getObjectByName("forearm_R") ?? null;
  const restHandR = options.body.getObjectByName("hand_R") ?? null;
  const restUpperArmL = options.body.getObjectByName("upper_arm_L") ?? null;
  const restForearmL = options.body.getObjectByName("forearm_L") ?? null;
  const REST_UPPER_DELTA_R = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.35, 0.12, 0));
  const REST_FORE_DELTA_R = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.25, 0, 0));
  const REST_ID_Q = new THREE.Quaternion();
  // Capture the raw idle-at-the-table.1@0 upper_arm_R quaternion so non-idle clips only pull back onto the
  // rail when their start/end pose actually rests at home (e.g. not deck-holding deal clips).
  const idleRawUpperR = new THREE.Quaternion();
  const sip2RawUpperL33 = new THREE.Quaternion();
  const sip2RawForeL33 = new THREE.Quaternion();
  const sip2RawUpperL52 = new THREE.Quaternion();
  const sip2RawForeL52 = new THREE.Quaternion();
  let hasSip2L = false;
  if (restUpperArmR && clips.has(HOME_PERFORMANCE)) {
    poseRaw(HOME_PERFORMANCE, 0);
    idleRawUpperR.copy(restUpperArmR.quaternion);
    if (restUpperArmL && restForearmL && clips.has("sal.action.sip.2")) {
      poseRaw("sal.action.sip.2", 33);
      sip2RawUpperL33.copy(restUpperArmL.quaternion);
      sip2RawForeL33.copy(restForearmL.quaternion);
      poseRaw("sal.action.sip.2", 52);
      sip2RawUpperL52.copy(restUpperArmL.quaternion);
      sip2RawForeL52.copy(restForearmL.quaternion);
      hasSip2L = true;
    }
    for (let i = 0; i < bones.length; i++) {
      const o = bones[i]!;
      const r = rest[i]!;
      o.position.copy(r.p);
      o.quaternion.copy(r.q);
      o.scale.copy(r.s);
    }
    root.updateMatrixWorld(true);
  }
  const restRightWeightAt = (name: string, step: number): number => {
    if (name.includes(".idle-at-the-table.")) {
      if (name === "sal.action.idle-at-the-table.2") {
        if (step === 0 || step >= 56) return 1;
        if (step === 1 || step === 55) return 0.5;
        return 0;
      }
      return 1;
    }
    const clip = clips.get(name);
    if (!clip || clip.steps < 12) return 0;
    if (name.includes(".sip.")) {
      // Sip clips leave rest at step 0 and return at clip.steps-1; ease across the first/last 3 steps
      // so cigar take/return (steps 12..14 / 45..59) are untouched and R-hand hold speed stays <= 60 mm/tick.
      if (step < 3) return 1 - smoothstep01(step / 3);
      const fromEnd = clip.steps - 1 - step;
      if (fromEnd < 3) return 1 - smoothstep01(fromEnd / 3);
      return 0;
    }
    const ease = Math.min(10, Math.floor(clip.steps / 3));
    if (step < ease) return 1 - smoothstep01(step / ease);
    const fromEnd = clip.steps - 1 - step;
    if (fromEnd < ease) return 1 - smoothstep01(fromEnd / ease);
    return 0;
  };
  const restRightHandOnRail = (name: string, step: number): void => {
    if (!restUpperArmR || !restForearmR) return;
    let w = restRightWeightAt(name, step);
    if (w <= 0) return;
    if (!name.includes(".idle-at-the-table.") && !name.includes(".sip.")) {
      const dot = Math.abs(restUpperArmR.quaternion.dot(idleRawUpperR));
      if (dot < 0.96) return;
      w *= smoothstep01((dot - 0.96) / 0.035);
      if (w <= 0) return;
    }
    _q0.copy(REST_ID_Q).slerp(REST_UPPER_DELTA_R, w);
    restUpperArmR.quaternion.multiply(_q0);
    _q0.copy(REST_ID_Q).slerp(REST_FORE_DELTA_R, w);
    restForearmR.quaternion.multiply(_q0);
    wristGuard.apply();
  };

  // B1813 (3): Pre-sample `sal.action.sip.1` right-arm (`upper_arm_R`, `forearm_R`, `hand_R`) across
  // reach (steps 0..12) and return (steps 46..62) and re-parameterize each span by uniform `holds.R`
  // arc length. This spreads the baked clip's uneven velocity (step 1 = 59.2 mm, step 12 = 0 mm,
  // steps 59..62 < 18 mm) evenly across all 12 reach steps and 16 return steps so right-hand hold
  // speed stays <= 55 mm/tick even when `shoulderLook` unwinds from Vince, while leaving step 0,
  // cigar take/return (steps 12..46), and step 62 unchanged.
  type ArmRQuats = { u: THREE.Quaternion; f: THREE.Quaternion; h: THREE.Quaternion };
  const sip1ReachR: ArmRQuats[] = [];
  const sip1ReturnR: ArmRQuats[] = [];
  const buildSip1UniformR = (startStep: number, endStep: number, out: ArmRQuats[]): void => {
    const clip = clips.get("sal.action.sip.1");
    if (!clip || clip.steps <= endStep || !restUpperArmR || !restForearmR || !restHandR) return;
    const n = endStep - startStep;
    const rawQ: ArmRQuats[] = [];
    const pos: THREE.Vector3[] = [];
    for (let i = 0; i <= n; i++) {
      const s = startStep + i;
      poseRaw("sal.action.sip.1", s);
      wristGuard.apply();
      headFit.apply("sal.action.sip.1", s);
      restRightHandOnRail("sal.action.sip.1", s);
      root.updateMatrixWorld(true);
      rawQ.push({
        u: restUpperArmR.quaternion.clone(),
        f: restForearmR.quaternion.clone(),
        h: restHandR.quaternion.clone(),
      });
      const p = new THREE.Vector3();
      body.holds.R.getWorldPosition(p);
      pos.push(p);
    }
    const cum: number[] = [0];
    for (let i = 1; i <= n; i++) {
      cum.push(cum[i - 1]! + pos[i]!.distanceTo(pos[i - 1]!));
    }
    const total = cum[n]!;
    if (total <= 1e-6) return;
    for (let i = 0; i <= n; i++) {
      const target = (i / n) * total;
      let j = 0;
      while (j < n - 1 && cum[j + 1]! < target) j++;
      const seg = cum[j + 1]! - cum[j]!;
      const t = seg > 1e-9 ? Math.max(0, Math.min(1, (target - cum[j]!) / seg)) : 0;
      out.push({
        u: rawQ[j]!.u.clone().slerp(rawQ[j + 1]!.u, t),
        f: rawQ[j]!.f.clone().slerp(rawQ[j + 1]!.f, t),
        h: rawQ[j]!.h.clone().slerp(rawQ[j + 1]!.h, t),
      });
    }
  };
  let sip1UniformReady = false;
  const ensureSip1UniformR = (): void => {
    if (sip1UniformReady) return;
    sip1UniformReady = true;
    if (!clips.has("sal.action.sip.1")) return;
    const saved = bones.map((b) => ({ p: b.position.clone(), q: b.quaternion.clone(), s: b.scale.clone() }));
    buildSip1UniformR(0, 12, sip1ReachR);
    buildSip1UniformR(46, 62, sip1ReturnR);
    for (let i = 0; i < bones.length; i++) {
      const o = bones[i]!;
      const r = saved[i]!;
      o.position.copy(r.p);
      o.quaternion.copy(r.q);
      o.scale.copy(r.s);
    }
    root.updateMatrixWorld(true);
  };

  // Joiner gate (scene.sal.wrist.test.ts): in sal.action.sip.3 (stretched to 58 steps in aec69cdb),
  // hand_R (holding the cigar) crosses hand_L around steps 17..22 and 35..41 as the left arm raises and
  // lowers the glass. Gently rolling upper_arm_R outward (-X, away from hand_L) during those two windows
  // keeps 0 right-hand vertices inside left-hand mesh without moving grab/back or cigar take/return (out=13, back=45).
  const SIP3_CLEAR_R = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0.45, 0));
  const clearSip3HandCross = (name: string, step: number): void => {
    if (!restUpperArmR) return;
    if (name === "sal.action.sip.1" && restForearmR && restHandR) {
      ensureSip1UniformR();
      if (step >= 1 && step <= 11 && sip1ReachR.length === 13) {
        const q = sip1ReachR[step]!;
        restUpperArmR.quaternion.copy(q.u);
        restForearmR.quaternion.copy(q.f);
        restHandR.quaternion.copy(q.h);
        wristGuard.apply();
        return;
      }
      if (step >= 47 && step <= 61 && sip1ReturnR.length === 17) {
        const q = sip1ReturnR[step - 46]!;
        restUpperArmR.quaternion.copy(q.u);
        restForearmR.quaternion.copy(q.f);
        restHandR.quaternion.copy(q.h);
        wristGuard.apply();
        return;
      }
      return;
    }
    if (name === "sal.action.sip.2" && hasSip2L && restUpperArmL && restForearmL) {
      if (step === 34) {
        // Soften sip.2 step 33->34 L-hand hold speed from 60.3 mm to <= 58.5 mm (B798 <= 60 mm/tick).
        restUpperArmL.quaternion.slerp(sip2RawUpperL33, 0.03);
        restForearmL.quaternion.slerp(sip2RawForeL33, 0.03);
        wristGuard.apply();
        return;
      }
      if (step === 53) {
        // Soften sip.2 step 52->53 L-hand hold speed from 60.9 mm to <= 59.5 mm (B798 <= 60 mm/tick).
        restUpperArmL.quaternion.slerp(sip2RawUpperL52, 0.03);
        restForearmL.quaternion.slerp(sip2RawForeL52, 0.03);
        wristGuard.apply();
        return;
      }
    }
    if (name !== "sal.action.sip.3") return;
    if (step === 1) {
      // Soften sip.3 step 0->1 R-hand hold speed from 60.4 mm to <= 59 mm (B798 <= 60 mm/tick).
      restUpperArmR.quaternion.slerp(idleRawUpperR, 0.04);
      wristGuard.apply();
      return;
    }
    let w = 0;
    if (step >= 14 && step <= 27) {
      w = step < 18 ? smoothstep01((step - 14) / 4) : step <= 20 ? 1 : 1 - smoothstep01((step - 20) / 7);
    } else if (step >= 30 && step <= 44) {
      w = step < 37 ? smoothstep01((step - 30) / 7) : step <= 39 ? 1 : 1 - smoothstep01((step - 39) / 5);
    }
    if (w <= 0) return;
    _q0.copy(REST_ID_Q).slerp(SIP3_CLEAR_R, w);
    restUpperArmR.quaternion.multiply(_q0);
    wristGuard.apply();
  };

  let applySipGrip: ((name: string, step: number) => void) | null = null;
  const pose = (name: string, step: number): void => {
    if (disposed) return;
    poseRaw(name, step);
    wristGuard.apply();
    headFit.apply(name, step);
    restRightHandOnRail(name, step);
    clearSip3HandCross(name, step);
    applySipGrip?.(name, step);
    wristGuard.apply();
    liftBlendClearance(undefined, 0, restRightWeightAt(name, step));
  };
  const sipRig = makeSipRig(root, body, head, clips, pose, k);
  applySipGrip = (name, step) => sipRig.applySipGrip(name, step);

  // The deck in his left hand while he deals (./dealride.ts; the lead's B8572, B8585): his left arm of every step
  // of a deal's clip as `pose` has it, the very posing the table bakes its track from, in his own frame. Read
  // once a clip, before a draw poses anything; his seated pose is laid back after it as the table's bake does.
  interface DealRideKeys { hold: THREE.Vector3[]; turn: THREE.Quaternion[]; upper: THREE.Quaternion[]; fore: THREE.Quaternion[]; still: number }
  const dealRideKeys = new Map<string, DealRideKeys | null>();
  const dealRideOf = (name: string): DealRideKeys | null => {
    const had = dealRideKeys.get(name);
    if (had !== undefined) return had;
    const arm = reachArms[0]!;
    const clip = clips.get(name);
    const win = dealRideWindow(name);
    if (!clip || !win || !arm.upper || !arm.fore || !arm.hand || win.to > clip.steps - 1) {
      dealRideKeys.set(name, null);
      return null;
    }
    const keys: DealRideKeys = { hold: [], turn: [], upper: [], fore: [], still: win.from };
    for (let st = 0; st <= Math.min(clip.steps - 1, win.to + DEAL_RIDE_OUT_STEPS); st++) {
      pose(name, st);
      root.updateMatrixWorld(true);
      keys.hold.push(root.worldToLocal(body.holds.L.getWorldPosition(new THREE.Vector3())));
      keys.turn.push(root.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(arm.hand.getWorldQuaternion(new THREE.Quaternion())));
      keys.upper.push(arm.upper.quaternion.clone());
      keys.fore.push(arm.fore.quaternion.clone());
    }
    // The last step his hold waits at the pick's place: the deck lies still under his hand to it.
    while (keys.still + 1 < win.to && keys.hold[keys.still + 1]!.distanceTo(keys.hold[win.from]!) < 0.0005) keys.still++;
    if (clips.has(HOME_PERFORMANCE)) pose(HOME_PERFORMANCE, 0);
    root.updateMatrixWorld(true);
    dealRideKeys.set(name, keys);
    return keys;
  };
  const _drHold = new THREE.Vector3(), _drWrist = new THREE.Vector3(), _drA = new THREE.Vector3(), _drB = new THREE.Vector3();
  const _drWas = new THREE.Quaternion(), _drWant = new THREE.Quaternion(), _drStep = new THREE.Quaternion(), _drPart = new THREE.Quaternion();
  /**
   * Where his left hold and hand stood before the deal, in his own frame: read in a draw's mix, used by the same
   * draw. The hold is kept from his chest's place (`dealFromChest`), both before the turn and the rise laid on
   * his chest on top; `chestYawOn` and `chestRiseOn` are what this draw laid on it.
   */
  const dealFromHold = new THREE.Vector3(), dealFromTurn = new THREE.Quaternion(), dealFromChest = new THREE.Vector3();
  let chestYawOn = 0;
  let chestRiseOn = 0;
  const _drQU = new THREE.Quaternion(), _drQF = new THREE.Quaternion(), _drQH = new THREE.Quaternion();
  const _drNU = new THREE.Quaternion(), _drNF = new THREE.Quaternion(), _drNH = new THREE.Quaternion(), _drNC = new THREE.Quaternion();
  /** His left arm's own turns where it stood before the deal (`readDealFrom`). */
  const dealFromQU = new THREE.Quaternion(), dealFromQF = new THREE.Quaternion(), dealFromQH = new THREE.Quaternion();
  const _drC = new THREE.Vector3(), _drTryHold = new THREE.Vector3(), _drTryWrist = new THREE.Vector3();
  const _dcS = new THREE.Vector3(), _dcC = new THREE.Vector3(), _dcE = new THREE.Vector3(), _dcW = new THREE.Vector3(), _dcT = new THREE.Vector3();
  const _dcQ = new THREE.Quaternion(), _dcParent = new THREE.Quaternion(), _dcNow = new THREE.Quaternion();
  /** His left collar bone as this draw posed it, before the deal's hand turned it (`dealCollar`). */
  const dealCollarWas = new THREE.Quaternion();
  /**
   * His left collar bone for the deck (./dealride.ts, `dealCollarTurn`): from where this draw posed it
   * (`dealCollarWas`) it turns toward `wrist`, the place his wrist is wanted at, by the least that brings it into
   * his arm's reach. Where his arm reaches it as he stands, the collar bone stays as posed.
   */
  const dealCollar = (wrist: THREE.Vector3): void => {
    const { upper, fore, hand } = reachArms[0]!;
    const collar = upper?.parent;
    if (!upper || !fore || !hand || !collar || !collar.parent) return;
    collar.quaternion.copy(dealCollarWas);
    collar.updateWorldMatrix(true, true);
    upper.getWorldPosition(_dcS);
    fore.getWorldPosition(_dcE);
    hand.getWorldPosition(_dcW);
    collar.getWorldPosition(_dcC);
    // As `reachWrist` has it: his arm goes no straighter than 0.996 of its length.
    const reach = (_dcS.distanceTo(_dcE) + _dcE.distanceTo(_dcW)) * 0.996 - 1e-5;
    _dcS.sub(_dcC);
    _dcT.subVectors(wrist, _dcC);
    const collarM = _dcS.length();
    const farM = _dcT.length();
    if (collarM < 1e-6 || farM < 1e-6) return;
    const between = Math.acos(Math.max(-1, Math.min(1, _dcS.dot(_dcT) / (collarM * farM))));
    const turn = dealCollarTurn(collarM, farM, between, reach);
    if (!(turn > 0)) return;
    _dcE.crossVectors(_dcS, _dcT);
    if (_dcE.lengthSq() < 1e-14) return;
    _dcQ.setFromAxisAngle(_dcE.normalize(), turn);
    collar.parent.getWorldQuaternion(_dcParent);
    collar.getWorldQuaternion(_dcNow);
    collar.quaternion.copy(_dcParent.invert()).multiply(_dcQ).multiply(_dcNow);
    collar.updateWorldMatrix(false, true);
  };
  /** Reads his left hold and his left hand's turn as he is posed now, in his own frame. */
  const readDealFrom = (): void => {
    const hand = reachArms[0]!.hand;
    if (!hand) return;
    root.updateMatrixWorld(true);
    // His chest is turned and raised on top after this read (`yawOnTop`, `riseOnTop`) and his arm goes with it:
    // his hold is kept from his chest's own place, so `dealFromAt` can lay the same turn and rise on it.
    root.worldToLocal(chest.getWorldPosition(dealFromChest));
    root.worldToLocal(body.holds.L.getWorldPosition(dealFromHold)).sub(dealFromChest);
    root.getWorldQuaternion(dealFromTurn).invert().multiply(hand.getWorldQuaternion(_drWas));
    const arm = reachArms[0]!;
    if (arm.upper) dealFromQU.copy(arm.upper.quaternion);
    if (arm.fore) dealFromQF.copy(arm.fore.quaternion);
    dealFromQH.copy(hand.quaternion);
  };
  /**
   * His left arm on the deal's EMPTY reach, before the lift (./dealride.ts, `dealReachShare`): his hold goes
   * `gone` of the one straight way from where it stood before the deal (`dealFromHold`) to the pick's place,
   * his hand's turn the same. No card is in his hand on these steps and the deck lies still.
   */
  const reachDealHand = (keys: DealRideKeys, gone: number): void => {
    const arm = reachArms[0]!;
    const hand = arm.hand;
    if (!arm.upper || !arm.fore || !hand || !hand.parent) return;
    root.updateMatrixWorld(true);
    body.holds.L.getWorldPosition(_drHold);
    hand.getWorldPosition(_drWrist);
    hand.getWorldQuaternion(_drWas);
    _drA.subVectors(_drHold, _drWrist).applyQuaternion(_drWant.copy(_drWas).invert());
    // Where it stood as he was drawn: about his chest's place by the turn laid on his chest, up by its rise.
    _drPart.setFromAxisAngle(UP, chestYawOn);
    _drHold.copy(dealFromHold).applyQuaternion(_drPart).add(dealFromChest).addScaledVector(UP, chestRiseOn).lerp(keys.hold[keys.still]!, gone);
    root.localToWorld(_drHold);
    root.getWorldQuaternion(_drWant).multiply(_drStep.copy(_drPart).multiply(dealFromTurn).slerp(keys.turn[keys.still]!, gone));
    _drWrist.copy(_drHold).sub(_drA.applyQuaternion(_drWant));
    dealCollar(_drWrist);
    reachWrist(arm, _drWrist);
    hand.quaternion.copy(hand.parent.getWorldQuaternion(_drStep).invert()).multiply(_drWant);
    root.updateMatrixWorld(true);
  };
  /** `share` of the turn from `a` to `b`, as a turn to lay on a bone that stands at `a`. */
  const partTurn = (a: THREE.Quaternion, b: THREE.Quaternion, share: number): THREE.Quaternion => {
    _drStep.copy(a).invert().multiply(b);
    return _drPart.identity().slerp(_drStep, share);
  };
  /**
   * His left arm while the deck rides his hold (./dealride.ts): his hold is brought `held` of the way from where
   * this draw has it to the track's line, which is `share` of the straight way from this step's place to the next
   * step's (the table's line for the cards); his hand's turn the same; his arm's two turns go `share` of the way
   * to the next step's first, so his elbow goes with his hand. Nothing else of him is turned.
   */
  const rideDealHand = (keys: DealRideKeys, step: number, share: number, held: number): void => {
    const arm = reachArms[0]!;
    const { upper, fore, hand } = arm;
    if (!upper || !fore || !hand || !hand.parent || step < 0 || step >= keys.hold.length) return;
    const next = Math.min(keys.hold.length - 1, step + 1);
    root.updateMatrixWorld(true);
    body.holds.L.getWorldPosition(_drHold);
    hand.getWorldPosition(_drWrist);
    hand.getWorldQuaternion(_drWas);
    // His hold in his hand, in the hand's own frame: it turns with the hand.
    _drA.subVectors(_drHold, _drWrist).applyQuaternion(_drWant.copy(_drWas).invert());
    // The hold's place on the line and his hand's turn on its way, in the room.
    _drB.copy(keys.hold[step]!).lerp(keys.hold[next]!, share);
    root.localToWorld(_drB);
    _drHold.lerp(_drB, held);
    root.getWorldQuaternion(_drWant).multiply(_drStep.copy(keys.turn[step]!).slerp(keys.turn[next]!, share));
    _drWant.copy(_drPart.copy(_drWas).slerp(_drWant, held));
    // His wrist where the hold in the turned hand is on the line.
    _drWrist.copy(_drHold).sub(_drA.applyQuaternion(_drWant));
    if (share > 0) {
      upper.quaternion.multiply(partTurn(keys.upper[step]!, keys.upper[next]!, share));
      fore.quaternion.multiply(partTurn(keys.fore[step]!, keys.fore[next]!, share));
    }
    dealCollar(_drWrist);
    reachWrist(arm, _drWrist);
    hand.quaternion.copy(hand.parent.getWorldQuaternion(_drStep).invert()).multiply(_drWant);
    root.updateMatrixWorld(true);
  };

  // The file deals to several seats in one round. The game calls one seat at
  // a time. Keep the file's fingers, elbow planes and actual release for that
  // seat, not the long detour to the seat the file happened to deal to first.
  // These anchors are immutable, in the man's frame, sampled by the very same
  // pose() the table bakes. pose() itself must stay the unretimed source.
  const drawAnchor = (side: 0 | 1) => {
    const arm = reachArms[side]!;
    const at = root.worldToLocal(arm.hand!.getWorldPosition(new THREE.Vector3()));
    const hold = root.worldToLocal(body.holds[side ? "R" : "L"].getWorldPosition(new THREE.Vector3()));
    const turn = root.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(arm.hand!.getWorldQuaternion(new THREE.Quaternion()));
    return { at, hold, turn, upper: arm.upper!.quaternion.clone(), fore: arm.fore!.quaternion.clone() };
  };
  const makeStroke = ({ route }: DrawStroke) => {
    pose(route.name, 0);
    const home = [drawAnchor(0), drawAnchor(1)] as const;
    pose(route.name, DRAW_PICK);
    const left = drawAnchor(0);
    pose(route.name, route.leaf);
    const right = drawAnchor(1);
    const packet = new THREE.Vector3(...drawPacket(left.hold.toArray(), right.hold.toArray()));
    return { home, left, right, packet };
  };
  const drawAnchors = new Map<string, ReturnType<typeof makeStroke>>();
  const target = new THREE.Vector3(), packetOffset = new THREE.Vector3();
  const turn = new THREE.Quaternion(), parentTurn = new THREE.Quaternion();
  const poseStroke = (p: Now, stroke: DrawStroke): void => {
    if (reachArms.some((a) => !a.hand?.parent || !a.upper || !a.fore)) return pose(p.name, p.step);
    const { route, beat } = stroke;
    let keys = drawAnchors.get(route.seat);
    if (!keys) drawAnchors.set(route.seat, keys = makeStroke(stroke));
    pose(p.name, p.step);
    for (const side of [0, 1] as const) {
      const arm = reachArms[side]!, hand = arm.hand!;
      const a = keys.home[side], b = side ? keys.right : keys.left;
      const inReach = Math.min(1, beat / (side ? DRAW_UP : DRAW_PICK));
      const lift = Math.min(1, Math.max(0, (beat - DRAW_PICK) / (DRAW_UP - DRAW_PICK)));
      const onPacket = side ? 1 - throwShare(stroke) : lift;
      arm.upper!.quaternion.copy(a.upper).slerp(b.upper, inReach);
      arm.fore!.quaternion.copy(a.fore).slerp(b.fore, inReach);
      // The palms straddle the packet. Both offsets vanish at the recorded
      // pickup / release, so neither a cut nor a cold seek can move a key.
      packetOffset.subVectors(keys.packet, b.hold);
      packetOffset.y += side ? 0.01 : -0.01;
      target.copy(b.at).addScaledVector(packetOffset, onPacket).lerp(a.at, 1 - inReach);
      reachWrist(arm, root.localToWorld(target));
      turn.copy(a.turn).slerp(b.turn, inReach);
      turn.premultiply(root.getWorldQuaternion(parentTurn));
      hand.quaternion.copy(hand.parent!.getWorldQuaternion(parentTurn).invert()).multiply(turn);
    }
    wristGuard.apply();
    liftBlendClearance();
  };
  const sameStroke = (a: DrawStroke | undefined, b: DrawStroke | undefined): boolean =>
    a?.route === b?.route && a?.beat === b?.beat;

  // B1197 (1): lazy cumulative arc length of `holds.L` across each sip clip so paced cut-sip carries
  // move at constant speed (<= 60 mm/tick) instead of spiking where the raw clip moves fastest.
  const sipArcCache = new Map<string, number[]>();
  const sipArcOf = (name: string, worldForSip: Parameters<typeof sipRig.apply>[0]): number[] | null => {
    const cached = sipArcCache.get(name);
    if (cached) return cached;
    const clip = clips.get(name);
    if (!clip || clip.steps < 2) return null;
    const arc = new Array<number>(clip.steps);
    const p = new THREE.Vector3();
    const prevP = new THREE.Vector3();
    const q = new THREE.Quaternion();
    const prevQ = new THREE.Quaternion();
    arc[0] = 0;
    for (let i = 0; i < clip.steps; i++) {
      pose(name, i);
      root.updateMatrixWorld(true);
      sipRig.apply(worldForSip, { name, step: i, as: "PLAYS" });
      root.updateMatrixWorld(true);
      body.holds.L.getWorldPosition(p);
      body.holds.L.getWorldQuaternion(q);
      if (i > 0) arc[i] = arc[i - 1]! + p.distanceTo(prevP) + q.angleTo(prevQ) * 0.08;
      prevP.copy(p);
      prevQ.copy(q);
    }
    sipArcCache.set(name, arc);
    return arc;
  };
  const arcStepBetween = (
    name: string,
    fromStep: number,
    endStep: number,
    frac: number,
    worldForSip: Parameters<typeof sipRig.apply>[0],
  ): number => {
    if (frac <= 0) return fromStep;
    if (frac >= 1) return endStep;
    const arc = sipArcOf(name, worldForSip);
    if (!arc) return fromStep + frac * (endStep - fromStep);
    const lo = Math.max(0, Math.min(arc.length - 1, Math.min(fromStep, endStep)));
    const hi = Math.max(0, Math.min(arc.length - 1, Math.max(fromStep, endStep)));
    const aFrom = arc[Math.max(0, Math.min(arc.length - 1, fromStep))]!;
    const aEnd = arc[Math.max(0, Math.min(arc.length - 1, endStep))]!;
    if (Math.abs(aEnd - aFrom) < 1e-5) return fromStep + frac * (endStep - fromStep);
    const target = aFrom + frac * (aEnd - aFrom);
    for (let i = lo; i < hi; i++) {
      const a0 = arc[i]!;
      const a1 = arc[i + 1]!;
      if (target >= a0 - 1e-9 && target <= a1 + 1e-9) {
        const span = a1 - a0;
        return span > 1e-7 ? i + Math.max(0, Math.min(1, (target - a0) / span)) : i;
      }
    }
    return endStep;
  };

  // `of`: his slice, for the tell's word (played.ts, rule 3b): a puff begun while it showed was the tell's own.
  const beforeNowAt = (b: { action: string; variant: number; since: number; line: string | null; lineSince: number; span?: number }, atTick: number, of: TellSlice): Now => {
    if (b.action === "idle" || !Number.isFinite(atTick) || !Number.isFinite(b.since)) return { name: HOME_PERFORMANCE, step: 0, as: "HOLD" };
    const prevName =
      actFor({ action: b.action, actionSince: b.since, lineId: b.line, lineSince: b.lineSince, lastLineId: b.line }, k, names) ??
      tellFor(of, b.action, b.since, names) ??
      playedFor(b.action, b.variant, names).name;
    if (prevName === null) return { name: HOME_PERFORMANCE, step: 0, as: "HOLD" };
    const clip = clips.get(prevName);
    const maxStep = clip ? Math.max(0, clip.steps - 1) : 0;
    // A squeezed performance (played.ts) ran its steps faster than k: the step it was left in is read as it
    // was drawn, from the ticks it ran (it ended a step after `atTick`, where the next one began). One that
    // was cut before its end had the game's whole window to run in (handsteps.ts: 0.9 s less 2 ticks), and
    // the state keeps no end for it: that window is taken.
    // B5516 (3): an entry that holds the ticks its action was given (`span`, written by the puppet at the start
    // after it) is read at the pace it was drawn at, cut or ended: an ended top up of 24 ticks stood at its
    // step 21 and was read back at step 9 by the rule above (tests/scene.sal.ended-pace). An entry without it
    // (a slice made by hand, an old take) is read by the rule above.
    const given = b.span !== undefined && Number.isFinite(b.span) && b.span > 0 ? b.span : Math.max(atTick + k - b.since, Math.round(0.9 * clock.tickHz) - 2);
    const kEff = stepTicksOf(prevName, given, k);
    return playingPose(prevName, Math.floor((Math.floor((atTick - b.since) / k) * k) / kEff), b.action, b.variant, maxStep);
  };

  const smoothstep01 = (u: number): number => {
    if (!Number.isFinite(u)) return 0;
    const t = Math.max(0, Math.min(1, u));
    const s3 = t * t * (3 - 2 * t);
    const s5 = t * t * t * (t * (t * 6 - 15) + 10);
    return 0.7 * s3 + 0.3 * s5;
  };

  const posesMatch = (a: Now, b: Now): boolean => {
    if (!sameStroke(a.stroke, b.stroke)) return false;
    if (a.name === b.name && a.step === b.step) return true;
    if (Math.abs(restRightWeightAt(a.name, a.step) - restRightWeightAt(b.name, b.step)) > 1e-3) return false;
    poseRaw(a.name, a.step);
    for (let i = 0; i < bones.length; i++) {
      const o = bones[i]!;
      fromPos[i]!.copy(o.position);
      fromQuat[i]!.copy(o.quaternion);
      fromScale[i]!.copy(o.scale);
    }
    poseRaw(b.name, b.step);
    for (let i = 0; i < bones.length; i++) {
      const o = bones[i]!;
      if (o.position.distanceToSquared(fromPos[i]!) > 1e-8) return false;
      if (1 - Math.abs(o.quaternion.dot(fromQuat[i]!)) > 1e-7) return false;
    }
    return true;
  };

  /** A turn about the man's own up, laid on where the bone stands now (as applyBody lays the head's). */
  // The chest as the action left it and as the live face has it, kept while the left hand's calls read the face of his body's last step (B2270 (2)).
  const _chestPoseQ = new THREE.Quaternion();
  const _chestPoseP = new THREE.Vector3();
  const _chestLiveQ = new THREE.Quaternion();
  const _chestLiveP = new THREE.Vector3();
  const yawOnTop = (bone: THREE.Object3D, yaw: number): void => {
    root.getWorldQuaternion(_man);
    _back.copy(_man).invert();
    _about.setFromAxisAngle(UP, yaw);
    bone.getWorldQuaternion(_now);
    _want.copy(_man).multiply(_about).multiply(_back).multiply(_now);
    if (bone.parent) bone.parent.getWorldQuaternion(_parent);
    else _parent.identity();
    bone.quaternion.copy(_parent.invert()).multiply(_want);
  };
  /** The bone moves along the man's own up by `m` metres. */
  const riseOnTop = (bone: THREE.Object3D, m: number): void => {
    root.getWorldQuaternion(_man);
    _v.copy(UP).applyQuaternion(_man);
    if (bone.parent) {
      bone.parent.getWorldQuaternion(_parent);
      _v.applyQuaternion(_parent.invert());
      bone.parent.getWorldScale(_a);
      _v.divide(_a);
    }
    bone.position.addScaledVector(_v, m);
  };

  const cigarWanted = (now: Now): "head" | "L" | "R" => {
    const steps = cigar[now.name];
    const clip = clips.get(now.name);
    if (!steps || !clip || clip.steps !== steps.steps || now.as !== "PLAYS") return "head";
    return now.step >= steps.out && now.step < steps.back ? steps.hand : "head";
  };

  /**
   * Where the cigar sits in a hand in the performance `name`, under the hold node: as the take puts it (the pose
   * of the step the record names, the cigar at its rest place in his mouth). A word of the two files alone, so it
   * is worked out once for each performance.
   */
  const inHand = new Map<string, { out: THREE.Matrix4; back: THREE.Matrix4 }>();
  /** The mount's scale the kept places were worked out at: a new scale on the node (the mount's test) makes them again. */
  let inHandAt = "";
  const _ihP0 = new THREE.Vector3();
  const _ihQ0 = new THREE.Quaternion();
  const _ihS0 = new THREE.Vector3();
  const _ihP1 = new THREE.Vector3();
  const _ihQ1 = new THREE.Quaternion();
  const _ihS1 = new THREE.Vector3();
  const _ihMat = new THREE.Matrix4();
  const _mlP = new THREE.Vector3();
  const _mlQ = new THREE.Quaternion();
  const _mlRest = new THREE.Matrix4();
  const _mlCur = new THREE.Matrix4();
  const _mlDelta = new THREE.Matrix4();
  const _mlOut = new THREE.Matrix4();
  const cigarInHand = (name: string, step?: number): THREE.Matrix4 => {
    const scaleNow = `${body.mount.scale.x} ${body.mount.scale.y} ${body.mount.scale.z}`;
    if (scaleNow !== inHandAt) {
      inHand.clear();
      inHandAt = scaleNow;
    }
    let pair = inHand.get(name);
    const row = cigar[name]!;
    if (!pair) {
      const own = head.own!;
      const atStep = (st: number): THREE.Matrix4 => {
        pose(name, st);
        root.updateMatrixWorld(true);
        _n.compose(_p0.set(own.rest[0], own.rest[1], own.rest[2]), own.restTurn, own.restSize);
        return new THREE.Matrix4().copy(body.holds[row.hand].matrixWorld).invert().multiply(own.home.matrixWorld).multiply(_n);
      };
      pair = { out: atStep(row.out), back: atStep(row.back) };
      inHand.set(name, pair);
    }
    if (step === undefined || row.back <= row.out) return pair.out;
    const t = smoothstep01((step - row.out) / (row.back - row.out));
    if (t <= 0) return pair.out;
    if (t >= 1) return pair.back;
    pair.out.decompose(_ihP0, _ihQ0, _ihS0);
    pair.back.decompose(_ihP1, _ihQ1, _ihS1);
    _ihP0.lerp(_ihP1, t);
    _ihQ0.slerp(_ihQ1, t);
    _ihS0.lerp(_ihS1, t);
    return _ihMat.compose(_ihP0, _ihQ0, _ihS0);
  };

  const maxShape = c.faces.checks.maxShapeValue;
  const aheadPoint = aheadOf(SAL, c);
  const isFinite3 = (v: readonly number[] | null | undefined): v is [number, number, number] =>
    !!v && v.length >= 3 && Number.isFinite(v[0]) && Number.isFinite(v[1]) && Number.isFinite(v[2]);
  const finiteClamp = (v: number, lo: number, hi: number): number => (Number.isFinite(v) ? (v < lo ? lo : v > hi ? hi : v) : 0);

  /** Returns `world` unchanged when every field Sal's face/pose reads is finite (zero-alloc hot path). */
  const sanitizeWorld = (world: Readonly<FaceWorld>): Readonly<FaceWorld> => {
    const s = world.men.Sal;
    const ok =
      Number.isFinite(world.seed) &&
      Number.isFinite(s.actionSince) &&
      Number.isFinite(s.actionUntil) &&
      Number.isFinite(s.lookSince) &&
      Number.isFinite(s.lookUntil) &&
      Number.isFinite(s.lineSince) &&
      Number.isFinite(s.lineUntil) &&
      (s.startledAt === null || Number.isFinite(s.startledAt)) &&
      isFinite3(s.lookPoint) &&
      isFinite3(s.lookFromPoint) &&
      isFinite3(s.lookFromEyes) &&
      isFinite3(s.lookFromShoulders) &&
      (s.lookFromStand === undefined || isFinite3(s.lookFromStand));
    if (ok) return world;
    const cleanSal = {
      ...s,
      actionSince: Number.isFinite(s.actionSince) ? s.actionSince : 0,
      actionUntil: Number.isFinite(s.actionUntil) ? s.actionUntil : 0,
      lookSince: Number.isFinite(s.lookSince) ? s.lookSince : 0,
      lookUntil: Number.isFinite(s.lookUntil) ? s.lookUntil : 0,
      lineSince: Number.isFinite(s.lineSince) ? s.lineSince : 0,
      lineUntil: Number.isFinite(s.lineUntil) ? s.lineUntil : 0,
      startledAt: s.startledAt !== null && Number.isFinite(s.startledAt) ? s.startledAt : null,
      lookPoint: isFinite3(s.lookPoint) ? s.lookPoint : ([aheadPoint[0], aheadPoint[1], aheadPoint[2]] as [number, number, number]),
      lookFromPoint: isFinite3(s.lookFromPoint) ? s.lookFromPoint : ([aheadPoint[0], aheadPoint[1], aheadPoint[2]] as [number, number, number]),
      lookFromEyes: isFinite3(s.lookFromEyes) ? s.lookFromEyes : ([aheadPoint[0], aheadPoint[1], aheadPoint[2]] as [number, number, number]),
      lookFromShoulders: isFinite3(s.lookFromShoulders) ? s.lookFromShoulders : ([aheadPoint[0], aheadPoint[1], aheadPoint[2]] as [number, number, number]),
      lookFromStand: s.lookFromStand === undefined || isFinite3(s.lookFromStand) ? s.lookFromStand : ([aheadPoint[0], aheadPoint[1], aheadPoint[2]] as [number, number, number]),
    };
    return {
      ...world,
      seed: Number.isFinite(world.seed) ? world.seed : 0,
      men: { ...world.men, Sal: cleanSal },
    };
  };

  /** Returns `face` unchanged when all weights/rotations/breath are finite and in range (zero-alloc hot path). */
  const sanitizeFace = (f: Face): Face => {
    let dirty =
      !Number.isFinite(f.eyes.left.yaw) ||
      !Number.isFinite(f.eyes.left.pitch) ||
      !Number.isFinite(f.eyes.right.yaw) ||
      !Number.isFinite(f.eyes.right.pitch) ||
      !Number.isFinite(f.head.yaw) ||
      !Number.isFinite(f.head.pitch) ||
      !Number.isFinite(f.head.roll) ||
      !Number.isFinite(f.shoulders.yaw) ||
      !Number.isFinite(f.breath.chest) ||
      !Number.isFinite(f.breath.depth) ||
      !Number.isFinite(f.breath.beat);
    if (!dirty) {
      for (const name in f.shapes) {
        const v = f.shapes[name]!;
        if (!Number.isFinite(v) || v < 0 || v > maxShape) {
          dirty = true;
          break;
        }
      }
    }
    if (!dirty) return f;
    const shapes: Record<string, number> = {};
    for (const name in f.shapes) shapes[name] = finiteClamp(f.shapes[name]!, 0, maxShape);
    return {
      ...f,
      shapes,
      eyes: {
        left: { yaw: finiteClamp(f.eyes.left.yaw, -Math.PI / 2, Math.PI / 2), pitch: finiteClamp(f.eyes.left.pitch, -Math.PI / 2, Math.PI / 2) },
        right: { yaw: finiteClamp(f.eyes.right.yaw, -Math.PI / 2, Math.PI / 2), pitch: finiteClamp(f.eyes.right.pitch, -Math.PI / 2, Math.PI / 2) },
      },
      head: {
        yaw: finiteClamp(f.head.yaw, -Math.PI, Math.PI),
        pitch: finiteClamp(f.head.pitch, -Math.PI, Math.PI),
        roll: finiteClamp(f.head.roll, -Math.PI, Math.PI),
      },
      shoulders: { yaw: finiteClamp(f.shoulders.yaw, -Math.PI, Math.PI) },
      breath: {
        chest: Number.isFinite(f.breath.chest) ? f.breath.chest : 0,
        depth: Number.isFinite(f.breath.depth) ? f.breath.depth : 0,
        beat: Number.isFinite(f.breath.beat) ? f.breath.beat : 0,
      },
    };
  };

  // The clips a laugh of his plays: the puppet's laughs and the acts of the lines whose act is the laugh (played.ts, ACT_OF_LINE).
  const LAUGH_CLIPS = "sal.action.laugh.";
  const LAUGH_ACTS: ReadonlySet<string> = new Set(Object.entries(ACT_OF_LINE).filter(([, action]) => action === "laugh").map(([line]) => `sal.act.${line}.1`));
  const isLaughClip = (name: string): boolean => name.startsWith(LAUGH_CLIPS) || LAUGH_ACTS.has(name);
  let laughOverBody: LaughOverBody | null | undefined = makeLaughOver({ root, bones }, pose, new Map([...clips].filter(([n]) => isLaughClip(n)).map(([n, cl]) => [n, cl.steps])), { name: HOME_PERFORMANCE, step: 0 });
  const marks = markPainter(root, "Sal");
  const linePlay = makeLinePlay(root, "Sal", k);
  /** His right hand on the money thrown at him, inside his own answer to it (./cashreach.ts; the lead's B8596). */
  const cashReach = makeCashReach(root, k);
  const drawAt = (world: Readonly<FaceWorld>, tick: number, o: DrawOptions = {}): Shown => {
    if (disposed) return DISPOSED_SHOWN;
    const safeTick = Number.isFinite(tick) ? Math.max(-1_000_000, Math.min(1_000_000_000, tick)) : 0;
    const faceShift = safeTick > MAX_FACE_TICK ? Math.floor(safeTick / MAX_FACE_TICK) * MAX_FACE_TICK : 0;
    const faceTick = Math.max(0, safeTick - faceShift);
    const safeWorld = sanitizeWorld(world);
    keysMendMore = false;
    // What the shop's things have left on him (frost, soot, wet): laid on his materials, nothing else read or moved.
    marks.paint(world as never, tick, c);
    // His face's row (src/scenes/men/facerow.ts; the lead's B2279 (2)): taken up on the tick his step first reads
    // it, up to 3 ticks before his body's puppet step. `safeWorld` stays his body's; only the face player reads this.
    const rowWorld = faceRowWorld(safeWorld, "Sal");
    const faceWorld: FaceWorld =
      faceShift === 0
        ? rowWorld
        : {
            ...rowWorld,
            men: {
              ...rowWorld.men,
              Sal: shiftManTicks(rowWorld.men.Sal, faceShift),
            },
          };
    const s = safeWorld.men.Sal;
    const order: string[] = [];
    const play = o.play;
    const rawNow: Now = play ? { name: play.name, step: Number.isFinite(play.step) ? play.step : 0, as: "PLAYS" } : performanceAt(s, safeTick, k, names);
    // The deck's ride in his left hand (./dealride.ts): the clip's keys are read here, before this draw poses him.
    const dealKeys = !play && rawNow.as === "PLAYS" && !rawNow.stroke && isDealRideClip(rawNow.name) ? dealRideOf(rawNow.name) : null;
    /** Whether this draw read where his left hand stood before the deal (`dealFromHold`). */
    let dealFromRead = false;
    // B707 (2): if a sip was cut while the glass was off the table (`grab < cutStep < back`), keep playing
    // the sip's own steps home to `back` (so `carryGlass` carries the glass in hand at <= whole-sip speed and
    // sets it down at 0.00 mm / 0.00 deg of `grab`), then ease into `rawNow` over TRANSITION_BLEND_STEPS.
    let now: Now = rawNow;
    let carryingCutSip = false;
    let cutSipCigarReturn = 0;
    // `alone`: the ease of a sip cut with the glass on the felt and the cigar in his mouth (nothing was let go).
    // `eased`: for a walk home the state names, how much of the glass's clearance is asked on this step.
    // `back`: the weights the same ease had one, two and three steps before, as far back as it was this ease.
    // `ahead`: the weights it has one, two and three steps on, as far on as it is still this ease.
    let cutSipEase = null as { backPose: Now; weight: number; alone?: boolean; eased?: number; back?: number[]; ahead?: number[] } | null;
    // The tick of the start that cut the sip whose walk home the state names (`homing`), when it is walked from there.
    let homingCutAt = NaN;
    // On the sip's own steps of a named walk home after the glass is down: how much of its clearance is asked.
    let carriedClear = 0;
    if (!play) {
      const rawSipRow = rawNow.as === "PLAYS" ? SIP_GLASS_WINDOWS[rawNow.name] : undefined;
      if (!rawSipRow || clips.get(rawNow.name)?.steps !== rawSipRow.steps) {
        /**
         * The walk home from `prev`, the last step drawn of a sip that the start at `cutAt` cut. With the glass
         * or the cigar off its place: the sip's own steps to where both are home, then the ease. Else (B2105:
         * a sip cut before the glass is lifted or after the cigar is back, his hands far from their rest): the
         * ease alone, from the step he was at. `paced` and `easeSteps` are the walk of a state that does not
         * name the cut sip (`befores` alone, which drops it 9 steps on); a state that names it (`homing`) walks
         * the sip's own steps one a drawn step and eases over CUT_SIP_EASE_STEPS. True when `prev` is such a sip.
         */
        const walkHomeFrom = (prev: Now, cutAt: number, paced: boolean, easeSteps: number, easeAlone: boolean): boolean => {
          const gRow = prev.as === "PLAYS" ? SIP_GLASS_WINDOWS[prev.name] : undefined;
          const gValid = !!gRow && clips.get(prev.name)?.steps === gRow.steps;
          const cRow = prev.as === "PLAYS" ? cigar[prev.name] : undefined;
          const cValid = !!cRow && clips.get(prev.name)?.steps === cRow.steps;
          const glassOff = gValid && prev.step > gRow!.grab && prev.step < gRow!.back;
          const cigarOff = cValid && prev.step >= cRow!.out && prev.step < cRow!.back;
          if (!glassOff && !cigarOff) {
            if (!easeAlone || !gValid || prev.step >= gRow!.steps - 1) return false;
            const afterCut = Math.floor((safeTick - cutAt) / k) + 1;
            if (Number.isFinite(afterCut) && afterCut >= 1 && afterCut <= easeSteps) {
              cutSipEase = { backPose: prev, weight: homeShare01(afterCut / (easeSteps + 1)), alone: true, eased: clearShare(afterCut, afterCut, easeSteps), back: [], ahead: [] };
              for (let b = 1; b <= GLASS_CARRY.length && afterCut - b >= 1; b++) cutSipEase.back!.push(homeShare01((afterCut - b) / (easeSteps + 1)));
              for (let b = 1; b <= GLASS_CARRY.length && afterCut + b <= easeSteps; b++) cutSipEase.ahead!.push(homeShare01((afterCut + b) / (easeSteps + 1)));
            }
            return true;
          }
          const elapsedSinceCut = Math.floor((safeTick - cutAt) / k);
          if (Number.isFinite(elapsedSinceCut) && elapsedSinceCut >= 0) {
            // B707 (2) + B1000 (2) + B1038 (3): walk home past BOTH glass set-down (`grab`/`back`) AND cigar
            // return (`out - 1`/`back`). If cut during the stationary lips hold, start lowering immediately
            // from `holdEnd` so a subsequent cut (e.g. seed 5 tick 16272) cannot evict the sip from `befores`
            // before the glass and cigar finish returning.
            const safeStart =
              gValid && cValid
                ? Math.min(gRow!.grab, cRow!.out - 1)
                : gValid
                  ? gRow!.grab
                  : Math.max(0, cRow!.out - 1);
            const lipsWin = glassOff ? SIP_LIPS_WINDOWS[prev.name] : undefined;
            const startFrom =
              lipsWin && prev.step >= lipsWin.holdStart && prev.step < lipsWin.holdEnd
                ? lipsWin.holdEnd
                : prev.step;
            // A state that names the cut sip (`paced` false) has the time to walk on to the cigar's own `back`:
            // his hand puts it in his mouth as the sip does, and it is never out of a hand in the air (B2108 (3)).
            const safeEnd =
              paced && glassOff && (!cValid || gRow!.back - startFrom >= 4)
                ? gRow!.back
                : cValid
                  ? Math.max(cRow!.back, glassOff ? gRow!.back : 0)
                  : gRow!.back;
            const toStart = prev.step - safeStart;
            const toEnd = safeEnd - startFrom;
            const goBack = toStart <= toEnd;
            const dist = goBack ? toStart : toEnd;
            const endStep = goBack ? safeStart : safeEnd;
            // B1197 (1): pace long cut-sip carries home so the glass reaches the felt before a second
            // action can evict the cut sip from `s.befores`, while keeping every step <= 60 mm.
            const pace =
              prev.name === "sal.action.sip.3" ? 1.23 : prev.name === "sal.action.sip.1" ? 1.16 : 1;
            const totalSteps = paced && dist > 9 && pace > 1 ? Math.max(1, Math.ceil(dist / pace)) : dist;
            const progress = elapsedSinceCut + 1;
            if (progress <= totalSteps) {
              const frac = totalSteps > 0 ? progress / totalSteps : 1;
              const fromStep = goBack ? prev.step : startFrom;
              // B1264 (5): when pacing a backward cut-sip carry across `cRow.out`, land on `cRow.out`
              // on the penultimate tick before stepping to `cRow.out - 1`, so the cigar never skips
              // over the mouth-contact handoff step (`holds.L` is stationary on the coaster there).
              const landOnCigarOut =
                totalSteps < dist && goBack && cValid && endStep === cRow!.out - 1 && totalSteps >= 2;
              const carriedStep = landOnCigarOut
                ? progress < totalSteps
                  ? arcStepBetween(prev.name, fromStep, cRow!.out, progress / (totalSteps - 1), safeWorld)
                  : endStep
                : totalSteps < dist
                  ? arcStepBetween(prev.name, fromStep, endStep, frac, safeWorld)
                  : goBack
                    ? prev.step - progress
                    : startFrom + progress;
              now = { name: prev.name, step: carriedStep, as: "PLAYS" };
              carryingCutSip = true;
              if (!paced && gValid) {
                const down = goBack ? gRow!.grab - carriedStep : carriedStep - gRow!.back;
                if (down > 0) carriedClear = clearShare(down, 0, 2 * CLEAR_EASE_STEPS + 1);
              }
              if (!goBack && cValid && safeEnd < cRow!.back && progress >= totalSteps - 3) {
                cutSipCigarReturn = (progress - (totalSteps - 4)) / 4; // 0.25, 0.5, 0.75, 1.0 at safeEnd
              }
            } else {
              const afterEnd = progress - totalSteps;
              if (afterEnd <= easeSteps) {
                cutSipEase = {
                  backPose: { name: prev.name, step: endStep, as: "PLAYS" },
                  weight: paced ? smoothstep01(afterEnd / (easeSteps + 1)) : homeShare01(afterEnd / (easeSteps + 1)),
                  ...(paced ? {} : { eased: clearShare(afterEnd + (gValid ? Math.max(0, goBack ? gRow!.grab - endStep : endStep - gRow!.back) : 0), afterEnd, easeSteps) }),
                  back: [],
                  ahead: [],
                };
                for (let b = 1; b <= GLASS_CARRY.length && afterEnd - b >= 0; b++) {
                  cutSipEase.back!.push(paced ? smoothstep01((afterEnd - b) / (easeSteps + 1)) : homeShare01((afterEnd - b) / (easeSteps + 1)));
                }
                for (let b = 1; b <= GLASS_CARRY.length && afterEnd + b <= easeSteps; b++) {
                  cutSipEase.ahead!.push(paced ? smoothstep01((afterEnd + b) / (easeSteps + 1)) : homeShare01((afterEnd + b) / (easeSteps + 1)));
                }
              }
            }
          }
          return true;
        };
        // B2108 (1): the state names the cut sip until its walk home is over (`homing`, written by the puppet
        // at the start that cut it, src/scenes/sal/puppet/system.ts); the drawer keeps no memory. A state
        // without the field is walked from `befores` as before.
        const homing = (s as { homing?: { action: string; variant: number; since: number; line: string | null; lineSince: number; cutAt: number } | null }).homing;
        // A sip cut inside its own ease out of the action before it (its first TRANSITION_BLEND_STEPS steps: the
        // glass is on the felt, the cigar in his mouth) was drawn as a mix with that action, which the field
        // does not name: it is walked from `befores`, which holds both at the cut.
        if (
          homing &&
          Number.isFinite(homing.cutAt) &&
          Number.isFinite(safeTick) &&
          homing.cutAt <= safeTick &&
          homing.cutAt <= s.actionSince &&
          homing.cutAt - homing.since >= TRANSITION_BLEND_STEPS * k &&
          walkHomeFrom(beforeNowAt(homing, homing.cutAt - k, s), homing.cutAt, false, CUT_SIP_EASE_STEPS, true)
        ) {
          homingCutAt = homing.cutAt;
        } else {
          const history = s.befores && s.befores.length > 0 ? s.befores : s.before ? [s.before] : [];
          let nextStart = s.actionSince;
          for (let hi = 0; hi < history.length; hi++) {
            const entry = history[hi]!;
            if (!Number.isFinite(nextStart) || !Number.isFinite(safeTick)) break;
            if (walkHomeFrom(beforeNowAt(entry, nextStart - k, s), nextStart, true, TRANSITION_BLEND_STEPS, false)) break;
            nextStart = entry.since;
          }
        }
      }
    }
    // 0. The cigar. Into a hand it is taken at the pose of the step the record names, with the head as the
    // performance leaves it and the cigar at its rest place: so where it sits in the hand does not hang on
    // which frames were drawn before.
    const own = head.own;
    const rawWant = own ? cigarWanted(now) : "head";
    const want = cutSipCigarReturn >= 1 ? "head" : rawWant;
    if (own && want !== (own.heldBy ?? "head")) {
      if (want === "head") moveOwnThing(body, head, "head");
      else {
        if (own.heldBy !== null) moveOwnThing(body, head, "head");
        own.node.position.set(own.rest[0], own.rest[1], own.rest[2]);
        own.node.quaternion.copy(own.restTurn);
        own.node.scale.copy(own.restSize);
        pose(now.name, cigar[now.name]!.out);
        root.updateMatrixWorld(true);
        moveOwnThing(body, head, want);
      }
      order.push(`cigar to ${want}`);
    }
    // How much of the lips' ride the cigar keeps in his hand on this frame (RIDE_IN_HAND), and the hand's
    // place for it: both from the performance's step alone.
    const riding = own && want !== "head" && now.as === "PLAYS" ? rideWeight(now.step, cigar[now.name]) : 0;
    const liftW = own && want !== "head" && now.as === "PLAYS" ? mouthLiftWeight(now.step, cigar[now.name]) : 1;
    // (worked out here, before the action's pose is written: the first call for a performance poses the bones)
    const inHandNow = own && want !== "head" && now.as === "PLAYS" && cigar[now.name] ? cigarInHand(now.name, now.step) : null;
    const handHome = riding > 0 && inHandNow ? _h.copy(inHandNow).multiply(_n.compose(_p0.set(own!.rest[0], own!.rest[1], own!.rest[2]), own!.restTurn, own!.restSize).invert()) : null;
    // Build stateless transition chain from `s.befores` / `s.before` when transitioning between clips or mid-clip cuts.
    // Pure function of `(world.men.Sal, tick)`: changes only on puppet steps, zero cross-frame state.
    const blendChain: { pose: Now; weight: number }[] = [];
    /** The newest pose's steps into its mix and the mix's length (the chain's first link), -1 with no plain chain. */
    let mixTopElapsed = -1;
    glassCarry.set(0, 0, 0);
    let mixTopSteps = TRANSITION_BLEND_STEPS;
    // B5516 (2): a start eased only because the look went further down the list (B5498 (1)) lays its share by
    // the walks' ramp (`homeShare01`), whose greatest step is 0.133 of the gap where the mix's own is 0.158:
    // "lean back" variant 2, the idle 1 step, a sip cut on its step 1 drew his right hold 63.7 and 63.2 mm in
    // the idle's steps 4 and 5 by the mix's own ramp. Every other start keeps the mix's own ramp.
    let lowEased = false;
    let mixTopLow = false;
    let blendBase: Now | null = null;
    let blendBaseAction: string | null = null;
    let cigarGlide: { hand: "L" | "R"; mat: THREE.Matrix4; weight: number } | null = null;
    if (carryingCutSip && cutSipCigarReturn > 0 && cutSipCigarReturn < 1 && own && want !== "head" && inHandNow) {
      cigarGlide = { hand: want, mat: inHandNow, weight: cutSipCigarReturn };
    }
    if (!play && !carryingCutSip) {
      const named = Number.isFinite(homingCutAt);
      if (cutSipEase && !named) {
        blendBase = cutSipEase.backPose;
        blendChain.push({ pose: now, weight: cutSipEase.weight });
      } else {
        const history = s.befores && s.befores.length > 0 ? s.befores : s.before ? [s.before] : [];
        if (history.length > 0) {
          let curNow = now;
          let curStart = s.actionSince;
          let curTick = safeTick;
          let carryWeight = 1;
          for (let hi = 0; hi < history.length; hi++) {
            if (!Number.isFinite(curStart) || !Number.isFinite(curTick)) break;
            // The start that cut the named sip: his way out of the sip is the walk home, mixed in below.
            if (named && curStart <= homingCutAt) break;
            const curCigar = cigar[curNow.name];
            const blendSteps =
              curNow.as === "PLAYS" && curCigar && clips.get(curNow.name)?.steps === curCigar.steps
                ? Math.min(TRANSITION_BLEND_STEPS, Math.max(1, curCigar.out - 1))
                : TRANSITION_BLEND_STEPS;
            const elapsed = Math.floor((curTick - curStart) / k);
            if (!Number.isFinite(elapsed) || elapsed < 0 || elapsed >= blendSteps) break;
            const prev = beforeNowAt(history[hi]!, curStart - k, s);
            if (posesMatch(prev, { name: curNow.name, step: 0, as: curNow.as })) {
              // He began this one in the pose the one before left him in: nothing to ease, UNLESS the one
              // before was itself still easing out of the one before it on that step (a sip cut on its
              // second step by an idle: the drawn pose was still the deal's, 192.1 mm from here; an idle two
              // steps old when "puff his cigar" starts: the drawn pose was still the shuffle's, 210.0 mm from
              // here, tests/scene.sal.idle-start). Then this start is eased as any other, and the chain goes
              // on down.
              // B5498 (1): the one before may itself have begun in the pose of the one before IT, while that one
              // was still easing (an idle 5 steps old, a sip begun in its pose and cut on its step 1 by the
              // idle: the drawn pose was still half the deal's, 185.06 mm from here at his right hold, seed
              // 1987 tick 106,988; tests/scene.sal.idle-sipcut). The stop holds only where the entry below had
              // ended its own mix at that start; else the same two questions are asked one entry further down.
              let eased = false;
              let lowPose = prev;
              for (let lo = hi; lo < history.length; lo++) {
                const lowCigar = cigar[lowPose.name];
                const lowSteps =
                  lowPose.as === "PLAYS" && lowCigar && clips.get(lowPose.name)?.steps === lowCigar.steps
                    ? Math.min(TRANSITION_BLEND_STEPS, Math.max(1, lowCigar.out - 1))
                    : TRANSITION_BLEND_STEPS;
                // The start of the entry above `lo`: this link's own for the first, the list's for the ones below.
                const aboveStart = lo === hi ? curStart : history[lo - 1]!.since;
                const lowElapsed = Math.floor((aboveStart - k - history[lo]!.since) / k);
                const below = history[lo + 1];
                if (!below || !(lowElapsed >= 0 && lowElapsed < lowSteps) || (named && history[lo]!.since <= homingCutAt)) break;
                const belowPose = beforeNowAt(below, history[lo]!.since - k, s);
                if (!posesMatch(belowPose, { name: lowPose.name, step: 0, as: lowPose.as })) {
                  eased = true;
                  lowEased = lo > hi;
                  break;
                }
                lowPose = belowPose;
              }
              if (!eased) break;
            }
            // Same nine steps and end points, but no sprint in the middle
            // when leaving a draw: the left hand is still over the packet.
            const takeHome = lowEased || !!prev.stroke;
            const weight = (takeHome ? homeShare01 : smoothstep01)((elapsed + 1) / (blendSteps + 1));
            if (hi === 0) {
              mixTopLow = takeHome;
              mixTopElapsed = elapsed;
              mixTopSteps = blendSteps;
            }
            lowEased = false;
            carryWeight *= 1 - weight;
            blendChain.push({ pose: curNow, weight });
            blendBase = prev;
            blendBaseAction = history[hi]!.action;
            if (!cigarGlide && own && want === "head") {
              const prevHand = cigarWanted(prev);
              if (prevHand !== "head" && cigar[prev.name]) {
                cigarGlide = { hand: prevHand, mat: cigarInHand(prev.name), weight: 1 - carryWeight };
              }
            }
            curNow = prev;
            curTick = curStart - k;
            curStart = history[hi]!.since;
          }
        }
        if (cutSipEase) {
          // The ease out of the named sip, over everything he has started since the cut: the sip's last pose
          // keeps the share 1 - weight, and the starts since the cut (each easing out of the one before it, as
          // above) share the rest as they would without the sip. Written as one chain from the sip's pose:
          // each newer pose is laid over the mix below it with its share of the sum so far.
          const wh = cutSipEase.weight;
          const poses: Now[] = [blendBase ?? now];
          const weights: number[] = [1];
          for (let bi = blendChain.length - 1; bi >= 0; bi--) {
            poses.push(blendChain[bi]!.pose);
            weights.push(blendChain[bi]!.weight);
          }
          blendChain.length = 0;
          blendBase = cutSipEase.backPose;
          blendBaseAction = null;
          let sum = 1 - wh;
          for (let i = 0; i < poses.length; i++) {
            let share = wh * weights[i]!;
            for (let j = i + 1; j < poses.length; j++) share *= 1 - weights[j]!;
            sum += share;
            blendChain.unshift({ pose: poses[i]!, weight: sum > 1e-9 ? share / sum : 1 });
          }
        }
      }
    }
    /**
     * The side of the standing glass his left hand is cleared to, as a share: 1 toward the grip (a sip's own
     * pose), 0 away from it (every other pose). Where an action cut a sip that was reaching for its glass and
     * no walk home is drawn (the sip cut before its step 9), the mix is still nearly all the sip's on the step
     * of the cut. Cleared to the other side at once, his wrist went 83.1 mm on that step
     * (tests/scene.sal.walkhome-cutters, the seventh cutter). So the guard keeps the sip's side by the share
     * of the mix that the sip's reaching pose and what lies under it still hold, and turns with the mix's
     * steps. 0 in a sip's own pose (the guard there is the sip's), in a walk home, and with no such pose in
     * the mix: the code as it stood.
     */
    const cutReachShare = (newest: number | null = null): number => {
      if (cutSipEase || carryingCutSip || !blendBase || blendChain.length === 0) return 0;
      if (now.as === "PLAYS" && SIP_GLASS_WINDOWS[now.name]) return 0;
      const reaching = (p: Now): boolean => {
        const row = p.as === "PLAYS" ? SIP_GLASS_WINDOWS[p.name] : undefined;
        return !!row && p.step < row.grab;
      };
      let share = 1;
      for (let bi = 0; bi < blendChain.length; bi++) {
        if (reaching(blendChain[bi]!.pose)) return share * (cutReachMixed() ?? 1);
        share *= 1 - (bi === 0 && newest !== null ? newest : blendChain[bi]!.weight);
      }
      return reaching(blendBase) ? share : 0;
    };
    /**
     * B5498 (1) row 1: the reaching sip that `cutReachShare` counts, where it was itself still in its mix out of
     * an idle when it was cut (a pose lies under it in the chain, and the row under it in `befores` is an idle):
     * its share of that mix on its last step, which is what its own guard was told on that step, with the wide
     * turn (B2798, B4555: `sipMixed` below). Null for every other sip and where no sip is counted. The guard
     * after the cut is then told the same share times what the newer poses leave of it, and the wide turn, so
     * it does not go from 0.200 of the grip's side to 0.978 in the step of the cut ("shuffle" variant 1, an
     * idle of 5 steps, a sip cut on its step 3: his left wrist 84.1 mm on that step, the plain cut's own 0.7).
     */
    const cutReachMixed = (): number | null => {
      if (cutSipEase || carryingCutSip || !blendBase || blendChain.length === 0) return null;
      if (now.as === "PLAYS" && SIP_GLASS_WINDOWS[now.name]) return null;
      const history = s.befores && s.befores.length > 0 ? s.befores : s.before ? [s.before] : [];
      for (let bi = 1; bi < blendChain.length; bi++) {
        const p = blendChain[bi]!.pose;
        const row = p.as === "PLAYS" ? SIP_GLASS_WINDOWS[p.name] : undefined;
        if (row && p.step < row.grab) return history[bi]?.action === "idle" ? blendChain[bi]!.weight : null;
      }
      return null;
    };
    /**
     * Whether the reaching sip that `cutReachShare` counts was cut `back` steps before this one at most
     * CUT_HELD_STEPS puppet steps ago: the tick, less `back` steps, less the start of the pose laid over the
     * sip in the mix. False where the share is 0. A function of the state and the tick; nothing is kept.
     */
    const cutReachJust = (back = 0): boolean => {
      if (cutSipEase || carryingCutSip || !blendBase || blendChain.length === 0) return false;
      if (now.as === "PLAYS" && SIP_GLASS_WINDOWS[now.name]) return false;
      // A sip cut in its mix out of an idle: its guard had the wide turn, and keeps it (`cutReachMixed`).
      if (cutReachMixed() !== null) return false;
      const reaching = (p: Now): boolean => {
        const row = p.as === "PLAYS" ? SIP_GLASS_WINDOWS[p.name] : undefined;
        return !!row && p.step < row.grab;
      };
      let over = -1;
      for (let bi = 1; bi < blendChain.length && over < 0; bi++) if (reaching(blendChain[bi]!.pose)) over = bi - 1;
      if (over < 0) {
        if (!reaching(blendBase)) return false;
        over = blendChain.length - 1;
      }
      // The chain's first pose began at `actionSince`; each one under it at the start its `befores` row holds.
      const history = s.befores && s.befores.length > 0 ? s.befores : s.before ? [s.before] : [];
      const since = over === 0 ? s.actionSince : history[over - 1]?.since;
      if (since === undefined || !Number.isFinite(since)) return false;
      const steps = Math.floor((safeTick - since) / k) - back;
      return steps >= 0 && steps <= CUT_HELD_STEPS;
    };
    // 1. The action writes every bone (with smooth transition blending across clip boundaries / mid-clip cuts).
    const restRightNow = now.name.includes(".idle-at-the-table.") ? 1 : restRightWeightAt(now.name, now.step);
    let salStacksTopY = 0;
    const touchesMoney = s.action === "push a bet" || s.action === "pull in the pot" || s.action === "lose";
    // The payment his hand is on, if any (./pay.ts; his ante, call and raise as his bet): asked once a draw, by
    // his body's last whole step. While it is, the lift reads a way's share as his body steps, as below.
    const payList = (safeWorld as { things?: { list?: readonly Thing[] } }).things?.list;
    const payStep = safeTick - sinceBodyStep(safeTick, s.actionSince, k);
    // Or the stack that comes back out of the pot under his hand (./back.ts; the lead's B8454).
    const payNow = payArm ? (payHoldAt(payList, payStep, k) ?? backHoldAt(payList, payStep, k, moneyTopInSalsPlace(safeWorld))) : null;
    // His money on a way to or from his place (the lead's B2905 (A); moneyway.ts): the lift reads a thing that is
    // coming from the tick its path begins, at the place it will stand, and one that left where it stood, each by
    // its share of the path's ticks. With none on a way the top is the standing money's, as it was.
    const moneyWay = moneyOnWay((safeWorld as { things?: { list?: readonly Thing[] } }).things?.list, safeTick);
    salMoneyShare = 1;
    if (!touchesMoney || restRightNow > 0) {
      let standingTop = moneyTopInSalsPlace(safeWorld);
      // In an action that touches the money (he pulls in the pot, pushes a bet, loses) the lift reads a way's
      // share as his body steps, as the clear does (`moneyShareByStep`; the lead's B8075, Dec 15, 2026): since
      // the dealer pushes on `pot_pushed` the won stacks come to his place WHILE he pulls, his arm out over them,
      // and the lift's share by the tick moved his hold on off-step ticks with his elbow going further than his
      // hold (MEASURED night.first seed 3, "pull in the pot" since 82,148: elbow 3.674 mm against hold 1.096 mm at
      // tick 82,179). At rest (no such action) the lift goes by the tick as before.
      const liftStep = safeTick - sinceBodyStep(safeTick, s.actionSince, k);
      // A thing the world has taken off the table since his body's last whole step stands for the lift until
      // his next (moneyway.ts, `stoodOnLastStep`; B8075): its top is the standing money's, and it is no way yet.
      let liftFrom = moneyWay;
      if (moneyWay.some((m) => stoodOnLastStep(m, liftStep))) {
        for (const m of moneyWay) if (stoodOnLastStep(m, liftStep)) standingTop = Math.max(standingTop, m.p[1]! + moneyTopOver(m.kind));
        liftFrom = moneyWay.filter((m) => !stoodOnLastStep(m, liftStep));
      }
      // And a stack he pulls in that the table draws landed in his place by his next whole step stands for the
      // lift where it is drawn (moneyway.ts, `comingDrawnLanded`; B8075), whatever the world's own way for it.
      const drawnLanded = s.action !== "pull in the pot" ? NO_WAY : comingDrawnLanded(safeWorld as unknown as World, liftStep + k);
      if (drawnLanded.length > 0) {
        for (const m of drawnLanded) standingTop = Math.max(standingTop, m.p[1]! + moneyTopOver(m.kind));
        liftFrom = liftFrom.filter((m) => !drawnLanded.some((x) => x.id === m.id));
      }
      const liftWay = (touchesMoney || payNow) && liftFrom.length > 0 ? liftFrom.map((m) => ({ ...m, share: moneyShareByStep(m, liftStep, m.end - sinceBodyStep(m.end, s.actionSince, k)) })) : liftFrom;
      salStacksTopY = moneyTopWithWay(standingTop, liftWay, feltY);
      salMoneyShare = moneyLiftShare(standingTop, liftWay, feltY);
      // With none standing the share is laid on once, by the lift, not twice: the top is handed over whole.
      if (salMoneyShare > 0 && salMoneyShare < 1 && salStacksTopY > feltY) salStacksTopY = feltY + (salStacksTopY - feltY) / salMoneyShare;
    }
    if (blendBase && blendChain.length > 0) {
      const base = blendBase;
      // The draw is posed by its two hand targets. Blending its elbow and
      // shoulder turns alone swings the wrist far outside the path between
      // those targets. Carry the wrist in room space through a cut as well.
      const homeFromSip = Number.isFinite(homingCutAt) ? cutSipEase : null;
      const straight = !!base.stroke || !!homeFromSip;
      // Each pose of a plain mix is kept out of the standing glass before it is mixed, as it is when it is
      // drawn alone: the mix then runs between poses that are clear of the glass, and the guard after the mix
      // has only what the way between them crosses. A sip's own poses reach for the glass and are left.
      const outOfGlass = (p: Now): void => {
        if (cutSipEase || SIP_GLASS_WINDOWS[p.name]) return;
        root.updateMatrixWorld(true);
        if (sipRig.clearStandingGlass(safeWorld, false)) {
          wristGuard.apply();
          sipRig.clearStandingGlass(safeWorld, false);
          liftBlendClearance("L");
        }
      };
      // A draw's mixes ask the same pose more than once: the half, the steps back and on, the mix as drawn (51
      // in 100 posings of seed 2's dearest 1,000 draws were of a pose already posed in that draw). The pose and
      // its guards read the pose's name, step and kind and this draw's world, so the first posing is kept for
      // the draw and copied back: his bones' place, turn and size and both matrices of every object under his
      // root, as that posing left them (a posing ends on updates of parts of the tree, and what runs next may
      // read a matrix as it was left). Nothing is kept from draw to draw. MEASURED before (48e18ea0, film, the
      // list read, the whole nights of seeds 2, 1987 and 3): 129,936 second posings, every one the first's
      // number for number. tests/scene.sal.draw-cost makes the copy check itself over a whole night.
      // One thing a posing reads is not in the kept numbers (Sal's second, Dec 8, 2026): a sip's rim is aimed at
      // his lips as the head's skins and its skeleton's matrices stand (sip.ts, readLiveLipsWorld). Neither is
      // written between a draw's mixes: his face and his lean come after the last of them. A mix called after
      // his face or his lean in a draw would have to keep those as well.
      const posePosed = (p: Now): void => {
        if (p.stroke) {
          poseStroke(p, p.stroke);
          outOfGlass(p);
          return;
        }
        poseRaw(p.name, p.step);
        headFit.apply(p.name, p.step);
        restRightHandOnRail(p.name, p.step);
        clearSip3HandCross(p.name, p.step);
        sipRig.applySipGrip(p.name, p.step);
        wristGuard.apply();
        root.updateMatrixWorld(true);
        sipRig.apply(safeWorld, p);
        outOfGlass(p);
      };
      const readPosed = (n: Float64Array): void => {
        let j = 0;
        for (let i = 0; i < bones.length; i++) {
          const o = bones[i]!;
          n[j] = o.position.x;
          n[j + 1] = o.position.y;
          n[j + 2] = o.position.z;
          n[j + 3] = o.quaternion.x;
          n[j + 4] = o.quaternion.y;
          n[j + 5] = o.quaternion.z;
          n[j + 6] = o.quaternion.w;
          n[j + 7] = o.scale.x;
          n[j + 8] = o.scale.y;
          n[j + 9] = o.scale.z;
          j += 10;
        }
        for (let i = 0; i < keptObjs.length; i++) {
          const o = keptObjs[i]!;
          const m = o.matrix.elements;
          const mw = o.matrixWorld.elements;
          for (let q = 0; q < 16; q++) n[j++] = m[q]!;
          for (let q = 0; q < 16; q++) n[j++] = mw[q]!;
        }
      };
      const writePosed = (n: Float64Array): void => {
        let j = 0;
        for (let i = 0; i < bones.length; i++) {
          const o = bones[i]!;
          o.position.set(n[j]!, n[j + 1]!, n[j + 2]!);
          o.quaternion.set(n[j + 3]!, n[j + 4]!, n[j + 5]!, n[j + 6]!);
          o.scale.set(n[j + 7]!, n[j + 8]!, n[j + 9]!);
          j += 10;
        }
        for (let i = 0; i < keptObjs.length; i++) {
          const o = keptObjs[i]!;
          const m = o.matrix.elements;
          const mw = o.matrixWorld.elements;
          for (let q = 0; q < 16; q++) m[q] = n[j++]!;
          for (let q = 0; q < 16; q++) mw[q] = n[j++]!;
        }
      };
      let keptN = 0;
      keptObjs.length = 0;
      /** Poses `p` with its guards, as the mix takes it: made once in a draw and copied back after that. */
      const posed = (p: Now): void => {
        for (let k = 0; k < keptN; k++) {
          const e = keptPoses[k]!;
          if (e.name !== p.name || e.step !== p.step || e.as !== p.as || !sameStroke(e.stroke, p.stroke)) continue;
          writePosed(e.n);
          if (posedCheck.on) {
            const copy = new Float64Array(e.n.length);
            const again = new Float64Array(e.n.length);
            readPosed(copy);
            posePosed(p);
            readPosed(again);
            let differ = 0;
            for (let i = 0; i < copy.length; i++) if (!Object.is(copy[i], again[i])) differ++;
            posedCheck.copied++;
            if (differ > 0) {
              if (posedCheck.differ === 0) posedCheck.first = `${p.name} step ${p.step} ${p.as}: ${differ} of ${copy.length} numbers`;
              posedCheck.differ++;
            }
          }
          return;
        }
        posePosed(p);
        if (keptObjs.length === 0) root.traverse((o) => void keptObjs.push(o));
        const size = bones.length * 10 + keptObjs.length * 32;
        let e = keptPoses[keptN];
        if (!e || e.n.length !== size) e = keptPoses[keptN] = { name: "", step: 0, as: "", n: new Float64Array(size) };
        keptN++;
        e.name = p.name;
        e.step = p.step;
        e.as = p.as;
        e.stroke = p.stroke;
        readPosed(e.n);
      };
      /** Writes the mix of the chain's poses. `newest`: the newest pose is laid on at that share, whatever its own. */
      const mixPoses = (newest: number | null): void => {
        posed(base);
        if (straight) {
          root.updateMatrixWorld(true);
          for (const arm of reachArms) arm.hand?.getWorldPosition(arm.at);
        }
        for (let bi = blendChain.length - 1; bi >= 0; bi--) {
          const seg = blendChain[bi]!;
          for (let i = 0; i < bones.length; i++) {
            const o = bones[i]!;
            fromPos[i]!.copy(o.position);
            fromQuat[i]!.copy(o.quaternion);
            fromScale[i]!.copy(o.scale);
          }
          posed(seg.pose);
          const w = newest !== null && bi === 0 ? newest : seg.weight;
          if (straight) {
            root.updateMatrixWorld(true);
            for (const arm of reachArms) if (arm.hand) arm.at.lerp(arm.hand.getWorldPosition(_v), w);
          }
          for (let i = 0; i < bones.length; i++) {
            const o = bones[i]!;
            o.position.lerpVectors(fromPos[i]!, o.position, w);
            _q0.copy(o.quaternion);
            o.quaternion.slerpQuaternions(fromQuat[i]!, _q0, w);
            o.scale.lerpVectors(fromScale[i]!, o.scale, w);
          }
        }
        wristGuard.apply();
        if (straight) {
          root.updateMatrixWorld(true);
          for (const arm of reachArms) reachWrist(arm, arm.at);
        }
      };
      // His money is cleared as far as the poses that clear it share the mix. A pose in which his hand was at
      // his money (the guard off, as that pose was drawn) keeps its own share out, so the guard comes on with
      // the mix and not in one step (after "pull in the pot" it stood on in full at a share of 0.022).
      const moneyOffAtBase =
        !touchesMoney &&
        (blendBaseAction === "push a bet" || blendBaseAction === "pull in the pot" || blendBaseAction === "lose") &&
        restRightWeightAt(base.name, base.step) <= 0;
      const stackShareAt = (half: boolean): number => {
        if (!moneyOffAtBase) return 1;
        let baseShare = 1;
        for (let bi = 0; bi < blendChain.length; bi++) baseShare *= 1 - (half && bi === 0 ? 0.5 : blendChain[bi]!.weight);
        return 1 - baseShare;
      };
      const idleNow = now.name.includes(".idle-at-the-table.");
      // The guards let go over steps, not in one (B2220 (4)). Where the way between two poses dips his fingers
      // under the felt or carries his hand through the standing glass, the lift out of the felt and the guard
      // of the glass move the wrist on a few steps of the mix and let it go on the next (80.6, 42.5 and 7.1 mm
      // of dip on three steps after a fold). So the same mix is read once more at its half, with both guards,
      // and what they move each wrist there is laid on beforehand by the bell of the newest pose's share
      // (4 w (1 - w): nothing at either end, all of it at the half). The guards then run as before on what is
      // left. Read from the state and the tick alone; kept by no draw. Inside a sip's walk home the newest pose
      // of the chain is read the same way, so that an action ending into the idle there is drawn as it is
      // without the cut sip (row 6's pin); the glass's part stays out of it, his hand being at its glass.
      // The deal's empty reach (./dealride.ts): where his left hand stands in this mix without the deal's pose,
      // which is where it stood before the deal began. Read from the state and the tick alone; kept by no draw.
      if (dealKeys && !cutSipEase && blendChain[0]!.pose.name === rawNow.name && blendChain[0]!.pose.step === rawNow.step && dealReachShare(rawNow.step, dealKeys.still) > 0 && rawNow.step < dealKeys.still) {
        mixPoses(0);
        // As he was drawn there: his fingers over the felt and his hand out of his standing glass.
        liftBlendClearance("L");
        outOfGlass(now);
        readDealFrom();
        dealFromRead = true;
      }
      mixPoses(0.5);
      root.updateMatrixWorld(true);
      for (const arm of reachArms) arm.hand?.getWorldPosition(arm.shed);
      liftBlendClearance(undefined, salStacksTopY, idleNow ? 0.5 : restRightNow, stackShareAt(true));
      outOfGlass(now);
      root.updateMatrixWorld(true);
      for (const arm of reachArms) if (arm.hand) arm.shed.subVectors(arm.hand.getWorldPosition(_v), arm.shed);
      // The glass's guard lets go over steps too (B2220 (4), B2517 (3)). Where a cut sip's reaching pose still
      // holds the mix, his left hand's straight way to the new pose can run through the standing glass: the
      // guard then lifts his wrist over the rim for a step or two and does nothing on the step his hand is
      // past it (84 mm on one step and none on the next under "push the pot": his wrist went 124.4 mm in that
      // drawn step and 73.1 mm with the glass off the table; tests/scene.sal.walkhome-cutters, the ninth
      // cutter). So the mix is read as it stood one, two and three steps before (the newest pose that many of
      // its steps back and at the share it had then, the half's reading laid on by that share's bell; the
      // world and the chain as they are, nothing kept by a draw), and what the guard moves his wrist in each
      // is taken by GLASS_CARRY's share: along each of the three directions the largest of them. Where the
      // guard below moves his wrist less than that on this step, his wrist is brought to that much from where
      // the guard found it, and the guard runs once more. The steps on which the guard rises stay as they
      // were.
      const leftArm = reachArms[0]!;
      if (mixTopElapsed >= 1 && leftArm.hand && cutReachShare() > 0) {
        for (let back = 1; back <= GLASS_CARRY.length && back <= mixTopElapsed; back++) {
          const wBack = (mixTopLow ? homeShare01 : smoothstep01)((mixTopElapsed - back + 1) / (mixTopSteps + 1));
          const top = blendChain[0]!;
          const topPose = top.pose;
          if (topPose.as === "PLAYS") top.pose = { name: topPose.name, step: Math.max(0, topPose.step - back), as: topPose.as };
          mixPoses(wBack);
          top.pose = topPose;
          const shareBack = cutReachShare(wBack);
          root.updateMatrixWorld(true);
          if (leftArm.shed.lengthSq() >= 1e-8) {
            reachWrist(leftArm, leftArm.hand.getWorldPosition(leftArm.at).addScaledVector(leftArm.shed, 4 * wBack * (1 - wBack) * (1 - shareBack)));
          }
          liftBlendClearance("L");
          root.updateMatrixWorld(true);
          leftArm.hand.getWorldPosition(glassFrom);
          const justBack = cutReachJust(back);
          const wideBack = cutReachMixed() !== null;
          if (sipRig.clearStandingGlass(safeWorld, shareBack, justBack, wideBack)) {
            wristGuard.apply();
            sipRig.clearStandingGlass(safeWorld, shareBack, justBack, wideBack);
            liftBlendClearance("L");
            root.updateMatrixWorld(true);
            leftArm.hand.getWorldPosition(_v).sub(glassFrom);
            _v.multiplyScalar(GLASS_CARRY[back - 1]!);
            if (Math.abs(_v.x) > Math.abs(glassCarry.x)) glassCarry.x = _v.x;
            if (Math.abs(_v.y) > Math.abs(glassCarry.y)) glassCarry.y = _v.y;
            if (Math.abs(_v.z) > Math.abs(glassCarry.z)) glassCarry.z = _v.z;
          }
        }
      }
      // The lift over his money lets go over steps as well (B2220 (4), B2576 (2)). In the ease that ends a
      // cut sip's walk home his right hand comes down from his mouth to stand over his money, and the lift
      // that keeps it over the money's box came on in full on one step and went on the next, as the point
      // beyond his little finger crossed the box's corner (18, 67, 27 and 44 mm of lift on four steps running
      // under "push the pot": his wrist went 61.1 mm in the third; tests/scene.sal.walkhome-cutters, the
      // ninth cutter). So the ease is read as it stood one, two and three steps before (the cutter's pose
      // that many steps back, at the weight the ease had then; the world as it is, nothing kept by a draw),
      // and what the lift raised his right wrist in each is taken by GLASS_CARRY's share: the one that
      // raises it most. Where the lift below raises his wrist less than that on this step, his wrist is
      // brought to that much from where the lift found it, and the lift runs once more. It only raises.
      // The lift comes on over steps the same way (B2589 (1)): his hand turns down as it comes to rest, and
      // the point beyond his little finger went from 2.8 mm over the lift's line to 84.8 mm under it in one
      // step while his wrist went 34 mm (4.4 then 79.5 mm of lift; his wrist went 66.4 mm in that step where
      // the cutter's own is 21.8: sal.action.sip.2 cut at its step 41, 29 steps after the cut). So the ease
      // is read one, two and three steps ON as well (the cutter's pose that many steps on, at the weight the
      // ease will have then, as the state and the tick give them with no new start), by the same shares: the
      // lift begins before the point crosses. Read only where the ease mixes the cutter's own pose alone and
      // the cutter is that pose's action on those steps; six mixes more on such a step, none on any other.
      const rightArm = reachArms[1]!;
      moneyCarry.set(0, 0, 0);
      const easeBack = homeFromSip?.back;
      const easeAhead = homeFromSip?.ahead;
      if (easeBack && easeAhead && blendChain.length === 1 && salStacksTopY > 0 && rightArm.hand && now.as === "PLAYS" && !idleNow) {
        const top = blendChain[0]!;
        const topPose = top.pose;
        const lastStep = (clips.get(topPose.name)?.steps ?? 0) - 1;
        for (let off = -GLASS_CARRY.length; off <= GLASS_CARRY.length; off++) {
          if (off === 0) continue;
          const far = Math.abs(off);
          const wOff = off < 0 ? easeBack[far - 1] : easeAhead[far - 1];
          const stepOff = topPose.step + off;
          if (wOff === undefined || stepOff < 0 || stepOff > lastStep) continue;
          top.pose = { name: topPose.name, step: stepOff, as: topPose.as };
          mixPoses(wOff);
          top.pose = topPose;
          root.updateMatrixWorld(true);
          if (rightArm.shed.lengthSq() >= 1e-8) {
            reachWrist(rightArm, rightArm.hand.getWorldPosition(rightArm.at).addScaledVector(rightArm.shed, 4 * wOff * (1 - wOff)));
            root.updateMatrixWorld(true);
          }
          rightArm.hand.getWorldPosition(moneyFrom);
          liftBlendClearance("R", salStacksTopY, restRightWeightAt(topPose.name, stepOff), stackShareAt(false));
          root.updateMatrixWorld(true);
          rightArm.hand.getWorldPosition(_v).sub(moneyFrom).multiplyScalar(GLASS_CARRY[far - 1]!);
          if (_v.y > moneyCarry.y) moneyCarry.copy(_v);
        }
      }
      mixPoses(null);
      const w0 = blendChain[0]!.weight;
      const bell = 4 * w0 * (1 - w0);
      // B5498 (1) row 1, his right hand: a start in the middle of a mix begins the newest pose's share again,
      // and its bell with it (0.640 on a sip's step 2, 0.087 on the step an idle cut it). Where his money is
      // cleared only by the mix's share (`moneyOffAtBase`: the lift does not hold his hand over it whole) the
      // half's reading is what keeps his hand over his piles: with the bell fallen it stood 20 mm lower in one
      // step, in a pile's box, and the clear of his standing things swung his elbow for that one step (after
      // "pull in the pot" variant 2, an idle of 3 steps, a sip cut on its step 3: his right wrist 60.1 mm on
      // the cut's step and 78.8 mm back on the next, the plain cut's own 8.8). There his right hand keeps the
      // bell the mixes under the newest had on their last steps, by what the poses over each leave of it.
      let bellRight = bell;
      if (moneyOffAtBase) {
        let left = 1 - w0;
        for (let bi = 1; bi < blendChain.length; bi++) {
          const wi = blendChain[bi]!.weight;
          bellRight = Math.max(bellRight, 4 * wi * (1 - wi) * left);
          left *= 1 - wi;
        }
      }
      // The half was read with the glass's guard on the far side. Where a cut sip's reaching pose still holds
      // the mix the guard is on the sip's side by that share, so his left wrist takes the half's reading only
      // by the rest (it lifted the wrist 19.6 mm on the step after the cut, against a push that was not made).
      const bellLeft = bell * (1 - cutReachShare());
      root.updateMatrixWorld(true);
      for (const arm of reachArms) {
        if (!arm.hand || arm.shed.lengthSq() < 1e-8) continue;
        reachWrist(arm, arm.hand.getWorldPosition(arm.at).addScaledVector(arm.shed, arm === reachArms[0] ? bellLeft : bellRight));
      }
      const blendRestW = idleNow ? (blendChain[0]?.weight ?? 1) : restRightNow;
      const moneyCarried = moneyCarry.y > 1e-4 && !!rightArm.hand;
      if (moneyCarried) {
        root.updateMatrixWorld(true);
        rightArm.hand!.getWorldPosition(moneyFrom);
      }
      liftBlendClearance(undefined, salStacksTopY, blendRestW, stackShareAt(false));
      if (moneyCarried) {
        root.updateMatrixWorld(true);
        if (rightArm.hand!.getWorldPosition(_v).y - moneyFrom.y < moneyCarry.y) {
          reachWrist(rightArm, _v.copy(moneyFrom).add(moneyCarry));
          liftBlendClearance("R", salStacksTopY, blendRestW, stackShareAt(false));
        }
      }
    } else {
      if (now.stroke) poseStroke(now, now.stroke);
      else pose(now.name, now.step);
      if (salStacksTopY > 0) {
        liftBlendClearance("R", salStacksTopY, restRightNow);
      }
      // sal.action.sip.3@21 -> @22 has a 0.3006 rad torso return in the baked clip (0.0006 rad over 0.30);
      // pre-easing body.head by +0.004 rad (~0.23 deg) at step 21 brings 21->22 to 0.2966 rad (< 0.30)
      // while keeping the mouth within 1.2 mm (< 2 mm) of the clip alone and moving no hand bone.
      if (now.as === "PLAYS" && now.name === "sal.action.sip.3" && now.step === 21) {
        body.head.quaternion.multiply(_q0.setFromAxisAngle(_a.set(1, 0, 0), 0.004));
      }
      // B1038 (3): sal.action.sip.2@52 -> @53 raises the cigar in R hand 60.08..60.3 mm (0.3 mm over 60 mm)
      // while @53 -> @54 is 53.25 mm; nudging upper_arm_R 6% back toward step 52 at step 53 splits the two
      // steps to ~56.5 / ~56.8 mm (both strictly <= 60 mm) with zero change to grab/back/take/return.
      if (now.name === "sal.action.sip.2" && now.step === 53 && restUpperArmR) {
        _q0.copy(restUpperArmR.quaternion);
        poseRaw("sal.action.sip.2", 52);
        const q52 = _q1.copy(restUpperArmR.quaternion);
        pose(now.name, now.step);
        if (salStacksTopY > 0) liftBlendClearance("R", salStacksTopY, restRightNow);
        restUpperArmR.quaternion.copy(_q0).slerp(q52, 0.06);
      }
    }
    root.updateMatrixWorld(true);
    order.push("action");
    // 1b. Sal's shop serve (B368) & take-off (B931 (1)): compute target & lean from
    // `(world.shop.serve | world.shop.takeOff, world.things, tick)` and apply the forward spine lean
    // before `faceAt` so his head/eyes track from the leaned torso.
    let servePlan: ServePlan | null = null;
    let isTakeOffPlan = false;
    // True where the plan is his hand's for the extra he slides back (./slideback.ts): laid by the serve's rig as a take-off's is.
    let isSlidePlan = false;
    let slideMend = 0;
    // The roll break (./rollbreak.ts): how much of a turn of his chest away from the arm that is out is taken off.
    let rollSquare = 0;
    let slideOtherKept = false;
    // C, a trial (B3795 (3)): the turn of his chest for a take-off's lean, laid with the shoulders' yaw below.
    let takeYaw = 0;
    // B9557: true where the plan is the shop serve's and his left arm serves: his right hand's way to and from
    // the money he pays with goes on beside it (it was dropped under every plan: his right wrist stepped
    // 82 mm on the tick his serve was taken up again after his ante, his hand still on its way back).
    let payBesideServe = false;
    // B9557: the serve's plan going out on the ticks another action has cut his "serve" (./serve.ts, `armOut`).
    let serveArmOut: ServePlan | null = null;
    // B9633: the lean of a serve that ended is going out on this tick (./serve.ts, `leanOut`).
    let serveLeanOut = false;
    // B9668: the arm that reached under going home while his other arm serves (./serve.ts, `sideOut`).
    let serveSideOut: ServePlan | null = null;
    // B9815: the spare arm's ready hold going out under an action that has cut the serve (below, where it is laid).
    let serveSpareOut: ServePlan | null = null;
    if (!play) {
      const worldThings = (safeWorld as { things?: { list?: readonly Thing[] } }).things?.list;
      // B3114: the lean comes in from the start of his "serve", goes out under an action that cuts it, and goes on
      // after the shop has ended its serve until his hand is home (./serve.ts `serveLeanAt`): no step at a seam.
      const liveServe = (safeWorld as { shop?: { serve?: ShopServe | null } }).shop?.serve ?? null;
      const served = serveLeanAt(s, liveServe, worldThings, safeTick, c, () => serveRig.measureRestShoulders(), serveRig.palmReachM);
      let leanRad = 0;
      if (served && served.plan) {
        takeOffTracker.reset();
        servePlan = served.plan;
        leanRad = served.leanRad;
        payBesideServe = served.plan.side === "L";
        serveSideOut = served.sideOut ?? null;
      } else {
        serveArmOut = served?.armOut ?? null;
        // B9815, B9864: HIS SPARE HAND DOES NOT JUMP WHERE AN ACTION CUTS A SERVE. Both hands come up ready and the
        // spare one goes home over the slide's first ticks (./serve.ts `sideOut`); a cut serve has no plan and so
        // had no `sideOut`: MEASURED (tests/talk.sparecut.test.ts, sal_scene_second's P3) his left wrist 99.5 mm
        // in the tick "take a fold" cut a right-hand carry on its 8th tick. The serve is asked once more as if
        // it were still his action, for the spare arm's share alone (nothing else of that answer is used), and
        // that share goes out by the cut's own ease (SERVE_ARM_EASE_TICKS from the tick the action began): the
        // same share as the tick before on the cut's first tick, 0 at the latest when the ease is over.
        const cutServe = s.action !== "serve" && s.cutOf?.action === "serve" ? s.cutOf : null;
        if (cutServe && served) {
          const began = Number.isFinite(s.actionSince) ? s.actionSince : safeTick;
          const out = 1 - Math.min(1, Math.max(0, (safeTick - began) / SERVE_ARM_EASE_TICKS));
          const spare = out > 0
            ? serveLeanAt({ action: "serve", actionSince: Number.isFinite(cutServe.since) ? cutServe.since : began }, liveServe, worldThings, safeTick, c, () => serveRig.measureRestShoulders(), serveRig.palmReachM)?.sideOut
            : null;
          const share = (spare?.armIn ?? 0) * out;
          if (spare && share > 0) {
            serveSpareOut = { ...spare, armIn: share, readyPalm: spare.readyPalm ? { ...spare.readyPalm, weight: smoothstep01(share) } : undefined };
          }
        }
        const shopTakeOff = (safeWorld as { shop?: { takeOff?: ShopTakeOff | null } }).shop?.takeOff ?? null;
        // B3291 (2): asked also on a tick the shop names nothing, while the tracker holds the run back of a take-off
        // called off before the touch (`held`): the shop's field is null from the call on, the reach runs back.
        if (shopTakeOff || takeOffTracker.held()) {
          body.holds.L.getWorldPosition(restHoldV);
          const holdL: [number, number, number] = [restHoldV.x, restHoldV.y, restHoldV.z];
          body.holds.R.getWorldPosition(restHoldV);
          const holdR: [number, number, number] = [restHoldV.x, restHoldV.y, restHoldV.z];
          servePlan = takeOffTracker.planAt(
            shopTakeOff,
            worldThings,
            safeTick,
            serveRig.measureRestShoulders(),
            { L: holdL, R: holdR },
            serveRig.palmReachM,
          );
          isTakeOffPlan = servePlan !== null;
        }
        // A take-off's lean is its own; else the lean of a serve another action has cut, on its way out.
        leanRad = servePlan ? servePlan.leanRad : served ? served.leanRad : 0;
      }
      if (isTakeOffPlan && servePlan) takeYaw = takeOffTrunkYawRad(Math.min(leanRad, MAX_LEAN_RAD), servePlan.side);
      // 1b'. The extra he slides back (./slideback.ts, B5.01): where no serve and no take-off has him, his hand
      // goes to the stacks the table sends back under his name. From the stamps and the tick alone.
      if (!servePlan && leanRad <= 0) {
        const slid = slideBackIn(worldThings, safeTick);
        // A roll of the player's he breaks (./rollbreak.ts): the same rig and the same rules, another way of the hold.
        const broke = slid ? null : rollBreakIn(worldThings, safeTick);
        // The keys the player staked and lost (./keys.ts; the lead's B9509): the same rig and the same rules again.
        const took = slid || broke ? null : keysTakeIn(worldThings, safeTick, s);
        const back = slid ?? broke ?? took;
        if (back) {
          body.holds.L.getWorldPosition(restHoldV);
          const holdL: [number, number, number] = [restHoldV.x, restHoldV.y, restHoldV.z];
          body.holds.R.getWorldPosition(restHoldV);
          const holdR: [number, number, number] = [restHoldV.x, restHoldV.y, restHoldV.z];
          // The rig sets both collarbones to rest to measure; they are given back as they stood.
          const cL = slideCollar.L, cR = slideCollar.R;
          if (cL) _slideCollarQ.copy(cL.quaternion);
          if (cR) _slideCollarQ2.copy(cR.quaternion);
          const restShoulders = serveRig.measureRestShoulders();
          if (cL) cL.quaternion.copy(_slideCollarQ);
          if (cR) cR.quaternion.copy(_slideCollarQ2);
          leanRad = took ? keysLeanAt(took, safeTick, restShoulders, serveRig.palmReachM, s) : broke ? rollBreakLeanAt(broke, safeTick, restShoulders, serveRig.palmReachM, s) : slideBackLeanAt(slid, safeTick, restShoulders, serveRig.palmReachM, s);
          servePlan = took ? keysPlanAt(took, safeTick, { L: holdL, R: holdR }, leanRad, s) : broke ? rollBreakPlanAt(broke, safeTick, { L: holdL, R: holdR }, leanRad, s) : slideBackPlanAt(slid, safeTick, { L: holdL, R: holdR }, leanRad, s);
          isSlidePlan = servePlan !== null;
          // The keys past his arm and his lean: his chest turns, the reaching shoulder forward (./keys.ts `keysTurnAt`).
          if (took && servePlan) takeYaw = keysTurnAt(took, safeTick, restShoulders, serveRig.palmReachM, s);
          keysMendMore = took !== null && servePlan !== null;
          slideMend = !isSlidePlan ? 0 : took ? keysMendAt(took, safeTick, s) : broke ? rollBreakMendAt(broke, safeTick, s) : slideBackMendAt(slid, safeTick, s);
          rollSquare = broke && servePlan ? rollBreakSquareAt(broke, safeTick, s) : 0;
          // His other arm: toward its rest in his idle by the plan's own weight, so it plays no part of the
          // stand-in performance beside the hand on the stacks (the lead's B8391).
          // Where that wrist then stands in the room, before any lean of the plan's, is kept: it is laid there
          // again after the lean (below), so his trunk leans and the resting hand does not ride it into his glass
          // (MEASURED riding it, seed 1: a bone of that hand 36.9 mm inside the glass's wall).
          if (servePlan) {
            const otherSide = servePlan.side === "L" ? "R" : "L";
            const other = slideRest[otherSide];
            for (let i = 0; i < other.bones.length; i++) other.bones[i]!.quaternion.slerp(other.q[i]!, servePlan.armWeight);
            const hand = reachArms[otherSide === "L" ? 0 : 1]!.hand;
            if (hand) {
              root.updateMatrixWorld(true);
              hand.getWorldPosition(_slideOtherP);
              // On the way to its rest it goes over an arc, none at either end (MEASURED without, seed 1: a
              // bone of a finger 14.5 mm inside the glass's wall under its rim on 5 ticks of the way).
              if (safeTick < back.touch) _slideOtherP.y += (took ? KEYS_TAKE.otherLiftM : SLIDE_BACK.otherLiftM) * Math.sin(Math.PI * servePlan.armWeight);
              hand.getWorldQuaternion(_slideOtherQ);
              slideOtherKept = true;
            }
          }
        }
      }
      // B9633: a serve that ended with its plan still leaning, and no plan has him now: what is left of that
      // lean goes out and does not step.
      const leanOut = served?.leanOut ?? 0;
      if (!servePlan && leanRad <= 0 && leanOut > 0) {
        leanRad = leanOut;
        serveLeanOut = true;
      }
      // B9808 (the lead, Dec 16, 2026): HIS FREE HAND DOES NOT RIDE A SERVE'S LEAN INTO HIS OWN GLASS.
      // The serve's lean turns his trunk, and the arm that does not serve, his action's own, rode it: MEASURED
      // (tests/talk.glassserve.test.ts, rough, three nights) the base of his left little finger 20.6 to 23.5 mm
      // INSIDE the solid of glass.Sal while his right hand served the tonic and the dice, on 11 to 19 ticks of the
      // way out and again of the way home, and on 35 of 40 ticks of every shove by the floor. As the slide back,
      // the keys and the roll already have it for their other hand (above): where that wrist stands in the room
      // before the lean is kept, with the hand's turn, and laid there again right after the lean, before every
      // layer that follows (the spare arm's ready hold, the serving arm, the clear of the felt and rail), which
      // go on from there as they did. No share of its own: with no lean nothing is kept and nothing moves, and
      // the lean has its own ease in and out.
      // WHICH HAND: the other one than the serve's plan has, on the ticks an action has cut the serve too (there
      // the plan is asked once more for its side; `armOut` has it only while the serving arm is on its way out).
      // Not under a take-off's, a slide back's, a roll's or the keys' plan: those are their own.
      let serveFreeArm: (typeof reachArms)[number] | null = null;
      if (leanRad > 0 && served && !isTakeOffPlan && !isSlidePlan) {
        let side = served.plan?.side ?? served.armOut?.side ?? null;
        if (!side && !servePlan) {
          const after = liveServe ?? serveAfterOf(worldThings, safeTick);
          side = after ? (servePlanAt(after, worldThings, safeTick, c, serveRig.measureRestShoulders(), serveRig.palmReachM)?.side ?? null) : null;
        }
        // ONLY HIS LEFT HAND, the one his glass stands by (./serve.ts SAL_GLASS_XZ, x over 0): where his left arm
        // serves, his right hand rides the lean as it always did (MEASURED with both kept: tests/talk.servelean,
        // shop list night, his right wrist on the tick 2092 of his call's way to the ante after a serve of his
        // left hand had ended, 59.57 mm with the lean under it and 62.13 mm without; the table's bar is 60).
        const arm = side === "R" ? reachArms[0]! : null;
        if (arm?.hand?.parent) {
          root.updateMatrixWorld(true);
          arm.hand.getWorldPosition(_serveFreeP);
          arm.hand.getWorldQuaternion(_serveFreeQ);
          serveFreeArm = arm;
        }
      }
      if (leanRad > 0) serveRig.applyLean(leanRad);
      if (serveFreeArm?.hand?.parent) {
        root.updateMatrixWorld(true);
        reachWrist(serveFreeArm, _serveFreeP);
        serveFreeArm.hand.parent.getWorldQuaternion(_riseP);
        serveFreeArm.hand.quaternion.copy(_riseP.invert()).multiply(_serveFreeQ);
        serveFreeArm.hand.updateMatrixWorld(true);
      }
    }
    // 1c. His take of money owed (the lead's B8265): the pelvis up and to the rail, the spine's bend, the legs
    // solved to his feet, before the face is asked so his head and eyes go from the body as it stands. The
    // arm is laid last (below), after everything else of his body.
    let fineStep: FineStep | null = null;
    if (!play && fineRig) {
      const fine = fineOn(s as { action: string; actionSince: number; actionUntil: number; args?: readonly unknown[] }, safeTick, k);
      if (fine) {
        root.updateMatrixWorld(true);
        root.getWorldPosition(_fineSeat);
        _fineZ.setFromMatrixColumn(root.matrixWorld, 2);
        const seat = { at: [_fineSeat.x, _fineSeat.y, _fineSeat.z] as [number, number, number], forward: [_fineZ.x, 0, _fineZ.z] as [number, number, number] };
        fineStep = fineStepAt(fine.j, fine.ticks, k, fine.ask, fineRoom(FINE_PIVOTS.holdRest, seat.at, seat.forward), seat);
        // B9591: begun on an action cut short, both his arms come to the take's places over its first steps.
        const fineSeam = fineSeamOf(s, fine.j, fine.ticks, k);
        if (fineSeam !== undefined) fineStep = { ...fineStep, seam: fineSeam };
        fineRig.note();
        fineRig.body(fineStep);
        order.push("take");
      }
    }
    // 2. The face. The seat is his own, at this tick, before any look: the point between his eyes, and the way
    // the bone `head` faces and its up as the action left them.
    let face = o.face;
    // His face's shapes with no row said, for the rim's aim at his lips (see where it is read).
    let quietShapes: Record<string, number> | null = null;
    // THE FACE AS IT STOOD ON HIS BODY'S LAST STEP (the lead's B2270 (2) and B2350 (4), Dec 7, 2026: "both calls
    // read the face as it stood on his body's last step"). With his face drawn smooth (`stepped` false, the page),
    // between two steps of his body his mouth's shapes and his breath go on on every tick, and two calls that
    // place his left hand read them: `sipRig.apply` lays the hold on the lips' point read from the live lip
    // vertices, and `clearStandingGlass` is a search in stages that a chest 0.1 mm higher ends on another stage
    // of. MEASURED on 5609903a, seed 2: his left hold went 28.0 and 28.1 mm on ticks 53,625 and 53,627 (a sip
    // cut by line A3.07) and 28.0 mm on tick 42,171 (no sip) from the same pose, his shoulders standing. On those
    // ticks the calls are made with this face's shapes and breath on him; the live face is put back after them
    // (tests/men.salholdstands). Null on his body's steps, in a play and with his face in its steps.
    // His shoulders' YAW in those calls is the live one, not the step's (Dec 7, 2026; Sal's scene's second
    // builder's note on cb91bd57): with the step's yaw his arm rode up to three ticks of the look's turn after the
    // clearing was solved, MEASURED seed 2 / 1987 / 3: 95 / 168 / 136 ticks with his left hand over 2 mm inside
    // his standing glass, 5.03 mm at the most (tests/men.salglassbetween). What is laid back after the calls is
    // then his breath alone, and no more of it than STEP_BREATH_RIDE_M: where his live breath stands further from
    // the step's than that (a laugh's first step: MEASURED seed 3, tick 81,513, his chest 3.4 mm lower one tick
    // after his step and his left hand 2.21 mm inside the glass with it), the calls take the live breath.
    // THE KNOWN REST (Sal's scene's second builder, 5:11 AM MT, Dec 7): the breath's choice is a step, not a
    // blend. On a tick the live breath is taken the calls are made again on a chest that moves on each tick, which
    // is what cb91bd57 took away; tests/men.salholdstands on three seeds is the only guard of it (3.9 mm at the
    // most there).
    let stepFace: Face | null = null;
    if (!face) {
      const eyeL = head.eyes.left;
      const eyeR = head.eyes.right;
      let eyeHalfM: number | undefined;
      if (eyeL && eyeR) {
        _v.copy(eyeL.getWorldPosition(_a)).add(eyeR.getWorldPosition(_b)).multiplyScalar(0.5);
        eyeHalfM = _a.distanceTo(_b) / 2;
      } else head.root.getWorldPosition(_v);
      body.head.getWorldQuaternion(_now);
      root.getWorldQuaternion(_man);
      // the action's own turn of the head, in the room: where the bone stands now over where it stands at rest
      _want.copy(_man).multiply(headRest).invert().premultiply(_now).multiply(_man);
      const forward = _a.set(0, 0, 1).applyQuaternion(_want);
      const up = _b.set(0, 1, 0).applyQuaternion(_want);
      const told = faceBodyOf(s, safeTick, safeWorld.seed, SAL, c, man.stepped);
      const puff = puffTold(told.puff, now);
      // The row his face plays (src/scenes/men/facerow.ts): the file of the face's row, which on 1 to 3 ticks a play is
      // ahead of his body's (`rowWorld`); the rim's aim below asks whether a row's file is on his face by these two.
      const performance = options.lines?.get(rowWorld.men.Sal.lineId) ?? null;
      const lastPerformance = options.lines?.get(rowWorld.men.Sal.lastLineId) ?? null;
      const seat: Seat = { eyes: [_v.x, _v.y, _v.z], forward: [forward.x, forward.y, forward.z], up: [up.x, up.y, up.z], eyeHalfM };
      const bodyTold = {
        puff,
        smile: told.smile,
        brow: told.brow,
        laugh: s.action === "laugh" ? { since: s.actionSince, until: s.actionUntil, open: told.mouthOpen } : undefined,
      };
      face = faceAt({
        man: "Sal",
        world: faceWorld,
        tick: faceTick,
        config: c,
        performance,
        lastPerformance,
        seat,
        body: bodyTold,
        stepped: man.stepped,
        head: head.numbers,
      });
      // On the ticks his face's row is ahead of his body's (1 to 3 a play), the breath (it lifts his chest) stays
      // his body's row's: a second read on his body's row, made on those ticks alone.
      if (rowWorld !== safeWorld) {
        face = withBodyBreath(
          face,
          faceAt({
            man: "Sal",
            world: faceShift === 0 ? safeWorld : { ...safeWorld, men: { ...safeWorld.men, Sal: shiftManTicks(safeWorld.men.Sal, faceShift) } },
            tick: faceTick,
            config: c,
            performance: options.lines?.get(s.lineId) ?? null,
            lastPerformance: options.lines?.get(s.lastLineId) ?? null,
            seat,
            body: bodyTold,
            stepped: man.stepped,
            head: head.numbers,
          }),
        );
      }
      // B2610 (1): with a row's file on his face and the glass on its way to or from his lips, the rim is aimed
      // at his lips as his face has them with no row said (the same face at the same tick, the row taken out
      // of the state), so his hand does not move with his speech. With no row's file: the lips as they are.
      // One read a tick, made below where the tick the left hand's calls read is known: the tick of his body's
      // last step where `stepFace` is made, this tick where it is not.
      const rimAimed = now.as === "PLAYS" && sipLipsWeight(now.name, now.step) > 0;
      const quietRead = (world: FaceWorld, tick: number, bodyThen: typeof bodyTold): Record<string, number> =>
        sanitizeFace(
          faceAt({
            man: "Sal",
            world: { ...world, men: { ...world.men, Sal: { ...world.men.Sal, lineId: null, lastLineId: null } } },
            tick,
            config: c,
            performance: null,
            lastPerformance: null,
            seat,
            body: bodyThen,
            stepped: man.stepped,
            head: head.numbers,
          }),
        ).shapes;
      // Sal sits at the head of the table, so 3D straight-line gaze sweeps between Vince and Donnie pass
      // close to z = 0 where atan2(x, z) peaks (> 0.35 rad/step) near yaw = 0 while moving slowly near
      // +/-headMaxDegrees.yaw. This stateless odd cubic bijection preserves 0 and +/-M exactly, keeps
      // mid-turn lookFromNow handoffs continuous, and shifts the tiny yaw delta onto the eyes so gaze
      // stays on target while every head turn stays under 0.30 rad/step (B703 (2)).
      const headMaxYaw = (c.faces.live.headMaxDegrees.yaw * Math.PI) / 180;
      if (headMaxYaw > 0 && Math.abs(face.head.yaw) < headMaxYaw) {
        const y = face.head.yaw;
        const u = y / headMaxYaw;
        const easedYaw = y * (0.65 + 0.35 * u * u);
        const deltaYaw = y - easedYaw;
        const lim = head.numbers.eyeTurnDegrees;
        const use = c.faces.live.eyeUse;
        const rad = Math.PI / 180;
        const shiftEye = (e: { yaw: number; pitch: number }, left: boolean) => {
          const ey = e.yaw + deltaYaw;
          const top = ((left ? ey > 0 : ey < 0) ? lim.out : lim.in) * rad * use;
          return { yaw: Math.max(-top, Math.min(top, ey)), pitch: e.pitch };
        };
        face = {
          ...face,
          head: { ...face.head, yaw: easedYaw },
          eyes: { left: shiftEye(face.eyes.left, true), right: shiftEye(face.eyes.right, false) },
        };
      }
      // B1694 (2): while the sip's hold is on its way (its first step to the step before `grab`) a look does
      // not begin to turn his shoulders: they stay where the look had them on the sip's first tick, and the
      // eyes carry what they do not turn (src/scenes/men/lookhold.ts). The head is not touched.
      let heldForSip = false;
      if (!play && now === rawNow && rawNow.as === "PLAYS" && s.action === "sip") {
        const wayRow = clips.get(rawNow.name)?.steps === SIP_GLASS_WINDOWS[rawNow.name]?.steps ? SIP_GLASS_WINDOWS[rawNow.name] : undefined;
        if (onHoldsWay(rawNow.step, wayRow)) {
          const first = Math.max(0, faceTick - Math.max(0, safeTick - s.actionSince));
          // read from his seat at rest (his eyes' rest point, the way his root faces), so the action's own
          // turn of the head does not move the held yaw from step to step
          const ahead = _a.set(0, 0, 1).applyQuaternion(_man);
          const top = _b.set(0, 1, 0).applyQuaternion(_man);
          const atRest: Seat = { eyes: seatedHead("Sal", c), forward: [ahead.x, ahead.y, ahead.z], up: [top.x, top.y, top.z] };
          face = withShouldersHeld(face, shouldersYawAt(faceWorld, "Sal", first, c, atRest, head.numbers), head.numbers, c);
          heldForSip = true;
        }
      }
      // A card of his on its way between row and hand (the table's `stepFanWays`: the way stands on the tick his
      // body steps and goes on the others): between two steps of his body the look does not turn his shoulders,
      // they stand where the look had them on his body's last step, so his hold goes on his body's steps alone.
      // Not under the sip's own hold above, which has them stand already
      // (src/scenes/men/lookhold.ts; tests/table.fansteps: no way goes on while his hold steps).
      if (!play && !heldForSip) {
        const gone = sinceBodyStep(safeTick, s.actionSince, k);
        if (gone > 0 && cardOnWay(safeWorld, "Sal")) face = withShouldersHeld(face, shouldersYawAt(faceWorld, "Sal", Math.max(0, faceTick - gone), c, seat, head.numbers), head.numbers, c);
      }
      /** The world his step's face is read from: this tick's, with the talk as it stood on his step (steptalk.ts; B2905 (C)). */
      const stepWorldAt = (gone: number): Readonly<FaceWorld> => {
        const told = { ...safeWorld, talk: { ...safeWorld.talk, speaking: speakingOnStep(safeWorld.talk.speaking, safeWorld.men, safeTick - gone, safeTick) } };
        return faceShift === 0 ? told : { ...told, men: { ...told.men, Sal: shiftManTicks(told.men.Sal, faceShift) } };
      };
      /** His face as it stood on his body's last step, `gone` ticks ago, on the row his body plays. */
      const stepFaceAt = (gone: number): Face => {
        const toldThen = faceBodyOf(s, safeTick - gone, safeWorld.seed, SAL, c, man.stepped);
        return sanitizeFace(
          faceAt({
            man: "Sal",
            world: stepWorldAt(gone),
            tick: faceTick - gone,
            config: c,
            performance: options.lines?.get(s.lineId) ?? null,
            lastPerformance: options.lines?.get(s.lastLineId) ?? null,
            seat,
            body: {
              puff: puffTold(toldThen.puff, now),
              smile: toldThen.smile,
              brow: toldThen.brow,
              laugh: s.action === "laugh" ? { since: s.actionSince, until: s.actionUntil, open: toldThen.mouthOpen } : undefined,
            },
            stepped: man.stepped,
            head: head.numbers,
          }),
        );
      };
      // Not under a serve's plan: the serve lays his hands itself and the step's face is not read there
      // (`stepRead` below), so the serve pays nothing for it (Sal's scene's second builder's note, Dec 7, 2026).
      if (!play && !man.stepped && !servePlan) {
        const gone = sinceBodyStep(safeTick, s.actionSince, k);
        if (gone > 0 && faceTick >= gone) {
          const toldThen = faceBodyOf(s, safeTick - gone, safeWorld.seed, SAL, c, man.stepped);
          stepFace = stepFaceAt(gone);
          // The quiet read on the same tick as `stepFace`, with the same body and the row his body plays (the
          // men's builder and Sal's wrist's builder, Dec 7, 2026): the calls below read that step's face, so
          // the rim's aim does not move between two steps of his body with the quiet face either.
          if (rimAimed && (options.lines?.get(s.lineId) || options.lines?.get(s.lastLineId))) {
            quietShapes = quietRead(
              stepWorldAt(gone),
              faceTick - gone,
              {
                puff: puffTold(toldThen.puff, now),
                smile: toldThen.smile,
                brow: toldThen.brow,
                laugh: s.action === "laugh" ? { since: s.actionSince, until: s.actionUntil, open: toldThen.mouthOpen } : undefined,
              },
            );
          }
        }
      }
      if (!stepFace && rimAimed && (performance || lastPerformance)) quietShapes = quietRead(faceWorld, faceTick, bodyTold);
      // HIS BODY READS HIS FACE AT ITS OWN WHOLE STEP (the lead's B2864, Dec 7, 2026: "B1298 (4) eased the mouth,
      // lids, brows and laugh between the 15 Hz steps; it was not to move the body between its steps. ... the
      // body's reads of the face (the shoulders' turn and the breath on the chest ...) are taken at the body's
      // whole step whether the face is stepped or smooth; the face's own shapes stay eased"). With his face drawn
      // smooth, on a tick between two steps of his body the yaw his shoulders are turned by and the breath his
      // chest is lifted by are those of his face as it stood on his body's last step; what his shoulders do not
      // turn goes to his eyes, inside their own turn (src/scenes/men/lookhold.ts). Under the sip's own hold of
      // his shoulders (B1694 (2)) the yaw stands already and is left. Under a serve's plan the step's face is
      // read here for these two alone. MEASURED before it (tests/scene.sal.body-wholestep, seed 2, c1d5a46d): his
      // left hold over 0.01 mm on 51,781 of 53,724 off-step ticks, 419 of them over 5 mm, 22.31 mm at the most.
      if (!play && !man.stepped) {
        const gone = sinceBodyStep(safeTick, s.actionSince, k);
        if (gone > 0 && faceTick >= gone) {
          const then = stepFace ?? stepFaceAt(gone);
          if (!heldForSip) face = withShouldersHeld(face, then.shoulders.yaw, head.numbers, c);
          face = withBodyBreath(face, then);
        }
      }
    }
    face = sanitizeFace(face);
    // Flare the cigar's glowing red ember during puff draws; restore rest glow otherwise.
    const emberPuff = Math.max(0, Math.min(1, Math.max(builtPuffAt(now), Math.min(1, (face.shapes.mouthPucker ?? 0) * 2))));
    for (const e of embers) {
      e.mat.emissive.copy(e.baseColor).lerp(EMBER_HOT, emberPuff);
      e.mat.emissiveIntensity = e.baseIntensity + 8.0 * emberPuff;
    }
    order.push("faceAt");
    // The look held still round the cigar's take (LOOK_STILL) and through a sip (B707: eased out over
    // grab-6..grab, nil on grab..back, eased back in over back..back+6), eased across blendChain on cuts
    // so head, neck and shoulders never snap and the glass hold stays within 5 mm / 1 deg of the clip.
    const lookOf = (p: Now): number => {
      if (p.as !== "PLAYS") return 1;
      const steps = clips.get(p.name)?.steps;
      const cRow = steps === cigar[p.name]?.steps ? cigar[p.name] : undefined;
      const gRow = steps === SIP_GLASS_WINDOWS[p.name]?.steps ? SIP_GLASS_WINDOWS[p.name] : undefined;
      return Math.min(lookWeight(p.step, cRow), sipLookWeight(p.step, gRow));
    };
    // B798 / B1129: ease shoulders.yaw across the full pre-grab (0..grab) and post-back (back..steps-1)
    // spans of a sip so shoulder turn-back never stacks onto sip.3's R-hand cigar reach (> 60 mm/tick).
    const shoulderLookOf = (p: Now): number => {
      const base = lookOf(p);
      if (p.as !== "PLAYS") return base;
      const steps = clips.get(p.name)?.steps;
      const gRow = steps === SIP_GLASS_WINDOWS[p.name]?.steps ? SIP_GLASS_WINDOWS[p.name] : undefined;
      if (!gRow) return base;
      if (p.step >= gRow.grab && p.step <= gRow.back) return 0;
      if (p.step < gRow.grab) {
        const span = Math.max(1, gRow.grab);
        return Math.min(base, 1 - smoothstep01(p.step / span));
      }
      const span = Math.max(1, gRow.steps - 1 - gRow.back);
      return Math.min(base, smoothstep01((p.step - gRow.back) / span));
    };
    let look = lookOf(now);
    let shoulderLook = shoulderLookOf(now);
    if (blendBase && blendChain.length > 0) {
      look = lookOf(blendBase);
      shoulderLook = shoulderLookOf(blendBase);
      for (let bi = blendChain.length - 1; bi >= 0; bi--) {
        const seg = blendChain[bi]!;
        look = look + (lookOf(seg.pose) - look) * seg.weight;
        shoulderLook = shoulderLook + (shoulderLookOf(seg.pose) - shoulderLook) * seg.weight;
      }
    }
    if (look < 1 || shoulderLook < 1) {
      const from: Face = face;
      const lim = head.numbers.eyeTurnDegrees;
      const use = c.faces.live.eyeUse;
      const rad = Math.PI / 180;
      const eye = (e: { yaw: number; pitch: number }, left: boolean): { yaw: number; pitch: number } => {
        const yaw = e.yaw + (1 - look) * from.head.yaw;
        const top = ((left ? yaw > 0 : yaw < 0) ? lim.out : lim.in) * rad * use;
        return { yaw: Math.max(-top, Math.min(top, yaw)), pitch: Math.max(-lim.up * rad * use, Math.min(lim.down * rad * use, e.pitch + (1 - look) * from.head.pitch)) };
      };
      face = {
        ...from,
        eyes: { left: eye(from.eyes.left, true), right: eye(from.eyes.right, false) },
        head: { yaw: from.head.yaw * look, pitch: from.head.pitch * look, roll: from.head.roll * look },
        shoulders: { yaw: from.shoulders.yaw * shoulderLook },
      };
    }
    // The roll break (./rollbreak.ts): a look that has his chest turned AWAY from the arm that is out for the
    // roll (MEASURED seed 5, his look at Vince: 9 to 17 degrees, his right shoulder about 100 mm back, the roll
    // not reached) is eased out over the reach and in again on the way home; his eyes carry what the chest does
    // not turn, as under his sip's hold. A turn toward that arm stands. No tick and no look of his is changed.
    if (rollSquare > 0 && servePlan) {
      const yaw = face.shoulders.yaw;
      if (servePlan.side === "R" ? yaw < 0 : yaw > 0) face = withShouldersHeld(face, yaw * (1 - rollSquare), head.numbers, c);
    }
    // 3 and 4.
    if (own && own.mouthExtraTurnZRad) {
      own.mouthExtraClipWeight = now.as === "PLAYS" ? mouthExtraWeight(now.step, cigar[now.name]) : 1;
    }
    applyFace(head, face);
    applyHair(head, shopHairOf(world)); // the shop's clippers and tonic (src/faces/hair.ts); writes only when a flag of his changed
    if (own && own.heldBy === null) {
      if (!own.mouthExtraTurnZRad) {
        if (!own.rideM) own.node.position.set(own.rest[0], own.rest[1], own.rest[2]);
        own.node.quaternion.copy(own.restTurn);
      }
      own.node.scale.copy(own.restSize);
    }
    order.push("applyFace");
    // In his hand near the take and the return: the rest place plus this frame's ride, by the weight.
    // B5520 (2): ease out any mouth-hold-only cigar lift over 2 steps inside the hand span (liftW: 1 -> 0.5 -> 0 -> 0.5 -> 1).
    let handTarget: THREE.Matrix4 | null = null;
    if (handHome && own && own.rideM && own.heldBy !== null) {
      const at = rideOf(own.rest, own.rideM, face.shapes);
      _p0.set(own.rest[0] + (at[0] - own.rest[0]) * riding, own.rest[1] + (at[1] - own.rest[1]) * riding, own.rest[2] + (at[2] - own.rest[2]) * riding);
      handTarget = _mlOut.copy(handHome).multiply(_n.compose(_p0, own.restTurn, own.restSize));
    } else if (inHandNow && own && own.heldBy !== null) {
      // In his hand away from them: where the take puts it, by the two files alone.
      handTarget = _mlOut.copy(inHandNow);
    }
    if (handTarget && own && own.heldBy !== null) {
      if (liftW < 1 && own.handRest && own.handRestTurn) {
        _mlRest.compose(_mlP.set(own.rest[0], own.rest[1], own.rest[2]), own.restTurn, own.restSize);
        _mlP.set(
          own.handRest[0] + (own.rest[0] - own.handRest[0]) * liftW,
          own.handRest[1] + (own.rest[1] - own.handRest[1]) * liftW,
          own.handRest[2] + (own.rest[2] - own.handRest[2]) * liftW,
        );
        _mlQ.copy(own.handRestTurn).slerp(own.restTurn, liftW);
        _mlCur.compose(_mlP, _mlQ, own.restSize);
        _mlDelta.copy(_mlRest).invert().multiply(_mlCur);
        handTarget.multiply(_mlDelta);
      }
      handTarget.decompose(own.node.position, own.node.quaternion, own.node.scale);
    }
    applyBody(body, face);
    order.push("applyBody");
    // 5. The scene's two: the shoulders and the chest, on top, from this frame's pose alone.
    // With the sip's own hold of the shoulders (B1694 (2)) the yaw is the same on every tick of it: the live one.
    const stepRead = stepFace !== null && !servePlan;
    if (stepRead) {
      _chestPoseQ.copy(chest.quaternion);
      _chestPoseP.copy(chest.position);
    }
    yawOnTop(chest, face.shoulders.yaw + takeYaw);
    order.push("shoulders");
    riseOnTop(chest, BREATH_M * Math.max(-2, Math.min(2, face.breath.chest * face.breath.depth)) * look);
    order.push("breath");
    chestYawOn = face.shoulders.yaw + takeYaw;
    chestRiseOn = BREATH_M * Math.max(-2, Math.min(2, face.breath.chest * face.breath.depth)) * look;
    if (stepRead && stepFace) {
      // The left hand's calls below read the face of his body's last step: its shapes on his head and its breath on
      // his chest. The yaw on his chest is the live one, so the clearings are solved where his chest turns to.
      _chestLiveQ.copy(chest.quaternion);
      _chestLiveP.copy(chest.position);
      chest.quaternion.copy(_chestPoseQ);
      chest.position.copy(_chestPoseP);
      yawOnTop(chest, face.shoulders.yaw + takeYaw);
      const riseLive = BREATH_M * Math.max(-2, Math.min(2, face.breath.chest * face.breath.depth)) * look;
      const riseStep = BREATH_M * Math.max(-2, Math.min(2, stepFace.breath.chest * stepFace.breath.depth)) * look;
      riseOnTop(chest, Math.abs(riseLive - riseStep) <= STEP_BREATH_RIDE_M ? riseStep : riseLive);
      chestRiseOn = Math.abs(riseLive - riseStep) <= STEP_BREATH_RIDE_M ? riseStep : riseLive;
      applyFace(head, stepFace);
    }
    const mayPlayLine = !play && !servePlan && !carryingCutSip && !cutSipEase && !inHandNow;
    if (!fineStep && mayPlayLine && linePlay(world, tick)) order.push("line");
    else if (!fineStep && mayPlayLine && cashReach(world, tick)) order.push("cash");
    if (servePlan) {
      // B9747: both hands get ready, then the spare goes home. Laid BEFORE the serving arm, which is
      // solved last as it always was (MEASURED laid after it: the wrist's guard, asked once more, turned the
      // hand that holds the thing, up to 37.0 mm into it on the slide's first ticks; tests/scene.sal.serve 8, 9).
      if (serveSideOut && serveSideOut.side !== servePlan.side) {
        serveRig.applyArm(serveSideOut, () => wristGuard.apply());
        order.push("serveSideOut");
      }
      // The slide back (./slideback.ts): the rig sets both collarbones to rest; his other one is given back
      // as his performance had it (MEASURED without: his other hold stepped 77 mm on the plan's first tick).
      const otherCollar = isSlidePlan ? slideCollar[servePlan.side === "L" ? "R" : "L"] : null;
      if (otherCollar) _slideCollarQ.copy(otherCollar.quaternion);
      serveRig.applyArm(servePlan, () => wristGuard.apply());
      // The slide back has no grip, so the rig solves the hold once and the wrist's guard then turns the hand
      // (MEASURED, seed 1: the hold stood 54 mm off its target). Asked again with the target moved by what
      // the hold missed, twice: from the plan and the pose of this tick alone. Only while the arm's weight is
      // whole (the rig asked twice at a part weight goes further each time), and by the plan's own share of
      // the mend (`slideBackMendAt`), which is none where the weight becomes whole: no step of its own
      // (MEASURED when it began whole: a step of 71 mm in a tick).
      if (isSlidePlan && slideMend > 0 && servePlan.armWeight >= 1) {
        const want = servePlan.target;
        let aim: [number, number, number] = [want[0], want[1], want[2]];
        for (let pass = 0; pass < 2; pass++) {
          root.updateMatrixWorld(true);
          body.holds[servePlan.side].getWorldPosition(restHoldV);
          aim = [aim[0] + (want[0] - restHoldV.x) * slideMend, aim[1] + (want[1] - restHoldV.y) * slideMend, aim[2] + (want[2] - restHoldV.z) * slideMend];
          serveRig.applyArm({ ...servePlan, target: aim }, () => wristGuard.apply());
        }
        // The keys (./keys.ts): asked again while the hold still stands off its place, by less each time, and the
        // nearest of the askings is the one drawn (his arm's bones as that asking left them, laid back).
        if (keysMendMore && slideMend >= 1) {
          const bones = keysArmBones[servePlan.side];
          let bestOn = false;
          let best = Infinity;
          for (let pass = 0; pass <= KEYS_TAKE.mendMore; pass++) {
            root.updateMatrixWorld(true);
            body.holds[servePlan.side].getWorldPosition(restHoldV);
            const mx = want[0] - restHoldV.x, my = want[1] - restHoldV.y, mz = want[2] - restHoldV.z;
            const miss = Math.hypot(mx, my, mz);
            bestOn = miss < best;
            if (bestOn) {
              best = miss;
              for (let b = 0; b < bones.length; b++) keysArmQ[b]!.copy(bones[b]!.quaternion);
            }
            if (miss <= KEYS_TAKE.mendNearM || pass === KEYS_TAKE.mendMore) break;
            aim = [aim[0] + mx * KEYS_TAKE.mendMoreGain, aim[1] + my * KEYS_TAKE.mendMoreGain, aim[2] + mz * KEYS_TAKE.mendMoreGain];
            serveRig.applyArm({ ...servePlan, target: aim }, () => wristGuard.apply());
          }
          if (!bestOn) for (let b = 0; b < bones.length; b++) bones[b]!.quaternion.copy(keysArmQ[b]!);
        }
      }
      if (otherCollar) otherCollar.quaternion.copy(_slideCollarQ);
      // The slide back's other wrist: laid where it stood in the room before the lean, turned as it was.
      if (isSlidePlan && slideOtherKept) {
        const arm = reachArms[servePlan.side === "L" ? 1 : 0]!;
        if (arm.hand?.parent) {
          root.updateMatrixWorld(true);
          reachWrist(arm, _slideOtherP);
          arm.hand.parent.getWorldQuaternion(_riseP);
          arm.hand.quaternion.copy(_riseP.invert()).multiply(_slideOtherQ);
          arm.hand.updateMatrixWorld(true);
        }
      }
      // Keep the resting non-serving hand above the felt/rail as the spine leans forward,
      // and keep the serving hand above the felt/rail whenever it is not reaching under or carrying.
      const offSide = servePlan.side === "L" ? "R" : "L";
      liftBlendClearance(offSide, 0, 0, 1, true);
      // B9815: the spare arm on its way to its ready hold and home, out of his own standing glass. Last on that
      // arm: after the clear of the felt and rail, which it leaves as it is (it moves the wrist level).
      if (serveSideOut && serveSideOut.side === offSide) spareGlassClear(offSide, safeWorld, safeTick);
      if (!isTakeOffPlan && !isSlidePlan && !servePlan.underTable) {
        // B9747: do not snap from a locked carry to full lift on the second tick of the push.
        const lift = servePlan.releaseLift ?? (!servePlan.carrying || (servePlan.grip && servePlan.grip.weight < 0.99) ? 1 : 0);
        if (lift > 0) liftBlendClearance(servePlan.side, 0, 0, 1, true, 0, lift);
        if (servePlan.overRail) clearCarryElbows(servePlan.overRail * (servePlan.armIn ?? 1), servePlan.side);
      }
      order.push(isSlidePlan ? "slide" : "serve");
    }
    root.updateMatrixWorld(true);
    // Refine eye vergence to the post-applyBody eye-to-target 3D distance so Sal's two gaze lines
    // converge at his cards (or any near lookPoint) after neck/head pitch moves the eyes forward (B2031 (5)).
    if (!o.face && s.lookPoint && head.eyes.left && head.eyes.right && face.eyes.right.yaw > face.eyes.left.yaw) {
      const eL = head.eyes.left;
      const eR = head.eyes.right;
      _v.copy(eL.getWorldPosition(_a)).add(eR.getWorldPosition(_b)).multiplyScalar(0.5);
      const half = _a.distanceTo(_b) / 2;
      const dist3d = Math.hypot(s.lookPoint[0] - _v.x, s.lookPoint[1] - _v.y, s.lookPoint[2] - _v.z);
      if (dist3d > 1e-6 && half > 1e-6) {
        const eyMid = 0.5 * (face.eyes.left.yaw + face.eyes.right.yaw);
        const epL = face.eyes.left.pitch;
        const epR = face.eyes.right.pitch;
        const r = dist3d * Math.cos(0.5 * (epL + epR));
        const px = r * Math.sin(eyMid);
        const pz = r * Math.cos(eyMid);
        const rawL = Math.atan2(px - half, pz);
        const rawR = Math.atan2(px + half, pz);
        const lim = head.numbers.eyeTurnDegrees;
        const use = c.faces.live.eyeUse;
        const rad = Math.PI / 180;
        const clampYaw = (yaw: number, left: boolean) => {
          const top = ((left ? yaw > 0 : yaw < 0) ? lim.out : lim.in) * rad * use;
          return Math.max(-top, Math.min(top, yaw));
        };
        let yL = clampYaw(rawL, true);
        let yR = clampYaw(rawR, false);
        const dL = yL - rawL;
        const dR = yR - rawR;
        if (Math.abs(dR) > 1e-6 && Math.abs(dL) <= 1e-6) yL = clampYaw(rawL + dR, true);
        else if (Math.abs(dL) > 1e-6 && Math.abs(dR) <= 1e-6) yR = clampYaw(rawR + dL, false);
        face = {
          ...face,
          eyes: { left: { yaw: yL, pitch: epL }, right: { yaw: yR, pitch: epR } },
        };
        const euler = new THREE.Euler(epL, yL, 0, "YXZ");
        eL.quaternion.setFromEuler(euler).multiply(head.eyeRest.left);
        euler.set(epR, yR, 0, "YXZ");
        eR.quaternion.setFromEuler(euler).multiply(head.eyeRest.right);
        eL.updateMatrixWorld(true);
        eR.updateMatrixWorld(true);
      }
    }
    if (!servePlan && !(blendBase && blendChain.length > 0) && sipRig.apply(safeWorld, now, quietShapes)) {
      order.push("sip");
    }
    if (!servePlan && !play) {
      if (cutSipEase && (!cutSipEase.alone || cutSipEase.eased !== undefined)) {
        sipRig.clearGlassOnRelease(safeWorld, cutSipEase.weight, cutSipEase.eased);
      } else if (carryingCutSip && carriedClear > 0) {
        sipRig.clearGlassOnRelease(safeWorld, 0, carriedClear);
      } else if (
        carryingCutSip &&
        s.action === "fold" &&
        now.as === "PLAYS" &&
        SIP_GLASS_WINDOWS[now.name] &&
        (now.step <= SIP_GLASS_WINDOWS[now.name]!.grab || now.step >= SIP_GLASS_WINDOWS[now.name]!.back)
      ) {
        sipRig.clearGlassOnRelease(safeWorld, 0);
      }
    }
    // B1162 (5)(a) & B1288 (4): whenever glass.Sal is standing on the felt (not currently carried by carryGlass),
    // keep every vertex of Sal's left hand clear of the glass (wall and hollow) across sip, idle, and all other clips.
    const sipRowNow = now.as === "PLAYS" ? SIP_GLASS_WINDOWS[now.name] : undefined;
    const glassCarriedNow =
      !!sipRowNow &&
      clips.get(now.name)?.steps === sipRowNow.steps &&
      now.step > sipRowNow.grab &&
      now.step < sipRowNow.back &&
      (Boolean(play) || s.action === "sip" || carryingCutSip || (s.cut === true && s.cutOf?.action === "sip"));
    if (!servePlan && !glassCarriedNow && (!sipRowNow || (now.step !== sipRowNow.grab && now.step !== sipRowNow.back))) {
      // B2798: where a sip begun out of an idle is mixed with nothing cut, the side is turned toward the grip by the
      // sip's share of the mix (the newest share), not in full on the sip's first tick: in full it carried his left
      // wrist 98 mm round the glass in one step while the mix alone moved it 2.6 mm (Report 67). Out of an idle
      // only: a sip begun straight out of another action keeps the full turn (Report 70: by share, the sip out of
      // "shuffle" at seed 3 tick 35,036 put a second step of that wrist over 60 mm).
      // B4555: there, and there alone, the guard is told so (`sipMixed`, its fourth argument), and spreads the turn
      // of its push toward the grip over a ramp twice as wide (sip.ts, `wideTurn`): by the share alone the push
      // still changed its side in one step where his hold crossed the glass at 60 mm a step (85.5 mm of his left
      // wrist in the sip's step 7 after "fold" and an idle of 1 step; tests/scene.sal.idle-start row 2).
      const sipMixed = !!sipRowNow && !!blendBase && blendChain.length > 0 && !cutSipEase && !carryingCutSip && s.cut !== true && s.before?.action === "idle" && o.sipGuardByShare !== false;
      const towardGrip: boolean | number = sipRowNow ? (sipMixed ? blendChain[0]!.weight : true) : cutReachShare();
      const justCut = !sipRowNow && cutReachJust();
      const wideTurn = sipMixed || (!sipRowNow && cutReachMixed() !== null);
      // What is kept of the guard's work on the steps before (see the mix above): never less than that.
      const leftHand = reachArms[0]!.hand;
      const carried = glassCarry.lengthSq() >= 1e-8 && !!leftHand;
      if (carried) {
        root.updateMatrixWorld(true);
        leftHand!.getWorldPosition(glassFrom);
      }
      if (sipRig.clearStandingGlass(safeWorld, towardGrip, justCut, wideTurn)) {
        wristGuard.apply();
        sipRig.clearStandingGlass(safeWorld, towardGrip, justCut, wideTurn);
        liftBlendClearance("L");
      }
      if (carried) {
        root.updateMatrixWorld(true);
        if (leftHand!.getWorldPosition(_v).sub(glassFrom).lengthSq() < glassCarry.lengthSq()) {
          reachWrist(reachArms[0]!, _v.copy(glassFrom).add(glassCarry));
          liftBlendClearance("L");
          if (sipRig.clearStandingGlass(safeWorld, towardGrip, justCut, wideTurn)) {
            wristGuard.apply();
            sipRig.clearStandingGlass(safeWorld, towardGrip, justCut, wideTurn);
            liftBlendClearance("L");
          }
        }
      }
    }
    // The table's top once more for his left hand, after the turn of his shoulders and his breath have carried it
    // (B8024 (4)(i)), and here the points of its skin are asked with the joints (`withSkin`; here and in a serve's
    // own calls above, nowhere else: once a draw), and then the hand's rise over the rail (REST_RISE_M). Not in a
    // serve: its own calls stand, and a reach under the table is under it by its meaning. Not from a sip's grab to
    // its setting back either: his hand is the glass's place then (GLASS_EASE_STEPS).
    if (!servePlan) {
      const fromGlass = !sipRowNow ? 1 : now.step < sipRowNow.grab ? (sipRowNow.grab - now.step) / Math.min(GLASS_EASE_STEPS, Math.max(1, sipRowNow.grab)) : now.step > sipRowNow.back ? (now.step - sipRowNow.back) / GLASS_EASE_STEPS : 0;
      const share = smoothstep01(Math.min(1, fromGlass));
      if (share > 0) {
        const riseM = REST_RISE_M * restRiseShare() * share;
        liftBlendClearance("L", 0, 0, 1, true, riseM + (1 - share) * GLASS_SINK_M);
        riseLeft(riseM);
      }
    }
    // The deal builds its empty reach from the old clip, not the live shop
    // pose. On its first moving step it would overwrite the entire outgoing
    // arm (321.8 mm in one tick). Ease that arm from the computed reach
    // instead. Only the empty left hand can be deferred, never a held deck.
    const emptyDeal = dealKeys && !servePlan && !fineStep && !carryingCutSip && !cutSipEase &&
      now.as === "PLAYS" && !now.stroke && now.name === rawNow.name && now.step < dealKeys.still;
    const dealExit = emptyDeal && !glassCarriedNow
      ? serveArmOut?.side === "L" ? serveArmOut : serveSpareOut?.side === "L" ? serveSpareOut : null
      : null;
    // B9815: his spare arm under the action that cut the serve (above): laid as the serving arm's is just below
    // and BEFORE it, as under a plan; then kept out of his standing glass. Not with his glass in a hand.
    if (serveSpareOut && serveSpareOut !== dealExit && !servePlan && !glassCarriedNow) {
      serveRig.applyArm(serveSpareOut, () => wristGuard.apply());
      spareGlassClear(serveSpareOut.side, safeWorld, safeTick);
      order.push("serveSpareOut");
    }
    // B9557: another action has cut his "serve": his serving arm leaves the reach over the serve's own ease and
    // does not step (it was that action's at once: his left wrist went 281 mm in the tick his ante cut a reach
    // under the table). Laid on his arm as that action and its layers above have it, by the share the plan
    // gives; his pay and the clear of his money below keep the last word. Not with his glass in that hand.
    if (serveArmOut && serveArmOut !== dealExit && !servePlan && !glassCarriedNow) {
      serveRig.applyArm(serveArmOut, () => wristGuard.apply());
      // The purchase can still be crossing the rail when play interrupts. Use the
      // same clearance as the uninterrupted pose, fading with the serving arm.
      if (serveArmOut.overRail) clearCarryElbows(serveArmOut.overRail * (serveArmOut.armIn ?? 1), serveArmOut.side);
      order.push("serveOut");
    }
    // His hand to the money he pays with (./pay.ts; the lead's B8339): the right arm alone, at its own length,
    // on his body's whole steps: with his chest still the step's own (his arms ride the live chest from the next
    // lines on, as they did), and BEFORE the clear of his standing money, which has the last word.
    let payIds: readonly string[] | null = null;
    if (!play && (!servePlan || payBesideServe) && !fineStep && payArm && payNow) {
      payArm(payNow);
      payIds = payNow.ids;
    }
    if (stepRead) {
      // The live face again: his chest as the live face has it (his arms ride it) and the live shapes on his head.
      chest.quaternion.copy(_chestLiveQ);
      chest.position.copy(_chestLiveP);
      applyFace(head, face);
      root.updateMatrixWorld(true);
    }
    // B1344 (3): keep Sal's right forearm, cuff, and hand clear of standing roll.Sal.0 and stack.Sal.* on the felt,
    // and of the stacks he has won standing in his stacks' place (B3169 (3)). Not under a plan, and not while
    // the lean of a serve that ended is going out (B9633): his arm is where the serve had it, on its way home.
    if (!servePlan && !serveLeanOut) {
      // The stacks of his and his roll on a way (the lead's B2905 (A); moneyway.ts), the most read first, each by
      // its share as his body steps (B3224 (2), B3246 (2); `moneyShareByStep`): the clear's swivel of his elbow
      // goes on his body's whole steps alone. A stack he has won keeps the other man's id and is read as his
      // (the lead's B3077 (2), B3169 (3)): every stack on a way to or from his place is read.
      const lastStep = safeTick - sinceBodyStep(safeTick, s.actionSince, k);
      // And the stacks of his that leave from anywhere else on the table (the pot's heap under his arm while he
      // pushes or pulls it; B8075; moneyway.ts, `hisStacksLeavingElsewhere`): read where they stood, by the same share.
      const elsewhere = hisStacksLeavingElsewhere((safeWorld as { things?: { list?: readonly Thing[] } }).things?.list, safeTick);
      const everyWay = elsewhere.length === 0 ? moneyWay : moneyWay.length === 0 ? elsewhere : [...moneyWay, ...elsewhere];
      // Not the stacks of the payment his hand is on (./pay.ts): the table draws them under his hand by his hand's
      // steps, and where the world has them on their way meanwhile is no place his arm has to keep clear of.
      const allWay = payIds && everyWay.length > 0 ? everyWay.filter((m) => !payIds!.includes(m.id)) : everyWay;
      // A thing the world has taken off the table since his last whole step stands for his arm until his next
      // (moneyway.ts, `stoodOnLastStep`): the clear is asked with it standing where it stood.
      let stood: MoneyOnWay[] | null = null;
      for (const m of allWay) if ((m.id === "roll.Sal.0" || m.kind === "stack") && stoodOnLastStep(m, lastStep)) (stood ??= []).push(m);
      // And a stack the table draws landed in his place by his next whole step, at its drawn place (`comingDrawnLanded`).
      const landedNow = s.action !== "pull in the pot" ? NO_WAY : comingDrawnLanded(safeWorld as unknown as World, lastStep + k);
      // A stack of his in the pot's heap that he pulls in is both: it leaves the heap, and it is drawn landed. Drawn
      // landed it is read there alone, on every tick: read where it stood in the heap for the one off-step tick the
      // world takes it off the table, his elbow swivelled with his hold standing (MEASURED night.first seed 3, "pull
      // in the pot" since 23,424: stack.Sal.7, `pathT0` 23,489, drawn landed from his step 23,488; his right elbow
      // 8.08 mm against his hold 0.40 mm in the tick 23,491).
      if (landedNow.length > 0) stood = stood ? [...stood.filter((m) => !landedNow.some((x) => x.id === m.id)), ...landedNow] : [...landedNow];
      const clearWay = stood ? allWay.filter((m) => !stood!.some((x) => x.id === m.id)) : allWay;
      const clearWorld = !stood
        ? safeWorld
        : ({
            ...safeWorld,
            things: {
              ...(safeWorld as unknown as { things: object }).things,
              list: (safeWorld as unknown as { things: { list: readonly Thing[] } }).things.list.map((t) => {
                const m = t ? stood!.find((x) => x.id === t.id) : undefined;
                return m ? ({ ...t, where: "table", p: m.p, q: m.q } as Thing) : t;
              }),
            },
          } as unknown as typeof safeWorld);
      const way =
        clearWay.length === 0
          ? clearWay
          : clearWay
              .filter((m) => m.id === "roll.Sal.0" || m.kind === "stack")
              .map((m) => ({ ...m, share: moneyShareByStep(m, lastStep, m.end - sinceBodyStep(m.end, s.actionSince, k)) }))
              .filter((m) => m.share > 0)
              .sort((x, y) => y.share - x.share);
      if (way.length === 0 || clearBones.length === 0) {
        if (sipRig.clearRightStandingProps(clearWorld)) {
          wristGuard.apply();
          sipRig.clearRightStandingProps(clearWorld);
          liftBlendClearance("R");
        }
      } else {
        // The clear's answer is a whole one (it swivels his elbow, or lifts his hand by steps of 6 and 8 mm, until
        // no point is in a box), so a thing on a way is not half read by a smaller box. Its answer is two numbers,
        // the swivel and the lift, and it is asked twice with the wrist guard between: his arm is asked clear of
        // the standing things, then of those and each thing on a way in turn, from the pose as it came each time,
        // and each turn's change of the numbers is laid on by that thing's share. The mixed numbers are then laid
        // on the pose as it came. A share of 0 changes nothing and a share of 1 is the thing standing; his hand's
        // lift goes as the shares go, so a stack that asks 60 mm of lift moves his hold 2 mm a tick over 30 ticks.
        const n = clearBones.length;
        while (clearPoses.length < n * 2) clearPoses.push(new THREE.Quaternion());
        for (let b = 0; b < n; b++) clearPoses[b]!.copy(clearBones[b]!.quaternion); // as the pose came
        const came = (): void => {
          for (let b = 0; b < n; b++) clearBones[b]!.quaternion.copy(clearPoses[b]!);
          for (const arm of reachArms) arm.upper?.updateMatrixWorld(true);
        };
        // mix: [have, swivel, lift] of the first asking, then of the second; `was` the turn before.
        const ask = (onWay: readonly MoneyOnWay[] | undefined, into: number[], watch?: RightWatch): void => {
          into.fill(0);
          if (!sipRig.clearRightStandingProps(clearWorld, onWay, _clearDid, watch)) return;
          into[0] = 1;
          into[1] = Math.max(0, _clearDid.pl);
          into[2] = _clearDid.lift;
          wristGuard.apply();
          if (!sipRig.clearRightStandingProps(clearWorld, onWay, _clearDid, watch)) return;
          into[3] = 1;
          into[4] = Math.max(0, _clearDid.pl);
          into[5] = _clearDid.lift;
        };
        // An asking is left out when it would walk the poses of the asking made before it (the lead's B3926; on
        // the ticks of "pull in the pot" in seed 2's dearest 1,000, film, 4.84 of the 5.80 askings a draw with
        // one more thing gave the six numbers of the asking before, for 2.278 ms a draw). Each asking made
        // watches the things not yet read (sip.ts, `RightWatch`): `first` is the lowest of them that stands in
        // a pose it measured clear, or would bring a measure where there was none. The askings under `first`
        // find what this one found at every measure, so their six numbers are these six and they change
        // neither the mix nor `was`. This draw's own list alone; nothing is kept from one draw to the next.
        const watch: RightWatch = { things: way, from: 0, first: way.length };
        ask(undefined, _clearWas, watch);
        // His left arm's three bones come first: kept as the standing things leave them, and with them the things
        // on a way that are read whole (a share by step of 1; `way` is sorted, they come first), which the mix and
        // the guard below already read as standing (B4620). Kept from the standing things alone, a stack that
        // landed between two steps of his body changed the first asking on that tick, and his left arm with it
        // (the wrist guard's turn of his forearms where the clear moved his right arm): on the table's places of
        // Dec 15, 2026 (7df684ca), seed 3, tick 81,931, stack.Vince.32 landed at 81,930 and his left hold went
        // 6.65 mm with his body standing (tests/men.salholdstands). An asking left out would leave the pose of
        // the asking made before it (the same six numbers), which is whole too or the first: kept already.
        const standingLeft = n / 2;
        const keepLeft = (): void => {
          for (let b = 0; b < standingLeft; b++) clearPoses[n + b]!.copy(clearBones[b]!.quaternion);
        };
        keepLeft();
        for (let k = 0; k < 6; k++) _clearMix[k] = _clearWas[k]!;
        for (let i = 0; i < way.length; i++) {
          if (i < watch.first) {
            if (askCheck.on) {
              // The check (posedcheck.ts): the asking left out is made all the same and its six compared.
              askCheck.leftOut++;
              came();
              ask(way.slice(0, i + 1), _clearNow);
              let same = true;
              for (let k = 0; k < 6; k++) if (_clearNow[k] !== _clearWas[k]) same = false;
              if (!same) {
                if (askCheck.differ === 0) askCheck.first = `${way[i]!.id} at tick ${safeTick}: made ${_clearNow.join(" ")}, kept ${_clearWas.join(" ")}`;
                askCheck.differ++;
              }
            }
            continue;
          }
          if (askCheck.on) askCheck.made++;
          came();
          watch.from = i + 1;
          watch.first = way.length;
          ask(way.slice(0, i + 1), _clearNow, watch);
          for (let k = 0; k < 6; k++) {
            _clearMix[k] = _clearMix[k]! + (_clearNow[k]! - _clearWas[k]!) * way[i]!.share;
            _clearWas[k] = _clearNow[k]!;
          }
          if (way[i]!.share >= 1) keepLeft();
        }
        // The things on a way the mix already reads whole (a share by step of 1: a stack coming from his last step
        // before its path ends, a stack leaving until his first step after its path begins). The guard below asks
        // of them as of the standing things (the lead's B4620): read by the guard only once it stood, a stack that
        // landed between two steps brought the guard's taking on that tick, and his elbow swivelled with his hold
        // standing (seed 3 with the sound's list of Dec 8, 2026, tick 81,919: stack.Vince.4, its path's end 81,918,
        // the mix 3.95 mm in its box against 2.40, taken 0.2422 of the way, his right elbow 7.43 mm in the tick).
        // `way` is sorted, the most read first.
        const wholeOnWay = way[0]!.share >= 1 ? way.filter((m) => m.share >= 1) : undefined;
        // Lays six numbers on the pose as it came; the last word is whether his arm then stands in a standing thing.
        const lay = (m: readonly number[], t: number): boolean => {
          came();
          const at = (k: number): number => m[k]! + (_clearWas[k]! - m[k]!) * t;
          const have1 = Math.min(1, Math.max(0, at(0)));
          if (!(have1 > 0)) return false;
          const have2 = Math.min(1, Math.max(0, at(3)));
          sipRig.poseRightClear(Math.min(1, Math.max(0, at(1))), Math.max(0, at(2)), have1);
          wristGuard.apply();
          if (have2 > 0) sipRig.poseRightClear(Math.min(1, Math.max(0, at(4))), Math.max(0, at(5)), have2);
          sipRig.clearRightStandingProps(clearWorld, wholeOnWay, _clearSeen);
          return _clearSeen.pen > CLEAR_GUARD_M;
        };
        // Numbers between two answers that are each clear of the standing things may not be: the hand is among
        // his piles, and as it is lifted his arm goes into one and out of it again more than once. Then the mix is
        // taken toward the answer with every thing on a way read whole, which is clear of them, as far as the
        // first sixteenth of that way at which no point stands in a standing thing's box, and three halvings back.
        if (lay(_clearMix, 0)) {
          let lo = 0;
          let hi = 1;
          for (let step = 1; step <= CLEAR_GUARD_STEPS; step++) {
            hi = step / CLEAR_GUARD_STEPS;
            if (!lay(_clearMix, hi)) break;
            lo = hi;
          }
          for (let iter = 0; iter < 3; iter++) {
            const mid = (lo + hi) * 0.5;
            if (lay(_clearMix, mid)) lo = mid;
            else hi = mid;
          }
          lay(_clearMix, hi);
        }
        if (Math.max(_clearMix[0]!, _clearWas[0]!) > 0) {
          liftBlendClearance("R");
          for (let b = 0; b < standingLeft; b++) clearBones[b]!.quaternion.copy(clearPoses[n + b]!);
          for (const arm of reachArms) arm.upper?.updateMatrixWorld(true);
        }
      }
    }
    // Smooth cigar hand-to-mouth return glide when a hand-held cigar clip is cut mid-action.
    // (Before it, with every hand where this drawing leaves it:) the laugh laid over the action he is in (the
    // lead's B1581 (2), (3); src/scenes/men/laughover.ts, the men's builder's): the trunk takes the laugh's turns
    // and both arms are solved back to where the hands stand. `order` is left as it was (tests/scene.sal.joined reads it whole); the size laid is in `noteLaid`.
    {
      let laidSize = 0;
      // The clip: the one the laugh he was in played (`beforeNowAt`'s own rule: the line's act where it began with its line), else the puppet's laugh.
      const whole =
        !play && o.laughOver !== false
          ? laidOverOf(
              s,
              safeTick,
              k,
              (v, was) =>
                (was && was.line != null && was.lineSince !== undefined
                  ? actFor({ action: was.action, actionSince: was.since, lineId: was.line, lineSince: was.lineSince, lastLineId: was.line }, k, names)
                  : null) ?? playedFor("laugh", v, names).name,
            )
          : null;
      // Round the cigar's take and through a sip the trunk is the clip's, as the head is (`look`): his hand is at his mouth where the clip has both.
      const laid = whole && look > 0 ? { ...whole, size: whole.size * Math.min(1, look) } : null;
      if (laid) {
        // The laugh poses the drawn pose still holds a share of (a going-over out of the laugh).
        const carried: { name: string; step: number; share: number }[] = [];
        if (blendBase && blendChain.length > 0) {
          let left = 1;
          for (const seg of blendChain) {
            if (isLaughClip(seg.pose.name)) carried.push({ name: seg.pose.name, step: seg.pose.step, share: left * seg.weight });
            left *= 1 - seg.weight;
          }
          if (isLaughClip(blendBase.name)) carried.push({ name: blendBase.name, step: blendBase.step, share: left });
        }
        laughOverBody ??= makeLaughOver({ root, bones }, pose, new Map([...clips].filter(([n]) => isLaughClip(n)).map(([n, cl]) => [n, cl.steps])), { name: HOME_PERFORMANCE, step: 0 });
        laidSize = laughOverBody ? laughOverBody.over(laid, carried) : 0;
      }
      noteLaid(root, laidSize);
    }
    if (cigarGlide && own && own.heldBy === null) {
      _m1.copy(body.holds[cigarGlide.hand].matrixWorld).multiply(cigarGlide.mat);
      _m1.decompose(_p0, _q0, _s0);
      own.node.matrixWorld.decompose(_p1, _q1, _s1);
      _p0.lerp(_p1, cigarGlide.weight);
      _q0.slerp(_q1, cigarGlide.weight);
      _s0.lerp(_s1, cigarGlide.weight);
      _m1.compose(_p0, _q0, _s0);
      _m2.copy(own.home.matrixWorld).invert().multiply(_m1);
      _m2.decompose(own.node.position, own.node.quaternion, own.node.scale);
      own.node.updateMatrixWorld(true);
    }
    // B1815 (2): drive the `collarYield` morph target from Sal's downward head pitch (both world and relative to
    // chest) and his jaw opening (`jawOpen`), staying strictly 0 mm at rest and during level speech.
    if (collarYieldMeshes.length > 0) {
      body.head.getWorldQuaternion(_cyHeadQ);
      _cyFwd.set(0, 0, 1).applyQuaternion(_cyHeadQ);
      const worldPitchDeg = (Math.atan2(-_cyFwd.y, Math.hypot(_cyFwd.x, _cyFwd.z)) * 180) / Math.PI;
      chest.getWorldQuaternion(_cyChestQ);
      _cyChestQ.invert().multiply(_cyHeadQ);
      _cyFwd.set(0, 0, 1).applyQuaternion(_cyChestQ);
      const relPitchDeg = (Math.atan2(-_cyFwd.y, Math.hypot(_cyFwd.x, _cyFwd.z)) * 180) / Math.PI;
      const relT = Math.max(0, Math.min(1, relPitchDeg / 4.5));
      const worldT = Math.max(0, Math.min(1, (worldPitchDeg - 12) / 12));
      const pitchT = Math.min(relT, worldT);
      const pitchW = pitchT * pitchT * (3 - 2 * pitchT);
      const jawOpen = Math.max(0, face.shapes.jawOpen ?? 0);
      const jawGateT = Math.max(0, Math.min(1, (worldPitchDeg - 8) / 8));
      const jawGate = jawGateT * jawGateT * (3 - 2 * jawGateT);
      const jawW = Math.min(1, jawOpen / 0.55) * jawGate;
      const yieldW = Math.max(0, Math.min(1, Math.max(pitchW, jawW)));
      for (let i = 0; i < collarYieldMeshes.length; i++) {
        const entry = collarYieldMeshes[i]!;
        entry.mesh.morphTargetInfluences![entry.index] = yieldW;
      }
    }
    // The deck rides his left hold while he deals (./dealride.ts; the lead's B8585): his left arm alone is held
    // to the table's own line for the cards, on every tick from the pick to the last let go. Last, so that his
    // hold is on it.
    if (dealKeys && !servePlan && !fineStep && !carryingCutSip && !cutSipEase && now.as === "PLAYS" && !now.stroke && now.name === rawNow.name) {
      const gone = dealReachShare(now.step, dealKeys.still);
      const arm = reachArms[0]!;
      const collar = arm.upper?.parent ?? null;
      if (collar) dealCollarWas.copy(collar.quaternion);
      // THE EMPTY REACH, before the lift. The straight way is walked whole here on every draw of the reach,
      // from the state and the tick alone: from his arm as it stood before the deal (`dealFromQU` and its two),
      // step after step to the pick's place, the guards of his standing glass and of the felt run on every
      // step, each step from the arm the step before left. This step's arm of that walk is the one drawn, so
      // every draw of one step draws the same arm. The straight way is his where no step of the walk moves
      // his hold or his wrist further than `DEAL_REACH_STEP_MOST_M`; where one would (after a sip cut at its
      // reach his hand stands at the glass and the guard pushes it off the way) the way stays the mix's own,
      // which carries his arm over the rim, held to the pick's place by `dealRideHeld`.
      let straightWay = false;
      if (gone > 0 && now.step < dealKeys.still && arm.upper && arm.fore && arm.hand && dealFromRead) {
        _drQU.copy(arm.upper.quaternion);
        _drQF.copy(arm.fore.quaternion);
        _drQH.copy(arm.hand.quaternion);
        arm.upper.quaternion.copy(dealFromQU);
        arm.fore.quaternion.copy(dealFromQF);
        arm.hand.quaternion.copy(dealFromQH);
        straightWay = true;
        for (let st = 0; st <= dealKeys.still && straightWay; st++) {
          reachDealHand(dealKeys, dealReachShare(st, dealKeys.still));
          // The guards of a mix, on the reach as well: his arm out of his standing glass, his fingers over the
          // felt and the rail.
          sipRig.clearStandingGlass(safeWorld, false);
          liftBlendClearance("L");
          root.updateMatrixWorld(true);
          body.holds.L.getWorldPosition(_drB);
          arm.hand.getWorldPosition(_drC);
          if (st > 0 && (_drB.distanceTo(_drTryHold) > DEAL_REACH_STEP_MOST_M || _drC.distanceTo(_drTryWrist) > DEAL_REACH_STEP_MOST_M)) straightWay = false;
          _drTryHold.copy(_drB);
          _drTryWrist.copy(_drC);
          if (st === now.step) {
            _drNU.copy(arm.upper.quaternion);
            _drNF.copy(arm.fore.quaternion);
            _drNH.copy(arm.hand.quaternion);
            if (collar) _drNC.copy(collar.quaternion);
          }
        }
        // This step's own arm of the way, or the arm this draw had.
        arm.upper.quaternion.copy(straightWay ? _drNU : _drQU);
        arm.fore.quaternion.copy(straightWay ? _drNF : _drQF);
        arm.hand.quaternion.copy(straightWay ? _drNH : _drQH);
        if (collar) collar.quaternion.copy(straightWay ? _drNC : dealCollarWas);
        root.updateMatrixWorld(true);
      }
      if (!straightWay) {
        const held = dealRideHeld(now.name, now.step, dealKeys.still);
        if (held > 0) rideDealHand(dealKeys, now.step, dealRideShare(now.name, now.step, safeTick, s.actionSince, k), held);
      }
      if (dealExit) {
        const t = dealExit.armIn ?? 1;
        // From below the rim, first come up outside it (the second half
        // of seamShares). Once clear, walk the wrist from that crest to
        // the moving empty deal hand in room space. Blending three bone
        // rotations instead overshoots the deck and doubles back.
        if (dealExit.underTable && dealExit.phase === "reaching_under" && t < 0.5 &&
            arm.upper && arm.fore && arm.hand?.parent && collar) {
          arm.hand.getWorldPosition(_drWrist);
          arm.hand.getWorldQuaternion(_drWant);
          _drQU.copy(arm.upper.quaternion);
          _drQF.copy(arm.fore.quaternion);
          _drQH.copy(arm.hand.quaternion);
          _drNC.copy(collar.quaternion);
          serveRig.applyArm({ ...dealExit, armIn: 0.5 }, () => wristGuard.apply());
          const towardRim = t + 0.5 * smoothstep01(2 * t);
          _drWrist.lerp(arm.hand.getWorldPosition(_drB), towardRim);
          // His fingers sweep over his tumbler. Climb one glass height
          // through the crossing, zero at either end. A level path makes
          // the glass guard pull him back and release him in one tick.
          _drWrist.y += GLASS_SOLID[1] * 4 * towardRim * (1 - towardRim);
          _drWant.slerp(arm.hand.getWorldQuaternion(_drStep), towardRim);
          collar.quaternion.slerp(_drNC, 1 - towardRim);
          arm.upper.quaternion.slerp(_drQU, 1 - towardRim);
          arm.fore.quaternion.slerp(_drQF, 1 - towardRim);
          arm.hand.quaternion.slerp(_drQH, 1 - towardRim);
          reachWrist(arm, _drWrist);
          arm.hand.quaternion.copy(arm.hand.parent.getWorldQuaternion(_drStep).invert()).multiply(_drWant);
          wristGuard.apply();
          liftBlendClearance("L");
          spareGlassClear("L", safeWorld, safeTick);
        } else {
          serveRig.applyArm(dealExit, () => wristGuard.apply());
        }
        if (dealExit === serveSpareOut) spareGlassClear("L", safeWorld, safeTick);
        if (dealExit.overRail) clearCarryElbows(dealExit.overRail * (dealExit.armIn ?? 1), "L");
        order.push(dealExit === serveSpareOut ? "serveSpareOut" : "serveOut");
      }
    }
    // First plant both arms on the moving body. A physical catch on the
    // spare left hand starts at that planted wrist, never at the bent
    // torso's uncorrected pose. The right hold stays on the stack.
    if (fineStep && fineRig) {
      fineRig.arm(fineStep);
      if (mayPlayLine && linePlay(world, tick)) order.push("line");
    }
    // B1000 (2): while the cigar is still gliding from a hand toward the lips, it is NOT back in his mouth yet.
    return { now, face, cigar: cigarGlide ? cigarGlide.hand : want, look, order, mix: blendBase && blendChain.length > 0 ? { base: blendBase, chain: blendChain.map((c) => ({ pose: c.pose, weight: c.weight })) } : null };
  };

  const collectMaterialTextures = (m: THREE.Material, out: Set<THREE.Texture>): void => {
    for (const value of Object.values(m as unknown as Record<string, unknown>)) {
      if (value instanceof THREE.Texture && !value.name.startsWith("world.layer.")) {
        out.add(value);
      }
    }
    const uniforms = (m as unknown as { uniforms?: Record<string, { value?: unknown }> }).uniforms;
    if (uniforms && typeof uniforms === "object") {
      for (const u of Object.values(uniforms)) {
        const val = u?.value;
        if (val instanceof THREE.Texture && !val.name.startsWith("world.layer.")) {
          out.add(val);
        } else if (Array.isArray(val)) {
          for (const item of val) {
            if (item instanceof THREE.Texture && !item.name.startsWith("world.layer.")) {
              out.add(item);
            }
          }
        }
      }
    }
  };
  const dispose = (): void => {
    if (disposed) return;
    disposed = true;
    const geometries = new Set<THREE.BufferGeometry>();
    const materials = new Set<THREE.Material>();
    const textures = new Set<THREE.Texture>();
    const skeletons = new Set<THREE.Skeleton>();
    root.traverse((o) => {
      const skel = (o as THREE.SkinnedMesh).skeleton;
      if ((o as THREE.SkinnedMesh).isSkinnedMesh && skel instanceof THREE.Skeleton) {
        skeletons.add(skel);
      }
      const geom = (o as { geometry?: unknown }).geometry;
      if (geom instanceof THREE.BufferGeometry) geometries.add(geom);
      const rawMat = (o as { material?: unknown }).material;
      if (!rawMat) return;
      const mats = Array.isArray(rawMat) ? rawMat : [rawMat];
      for (const m of mats) {
        if (!(m instanceof THREE.Material)) continue;
        materials.add(m);
        collectMaterialTextures(m, textures);
      }
    });
    for (const s of skeletons) s.dispose();
    for (const g of geometries) g.dispose();
    for (const t of textures) t.dispose();
    for (const m of materials) m.dispose();
    inHand.clear();
    embers.length = 0;
    root.parent?.remove(root);
  };

  const man: BuiltSal = { root, body, head, names, clips, bones, cigar, stepped: options.stepped !== false, drawAt, pose, posesMatch, dispose };
  return man;
};

/** Puts him on his seat in the room: the body's file has his hips over 0, 0, the floor at y 0, and he faces +z. */
export const seatSal = (man: Pick<BuiltSal, "root">, c: ShowcaseConfig): void => {
  const fr = frameOf("Sal", c);
  man.root.position.set(fr.seat[0], fr.seat[1], fr.seat[2]);
  man.root.rotation.set(0, Math.atan2(fr.f[0], fr.f[2]), 0);
  man.root.updateMatrixWorld(true);
};
