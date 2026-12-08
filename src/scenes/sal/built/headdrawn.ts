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
import { clockNumbers, type ShowcaseConfig } from "../../../core/config";
import type { ManState, Vec3 } from "../../../core/world";
import { faceAt } from "../../../faces/face";
import { liveOf } from "../../../faces/live";
import type { Face, FaceWorld, Seat } from "../../../faces/types";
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
import { SAL } from "../character";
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

type Q = [number, number, number, number];
const STEP = 13;
const CLIPS = headSteps.clips as Readonly<Record<string, readonly number[]>>;
const NAMES: ReadonlySet<string> = new Set(Object.keys(CLIPS));
const CIGAR = cigarSteps.performances as Readonly<
  Record<string, CigarStepsRow>
>;
const GLASS = glassSteps.performances as Readonly<Record<string, SipGlassRow>>;
/** ./sip.ts SIP_LIPS_WINDOWS (that file loads three.js); the row holds the two equal. */
export const HEAD_DRAWN_LIPS: Readonly<Record<string, SipLipsRow>> = {
  "sal.action.sip.1": {
    liftStart: 12,
    holdStart: 26,
    holdEnd: 30,
    lowerEnd: 45,
  },
  "sal.action.sip.2": {
    liftStart: 14,
    holdStart: 38,
    holdEnd: 38,
    lowerEnd: 60,
  },
  "sal.action.sip.3": {
    liftStart: 13,
    holdStart: 28,
    holdEnd: 28,
    lowerEnd: 44,
  },
};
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
};
/** Radians the sip tips the head back at this pose; 0 where the drawer's rig does nothing. */
export const sipHeadBackOf = (world: HeadDrawnWorld, p: Now): number => {
  if (p.as !== "PLAYS") return 0;
  const w = sipLipsWeightOf(p.name, p.step);
  if (w <= 0) return 0;
  const row = salSipGlassRow(p, stepsOf(p.name));
  if (!row || p.step <= row.grab || p.step >= row.back) return 0;
  const glass = world.things?.list?.find((t) => t && t.id === "glass.Sal");
  if (!glass || glass.where !== "table" || glass.data?.on !== "felt") return 0;
  const rawFill = Number(glass.data?.fill);
  const back =
    Math.max(
      0,
      (sipTiltOf(Number.isFinite(rawFill) ? rawFill : START_FILL.glass) - 0.7) *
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
}
export interface HeadDrawnOptions {
  /** The face in steps (true, and left out: the capture's) or smooth. */
  stepped?: boolean;
  /** For a row: the plan and the face to lay, in place of this file's own. */
  plan?: Plan;
  face?: Pick<Face, "head" | "shoulders" | "breath">;
  /** For a row: the look's share is taken as 1 (a given face has it laid already). */
  lookLaid?: boolean;
}
const MIDDLE = headSteps.middleOwn as Vec3;
const HALF = headSteps.halfM as Vec3;
const EYES = headSteps.eyesOwn as Vec3;
const HEAD_REST_BACK = qBack(headSteps.headRest as Q);
const UP: Vec3 = [0, 1, 0];

/**
 * The slice for `tick`: a function of the world's men, the seed and the tick alone, as the drawn pose is.
 * `world` is the whole world (the face player reads who he looks at).
 */
export const headDrawnAt = (
  world: HeadDrawnWorld,
  tick: number,
  c: ShowcaseConfig,
  o: HeadDrawnOptions = {},
): HeadDrawn => {
  const s = world.men.Sal;
  const plan = o.plan ?? headPlanAt(s, tick, c);
  // 1. The pose.
  // Each pose is laid with the sip's own tilt of the head before the poses are mixed, as the drawer lays them.
  const rowOf = (p: Now): number[] =>
    tilted(bareRowOf(p), sipHeadBackOf(world, p));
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
  const C: Vec3 = [row[0]!, row[1]!, row[2]!];
  const N: Vec3 = [row[3]!, row[4]!, row[5]!];
  const H: Vec3 = [row[6]!, row[7]!, row[8]!];
  const len = Math.hypot(row[9]!, row[10]!, row[11]!, row[12]!) || 1;
  const Qh: Q = [row[9]! / len, row[10]! / len, row[11]! / len, row[12]! / len];
  // The seat: where he sits and which way he faces, as `seatSal` lays the built man.
  const fr = frameOf("Sal", c);
  const seatTurn = qAbout(UP, Math.atan2(fr.f[0], fr.f[2]));
  const toRoom = (v: Vec3): Vec3 =>
    add(qTurn(seatTurn, v), [fr.seat[0], fr.seat[1], fr.seat[2]]);
  // 2. The face player's turn.
  let face = o.face;
  if (!face) {
    const stepped = o.stepped !== false;
    const bare = qMul(Qh, HEAD_REST_BACK);
    const seat: Seat = {
      eyes: toRoom(add(H, qTurn(Qh, EYES))),
      forward: qTurn(seatTurn, qTurn(bare, [0, 0, 1])),
      up: qTurn(seatTurn, qTurn(bare, [0, 1, 0])),
      eyeHalfM: headSteps.eyeHalfM,
    };
    const told = faceBodyOf(s, tick, world.seed, SAL, c, stepped);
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
    let live = faceAt({
      man: "Sal",
      world: rowWorld,
      tick: Math.max(0, tick),
      config: c,
      performance: null,
      lastPerformance: null,
      seat,
      body,
      stepped,
      head: headSteps.numbers,
    });
    if (rowWorld !== world)
      live = withBodyBreath(
        live,
        faceAt({
          man: "Sal",
          world,
          tick: Math.max(0, tick),
          config: c,
          performance: null,
          lastPerformance: null,
          seat,
          body,
          stepped,
          head: headSteps.numbers,
        }),
      );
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
  const middle = add(headAt, qTurn(qMul(turn, Qh), MIDDLE));
  const yaw = qAbout(UP, face.shoulders.yaw * shoulderLook);
  const rise =
    SAL.idle.breathM *
    Math.max(-2, Math.min(2, face.breath.chest * face.breath.depth)) *
    look;
  const own = add(add(C, qTurn(yaw, sub(middle, C))), [0, rise, 0]);
  const q = qMul(seatTurn, qMul(yaw, qMul(turn, qMul(Qh, HEAD_REST_BACK))));
  const qLen = Math.hypot(q[0], q[1], q[2], q[3]) || 1;
  return {
    p: toRoom(own),
    q: [q[0] / qLen, q[1] / qLen, q[2] / qLen, q[3] / qLen],
    halfM: [HALF[0], HALF[1], HALF[2]],
    radiusM: Math.min(HALF[0], HALF[1], HALF[2]),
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
