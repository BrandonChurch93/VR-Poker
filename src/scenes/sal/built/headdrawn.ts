// WHERE SAL'S HEAD IS DRAWN, for his own system (world.men.Sal.headDrawn; the lead's B2923 (3), Dec 7, 2026).
//
// The old slice, world.men.Sal.head, is the stand-in puppet's head (src/scenes/sal/puppet/pose.ts): over ticks
// 1 to 400 of night.later, seed 1987, it stood a mean 185.7 mm from the middle of the head the built man is
// drawn with, 328.2 mm at the most, and moved 388.4 mm in one tick where the drawn head moved 51.8 mm. The
// hands' head ball, the shop's touch zones and the table's solid aim at where his head IS.
//
// The system runs where no built file is held and no three.js is loaded, so this is the drawer's sum done
// again from made numbers, not the drawer:
//   1. the pose: the mix's plan of ./plan.ts (lifted from `drawAt`), laid on the chest's, the neck's and the
//      head's places on every step of every performance (./headsteps.json, made by `npm run sal:headsteps`);
//   2. the face player's turn of his head and shoulders and his breath (`faceAt`, with no line's file: the
//      system holds none), with the drawer's hold of the look round the cigar's take and through a sip;
//   3. `applyBody`'s sum (the neck takes its share), the shoulders' yaw about the chest, the chest's rise;
//   4. the middle and the half sizes of the head's skin's box in the head's own axes (headsteps.json, read once
//      from the film head's file), carried by the head's bone.
// What it leaves out, and so how near it stands, is held by tests/scene.sal.head-slice.test.ts against the
// drawn man on both tiers; nothing here is a claim of more than that row.
import {
  clockNumbers,
  config,
  type ShowcaseConfig,
} from "../../../core/config";
import type { ManState, ShopServe, Thing, Vec3 } from "../../../core/world";
import { faceAt } from "../../../faces/face";
import { breathAt, liveOf } from "../../../faces/live";
import type {
  Accent,
  Face,
  FaceWorld,
  Performance,
  Seat,
} from "../../../faces/types";
import { faceRowWorld, withBodyBreath } from "../../men/facerow";
import {
  cardOnWay,
  onHoldsWay,
  shouldersYawAt,
  sinceBodyStep,
  withShouldersHeld,
} from "../../men/lookhold";
import { salSipGlassRow } from "../../table/glass";
import { kindOf as thingKindOf } from "../../table/kinds";
import { START_FILL } from "../../table/setup";
import { sipStepFill } from "./sipfill";
import { SIP_LIPS_WINDOWS } from "./sip-windows";
import { SAL } from "../character";
import {
  headRead,
  type HeadDrawnRead,
  type HeadDrawnSize,
} from "../puppet/drawnhead";
import { faceBodyOf, frameOf } from "../puppet/pose";
import { seatedHead } from "../puppet/rest";
import cigarSteps from "./cigar.json";
import glassSteps from "./glass.json";
import headSteps from "./headsteps.json";
import {
  planAt,
  smoothstep01,
  type Plan,
  type PlanDeps,
  type SipGlassRow,
  type SipLipsRow,
} from "./plan";
import { performanceAt, type CigarStepsRow, type Now } from "./played";
import { MAX_LEAN_RAD, serveLeanAt, type ServingMan } from "./serve";
import { FINE_PIVOTS, fineOn, fineOnHead, fineRoom, fineStepAt } from "./fine";
import { headRecoil } from "./recoil";
import { slideBackIn, slideBackLeanAt, type SlidingMan } from "./slideback";
import { rollBreakIn, rollBreakLeanAt } from "./rollbreak";
import { chestSquareAt, NO_CHEST_SQUARE, squaredYawOf, type ChestSquare } from "./chestsquare";
import { keysLeanAt, keysTakeIn, keysTurnAt } from "./keys";
import {
  TAKE_OFF_TICKS,
  takeOffLeanAt,
  takeOffSideOf,
  takeOffTrunkYawRad,
  type ShopTakeOff,
} from "./takeoff";

type Q = [number, number, number, number];
const STEP = 13;
const CLIPS = headSteps.clips as Readonly<Record<string, readonly number[]>>;
const NAMES: ReadonlySet<string> = new Set(Object.keys(CLIPS));
const CIGAR = cigarSteps.performances as Readonly<
  Record<string, CigarStepsRow>
>;
const GLASS = glassSteps.performances as Readonly<Record<string, SipGlassRow>>;
export const HEAD_DRAWN_LIPS: Readonly<Record<string, SipLipsRow>> = SIP_LIPS_WINDOWS;
const stepsOf = (name: string): number | undefined => {
  const row = CLIPS[name];
  return row ? row.length / STEP : undefined;
};

// --- a little quaternion and vector sum, (x, y, z, w) ---
const qMul = (a: Q, b: Q): Q => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
];
const qTurn = (q: Q, v: Vec3): Vec3 => {
  const [x, y, z, w] = q;
  const tx = 2 * (y * v[2] - z * v[1]);
  const ty = 2 * (z * v[0] - x * v[2]);
  const tz = 2 * (x * v[1] - y * v[0]);
  return [
    v[0] + w * tx + (y * tz - z * ty),
    v[1] + w * ty + (z * tx - x * tz),
    v[2] + w * tz + (x * ty - y * tx),
  ];
};
const qAbout = (axis: Vec3, angle: number): Q => {
  const s = Math.sin(angle / 2);
  return [axis[0] * s, axis[1] * s, axis[2] * s, Math.cos(angle / 2)];
};
const qBack = (q: Q): Q => [-q[0], -q[1], -q[2], q[3]];
const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];

/** The 13 numbers of a pose; a step that is a fraction (a cut sip's walk home) lies between its two steps. */
const bareRowOf = (p: Now): number[] => {
  const all = CLIPS[p.name] ?? CLIPS[Object.keys(CLIPS)[0]!]!;
  const most = all.length / STEP - 1;
  const at = Math.max(0, Math.min(most, Number.isFinite(p.step) ? p.step : 0));
  const lo = Math.floor(at);
  const hi = Math.min(most, lo + 1);
  const u = at - lo;
  const out: number[] = [];
  for (let i = 0; i < STEP; i++)
    out.push(
      all[lo * STEP + i]! + (all[hi * STEP + i]! - all[lo * STEP + i]!) * u,
    );
  return out;
};
/**
 * THE SIP TIPS HIS HEAD BACK (sip.ts, `apply`: "gentle natural head tilt-back for low fills ... so the nose clears
 * the upper rim"): with the glass at his lips the drawer turns the head's bone about its own +x by
 * -max(0, (theta - 0.70) * 0.45) * w, theta the glass's tilt for its fill and w the lips' weight at the step.
 * MEASURED without it (tests/scene.sal.head-slice.test.ts, B2972 (2)): the sum stood 22.5 mm in front of the
 * drawn head at the lips (night.later seed 1987, sal.action.sip.2 step 38; seed 3, sal.action.sip.3 step 28),
 * its turn 6.39 degrees short. The two functions below are sip.ts's `sipTiltForFill` and `sipLipsWeight` (that
 * file loads three.js); the row holds them equal.
 */
const GLASS_KIND = thingKindOf("glass");
const GLASS_TALL = GLASS_KIND.size[1];
const GLASS_PLAIN_RAD = (GLASS_KIND.size[0] / 2) * 0.78;
export const sipTiltOf = (fill: number): number => {
  const f = Math.max(
    0.05,
    Math.min(0.98, Number.isFinite(fill) ? fill : START_FILL.glass),
  );
  return Math.max(
    0.05,
    Math.atan2(GLASS_TALL * (1 - f), GLASS_PLAIN_RAD) - 0.002,
  );
};
export const sipLipsWeightOf = (name: string, step: number): number => {
  const w = HEAD_DRAWN_LIPS[name];
  if (!w) return 0;
  if (step <= w.liftStart || step >= w.lowerEnd) return 0;
  if (step >= w.holdStart && step <= w.holdEnd) return 1;
  const ramp = (t: number): number => (t <= 0 ? 0 : t >= 1 ? 1 : t);
  if (step < w.holdStart)
    return ramp((step - w.liftStart) / (w.holdStart - w.liftStart));
  return 1 - ramp((step - w.holdEnd) / (w.lowerEnd - w.holdEnd));
};
/** The world the sum reads: the face's, and the things for his glass's fill (left out: no tilt, as the drawer). */
export type HeadDrawnWorld = Readonly<FaceWorld> & {
  things?: {
    list?: readonly {
      id: string;
      where?: string;
      data?: Readonly<Record<string, unknown>>;
    }[];
  };
  shop?: {
    serve?: Readonly<ShopServe> | null;
    takeOff?: Readonly<ShopTakeOff> | null;
  };
};
/** Radians the sip tips the head back at this pose; 0 where the drawer's rig does nothing. */
export const sipHeadBackOf = (world: HeadDrawnWorld, p: Now, c: ShowcaseConfig = config): number => {
  if (p.as !== "PLAYS") return 0;
  const w = sipLipsWeightOf(p.name, p.step);
  if (w <= 0) return 0;
  const row = salSipGlassRow(p, stepsOf(p.name));
  if (!row || p.step <= row.grab || p.step >= row.back) return 0;
  const glass = world.things?.list?.find((t) => t && t.id === "glass.Sal");
  if (!glass || glass.where !== "table" || glass.data?.on !== "felt") return 0;
  const clock = clockNumbers(c);
  const fill = sipStepFill(glass.data, world.men.Sal, p.step, clock.tickHz / clock.puppetStepHz);
  const back =
    Math.max(
      0,
      (sipTiltOf(fill) - 0.7) *
        0.45,
    ) * w;
  return back > 1e-4 ? back : 0;
};
/** A pose's 13 numbers with the head's bone turned back about its own +x. */
const tilted = (row: number[], back: number): number[] => {
  if (back === 0) return row;
  const q = qMul(
    [row[9]!, row[10]!, row[11]!, row[12]!],
    qAbout([1, 0, 0], -back),
  );
  return [...row.slice(0, 9), q[0], q[1], q[2], q[3]];
};
/** `to` laid over `from` by `w`: the places straight, the head's turn the short way. */
const mixRows = (from: number[], to: number[], w: number): number[] => {
  const out: number[] = [];
  for (let i = 0; i < 9; i++) out.push(from[i]! + (to[i]! - from[i]!) * w);
  let dot = 0;
  for (let i = 9; i < STEP; i++) dot += from[i]! * to[i]!;
  const sign = dot < 0 ? -1 : 1;
  for (let i = 9; i < STEP; i++)
    out.push(from[i]! + (sign * to[i]! - from[i]!) * w);
  return out;
};
// --- THE SERVE'S LEAN (the lead's B3096, Dec 7, 2026) ---
//
// While the shop's serve is under way and his action is "serve", the drawer leans his trunk forward about the bone
// spine_1 (./serve.ts `applyLean`: about the room's +x by the serve's plan's `leanRad`, 25 degrees at the most),
// after his action's pose and before the face player is asked, so his head goes with his trunk and his look is
// taken from where his eyes then are. MEASURED before it was summed here (tests/scene.sal.head-serve.test.ts,
// night.later seed 1987, Buy for the clippers): p stood up to 267.4 mm from the drawn skin's middle.
//
// The plan is ./serve.ts `servePlanAt` itself, asked with what the drawer gives it: the serve of the world, the
// world's things, the tick, and his two shoulders as his pose leaves them with his collar bones at rest
// (headsteps.json `shoulders`, 6 numbers a step, mixed as the pose is mixed) and his palm's reach (`palmReachM`).
//
// THE TAKE-OFF'S LEAN (the lead's B3174 (3)). With no serve of his own under way the drawer asks his take-off
// (./takeoff.ts, a thing taken back off the table by hand: world.shop.takeOff) and leans him the same way, up to
// 25 degrees. MEASURED before it was summed here (tests/scene.sal.head-takeoff.test.ts, night.later seed 1987,
// the clippers named after 600 ticks): p stood up to 267.5 mm from the drawn skin's middle. The drawer's tracker
// keeps a state from draw to draw; `takeOffLeanAt` finds it again in the world (where the thing stood, the last
// carry), but for the reach run backward after a take-off called off before the touch, which the world does not
// say: NOT summed.
const SHOULDERS = headSteps.shoulders as Readonly<
  Record<string, readonly number[]>
>;
const SPINE_1 = headSteps.spine1Own as Vec3;
const shouldersOf = (p: Now): number[] => {
  const all = SHOULDERS[p.name] ?? SHOULDERS[Object.keys(SHOULDERS)[0]!]!;
  const most = all.length / 6 - 1;
  const at = Math.max(0, Math.min(most, Number.isFinite(p.step) ? p.step : 0));
  const lo = Math.floor(at);
  const hi = Math.min(most, lo + 1);
  const u = at - lo;
  const out: number[] = [];
  for (let i = 0; i < 6; i++)
    out.push(all[lo * 6 + i]! + (all[hi * 6 + i]! - all[lo * 6 + i]!) * u);
  return out;
};
/**
 * B3291 (2): the take-off (world.shop.takeOff) as his step last saw it named, and `tick`: the tick the world
 * stood on after that step. The men step before the shop (src/core/world.ts, SYSTEM_ORDER), so a take-off the
 * shop calls off on its step to tick T was still named on his step to T: `tick` is T, the first tick the world
 * shows no take-off, which is the tick the drawer's tracker starts its run back on (./takeoff.ts
 * `makeTakeOffTracker`, `abortTick`), from the age it drew on the tick before (`abortAge`).
 */
export interface TakeOffSeen {
  thing: string;
  since: number;
  tick: number;
}
/**
 * The take-off the drawer's tracker runs backward on `tick`, said as the field the shop would name for that age
 * (`since` is `tick` less the age the reach has run back to), or null: the shop names one itself, none was seen,
 * it was past the touch when the shop named it no more (no run back: the tracker's own rule), or the run back
 * has run out.
 */
export const takeOffRunBackOf = (
  seen: Readonly<TakeOffSeen> | null | undefined,
  tick: number,
): ShopTakeOff | null => {
  if (!seen) return null;
  const abortAge = seen.tick - 1 - seen.since;
  if (!(abortAge >= 0 && abortAge < TAKE_OFF_TICKS.touch)) return null;
  const elapsed = tick - seen.tick;
  if (!(elapsed >= 0 && elapsed <= abortAge)) return null;
  return { thing: seen.thing, since: tick - (abortAge - elapsed) };
};

/**
 * Radians the serve or the take-off leans him on this tick; 0 where the drawer does not lean him. The serve's is
 * ./serve.ts `serveLeanAt`, the function the drawer asks (B3114): the lean in from the start of his "serve", out
 * under an action that cuts it, and on after the shop's serve has ended until his hand is home. Where that gives
 * no plan for his arm the drawer asks his take-off, whose lean is its own (./takeoff.ts `takeOffLeanAt`).
 */
export const serveLeanOf = (
  world: HeadDrawnWorld,
  tick: number,
  c: ShowcaseConfig,
  plan: Plan,
  toRoom: (v: Vec3) => Vec3,
  seen?: Readonly<TakeOffSeen> | null,
): number => leanAndYawOf(world, tick, c, plan, toRoom, seen).lean;
/** `square`: the square of his chest under the slide back's or the roll break's plan, as the drawer lays it (./chestsquare.ts). */
type LeanAndYaw = { lean: number; yaw: number; square: Readonly<ChestSquare> };
const NO_LEAN: LeanAndYaw = { lean: 0, yaw: 0, square: NO_CHEST_SQUARE };
/**
 * The lean, and with it the turn of his chest that a take-off's lean brings (C, a trial, the lead's B3795 (3);
 * ./takeoff.ts `takeOffTrunkYawRad`): the drawer lays it with the shoulders' yaw, and so does the sum.
 */
const leanAndYawOf = (
  world: HeadDrawnWorld,
  tick: number,
  c: ShowcaseConfig,
  plan: Plan,
  toRoom: (v: Vec3) => Vec3,
  seen?: Readonly<TakeOffSeen> | null,
): LeanAndYaw => {
  const man: ServingMan = world.men.Sal;
  // B3291 (2): with no take-off named, the one his reach runs back from, as the drawer's tracker holds it.
  const takeOff = world.shop?.takeOff ?? takeOffRunBackOf(seen, tick);
  const safeTick = Number.isFinite(tick)
    ? Math.max(-1_000_000, Math.min(1_000_000_000, tick))
    : 0;
  const things = world.things?.list as readonly Thing[] | undefined;
  // The extra he slides back (./slideback.ts, B5.01), as the drawer lays it: where no serve and no take-off
  // leans him, the lean his hand's way to the stacks asks. From the things' stamps and the tick alone.
  const slideLean = (): LeanAndYaw => {
    // As the drawer (./man.ts): the slide back before a roll of the player's he breaks, one plan at the most.
    const back = slideBackIn(things, safeTick);
    const broke = back ? null : rollBreakIn(things, safeTick);
    if (!back && !broke) {
      // The keys he takes (./keys.ts): as the drawer, where neither of the two has him: the lean of his trunk and
      // the turn of his chest the take asks (`keysLeanAt`, `keysTurnAt`), laid as a take-off's turn is.
      const took = keysTakeIn(things, safeTick, world.men.Sal);
      if (!took) return NO_LEAN;
      const lean = keysLeanAt(took, safeTick, shoulders(), headSteps.palmReachM, world.men.Sal);
      const yaw = keysTurnAt(took, safeTick, shoulders(), headSteps.palmReachM, world.men.Sal);
      return lean > 0 || yaw !== 0 ? { lean: lean > 0 ? Math.min(MAX_LEAN_RAD, lean) : 0, yaw, square: NO_CHEST_SQUARE } : NO_LEAN;
    }
    const sal = world.men.Sal as unknown as SlidingMan;
    // The drawer squares his chest by the plan's share, and so does the sum (./chestsquare.ts).
    const square = chestSquareAt(back, broke, safeTick, sal);
    // The lean of his trunk for the plan, as the drawer lays it (./slideback.ts `slideBackLeanAt`, ./rollbreak.ts `rollBreakLeanAt`).
    const lean = back
      ? slideBackLeanAt(back, safeTick, shoulders(), headSteps.palmReachM, sal)
      : rollBreakLeanAt(broke!, safeTick, shoulders(), headSteps.palmReachM, sal);
    return lean > 0 || square.square > 0 ? { lean: lean > 0 ? Math.min(MAX_LEAN_RAD, lean) : 0, yaw: 0, square } : NO_LEAN;
  };
  let made: { L: Vec3; R: Vec3 } | undefined;
  const shoulders = (): { L: Vec3; R: Vec3 } => {
    if (made) return made;
    let arms = shouldersOf(plan.now);
    if (plan.base && plan.chain.length > 0) {
      arms = shouldersOf(plan.base);
      for (let bi = plan.chain.length - 1; bi >= 0; bi--) {
        const seg = plan.chain[bi]!;
        const to = shouldersOf(seg.pose);
        arms = arms.map((v, i) => v + (to[i]! - v) * seg.weight);
      }
    }
    made = {
      L: toRoom([arms[0]!, arms[1]!, arms[2]!]),
      R: toRoom([arms[3]!, arms[4]!, arms[5]!]),
    };
    return made;
  };
  // B9633: a "serve" that ended with its plan still leaning (./serve.ts, `leanOut`) is asked as well.
  const ended = man.action !== "serve" && man.cutOf?.action !== "serve" && man.before?.action === "serve";
  if (man.action !== "serve" && man.cutOf?.action !== "serve" && !takeOff && !ended)
    return slideLean();
  const served = serveLeanAt(
    man,
    world.shop?.serve ?? null,
    things,
    safeTick,
    c,
    shoulders,
    headSteps.palmReachM,
  );
  let leanRad = served ? served.leanRad : 0;
  if (!served?.plan && takeOff && Number.isFinite(takeOff.since)) {
    // As the drawer: a take-off's lean is its own while its plan runs (its 228 ticks); else the lean of a serve
    // another action has cut, on its way out.
    const age = safeTick - takeOff.since;
    if (age >= 0 && age < TAKE_OFF_TICKS.rest) {
      leanRad = takeOffLeanAt(
        takeOff,
        things,
        safeTick,
        shoulders(),
        headSteps.palmReachM,
      );
      const lean = Math.max(0, Math.min(MAX_LEAN_RAD, leanRad));
      return {
        lean,
        yaw: takeOffTrunkYawRad(lean, takeOffSideOf(takeOff, things)),
        square: NO_CHEST_SQUARE,
      };
    }
  }
  if (!served?.plan && !(leanRad > 0)) {
    // As the drawer: the lean of a serve that ended goes out only where no other plan has him.
    const out = served?.leanOut ?? 0;
    if (!(out > 0) || slideBackIn(things, safeTick) || rollBreakIn(things, safeTick) || keysTakeIn(things, safeTick, world.men.Sal)) return slideLean();
    return { lean: Math.min(MAX_LEAN_RAD, out), yaw: 0, square: NO_CHEST_SQUARE };
  }
  return { lean: Math.max(0, Math.min(MAX_LEAN_RAD, leanRad)), yaw: 0, square: NO_CHEST_SQUARE };
};

const FIRST = headSteps.poses.first as Readonly<Record<string, number>>;
const SAME = headSteps.poses.same as unknown as Readonly<
  Record<string, readonly (readonly [number, number])[]>
>;
/** The kind of a step's pose (headsteps.json, `poses`), -1 where it is like no performance's first step. */
const kindOf = (p: Now): number => {
  if (p.step === 0) return FIRST[p.name] ?? -1;
  for (const [step, kind] of SAME[p.name] ?? [])
    if (step === p.step) return kind;
  return -1;
};
/** man.ts `posesMatch`, from the made kinds: the drawer asks it of a step against a performance's first step. */
const samePose = (a: Now, b: Now): boolean => {
  if (a.name === b.name && a.step === b.step) return true;
  const kind = kindOf(a);
  return kind >= 0 && kind === kindOf(b);
};

/** man.ts `lookWeight` and `sipLookWeight` (that file loads three.js); the row holds them equal on every step. */
const LOOK_STILL = { stillSteps: 1, easeSteps: 6 } as const;
const SIP_LOOK_EASE_STEPS = 6;
export const lookWeightOf = (
  step: number,
  row: Readonly<CigarStepsRow> | undefined,
): number => {
  if (!row || !Number.isFinite(step)) return 1;
  const near = Math.min(Math.abs(step - row.out), Math.abs(step - row.back));
  const t = Math.max(
    0,
    Math.min(1, (near - LOOK_STILL.stillSteps) / LOOK_STILL.easeSteps),
  );
  return t * t * (3 - 2 * t);
};
export const sipLookWeightOf = (
  step: number,
  row: Readonly<SipGlassRow> | undefined,
): number => {
  if (!row || !Number.isFinite(step)) return 1;
  if (step >= row.grab && step <= row.back) return 0;
  if (step < row.grab) {
    const span = Math.min(SIP_LOOK_EASE_STEPS, Math.max(1, row.grab));
    const start = row.grab - span;
    if (step <= start) return 1;
    const t = (step - start) / span;
    return 1 - t * t * (3 - 2 * t);
  }
  const span = Math.min(
    SIP_LOOK_EASE_STEPS,
    Math.max(1, row.steps - 1 - row.back),
  );
  if (step >= row.back + span) return 1;
  const t = (step - row.back) / span;
  return t * t * (3 - 2 * t);
};
const lookOf = (p: Now): number => {
  if (p.as !== "PLAYS") return 1;
  const steps = stepsOf(p.name);
  const cRow = steps === CIGAR[p.name]?.steps ? CIGAR[p.name] : undefined;
  const gRow = steps === GLASS[p.name]?.steps ? GLASS[p.name] : undefined;
  return Math.min(lookWeightOf(p.step, cRow), sipLookWeightOf(p.step, gRow));
};
const shoulderLookOf = (p: Now): number => {
  const base = lookOf(p);
  if (p.as !== "PLAYS") return base;
  const steps = stepsOf(p.name);
  const gRow = steps === GLASS[p.name]?.steps ? GLASS[p.name] : undefined;
  if (!gRow) return base;
  if (p.step >= gRow.grab && p.step <= gRow.back) return 0;
  if (p.step < gRow.grab) {
    const span = Math.max(1, gRow.grab);
    return Math.min(base, 1 - smoothstep01(p.step / span));
  }
  const span = Math.max(1, gRow.steps - 1 - gRow.back);
  return Math.min(base, smoothstep01((p.step - gRow.back) / span));
};

/** The plan's reads, from the made tables: no file is opened. */
export const headDrawnDeps = (c: ShowcaseConfig): PlanDeps => {
  const clock = clockNumbers(c);
  return {
    k: clock.tickHz / clock.puppetStepHz,
    tickHz: clock.tickHz,
    names: NAMES,
    stepsOf,
    cigar: CIGAR,
    glass: GLASS,
    lips: HEAD_DRAWN_LIPS,
    posesMatch: samePose,
    // The drawer walks a cut sip home by the glass's way; here by the steps alone.
    arcStepBetween: (_name, fromStep, endStep, frac) =>
      frac <= 0
        ? fromStep
        : frac >= 1
          ? endStep
          : fromStep + frac * (endStep - fromStep),
  };
};
export const headPlanAt = (
  s: Readonly<ManState>,
  tick: number,
  c: ShowcaseConfig,
): Plan => {
  const deps = headDrawnDeps(c);
  return planAt(s, performanceAt(s, tick, deps.k, NAMES), tick, deps);
};

/** world.men.Sal.headDrawn (src/core/world.ts; the form of the lead's B2948). */
export interface HeadDrawn {
  /** The middle of the box of the drawn head's skin (the neck's skirt left out), in the room, metres. */
  p: Vec3;
  /** The drawn head's turn in the room (x, y, z, w): his head's own axes (+z his forward, +y up, +x his left) laid by it. */
  q: [number, number, number, number];
  /**
   * The ellipsoid's three half sizes along the head's own axes, read once from the head's file (headsteps.json):
   * the skin's box's across and up, and in z half the depth of the skull (the skin at and above the eyes; the
   * nose's tip stands outside), so that it stands within 20 mm of the skin at the brow and the nape (B2948).
   */
  halfM: Vec3;
  /** The least of the three, for a reader that wants a ball. */
  radiusM: number;
  /**
   * His mouth as it is drawn (B3051): where the near end of his cigar sits in his lips, in the room, metres. A
   * fixed point of the head (`mouthDrawnOf`), so the lips' ride is not in it: while his lips move (a line) the
   * drawn cigar's end leaves it (tests/scene.sal.mouth-drawn.test.ts prints how far). It stays at his mouth
   * while the cigar is in his hand.
   */
  mouth: Vec3;
  /**
   * His cigar as it is drawn (the lead's B3208 (2)). `atMouth`: it is drawn in his mouth (the drawer's word,
   * man.ts `Shown.cigar`, is "head"); false from the step his hand takes it up to the step it is back, and while
   * it glides back to his mouth out of a pose that was cut with it in his hand. `p`: its near end, in the room,
   * metres: `mouth` itself while it is at his mouth; in his hand the near end as the pose of his performance's
   * step carries it (headsteps.json `cigarHeld`, a made number a step); on the glide, the straight way from there
   * to `mouth` by the glide's share. NOT in it: the lips' ride the hand keeps at the take and at the return, the
   * hand's own way while a cut pose is eased out, and the serve's lean (tests/scene.sal.cigar-drawn.test.ts
   * prints how far the drawn near end stands from `p`).
   */
  cigar?: { p: Vec3; atMouth: boolean };
  /** The face player's turn the sum was made with (left out where a row gave a whole face). */
  turn?: HeadTurn;
}
export interface HeadDrawnOptions {
  /** The face in steps (true, and left out: the capture's) or smooth. */
  stepped?: boolean;
  /** For a row: the plan and the face to lay, in place of this file's own. */
  plan?: Plan;
  face?: Pick<Face, "head" | "shoulders" | "breath">;
  /** For a row: the look's share is taken as 1 (a given face has it laid already). */
  lookLaid?: boolean;
  /** For a row: the face player asked with the body's words of the stand-in's pose (see `turnOf`). */
  bodyWords?: boolean;
  /** The face player's own turn, given: the face player is not asked (the drawer's three are still laid). */
  turn?: HeadTurn;
  /**
   * B3291 (2): the take-off as his last step saw it named (`TakeOffSeen`), for the run back of one called off
   * before the touch. His system keeps it (src/scenes/sal/index.ts); left out, the sum knows no run back.
   */
  takeOffSeen?: Readonly<TakeOffSeen> | null;
}
const MIDDLE = headSteps.middleOwn as Vec3;
const HALF = headSteps.halfM as Vec3;
const EYES = headSteps.eyesOwn as Vec3;
const HEAD_REST_BACK = qBack(headSteps.headRest as Q);
/** The cigar's near end from the box's middle, in the slice's own axes (q's): made numbers alone. */
const MOUTH_FROM_MIDDLE: Vec3 = (() => {
  const own = sub(headSteps.cigarRootOwn as Vec3, MIDDLE);
  const [x, y, z] = qTurn(headSteps.headRest as Q, own);
  return [x, y, z];
})();
/** The mouth point of a head at `p` turned `q` (see HeadDrawn.mouth). */
export const mouthDrawnOf = (p: Readonly<Vec3>, q: readonly number[]): Vec3 => {
  const [x, y, z] = qTurn(q as unknown as Q, MOUTH_FROM_MIDDLE);
  return [p[0] + x, p[1] + y, p[2] + z];
};
const UP: Vec3 = [0, 1, 0];
const CIGAR_HELD = headSteps.cigarHeld as Readonly<
  Record<string, readonly number[]>
>;
/** The near end of his cigar in his hand at a step of a performance (the man's own axes); null where none is made. */
const cigarHeldAt = (p: Now): Vec3 | null => {
  const row = CIGAR[p.name];
  const all = CIGAR_HELD[p.name];
  if (!row || !all || all.length < 3 || p.as !== "PLAYS") return null;
  const most = all.length / 3 - 1;
  const at = Math.max(
    0,
    Math.min(most, (Number.isFinite(p.step) ? p.step : row.out) - row.out),
  );
  const lo = Math.floor(at);
  const hi = Math.min(most, lo + 1);
  const u = at - lo;
  const n = (i: number): number =>
    all[lo * 3 + i]! + (all[hi * 3 + i]! - all[lo * 3 + i]!) * u;
  return [n(0), n(1), n(2)];
};
/** HeadDrawn.cigar of a plan: see there. */
const cigarDrawnOf = (
  plan: Plan,
  mouth: Vec3,
  toRoom: (v: Vec3) => Vec3,
): HeadDrawn["cigar"] => {
  if (plan.cigar === "head") return { p: mouth, atMouth: true };
  const held = cigarHeldAt(plan.cigarGlide ? plan.cigarGlide.from : plan.now);
  if (!held) return { p: mouth, atMouth: false };
  const h = toRoom(held);
  const w = plan.cigarGlide
    ? Math.max(0, Math.min(1, plan.cigarGlide.weight))
    : 0;
  return {
    p: [
      h[0] + (mouth[0] - h[0]) * w,
      h[1] + (mouth[1] - h[1]) * w,
      h[2] + (mouth[2] - h[2]) * w,
    ],
    atMouth: false,
  };
};

/**
 * The face player's own turn of his head and shoulders and his breath on a tick, before the drawer's three:
 * head yaw, pitch and roll, the shoulders' yaw (radians), the breath's chest and depth.
 */
export type HeadTurn = readonly [
  number,
  number,
  number,
  number,
  number,
  number,
];
type Laid = {
  plan: Plan;
  C: Vec3;
  N: Vec3;
  H: Vec3;
  Qh: Q;
  look: number;
  shoulderLook: number;
  /** The turn of his chest a take-off's lean brings, radians (C, a trial). */
  takeYaw: number;
  /** The square of his chest under the slide back's or the roll break's plan (./chestsquare.ts). */
  square: Readonly<ChestSquare>;
  seatTurn: Q;
  toRoom: (v: Vec3) => Vec3;
  seat: Seat;
};
/** 1. The pose of a tick, laid: the chest's, the neck's and the head's places and the head's turn, and his seat. */
const laidAt = (
  world: HeadDrawnWorld,
  tick: number,
  c: ShowcaseConfig,
  o: HeadDrawnOptions,
): Laid => {
  const s = world.men.Sal;
  const plan = o.plan ?? headPlanAt(s, tick, c);
  // Each pose is laid with the sip's own tilt of the head before the poses are mixed, as the drawer lays them.
  const rowOf = (p: Now): number[] =>
    tilted(bareRowOf(p), sipHeadBackOf(world, p, c));
  let row = rowOf(plan.now);
  let look = lookOf(plan.now);
  let shoulderLook = shoulderLookOf(plan.now);
  if (plan.base && plan.chain.length > 0) {
    row = rowOf(plan.base);
    look = lookOf(plan.base);
    shoulderLook = shoulderLookOf(plan.base);
    for (let bi = plan.chain.length - 1; bi >= 0; bi--) {
      const seg = plan.chain[bi]!;
      row = mixRows(row, rowOf(seg.pose), seg.weight);
      look += (lookOf(seg.pose) - look) * seg.weight;
      shoulderLook += (shoulderLookOf(seg.pose) - shoulderLook) * seg.weight;
    }
  }
  let C: Vec3 = [row[0]!, row[1]!, row[2]!];
  let N: Vec3 = [row[3]!, row[4]!, row[5]!];
  let H: Vec3 = [row[6]!, row[7]!, row[8]!];
  const len = Math.hypot(row[9]!, row[10]!, row[11]!, row[12]!) || 1;
  let Qh: Q = [row[9]! / len, row[10]! / len, row[11]! / len, row[12]! / len];
  // The seat: where he sits and which way he faces, as `seatSal` lays the built man.
  const fr = frameOf("Sal", c);
  const seatTurn = qAbout(UP, Math.atan2(fr.f[0], fr.f[2]));
  const toRoom = (v: Vec3): Vec3 =>
    add(qTurn(seatTurn, v), [fr.seat[0], fr.seat[1], fr.seat[2]]);
  // The serve's lean, before the face player is asked (see above): about spine_1, about the room's +x.
  const { lean, yaw: takeYaw, square } = leanAndYawOf(
    world,
    tick,
    c,
    plan,
    toRoom,
    o.takeOffSeen,
  );
  if (lean > 1e-5) {
    const about = qAbout(qTurn(qBack(seatTurn), [1, 0, 0]), lean);
    const leaned = (v: Vec3): Vec3 =>
      add(SPINE_1, qTurn(about, sub(v, SPINE_1)));
    C = leaned(C);
    N = leaned(N);
    H = leaned(H);
    Qh = qMul(about, Qh);
  }
  // His take of money owed, as the drawer lays it (./man.ts 1c, ./fine.ts): he stands and bends over the felt.
  {
    const fine = fineOn(s as unknown as { action: string; actionSince: number; actionUntil: number; args?: readonly unknown[] }, tick, clockNumbers(c).tickHz / clockNumbers(c).puppetStepHz);
    if (fine) {
      const at: Vec3 = [fr.seat[0], fr.seat[1], fr.seat[2]];
      const fwd: Vec3 = [fr.f[0], 0, fr.f[2]];
      const step = fineStepAt(fine.j, fine.ticks, clockNumbers(c).tickHz / clockNumbers(c).puppetStepHz, fine.ask, fineRoom(FINE_PIVOTS.holdRest, at, fwd), { at, forward: fwd });
      const on = fineOnHead(C, N, H, Qh as [number, number, number, number], step.up, step.forward, step.bend, step.rail);
      // The look's contribution fades out as he rises over a reserve pile (man.ts).
      if (step.rail) shoulderLook *= 1 - step.up;
      C = on.C;
      N = on.N;
      H = on.H;
      Qh = on.Qh as Q;
    }
  }
  const bare = qMul(Qh, HEAD_REST_BACK);
  const seat: Seat = {
    eyes: toRoom(add(H, qTurn(Qh, EYES))),
    forward: qTurn(seatTurn, qTurn(bare, [0, 0, 1])),
    up: qTurn(seatTurn, qTurn(bare, [0, 1, 0])),
    eyeHalfM: headSteps.eyeHalfM,
  };
  return {
    plan,
    C,
    N,
    H,
    Qh,
    look,
    shoulderLook,
    takeYaw,
    square,
    seatTurn,
    toRoom,
    seat,
  };
};
// THE LINE HE SAYS (the lead's B3208 (2)). The drawer's face player is given the file of the line he says, and
// lays its nods and lifts on his head's pitch and its beats on his breath's depth (src/faces/face.ts, live.ts
// `breathAt`); asked with no file it lays none, and the sum stood a nod (3 degrees, 10.7 mm of the middle) off
// the drawn head at each nod's peak. The sum opens no file: what the face player reads of a line's file for the
// head's turn and the breath is made numbers (headsteps.json `lines`, by sal:headsteps from public/faces), given
// to it as a file of that line that holds nothing else. NOT in it: the line's curves (his mouth; the jaw a
// laugh's cap on the pitch reads while the laugh's own ease is not given) and the laugh's sound (its shake).
const LINES = headSteps.lines as Readonly<Record<string, readonly number[]>>;
const LINE_ACCENT_KINDS: readonly Accent["kind"][] = ["nod", "lift", "beat"];
const lineFiles = new Map<string, Performance | null>();
/** The file of a line as the sum gives it to the face player; null where he says none or the line has no made numbers. */
const lineFileOf = (
  id: string | null | undefined,
  c: ShowcaseConfig,
): Performance | null => {
  if (!id) return null;
  let file = lineFiles.get(id);
  if (file !== undefined) return file;
  const row = LINES[id];
  if (!row || row.length < 1) file = null;
  else {
    const hz = headSteps.linesHz;
    const accents: Accent[] = [];
    for (let i = 1; i + 4 < row.length; i += 5)
      accents.push({
        kind: LINE_ACCENT_KINDS[row[i]!]!,
        frame: row[i + 1]!,
        amount: row[i + 2]!,
        rise: row[i + 3]!,
        fall: row[i + 4]!,
      });
    file = {
      v: 1,
      id,
      man: "Sal",
      kind: "",
      silent: false,
      seconds: row[0]! / hz,
      hz,
      frames: row[0]!,
      timing: { from: "headsteps.json", checked: false },
      curves: {},
      words: [],
      marks: [],
      steps: { hz: c.faces.stepHz, per: hz / c.faces.stepHz, picks: [] },
      accents,
      mood: [],
      looks: [],
    };
  }
  lineFiles.set(id, file);
  return file;
};
/** The face player's breath on a tick, with no face asked: `breathAt` of the tick and the file of the line he says. */
const breathOfStep = (
  world: HeadDrawnWorld,
  tick: number,
  c: ShowcaseConfig,
): { chest: number; depth: number } => {
  const s = world.men.Sal;
  return breathAt(
    world,
    "Sal",
    tick,
    c,
    lineFileOf(s.lineId, c) ?? lineFileOf(s.lastLineId, c),
  );
};
/**
 * B2864: the breath the sum lifts his chest by where it is not the face player's of the tick: with his face drawn
 * smooth, on a tick between two steps of his body, his face's breath of his body's last step. Null on a tick his
 * body steps and where his face is drawn in steps (the breath is then the turn's own, `HeadTurn` 4 and 5).
 */
export const stepBreathAt = (
  world: HeadDrawnWorld,
  tick: number,
  c: ShowcaseConfig,
  o: HeadDrawnOptions = {},
): { chest: number; depth: number } | null => {
  if (o.stepped !== false) return null;
  const k = clockNumbers(c).tickHz / clockNumbers(c).puppetStepHz;
  const gone = sinceBodyStep(tick, world.men.Sal.actionSince, k);
  const at = Math.max(0, tick);
  if (!(gone > 0 && at >= gone)) return null;
  const then = breathOfStep(world, at - gone, c);
  return { chest: then.chest, depth: then.depth };
};
/** 2. The face player asked: the dear part of the sum (the face, and the stand-in's pose for its body words). */
const turnOf = (
  world: HeadDrawnWorld,
  tick: number,
  c: ShowcaseConfig,
  o: HeadDrawnOptions,
  laid: Laid,
): HeadTurn => {
  const s = world.men.Sal;
  const stepped = o.stepped !== false;
  // The stand-in's pose is asked for the face's body words (his puff, smile, brow and a laugh's open mouth) only
  // where a row asks for it or he laughs: the head's and shoulders' turn and the breath do not read the other
  // three. MEASURED Dec 7, 2026 (tests/scene.sal.head-cost.test.ts holds it as a row): the six numbers the same
  // with and without on all 9,003 ticks of night.later seeds 2, 1987 and 3; that pose was 46% of this function's
  // time in a night.
  const told =
    o.bodyWords || s.action === "laugh"
      ? faceBodyOf(s, tick, world.seed, SAL, c, stepped)
      : { puff: 0, smile: 0, brow: 0, mouthOpen: 0 };
  const body = {
    puff: told.puff,
    smile: told.smile,
    brow: told.brow,
    laugh:
      s.action === "laugh"
        ? { since: s.actionSince, until: s.actionUntil, open: told.mouthOpen }
        : undefined,
  };
  const rowWorld = faceRowWorld(world, "Sal");
  const ask = (w: typeof world): Face =>
    faceAt({
      man: "Sal",
      world: w,
      tick: Math.max(0, tick),
      config: c,
      performance: lineFileOf(w.men.Sal.lineId, c),
      lastPerformance: lineFileOf(w.men.Sal.lastLineId, c),
      seat: laid.seat,
      body,
      stepped,
      head: headSteps.numbers,
    });
  let live = ask(rowWorld);
  if (rowWorld !== world) live = withBodyBreath(live, ask(world));
  return [
    live.head.yaw,
    live.head.pitch,
    live.head.roll,
    live.shoulders.yaw,
    live.breath.chest,
    live.breath.depth,
  ];
};
/** The face player's turn for a tick, asked alone (what `headDrawnAt` asks where no `turn` is given). */
export const headTurnAt = (
  world: HeadDrawnWorld,
  tick: number,
  c: ShowcaseConfig,
  o: HeadDrawnOptions = {},
): HeadTurn => turnOf(world, tick, c, o, laidAt(world, tick, c, o));

/**
 * The slice for `tick`: a function of the world's men, the seed and the tick alone, as the drawn pose is.
 * `world` is the whole world (the face player reads who he looks at).
 */
export const headDrawnAt = (
  world: HeadDrawnWorld,
  tick: number,
  c: ShowcaseConfig,
  o: HeadDrawnOptions = {},
): HeadDrawn => drawnSumAt(world, tick, c, o).head;

/**
 * THE TURN OF HIS TRUNK THE SUM LAYS (the lead's B8335, Dec 16, 2026, for the table's port of his held cards,
 * src/scenes/table/fanhold.ts): what `headDrawnAt` turns and lifts his head by about his chest, given out, since
 * the bone carries both his arms as well (man.ts `CHEST`). `chest`: the chest's place in the room, metres, after
 * a serve's or a take-off's lean. `yaw`: radians about the room's up, the shoulders' yaw of his face as the
 * drawer holds and eases it (the look's share, a sip's hold, the hold between two steps of his body) with a
 * take-off's turn of his chest. `riseM`: metres up, his breath. `headDrawnAt` answers what it did.
 */
export interface TrunkTurn {
  chest: Vec3;
  yaw: number;
  riseM: number;
}
export const trunkTurnAt = (
  world: HeadDrawnWorld,
  tick: number,
  c: ShowcaseConfig,
  o: HeadDrawnOptions = {},
): TrunkTurn => drawnSumAt(world, tick, c, o).trunk;

const drawnSumAt = (
  world: HeadDrawnWorld,
  tick: number,
  c: ShowcaseConfig,
  o: HeadDrawnOptions,
): { head: HeadDrawn; trunk: TrunkTurn } => {
  const s = world.men.Sal;
  const laid = laidAt(world, tick, c, o);
  const { plan, C, N, H, Qh, seatTurn, toRoom, seat } = laid;
  const look = laid.look;
  let shoulderLook = laid.shoulderLook;
  // 2. The face player's turn.
  let face:
    | {
        head: { yaw: number; pitch: number; roll: number };
        shoulders: { yaw: number };
        breath: { chest: number; depth: number };
      }
    | undefined = o.face;
  let turnUsed: HeadTurn | undefined;
  if (!face) {
    turnUsed = o.turn ?? turnOf(world, tick, c, o, laid);
    const rowWorld = faceRowWorld(world, "Sal");
    const NO_TURN = { yaw: 0, pitch: 0 };
    let live: {
      head: { yaw: number; pitch: number; roll: number };
      shoulders: { yaw: number };
      breath: { chest: number; depth: number };
      eyes: {
        left: { yaw: number; pitch: number };
        right: { yaw: number; pitch: number };
      };
    } = {
      head: { yaw: turnUsed[0], pitch: turnUsed[1], roll: turnUsed[2] },
      shoulders: { yaw: turnUsed[3] },
      breath: { chest: turnUsed[4], depth: turnUsed[5] },
      eyes: { left: NO_TURN, right: NO_TURN },
    };
    // The drawer's own three, after the face player (man.ts, the same order): the head's yaw eased below its top,
    // the shoulders held on a sip's way to the glass, and held between body steps while a card is on its way to him.
    const headMaxYaw = (c.faces.live.headMaxDegrees.yaw * Math.PI) / 180;
    if (headMaxYaw > 0 && Math.abs(live.head.yaw) < headMaxYaw) {
      const u = live.head.yaw / headMaxYaw;
      live = {
        ...live,
        head: { ...live.head, yaw: live.head.yaw * (0.65 + 0.35 * u * u) },
      };
    }
    const k = clockNumbers(c).tickHz / clockNumbers(c).puppetStepHz;
    let heldForSip = false;
    if (
      !plan.carryingCutSip &&
      plan.rawNow.as === "PLAYS" &&
      s.action === "sip"
    ) {
      const wayRow =
        stepsOf(plan.rawNow.name) === GLASS[plan.rawNow.name]?.steps
          ? GLASS[plan.rawNow.name]
          : undefined;
      if (onHoldsWay(plan.rawNow.step, wayRow)) {
        const first = Math.max(
          0,
          Math.max(0, tick) - Math.max(0, tick - s.actionSince),
        );
        const atRest: Seat = {
          eyes: seatedHead("Sal", c),
          forward: qTurn(seatTurn, [0, 0, 1]),
          up: [0, 1, 0],
        };
        live = withShouldersHeld(
          live,
          shouldersYawAt(rowWorld, "Sal", first, c, atRest, headSteps.numbers),
          headSteps.numbers,
          c,
        );
        heldForSip = true;
      }
    }
    if (!heldForSip) {
      const gone = sinceBodyStep(tick, s.actionSince, k);
      if (gone > 0 && cardOnWay(world, "Sal"))
        live = withShouldersHeld(
          live,
          shouldersYawAt(
            rowWorld,
            "Sal",
            Math.max(0, Math.max(0, tick) - gone),
            c,
            seat,
            headSteps.numbers,
          ),
          headSteps.numbers,
          c,
        );
    }
    // HIS BODY READS HIS FACE AT ITS OWN WHOLE STEP (the lead's B2864; the wrist's 9fd54abbe in man.ts): with his
    // face drawn smooth, on a tick between two steps of his body the yaw his shoulders are turned by and the
    // breath his chest is lifted by are those of his face as it stood on his body's last step, on the row his
    // body plays. Under the sip's own hold the yaw stands already. The face player is not asked a second time:
    // the shoulders' yaw is its look's alone (src/faces/face.ts, `shoulders: look.shoulders`) and its breath is
    // `breathAt` of the tick and the line's file.
    if (o.stepped === false) {
      const gone = sinceBodyStep(tick, s.actionSince, k);
      const at = Math.max(0, tick);
      if (gone > 0 && at >= gone) {
        if (!heldForSip)
          live = withShouldersHeld(
            live,
            shouldersYawAt(world, "Sal", at - gone, c, seat, headSteps.numbers),
            headSteps.numbers,
            c,
          );
        const then = breathOfStep(world, at - gone, c);
        live = { ...live, breath: { chest: then.chest, depth: then.depth } };
      }
    }
    face = live;
  }
  if (o.lookLaid) {
    shoulderLook = 1;
  }
  const headLook = o.lookLaid ? 1 : look;
  // 3. applyBody's sum, the shoulders, the breath; all in the man's own axes.
  const half = (a: number, axis: Vec3): Q => qAbout(axis, a);
  // Euler "YXZ" of (pitch, yaw, roll): yaw about +y, then pitch about +x, then roll about +z.
  const turn = qMul(
    qMul(
      half(face.head.yaw * headLook, [0, 1, 0]),
      half(face.head.pitch * headLook, [1, 0, 0]),
    ),
    half(face.head.roll * headLook, [0, 0, 1]),
  );
  const share = liveOf(c).neckShare;
  // The neck's share of the turn, the short way from no turn.
  const w = Math.max(-1, Math.min(1, turn[3]));
  const angle = 2 * Math.acos(Math.abs(w));
  const axisLen = Math.hypot(turn[0], turn[1], turn[2]);
  const part: Q =
    axisLen < 1e-9
      ? [0, 0, 0, 1]
      : qAbout(
          [
            (turn[0] / axisLen) * (w < 0 ? -1 : 1),
            (turn[1] / axisLen) * (w < 0 ? -1 : 1),
            (turn[2] / axisLen) * (w < 0 ? -1 : 1),
          ],
          angle * share,
        );
  const headAt = add(N, qTurn(part, sub(H, N)));
  // The head alone recoils, after the face and neck share have been solved.
  const recoil = headRecoil(s, world.things?.list, tick, clockNumbers(c).tickHz / clockNumbers(c).puppetStepHz);
  const headQ = recoil ? qMul(Qh, qMul(qAbout([1, 0, 0], recoil.x), qAbout([0, 0, 1], recoil.z))) : Qh;
  const middle = add(headAt, qTurn(qMul(turn, headQ), MIDDLE));
  const yawRad = squaredYawOf(face.shoulders.yaw * shoulderLook, laid.square) + laid.takeYaw;
  const yaw = qAbout(UP, yawRad);
  const rise =
    SAL.idle.breathM *
    Math.max(-2, Math.min(2, face.breath.chest * face.breath.depth)) *
    look;
  const own = add(add(C, qTurn(yaw, sub(middle, C))), [0, rise, 0]);
  const q = qMul(seatTurn, qMul(yaw, qMul(turn, qMul(headQ, HEAD_REST_BACK))));
  const qLen = Math.hypot(q[0], q[1], q[2], q[3]) || 1;
  const p = toRoom(own);
  const qn: Q = [q[0] / qLen, q[1] / qLen, q[2] / qLen, q[3] / qLen];
  const mouth = mouthDrawnOf(p, qn);
  return {
    head: {
      p,
      q: qn,
      halfM: [HALF[0], HALF[1], HALF[2]],
      radiusM: Math.min(HALF[0], HALF[1], HALF[2]),
      mouth,
      cigar: s.replacingCigar && !s.replacingCigar.seated
        ? undefined : cigarDrawnOf(plan, mouth, toRoom),
      ...(turnUsed ? { turn: turnUsed } : {}),
    },
    trunk: { chest: toRoom(C), yaw: yawRad, riseM: rise },
  };
};

/**
 * `headDrawn.next` (the lead's B2972 (2)): his head as it is drawn on the tick AFTER `tick`, summed from the state
 * of `tick` (what a system that steps before the men has to read on its step to that tick).
 *
 * It is `headDrawnAt` asked for the tick after, but for one case. Where the state says his action is over on the
 * tick after, the men's step starts another there (at the least "idle"), and the drawer holds the pose he is in
 * for that tick with 0.02 of the new one laid over it; the old state alone says "home" at once. MEASURED before
 * this case (tests/scene.sal.head-slice.test.ts, B2972 (2), night.later seeds 2, 1987 and 3): next stood 29.0 to
 * 150.1 mm from the drawn head on 8 of the 42 ticks a new action starts (a lean back's end the most), where the
 * head of the tick before stood 0.4 to 3.7 mm from it. So there the pose of `tick` is held, with the face of the
 * tick after.
 */
export const headDrawnNextAt = (
  world: HeadDrawnWorld,
  tick: number,
  c: ShowcaseConfig,
  o: HeadDrawnOptions = {},
): HeadDrawn => {
  const s = world.men.Sal;
  const over = s.action !== "idle" && tick + 1 >= s.actionUntil;
  return headDrawnAt(
    world,
    tick + 1,
    c,
    over && !o.plan ? { ...o, plan: headPlanAt(s, tick, c) } : o,
  );
};

// ---- THE SUM AS IT IS READ: made when asked, kept for the tick (the lead's B3088 (2), Dec 7, 2026) ----
//
// His system does not write this sum: src/scenes/sal/puppet/drawnhead.ts lays a read on world.men.Sal, and the
// sum is made the first time something reads it in a tick. MEASURED on the commits before, where it was written:
// whole on every tick it cost 0.27 ms a tick of a night's 0.42 (23c4796a); summed twice a step of his body and
// laid straight between (c6beddd5), tests/table.dealjoin.test.ts 82.1 s against 59.6 s with no slice, and what
// was written stood 3.6 to 5.8 mm from the whole sum of its tick.

/** The sizes of his head's box: the same on every tick. */
export const HEAD_DRAWN_SIZE: HeadDrawnSize = {
  halfM: [HALF[0], HALF[1], HALF[2]],
  radiusM: Math.min(HALF[0], HALF[1], HALF[2]),
};

/**
 * Sal's head as drawn, read of a world his system does not step (one made from a take by `worldAt`, which holds
 * what the night wrote and so no read): `headDrawnOf(world, tick)`. The same sum, made when p, q or mouth is
 * read; `next` when it is read. `tick` is the tick his state is summed for (left out: the world's own).
 */
export const headDrawnOf = (
  world: HeadDrawnWorld,
  tick: number = (world as { tick?: number }).tick ?? 0,
  c: ShowcaseConfig = config,
): HeadDrawnRead =>
  headRead(
    () => headDrawnAt(world, tick, c, { stepped: false }),
    () => headDrawnNextAt(world, tick, c, { stepped: false }),
    undefined,
    HEAD_DRAWN_SIZE,
  );

/**
 * A world like `world` with that read laid on Sal's row as world.men.Sal.headDrawn (not among the row's listed
 * fields, as on a live night): `withSalHeadDrawn(worldAt(take, t), t)`. The world, its men and Sal's row are made
 * anew and nothing of `world` is touched: the worlds of a take share the slices that did not change between two
 * ticks, so a read laid on the take's own row would be the next tick's read as well.
 */
export const withSalHeadDrawn = <W extends HeadDrawnWorld>(
  world: W,
  tick?: number,
  c: ShowcaseConfig = config,
): W => {
  const sal = { ...world.men.Sal };
  const made = { ...world, men: { ...world.men, Sal: sal } } as W;
  let read: HeadDrawnRead | undefined;
  Object.defineProperty(sal, "headDrawn", {
    enumerable: false,
    configurable: true,
    get: (): HeadDrawnRead => (read ??= headDrawnOf(made, tick, c)),
  });
  return made;
};
