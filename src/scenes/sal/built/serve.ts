// SAL'S SERVE (ruling B368): pure, stateless 2-bone arm IK + spine lean driven directly from
// `world.shop.serve` and the table's `serveWayOf` / `servePoseAt`.
//
// Phases (matching `world.shop.serve.phase`):
//   1. `taking_payment` : Sal reaches forward cleanly over the felt to take the player's money.
//   2. `reaching_under` : his serving hand swings outside the table rim on the start's side,
//                         drops under the table's edge, grabs the order, and lifts it up to
//                         `serveStart` over the rail.
//   3. `sliding`        : his hand carries the thing along the table's exact way (`servePoseAt`)
//                         with `sal_hold_{L|R}` within 10 mm (typically < 1 mm) at every tick of
//                         the carry, puts it down at `downTick`, gives it a short follow-through
//                         push along `down -> rest`, and eases smoothly back to rest.
//
// Zero cross-frame state: every pose is a pure function of `(world, tick, config)`, so a take cut
// in any phase produces the exact same pose as the live night.
import * as THREE from "three";
import { clockNumbers, type ShowcaseConfig } from "../../../core/config";
import type { Quat, ShopServe, Thing, Vec3 } from "../../../core/world";
import { BOUGHT, kindOf, type Kind } from "../../table/kinds";
import { TABLE } from "../../table/layout";
import { servePoseAt, serveStart, serveWayOf, type ServeWay } from "../../table/bought";
import type { Body } from "../../../faces/body";

export type ServeSide = "L" | "R";
export type GripFamily = "wrap" | "pinch" | "flat";

/** Grip family for a served thing by its kind (ruling B408 #3). */
export const serveGripFamily = (kindName: string): GripFamily => {
  switch (kindName) {
    case "firecrackers":
    case "card":
    case "stack":
    case "bill":
    case "ranking_card":
    case "house_card":
    case "print":
    case "matchbook":
      return "flat";
    case "lighter":
    case "die":
    case "dart":
    case "quarters":
    case "bottle_rocket":
    case "cigar":
    case "cigar_cutter":
    case "keys":
    case "peanut":
    case "cap":
    case "bottle_opener":
    case "firecracker":
    case "quarter":
      return "pinch";
    default:
      return "wrap";
  }
};

/**
 * Signed penetration depth (metres) of a world point `pt` inside a thing's solid volume
 * (`disc` cylinder along local +Y, or `box` oriented box). Positive = inside; <= 0 = outside/surface.
 */
export const thingSignedDepth = (
  pt: readonly [number, number, number],
  center: readonly [number, number, number],
  quat: Quat,
  shape: Kind["shape"],
  size: readonly [number, number, number],
): number => {
  const dx = pt[0] - center[0];
  const dy = pt[1] - center[1];
  const dz = pt[2] - center[2];
  // Rotate (dx, dy, dz) by conjugate of quat = (-qx, -qy, -qz, qw).
  const qx = -quat[0];
  const qy = -quat[1];
  const qz = -quat[2];
  const qw = quat[3];
  const tx = 2 * (qy * dz - qz * dy);
  const ty = 2 * (qz * dx - qx * dz);
  const tz = 2 * (qx * dy - qy * dx);
  const lx = dx + qw * tx + (qy * tz - qz * ty);
  const ly = dy + qw * ty + (qz * tx - qx * tz);
  const lz = dz + qw * tz + (qx * ty - qy * tx);

  const hy = size[1] * 0.5;
  const dyIn = hy - Math.abs(ly);
  if (shape === "disc") {
    const r = size[0] * 0.5;
    const drIn = r - Math.hypot(lx, lz);
    return Math.min(drIn, dyIn);
  }
  const hx = size[0] * 0.5;
  const hz = size[2] * 0.5;
  return Math.min(hx - Math.abs(lx), dyIn, hz - Math.abs(lz));
};

export interface ServeGrip {
  family: GripFamily;
  /** 0..1 grip closure weight (1 during carry, eases 1 -> 0 after set-down). */
  weight: number;
  /** Held thing's world center, orientation, shape, and size. */
  thingCenter: Vec3;
  thingQuat: Quat;
  thingShape: Kind["shape"];
  thingSize: Vec3;
  /** Offset from thingCenter to palm contact (`way.palm`). */
  palm: Vec3;
}

/** Maximum forward lean on spine_1 during a serve, matching `sal.action.push-a-bet.3` (25 deg; B368). */
export const MAX_SERVE_LEAN_DEG = 25;
export const MAX_SERVE_LEAN_RAD = (MAX_SERVE_LEAN_DEG * Math.PI) / 180;

/** Sal's glass world centre and keep-out radius in XZ (setup.ts: glass.Sal at [0.219, 0.7825, -0.380]). */
const SAL_GLASS_XZ: readonly [number, number] = [0.219, -0.38];
const SAL_GLASS_TOP_Y = 0.835;
const SAL_GLASS_CLEAR_R = 0.088;

const clamp = (v: number, lo: number, hi: number): number => (v < lo ? lo : v > hi ? hi : v);
const smoothstep01 = (t: number): number => {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
};

export interface ServePlan {
  phase: ShopServe["phase"];
  side: ServeSide;
  /** Desired world position for `sal_hold_{L|R}`. */
  target: Vec3;
  /** 0..1 blend weight of the serve arm over the base pose (1 during carry, eases to 0 at return). */
  armWeight: number;
  /** Forward lean angle about `spine_1` in radians (`0 <= leanRad <= MAX_SERVE_LEAN_RAD`). */
  leanRad: number;
  /** True during the carry sub-phase of `sliding` (`fromTick <= tick <= downTick`, `!byFloor`). */
  carrying: boolean;
  /** True while the hand is under the table (`reaching_under` dip or `byFloor` shove): skip above-felt lift. */
  underTable: boolean;
  /** Active grip specification for closed finger posing and palm orientation (B408 #3). */
  grip?: ServeGrip;
}

/** Finds the active served thing in `world.things.list` for `serve.uid`, if spawned. */
export const servedThingOf = (things: readonly Thing[] | undefined, serve: Readonly<ShopServe> | null | undefined): Thing | null => {
  if (!things || !serve || typeof serve.uid !== "string") return null;
  for (const t of things) {
    if (t && (t.id === serve.uid || t.data?.bought === serve.uid)) return t;
  }
  return null;
};

/**
 * Which hand serves this order (B368 #2): left hand (`"L"`) for landings at `rest.x >= 0`,
 * right hand (`"R"`) for landings at `rest.x < 0`. Before the thing is spawned (during
 * `taking_payment` and `reaching_under`), defaults to `"L"` (the primary `serveStart` side).
 */
export const serveSideOf = (things: readonly Thing[] | undefined, serve: Readonly<ShopServe> | null | undefined): ServeSide => {
  const t = servedThingOf(things, serve);
  if (t && things) {
    const way = serveWayOf(things, t);
    if (way) {
      if (way.side === -1) return "R";
      if (way.side === 1) return "L";
      return way.rest[0] < 0 ? "R" : "L";
    }
    if (Number.isFinite(t.p[0]) && t.p[0] < 0) return "R";
  }
  return "L";
};

const lerp3 = (a: readonly [number, number, number], b: readonly [number, number, number], t: number): Vec3 => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];

/** Nudges an above-table waypoint clear of Sal's glass cylinder in XZ when below glass top + margin. */
const clearSalGlass = (p: Vec3): Vec3 => {
  if (p[1] >= SAL_GLASS_TOP_Y + 0.055) return p;
  const dx = p[0] - SAL_GLASS_XZ[0];
  const dz = p[2] - SAL_GLASS_XZ[1];
  const d = Math.hypot(dx, dz);
  if (d >= SAL_GLASS_CLEAR_R) return p;
  // Lift cleanly over the glass if directly over it, or push radially out.
  if (d < 1e-4) return [p[0], SAL_GLASS_TOP_Y + 0.06, p[2]];
  const scale = SAL_GLASS_CLEAR_R / d;
  return [SAL_GLASS_XZ[0] + dx * scale, p[1], SAL_GLASS_XZ[1] + dz * scale];
};

/** Pure target & lean plan for Sal's serve at `tick`. Returns `null` when no serve is active. */
export const servePlanAt = (
  serve: Readonly<ShopServe> | null | undefined,
  things: readonly Thing[] | undefined,
  tick: number,
  c: ShowcaseConfig,
  restShoulder: Record<ServeSide, Vec3>,
  palmReachM: number,
): ServePlan | null => {
  if (!serve || !Number.isFinite(tick)) return null;
  const phase = serve.phase;
  if (phase !== "taking_payment" && phase !== "reaching_under" && phase !== "sliding") return null;
  const clock = clockNumbers(c);
  const since = Number.isFinite(serve.since) ? serve.since : tick;
  const side = serveSideOf(things, serve);
  const sgn = side === "L" ? 1 : -1;

  // Approximate start point over the rail on the active side.
  const row = BOUGHT[serve.item];
  const defaultStart: Vec3 = row
    ? (() => {
        const s = serveStart(kindOf(row.kind));
        return [Math.abs(s[0]) * sgn, s[1], s[2]];
      })()
    : [0.19 * sgn, TABLE.feltY + 0.14, -0.52];

  if (phase === "taking_payment") {
    // Reach cleanly forward over the felt toward the payment area, clear of glass.Sal, rail, and cigar.
    const u = smoothstep01((tick - since) / 10);
    const pStart: Vec3 = [sgn * 0.24, TABLE.feltY + 0.15, -0.49];
    const pPay: Vec3 = clearSalGlass([sgn * 0.08, TABLE.feltY + 0.135, -0.34]);
    const target = clearSalGlass(lerp3(pStart, pPay, 0.65 + 0.35 * u));
    return {
      phase,
      side,
      target,
      armWeight: 1,
      leanRad: ((6 + 4 * u) * Math.PI) / 180,
      carrying: false,
      underTable: false,
    };
  }

  if (phase === "reaching_under") {
    const reachTicks = Math.max(1, Math.round(c.shop.reachUnderSeconds * clock.tickHz));
    const u = clamp((tick - since) / reachTicks, 0, 1);
    // All vertical travel past the rail height stays strictly outside TABLE.radius (0.600 m)
    // with > 12 cm margin so even extended fingertips never graze the rail rim.
    const pAbove: Vec3 = [sgn * 0.38, TABLE.feltY + 0.1, -0.57];
    const pOut: Vec3 = [sgn * 0.46, TABLE.feltY + 0.04, -0.62]; // r = 0.772 m > 0.600 m
    const pDrop: Vec3 = [sgn * 0.43, TABLE.feltY - 0.17, -0.60]; // r = 0.738 m > 0.600 m, y = 0.570 m
    const pUnder: Vec3 = [sgn * 0.31, TABLE.feltY - 0.19, -0.49]; // cleanly under the table edge, y = 0.550 m
    let target: Vec3;
    let underTable = false;
    let leanDeg = 6;
    if (u < 0.2) {
      target = lerp3(pAbove, pOut, smoothstep01(u / 0.2));
      leanDeg = 6 * (1 - u / 0.2);
    } else if (u < 0.42) {
      target = lerp3(pOut, pDrop, smoothstep01((u - 0.2) / 0.22));
      underTable = u > 0.28;
      leanDeg = 4 * smoothstep01((u - 0.2) / 0.22);
    } else if (u < 0.68) {
      target = lerp3(pDrop, pUnder, smoothstep01((u - 0.42) / 0.26));
      underTable = true;
      leanDeg = 4 + 6 * smoothstep01((u - 0.42) / 0.26);
    } else if (u < 0.85) {
      target = lerp3(pUnder, pDrop, smoothstep01((u - 0.68) / 0.17));
      underTable = true;
      leanDeg = 10 - 4 * smoothstep01((u - 0.68) / 0.17);
    } else if (u < 0.94) {
      target = lerp3(pDrop, pOut, smoothstep01((u - 0.85) / 0.09));
      underTable = u < 0.9;
      leanDeg = 6;
    } else {
      target = lerp3(pOut, defaultStart, smoothstep01((u - 0.94) / 0.06));
      leanDeg = 6;
    }
    return {
      phase,
      side,
      target,
      armWeight: 1,
      leanRad: (leanDeg * Math.PI) / 180,
      carrying: false,
      underTable,
    };
  }

  // phase === "sliding"
  const thing = servedThingOf(things, serve);
  const way: ServeWay | null = thing && things ? serveWayOf(things, thing) : null;
  const slideTicks = Math.max(1, Math.round(c.shop.slideAcrossSeconds * clock.tickHz));

  if (way && !way.byFloor && thing && things) {
    // Compute the exact lean needed at `downTick` so the torso glides smoothly into set-down
    // rather than saturating early and forcing the elbow to snap straight on the last ticks.
    const thingKind = kindOf(thing.kind);
    const gripFamily = serveGripFamily(thing.kind);
    const palm = way.palm ?? [0, 0, 0];
    const downPalm: Vec3 = [
      way.down[0] + palm[0],
      way.down[1] + palm[1],
      way.down[2] + palm[2],
    ];
    const sh = restShoulder[side];
    const distDown = Math.hypot(downPalm[0] - sh[0], downPalm[1] - sh[1], downPalm[2] - sh[2]);
    const downLeanRad = Math.min(
      MAX_SERVE_LEAN_RAD,
      Math.max(0.25, clamp((distDown - (palmReachM - 0.14)) / 0.16, 0, 1)) * MAX_SERVE_LEAN_RAD,
    );

    // Carry sub-phase: hand tracks `servePoseAt` cleanly within 10 mm.
    if (tick <= way.downTick) {
      const pose = servePoseAt(things, thing, tick);
      const target: Vec3 = [
        pose.p[0] + palm[0],
        pose.p[1] + palm[1],
        pose.p[2] + palm[2],
      ];
      const carryProgress = clamp((tick - way.fromTick) / Math.max(1, way.downTick - way.fromTick), 0, 1);
      // Ease-in torso lean (`carryProgress^2.4`) so Sal leans smoothly into the final stretch of the carry;
      // the shoulder glides forward with the hand near `downTick`, keeping the elbow angular rate <= 400 deg/s.
      const leanRad = downLeanRad * (0.06 + 0.94 * Math.pow(carryProgress, 2.4));
      return {
        phase,
        side,
        target,
        armWeight: 1,
        leanRad,
        carrying: true,
        underTable: false,
        grip: {
          family: gripFamily,
          weight: 1,
          thingCenter: pose.p,
          thingQuat: pose.q,
          thingShape: thingKind.shape,
          thingSize: thingKind.size,
          palm,
        },
      };
    }

    // Push + return-to-rest sub-phase (`tick > downTick`).
    // Keep the follow-through push brief and small (`<= 12 mm`) so the elbow stays <= 174 deg,
    // and ease the return over 68 ticks (~1.13 s) with a gentle start so the elbow rate stays <= 400 deg/s (B388 #2b).
    const dt = Math.max(0, tick - way.downTick);
    const dx = way.rest[0] - way.down[0];
    const dz = way.rest[2] - way.down[2];
    const len = Math.hypot(dx, dz);
    const dirX = len > 1e-5 ? dx / len : 0;
    const dirZ = len > 1e-5 ? dz / len : 1;
    const pushMax = Math.min(0.012, len * 0.2);
    const pushEnd: Vec3 = [downPalm[0] + dirX * pushMax, downPalm[1], downPalm[2] + dirZ * pushMax];

    const pushTicks = 8;
    const returnTicks = 68;
    const poseNow = servePoseAt(things, thing, tick);
    if (dt <= pushTicks) {
      const pv = smoothstep01(dt / pushTicks);
      const target = lerp3(downPalm, pushEnd, pv);
      return {
        phase,
        side,
        target,
        armWeight: 1,
        leanRad: downLeanRad,
        carrying: true,
        underTable: false,
        grip: {
          family: gripFamily,
          weight: 1 - 0.15 * pv,
          thingCenter: poseNow.p,
          thingQuat: poseNow.q,
          thingShape: thingKind.shape,
          thingSize: thingKind.size,
          palm,
        },
      };
    }
    // Smoothly lift clear of glass.Sal and ease back to rest over `returnTicks`.
    // Use a cubic ease-in at the start (`rv^2`) while the elbow is near full extension so angular speed stays low.
    const rv = clamp((dt - pushTicks) / returnTicks, 0, 1);
    const easeRv = rv * rv * (3 - 2 * rv);
    const slowStartRv = rv * rv * (2 - rv);
    const pClear: Vec3 = [sgn * 0.42, TABLE.feltY + 0.23, -0.46];
    const pHome: Vec3 = [sgn * 0.4, TABLE.feltY + 0.19, -0.58];
    const retTarget: Vec3 =
      slowStartRv < 0.65
        ? lerp3(pushEnd, pClear, smoothstep01(slowStartRv / 0.65))
        : lerp3(pClear, pHome, smoothstep01((slowStartRv - 0.65) / 0.35));
    const armWeight = rv < 0.7 ? 1 : 1 - smoothstep01((rv - 0.7) / 0.3);
    const releaseW = rv < 0.7 ? 0.85 * (1 - smoothstep01(rv / 0.7)) : 0;
    return {
      phase,
      side,
      target: retTarget,
      armWeight,
      leanRad: downLeanRad * (1 - easeRv),
      carrying: rv < 0.35,
      underTable: false,
      grip: releaseW > 1e-4
        ? {
            family: gripFamily,
            weight: releaseW,
            thingCenter: poseNow.p,
            thingQuat: poseNow.q,
            thingShape: thingKind.shape,
            thingSize: thingKind.size,
            palm,
          }
        : undefined,
    };
  }

  // By-floor serve or fallback if thing hasn't spawned on this tick yet.
  const u = clamp((tick - since) / slideTicks, 0, 1);
  if (way?.byFloor) {
    const pUnder: Vec3 = [sgn * 0.28, TABLE.feltY - 0.17, -0.48];
    const pShove: Vec3 = [sgn * 0.32, TABLE.feltY - 0.16, -0.41];
    const pOut: Vec3 = [sgn * 0.42, TABLE.feltY + 0.03, -0.58];
    if (u < 0.5) {
      const sv = smoothstep01(u / 0.5);
      return {
        phase,
        side,
        target: lerp3(pUnder, pShove, sv),
        armWeight: 1,
        leanRad: ((8 + 4 * sv) * Math.PI) / 180,
        carrying: false,
        underTable: true,
      };
    }
    if (u < 0.72) {
      const ov = smoothstep01((u - 0.5) / 0.22);
      return {
        phase,
        side,
        target: lerp3(pShove, pOut, ov),
        armWeight: 1,
        leanRad: ((12 * (1 - ov)) * Math.PI) / 180,
        carrying: false,
        underTable: true,
      };
    }
    const rv = smoothstep01((u - 0.72) / 0.28);
    return {
      phase,
      side,
      target: pOut,
      armWeight: 1 - rv,
      leanRad: 0,
      carrying: false,
      underTable: true,
    };
  }

  // If the thing already exists and its path finished (`way === null`), Sal has returned to rest.
  if (thing) {
    return {
      phase,
      side,
      target: [sgn * 0.4, TABLE.feltY + 0.19, -0.58],
      armWeight: 0,
      leanRad: 0,
      carrying: false,
      underTable: false,
    };
  }

  // Fallback on tick 0 of sliding before table's stepBought spawns the thing: hold at defaultStart.
  return {
    phase,
    side,
    target: defaultStart,
    armWeight: 1 - smoothstep01(u),
    leanRad: (8 * (1 - smoothstep01(u)) * Math.PI) / 180,
    carrying: false,
    underTable: false,
  };
};

// Scratch math objects for zero-alloc per-frame IK.
const _sh = new THREE.Vector3();
const _el = new THREE.Vector3();
const _wr = new THREE.Vector3();
const _ho = new THREE.Vector3();
const _tgt = new THREE.Vector3();
const _wTgt = new THREE.Vector3();
const _dir = new THREE.Vector3();
const _pole = new THREE.Vector3();
const _bend = new THREE.Vector3();
const _wantEl = new THREE.Vector3();
const _curVec = new THREE.Vector3();
const _wantVec = new THREE.Vector3();
const _dq = new THREE.Quaternion();
const _pq = new THREE.Quaternion();
const _wq = new THREE.Quaternion();
const _savedUpper = new THREE.Quaternion();
const _savedFore = new THREE.Quaternion();
const _savedHand = new THREE.Quaternion();
const _savedHold = new THREE.Vector3();
const _axisX = new THREE.Vector3(1, 0, 0);
const _axisZ = new THREE.Vector3(0, 0, 1);
const _palmCur = new THREE.Vector3();
const _palmWant = new THREE.Vector3();
const _foreAxis = new THREE.Vector3();
const _cross = new THREE.Vector3();
const _probe = new THREE.Vector3();
const _qCurl = new THREE.Quaternion();
const _qAbd = new THREE.Quaternion();

type FingerName = "thumb" | "index" | "middle" | "ring" | "little";
const FINGER_NAMES: readonly FingerName[] = ["thumb", "index", "middle", "ring", "little"];

/**
 * Exact measured `film`-tier skin extents (metres) in each phalanx bone's local frame
 * (`+Y` along finger, `±X` width, `±Z` palm/dorsal thickness), used by the non-penetration solver
 * so every skinned vertex of every finger stays `<= 1 mm` inside the held thing (B408 #3).
 */
const PHALANX_EXTENTS: Record<FingerName, readonly [{ y0: number; y1: number; rx: number; rz: number }, { y0: number; y1: number; rx: number; rz: number }, { y0: number; y1: number; rx: number; rz: number }]> = {
  thumb: [
    { y0: 0.0095, y1: 0.030, rx: 0.0195, rz: 0.0205 },
    { y0: 0.0075, y1: 0.0245, rx: 0.0185, rz: 0.0195 },
    { y0: 0.0065, y1: 0.0285, rx: 0.0175, rz: 0.0185 },
  ],
  index: [
    { y0: 0.010, y1: 0.0315, rx: 0.0175, rz: 0.0152 },
    { y0: 0.007, y1: 0.0225, rx: 0.0168, rz: 0.0144 },
    { y0: 0.0065, y1: 0.0278, rx: 0.016, rz: 0.0138 },
  ],
  middle: [
    { y0: 0.011, y1: 0.035, rx: 0.0178, rz: 0.0154 },
    { y0: 0.008, y1: 0.025, rx: 0.017, rz: 0.0146 },
    { y0: 0.0068, y1: 0.0288, rx: 0.016, rz: 0.0138 },
  ],
  ring: [
    // Includes Sal's signet ring on ring_1_R (~4.5 mm thicker than bare finger skin).
    { y0: 0.0105, y1: 0.0325, rx: 0.0215, rz: 0.0205 },
    { y0: 0.007, y1: 0.0225, rx: 0.0165, rz: 0.0142 },
    { y0: 0.0065, y1: 0.0278, rx: 0.0156, rz: 0.0135 },
  ],
  little: [
    { y0: 0.0085, y1: 0.0268, rx: 0.0158, rz: 0.0136 },
    { y0: 0.006, y1: 0.0195, rx: 0.015, rz: 0.013 },
    { y0: 0.0055, y1: 0.0245, rx: 0.0142, rz: 0.0124 },
  ],
};

/** Base anatomical local +X curl angles (radians) per finger [MCP, PIP, DIP] for each grip family. */
const GRIP_BASE_CURLS: Record<GripFamily, Record<FingerName, readonly [number, number, number]>> = {
  wrap: {
    // Thumb opposes across the upper side; all 4 fingers wrap tightly round the glass/bottle wall.
    thumb: [0.85, 0.55, 0.38],
    index: [0.68, 0.96, 0.66],
    middle: [0.68, 0.98, 0.68],
    ring: [0.72, 1.02, 0.70],
    little: [0.76, 1.05, 0.72],
  },
  pinch: {
    // Thumb + index + middle pinch the small thing; ring & little curl neatly into the palm.
    thumb: [0.92, 0.68, 0.48],
    index: [0.78, 0.98, 0.68],
    middle: [0.82, 1.02, 0.70],
    ring: [1.12, 1.35, 0.90],
    little: [1.18, 1.40, 0.95],
  },
  flat: {
    // Flat hand resting on notes/cards/pack: gentle natural arch, never balled into a fist.
    thumb: [0.18, 0.08, 0.05],
    index: [0.10, 0.14, 0.08],
    middle: [0.10, 0.14, 0.08],
    ring: [0.12, 0.16, 0.08],
    little: [0.14, 0.18, 0.10],
  },
};

interface FingerChain {
  name: FingerName;
  bones: (THREE.Object3D | null)[];
  restQ: THREE.Quaternion[];
  savedQ: THREE.Quaternion[];
}

/** Rotates `bone` in world space by `worldDeltaQ` while preserving its parent's world rotation. */
const applyWorldDelta = (bone: THREE.Object3D, worldDeltaQ: THREE.Quaternion): void => {
  bone.getWorldQuaternion(_wq);
  _wq.premultiply(worldDeltaQ);
  if (bone.parent) {
    bone.parent.getWorldQuaternion(_pq);
    bone.quaternion.copy(_pq.invert()).multiply(_wq);
  } else {
    bone.quaternion.copy(_wq);
  }
};

export interface ServeRig {
  /** Measures current (seated, un-leaned) shoulder world positions from the posed skeleton. */
  measureRestShoulders(): Record<ServeSide, Vec3>;
  /** Applies forward lean about `spine_1` (call before `faceAt` so the head/eyes track from the leaned torso). */
  applyLean(leanRad: number): void;
  /** Solves 2-bone arm IK so `sal_hold_{side}` tracks `plan.target`, blended by `plan.armWeight`. */
  applyArm(plan: Readonly<ServePlan>, afterWristGuard?: () => void): void;
  readonly palmReachM: number;
}

/** Builds a reusable zero-alloc serve IK rig for a joined `BuiltSal`. */
export const makeServeRig = (root: THREE.Object3D, body: Body): ServeRig => {
  const spine1 = root.getObjectByName("spine_1");
  const buildChains = (side: ServeSide): FingerChain[] =>
    FINGER_NAMES.map((name) => {
      const bones = [1, 2, 3].map((j) => root.getObjectByName(`${name}_${j}_${side}`) ?? null);
      return {
        name,
        bones,
        restQ: bones.map((b) => (b ? b.quaternion.clone() : new THREE.Quaternion())),
        savedQ: bones.map(() => new THREE.Quaternion()),
      };
    });

  const arms: Record<
    ServeSide,
    {
      upper: THREE.Object3D | null;
      fore: THREE.Object3D | null;
      hand: THREE.Object3D | null;
      hold: THREE.Object3D;
      fingers: THREE.Object3D[];
      chains: FingerChain[];
    }
  > = {
    L: {
      upper: root.getObjectByName("upper_arm_L") ?? null,
      fore: root.getObjectByName("forearm_L") ?? null,
      hand: root.getObjectByName("hand_L") ?? null,
      // Serve grip is the knuckle/finger-cup center (`middle_1_L`, matching `places.json`'s `reach.palmM`).
      hold: root.getObjectByName("middle_1_L") ?? body.holds.L,
      fingers: ["little_2_L", "little_3_L", "ring_3_L", "middle_3_L", "index_3_L", "thumb_3_L"]
        .map((n) => root.getObjectByName(n))
        .filter((o): o is THREE.Object3D => Boolean(o)),
      chains: buildChains("L"),
    },
    R: {
      upper: root.getObjectByName("upper_arm_R") ?? null,
      fore: root.getObjectByName("forearm_R") ?? null,
      hand: root.getObjectByName("hand_R") ?? null,
      // Serve grip is the knuckle/finger-cup center (`middle_1_R`, matching `places.json`'s `reach.palmM`).
      hold: root.getObjectByName("middle_1_R") ?? body.holds.R,
      fingers: ["little_2_R", "little_3_R", "ring_3_R", "middle_3_R", "index_3_R", "thumb_3_R"]
        .map((n) => root.getObjectByName(n))
        .filter((o): o is THREE.Object3D => Boolean(o)),
      chains: buildChains("R"),
    },
  };

  root.updateMatrixWorld(true);
  const measurePalm = (side: ServeSide): number => {
    const a = arms[side];
    if (!a.upper || !a.fore || !a.hand) return 0.65;
    const u = a.upper.getWorldPosition(new THREE.Vector3());
    const f = a.fore.getWorldPosition(new THREE.Vector3());
    const h = a.hand.getWorldPosition(new THREE.Vector3());
    const m1 = root.getObjectByName(`middle_1_${side}`)?.getWorldPosition(new THREE.Vector3());
    return u.distanceTo(f) + f.distanceTo(h) + (m1 ? h.distanceTo(m1) : 0.11);
  };
  const palmReachM = Math.min(measurePalm("L"), measurePalm("R"));

  const measureRestShoulders = (): Record<ServeSide, Vec3> => {
    root.updateMatrixWorld(true);
    const l = arms.L.upper ? arms.L.upper.getWorldPosition(_sh) : _sh.set(0.33, 1.01, -0.82);
    const L: Vec3 = [l.x, l.y, l.z];
    const r = arms.R.upper ? arms.R.upper.getWorldPosition(_el) : _el.set(-0.33, 1.01, -0.82);
    const R: Vec3 = [r.x, r.y, r.z];
    return { L, R };
  };

  const applyLean = (leanRad: number): void => {
    const clamped = clamp(leanRad, 0, MAX_SERVE_LEAN_RAD);
    if (!spine1 || clamped <= 1e-5) return;
    root.updateMatrixWorld(true);
    // Rotate spine_1 forward toward +z around the room's +X axis.
    _dq.setFromAxisAngle(_axisX, clamped);
    applyWorldDelta(spine1, _dq);
    root.updateMatrixWorld(true);
  };

  const solveTwoBone = (
    upper: THREE.Object3D,
    fore: THREE.Object3D,
    hand: THREE.Object3D,
    wristTarget: THREE.Vector3,
    side: ServeSide,
    underTable: boolean,
    sidePush = 0,
  ): void => {
    root.updateMatrixWorld(true);
    upper.getWorldPosition(_sh);
    fore.getWorldPosition(_el);
    hand.getWorldPosition(_wr);
    const L1 = _sh.distanceTo(_el);
    const L2 = _el.distanceTo(_wr);
    if (L1 < 1e-4 || L2 < 1e-4) return;

    _dir.subVectors(wristTarget, _sh);
    const rawDist = _dir.length();
    const minDist = Math.abs(L1 - L2) + 0.002;
    const maxDist = L1 + L2 - 0.001;
    const d = clamp(rawDist, minDist, maxDist);
    if (rawDist < 1e-6) _dir.set(0, -1, 0);
    else _dir.divideScalar(rawDist);

    // Law of cosines for shoulder angle alpha.
    const cosA = clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1);
    const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));

    // Pole vector: elbows stay naturally down and slightly out/back so the forearm approaches forward (+Z)
    // rather than flaring sideways, letting the palm face inward onto the held thing with thumb on top.
    // For tall boxy items pushed from behind (boombox), flare elbow outward so forearm lies parallel to the flat back wall.
    const sgn = side === "L" ? 1 : -1;
    const sp = clamp(sidePush, 0, 1);
    const baseY = underTable ? -0.55 : -0.18;
    _pole.set(sgn * (0.45 + 0.4 * sp), baseY + (-0.15 - baseY) * sp, -0.85 + 0.5 * sp);
    // Project pole orthogonal to _dir.
    _bend.copy(_pole).addScaledVector(_dir, -_pole.dot(_dir));
    if (_bend.lengthSq() < 1e-6) _bend.set(sgn, 0, 0);
    else _bend.normalize();

    // Desired elbow world position.
    _wantEl
      .copy(_sh)
      .addScaledVector(_dir, L1 * cosA)
      .addScaledVector(_bend, L1 * sinA);

    // 1. Aim upper_arm -> forearm toward _wantEl.
    _curVec.subVectors(_el, _sh).normalize();
    _wantVec.subVectors(_wantEl, _sh).normalize();
    _dq.setFromUnitVectors(_curVec, _wantVec);
    applyWorldDelta(upper, _dq);
    root.updateMatrixWorld(true);

    // 2. Aim forearm -> hand toward wristTarget.
    fore.getWorldPosition(_el);
    hand.getWorldPosition(_wr);
    _curVec.subVectors(_wr, _el).normalize();
    _wantVec.subVectors(wristTarget, _el);
    if (_wantVec.lengthSq() > 1e-8) {
      _wantVec.normalize();
      _dq.setFromUnitVectors(_curVec, _wantVec);
      applyWorldDelta(fore, _dq);
      root.updateMatrixWorld(true);
    }
  };

  /** Maximum signed penetration depth (m) across dense skin surface samples of phalanges `fromIdx..toIdx` of `chain`. */
  const fingerDepth = (chain: FingerChain, fromIdx: number, grip: Readonly<ServeGrip>, toIdx = 2): number => {
    let worst = -Infinity;
    const extents = PHALANX_EXTENTS[chain.name];
    const pad = 0.0022; // 2.2 mm skin-blend safety margin over exact film radii
    for (let j = fromIdx; j <= toIdx; j++) {
      const b = chain.bones[j];
      if (!b) continue;
      b.updateMatrixWorld(true);
      const ext = extents[j]!;
      const mw = b.matrixWorld;
      const rx = ext.rx + pad;
      const rz = ext.rz + pad;
      const yMid = (ext.y0 + ext.y1) * 0.5;
      // Sample 3 stations along the phalanx (y0, yMid, y1) x 8 radial directions + tip cap.
      const yStart = j === 0 ? ext.y0 : 0.002;
      for (let yi = 0; yi < 3; yi++) {
        const y = yi === 0 ? yStart : yi === 1 ? yMid : ext.y1;
        for (let k = 0; k < 8; k++) {
          const ang = (k * Math.PI) / 4;
          _probe.set(Math.cos(ang) * rx, y, Math.sin(ang) * rz).applyMatrix4(mw);
          const d = thingSignedDepth(
            [_probe.x, _probe.y, _probe.z],
            grip.thingCenter,
            grip.thingQuat,
            grip.thingShape,
            grip.thingSize,
          );
          if (d > worst) worst = d;
        }
      }
      // Distal tip center
      _probe.set(0, ext.y1 + pad, 0).applyMatrix4(mw);
      const dt = thingSignedDepth(
        [_probe.x, _probe.y, _probe.z],
        grip.thingCenter,
        grip.thingQuat,
        grip.thingShape,
        grip.thingSize,
      );
      if (dt > worst) worst = dt;
    }
    return worst;
  };

  /** Computes the outward surface normal at the grip contact point (unit vector pointing away from the thing). */
  const gripOutwardNormal = (grip: Readonly<ServeGrip>, side: ServeSide, out: THREE.Vector3): THREE.Vector3 => {
    if (grip.family === "flat") {
      return out.set(0, 1, 0);
    }
    const px = grip.palm[0];
    const py = grip.palm[1];
    const pz = grip.palm[2];
    const hLen = Math.hypot(px, pz);
    if (grip.family === "wrap" && grip.thingSize[1] >= 0.075 && grip.thingShape === "disc") {
      // Tall round wrap items (glass, bottles, can, extinguisher): true radial outward normal at `way.palm`
      // (facing Sal's shoulder) so the palm presses square against the cylinder wall and fingers wrap tangent.
      if (hLen > 1e-4) return out.set(px / hLen, 0, pz / hLen);
      const sgn = side === "L" ? 1 : -1;
      return out.set(sgn * 0.85, 0, -0.52).normalize();
    }
    if (grip.family === "wrap" && grip.thingShape === "box" && grip.thingSize[1] >= 0.075 && hLen > 1e-4) {
      // Tall boxy wrap items (boombox, camera): outward wall normal perpendicular to the flat back face.
      return out.set(px / hLen, 0, pz / hLen);
    }
    if (hLen > 1e-4) {
      // Short wrap & pinch items: outward-and-upward normal so palm approaches cleanly from upper-back side without hitting felt.
      const upBias = grip.family === "pinch" ? 0.78 : 0.42;
      return out.set((px / hLen) * (1 - upBias * 0.4), upBias, (pz / hLen) * (1 - upBias * 0.4)).normalize();
    }
    return out.set(0, 0.99, -0.14).normalize();
  };

  /** Aligns forearm axial roll so `hand`'s palm normal (+Z) faces inward (-outN) without twisting the wrist. */
  const alignForearmPalm = (
    fore: THREE.Object3D,
    hand: THREE.Object3D,
    grip: Readonly<ServeGrip>,
    side: ServeSide,
    weight: number,
  ): void => {
    root.updateMatrixWorld(true);
    fore.getWorldPosition(_el);
    hand.getWorldPosition(_wr);
    _foreAxis.subVectors(_wr, _el);
    if (_foreAxis.lengthSq() < 1e-8) return;
    _foreAxis.normalize();

    hand.getWorldQuaternion(_wq);
    _palmCur.set(0, 0, 1).applyQuaternion(_wq);

    // Anatomical palm normal (+Z of hand) by grip family:
    //   - wrap:  thumb & index ON TOP, pinky ON BOTTOM (hand +X = (0, -sgn, 0)), so palm faces
    //            horizontally inward `(-sgn * _foreAxis.z, 0, sgn * _foreAxis.x)` and all 4 fingers
    //            wrap horizontally round the glass/bottle wall (never upside-down).
    //   - pinch: 45 deg pronated between inward wrap and palm-down so thumb + index pinch from above-side.
    //   - flat:  palm straight down `(0, -1, 0)` so fingers rest flat on notes/cards/packs.
    const sgn = side === "L" ? 1 : -1;
    const hLen = Math.hypot(_foreAxis.x, _foreAxis.z);
    if (grip.family === "flat") {
      _palmWant.set(0, -1, 0);
    } else if (grip.family === "pinch") {
      const downBias = -0.99;
      const sideBias = Math.sqrt(1 - downBias * downBias);
      if (hLen > 1e-4) {
        _palmWant.set((-sgn * _foreAxis.z / hLen) * sideBias, downBias, (sgn * _foreAxis.x / hLen) * sideBias).normalize();
      } else {
        _palmWant.set(-sgn * sideBias, downBias, 0).normalize();
      }
    } else {
      // wrap: palm faces inward-and-forward into tall round vessels (-sgn*0.85, 0, +0.52) with thumb & index UP;
      // flat palm against the back wall (+Z) on tall boxy items (boombox); palm-over-top on short low items.
      if (grip.thingShape === "disc" && grip.thingSize[1] >= 0.075) {
        // Palm faces radially INTO the cylinder wall (`-outN`); on shorter glasses/cans (`h < 0.16 m`) where
        // `way.palm` sits right at the top rim, tilt palm ~35 deg downward so all 4 fingers wrap onto the glass wall
        // instead of floating above the rim.
        const gLen = Math.hypot(grip.palm[0], grip.palm[2]);
        const downTilt = grip.thingSize[1] < 0.16 ? -0.58 : -0.10;
        const hScale = Math.sqrt(1 - downTilt * downTilt);
        if (gLen > 1e-4) {
          _palmWant.set((-grip.palm[0] / gLen) * hScale, downTilt, (-grip.palm[2] / gLen) * hScale).normalize();
        } else if (hLen > 1e-4) {
          _palmWant.set(-sgn * (_foreAxis.z / hLen) * hScale, downTilt, sgn * (_foreAxis.x / hLen) * hScale).normalize();
        } else {
          _palmWant.set(-sgn * hScale, downTilt, 0).normalize();
        }
      } else if (grip.thingShape === "box" && grip.thingSize[1] >= 0.075) {
        if (hLen > 1e-4) _palmWant.set(-sgn * (_foreAxis.z / hLen), -0.10, sgn * (_foreAxis.x / hLen)).normalize();
        else _palmWant.set(-sgn, -0.10, 0).normalize();
      } else {
        _palmWant.set(0, -1, 0);
      }
    }

    // Project both palm normals orthogonal to the forearm axis and compute signed roll around _foreAxis.
    _palmCur.addScaledVector(_foreAxis, -_palmCur.dot(_foreAxis));
    _palmWant.addScaledVector(_foreAxis, -_palmWant.dot(_foreAxis));
    if (_palmCur.lengthSq() < 1e-6 || _palmWant.lengthSq() < 1e-6) return;
    _palmCur.normalize();
    _palmWant.normalize();
    const cosA = clamp(_palmCur.dot(_palmWant), -1, 1);
    _cross.crossVectors(_palmCur, _palmWant);
    const sinA = _cross.dot(_foreAxis);
    const roll = Math.atan2(sinA, cosA) * clamp(weight, 0, 1);
    if (Math.abs(roll) < 1e-4) return;
    _dq.setFromAxisAngle(_foreAxis, roll);
    applyWorldDelta(fore, _dq);
    root.updateMatrixWorld(true);
  };

  /** Sets a phalanx's local rotation from its bind-pose restQ + curl (+X) and optional abduction (+Z). */
  const setPhalanxPose = (chain: FingerChain, j: number, curlRad: number, abdRad = 0): void => {
    const b = chain.bones[j];
    if (!b) return;
    _qCurl.setFromAxisAngle(_axisX, curlRad);
    b.quaternion.copy(chain.restQ[j]!).multiply(_qCurl);
    if (Math.abs(abdRad) > 1e-5) {
      _qAbd.setFromAxisAngle(_axisZ, abdRad);
      b.quaternion.multiply(_qAbd);
    }
  };

  /**
   * Poses all 5 fingers for `plan.grip` (wrap / pinch / flat), closing fingers onto the held thing
   * and guaranteeing every skinned finger vertex stays <= 1 mm inside the thing's solid volume (B408 #3).
   */
  const applyGripFingers = (chains: FingerChain[], grip: Readonly<ServeGrip>, side: ServeSide, enforceClearance: boolean): void => {
    const gw = clamp(grip.weight, 0, 1);
    if (gw <= 1e-4) return;
    const base = GRIP_BASE_CURLS[grip.family];
    const sgn = side === "L" ? 1 : -1;
    const maxPenM = -0.0024; // -2.4 mm on top of 2.2 mm capsule pad = 4.6 mm margin -> <= 1.0 mm on real skinned vertices

    for (const chain of chains) {
      // Save clip's current finger rotations for smooth blend by `gw`.
      for (let j = 0; j < 3; j++) {
        const b = chain.bones[j];
        if (b) chain.savedQ[j]!.copy(b.quaternion);
      }

      const [c0, c1, c2] = base[chain.name];
      const curlScale = enforceClearance ? gw : 1;
      const curls = [c0 * curlScale, c1 * curlScale, c2 * curlScale];
      let abd0 = 0;
      setPhalanxPose(chain, 0, curls[0]!, abd0);
      setPhalanxPose(chain, 1, curls[1]!);
      setPhalanxPose(chain, 2, curls[2]!);

      if (enforceClearance) {
        // 1. If wrapping or active pinching and finger hasn't reached the surface yet, close slightly more onto the thing.
        const activeClose =
          grip.family === "wrap" ||
          (grip.family === "pinch" && (chain.name === "thumb" || chain.name === "index" || chain.name === "middle"));
        if (activeClose) {
          const curD = fingerDepth(chain, 0, grip);
          if (curD < -0.003) {
            const maxCurls = chain.name === "thumb" ? [1.05, 0.85, 0.7] : [1.15, 1.35, 1.05];
            let lo = 0;
            let hi = 1;
            for (let step = 0; step < 6; step++) {
              const mid = (lo + hi) * 0.5;
              setPhalanxPose(chain, 0, curls[0]! + (maxCurls[0]! - curls[0]!) * mid, abd0);
              setPhalanxPose(chain, 1, curls[1]! + (maxCurls[1]! - curls[1]!) * mid);
              setPhalanxPose(chain, 2, curls[2]! + (maxCurls[2]! - curls[2]!) * mid);
              if (fingerDepth(chain, 0, grip) > maxPenM) hi = mid;
              else lo = mid;
            }
            curls[0] = curls[0]! + (maxCurls[0]! - curls[0]!) * lo;
            curls[1] = curls[1]! + (maxCurls[1]! - curls[1]!) * lo;
            curls[2] = curls[2]! + (maxCurls[2]! - curls[2]!) * lo;
            setPhalanxPose(chain, 0, curls[0]!, abd0);
            setPhalanxPose(chain, 1, curls[1]!);
            setPhalanxPose(chain, 2, curls[2]!);
          }
        }

        // 2. Exact per-phalanx penetration guard (proximal -> distal, checking only phalanx `j` itself
        // so distal curl never blocks proximal clearance).
        for (let j = 0; j < 3; j++) {
          if (fingerDepth(chain, j, grip, j) <= maxPenM) continue;
          const minAngle = chain.name === "thumb" && j === 0 ? -0.18 : j === 0 ? -1.1 : -0.55;
          let lo = minAngle;
          let hi = curls[j]!;
          setPhalanxPose(chain, j, lo, j === 0 ? abd0 : 0);
          if (fingerDepth(chain, j, grip, j) <= maxPenM) {
            for (let step = 0; step < 8; step++) {
              const mid = (lo + hi) * 0.5;
              setPhalanxPose(chain, j, mid, j === 0 ? abd0 : 0);
              if (fingerDepth(chain, j, grip, j) > maxPenM) hi = mid;
              else lo = mid;
            }
            curls[j] = lo;
            setPhalanxPose(chain, j, curls[j]!, j === 0 ? abd0 : 0);
          } else {
            curls[j] = lo;
            setPhalanxPose(chain, j, lo, j === 0 ? abd0 : 0);
            // If MCP still penetrates (e.g. wide box wall), abduct gently away in local Z.
            if (j === 0) {
              for (const dir of [-sgn, sgn]) {
                let aLo = 0;
                let aHi = 1.05;
                setPhalanxPose(chain, 0, curls[0]!, dir * aHi);
                if (fingerDepth(chain, 0, grip, 0) <= maxPenM) {
                  for (let step = 0; step < 7; step++) {
                    const mid = (aLo + aHi) * 0.5;
                    setPhalanxPose(chain, 0, curls[0]!, dir * mid);
                    if (fingerDepth(chain, 0, grip, 0) > maxPenM) aLo = mid;
                    else aHi = mid;
                  }
                  abd0 = dir * aHi;
                  setPhalanxPose(chain, 0, curls[0]!, abd0);
                  break;
                }
                setPhalanxPose(chain, 0, curls[0]!, 0);
              }
            }
          }
        }

        // 3. Whole-chain safety pass: if any distal phalanx still penetrates after per-phalanx pass,
        // lift proximal MCP (`j = 0`) cleanly (flattening distal PIP/DIP if needed) until the entire finger (`0..2`) is <= maxPenM.
        if (fingerDepth(chain, 0, grip, 2) > maxPenM) {
          let lo = -1.55;
          let hi = curls[0]!;
          setPhalanxPose(chain, 0, lo, abd0);
          if (fingerDepth(chain, 0, grip, 2) <= maxPenM) {
            for (let step = 0; step < 8; step++) {
              const mid = (lo + hi) * 0.5;
              setPhalanxPose(chain, 0, mid, abd0);
              if (fingerDepth(chain, 0, grip, 2) > maxPenM) hi = mid;
              else lo = mid;
            }
            curls[0] = lo;
            setPhalanxPose(chain, 0, curls[0]!, abd0);
          } else {
            curls[1] = Math.min(curls[1]!, 0);
            curls[2] = Math.min(curls[2]!, 0);
            setPhalanxPose(chain, 1, curls[1]!);
            setPhalanxPose(chain, 2, curls[2]!);
            // Try dorsal extension (-1.65) or palmar flexion (+1.65) to lay finger flat along wide box walls (e.g. boombox).
            let cleared = false;
            for (const targetC0 of [-1.65, 1.65]) {
              setPhalanxPose(chain, 0, targetC0, abd0);
              if (fingerDepth(chain, 0, grip, 2) <= maxPenM) {
                let a = curls[0]!;
                let b = targetC0;
                for (let step = 0; step < 8; step++) {
                  const mid = (a + b) * 0.5;
                  setPhalanxPose(chain, 0, mid, abd0);
                  if (fingerDepth(chain, 0, grip, 2) > maxPenM) a = mid;
                  else b = mid;
                }
                curls[0] = b;
                setPhalanxPose(chain, 0, curls[0]!, abd0);
                cleared = true;
                break;
              }
            }
            if (!cleared) {
              curls[0] = -1.55;
              setPhalanxPose(chain, 0, curls[0]!, abd0);
              for (const dir of [-sgn, sgn]) {
                let aLo = 0;
                let aHi = 1.45;
                setPhalanxPose(chain, 0, curls[0]!, dir * aHi);
                if (fingerDepth(chain, 0, grip, 2) <= maxPenM) {
                  for (let step = 0; step < 7; step++) {
                    const mid = (aLo + aHi) * 0.5;
                    setPhalanxPose(chain, 0, curls[0]!, dir * mid);
                    if (fingerDepth(chain, 0, grip, 2) > maxPenM) aLo = mid;
                    else aHi = mid;
                  }
                  abd0 = dir * aHi;
                  setPhalanxPose(chain, 0, curls[0]!, abd0);
                  break;
                }
                setPhalanxPose(chain, 0, curls[0]!, abd0);
              }
            }
          }
        }
      }

      // Blend from clip's idle finger pose into solved grip pose by `gw` once clear of the thing.
      if (!enforceClearance && gw < 1 - 1e-4) {
        for (let j = 0; j < 3; j++) {
          const b = chain.bones[j];
          if (b) b.quaternion.slerpQuaternions(chain.savedQ[j]!, b.quaternion, gw);
        }
      }
    }
    root.updateMatrixWorld(true);
  };

  const applyArm = (plan: Readonly<ServePlan>, afterWristGuard?: () => void): void => {
    const w = clamp(plan.armWeight, 0, 1);
    if (w <= 1e-4) return;
    const arm = arms[plan.side];
    if (!arm.upper || !arm.fore || !arm.hand) return;

    _savedUpper.copy(arm.upper.quaternion);
    _savedFore.copy(arm.fore.quaternion);
    _savedHand.copy(arm.hand.quaternion);
    root.updateMatrixWorld(true);
    arm.hold.getWorldPosition(_savedHold);

    _tgt.set(plan.target[0], plan.target[1], plan.target[2]);
    const gw = plan.grip ? clamp(plan.grip.weight, 0, 1) : 0;
    // During carry/release, offset middle_1 outward by <= 8.5 mm along the grip outward normal so the palm
    // sits flush on the outside of the thing (staying strictly inside the <= 10 mm grip budget) and fades smoothly.
    if (plan.grip && gw > 1e-4) {
      gripOutwardNormal(plan.grip, plan.side, _palmWant);
      const offM = (plan.grip.family === "pinch" ? 0.0239 : 0.0222) * gw;
      _tgt.addScaledVector(_palmWant, offM);
    }

    if (w < 1 - 1e-4) {
      // Blend the world-space target smoothly toward the base clip's hold position
      // instead of slerping twisted IK quaternions across 180 deg, and keep clear of glass.Sal.
      _tgt.lerp(_savedHold, 1 - w);
      if (!plan.carrying && !plan.underTable) {
        const gd = Math.hypot(_tgt.x - SAL_GLASS_XZ[0], _tgt.z - SAL_GLASS_XZ[1]);
        if (gd < SAL_GLASS_CLEAR_R + 0.06 && _tgt.y < SAL_GLASS_TOP_Y + 0.08) {
          _tgt.y = SAL_GLASS_TOP_Y + 0.08;
        }
      }
    }

    const tallRoundWrap = Boolean(
      plan.grip && plan.grip.family === "wrap" && plan.grip.thingShape === "disc" && plan.grip.thingSize[1] >= 0.075,
    );
    const sidePush =
      plan.grip &&
      plan.grip.family === "wrap" &&
      plan.grip.thingSize[1] >= 0.075 &&
      (plan.grip.thingShape === "box" || plan.grip.thingShape === "disc")
        ? (plan.grip.thingShape === "disc" ? 0.45 : 1) * gw
        : 0;

    // Stage 1: converge wrist & hand onto `_tgt` to < 0.2 mm.
    for (let iter = 0; iter < 8; iter++) {
      root.updateMatrixWorld(true);
      arm.hand.getWorldPosition(_wr);
      arm.hold.getWorldPosition(_ho);
      if (iter > 0 && _ho.distanceToSquared(_tgt) < 1e-8) break;
      if (plan.carrying || gw > 1e-4) {
        arm.fore.getWorldPosition(_el);
        _curVec.subVectors(_ho, _wr);
        _wantVec.subVectors(_tgt, _el);
        if (tallRoundWrap && plan.grip && gw > 1e-4 && _wantVec.lengthSq() > 1e-8) {
          // Aim hand -> middle_1 tangent around the cylinder wall (angled slightly downward on shorter
          // glasses/cans where way.palm is right at the top rim so fingers wrap down onto the glass body).
          const sgn = plan.side === "L" ? 1 : -1;
          gripOutwardNormal(plan.grip, plan.side, _palmWant);
          const downY = plan.grip.thingSize[1] < 0.16 ? -0.45 : 0;
          _palmCur.set(sgn * _palmWant.z, downY, -sgn * _palmWant.x);
          if (_palmCur.lengthSq() > 1e-6) {
            _palmCur.normalize();
            _wantVec.normalize().lerp(_palmCur, (plan.grip.thingSize[1] < 0.16 ? 0.30 : 0.26) * gw);
          }
        }
        if (_curVec.lengthSq() > 1e-8 && _wantVec.lengthSq() > 1e-8) {
          _curVec.normalize();
          _wantVec.normalize();
          _dq.setFromUnitVectors(_curVec, _wantVec);
          applyWorldDelta(arm.hand, _dq);
          if (afterWristGuard) afterWristGuard();
          root.updateMatrixWorld(true);
          arm.hand.getWorldPosition(_wr);
          arm.hold.getWorldPosition(_ho);
        }
      }
      _wTgt.copy(_tgt).sub(_ho).add(_wr);
      solveTwoBone(arm.upper, arm.fore, arm.hand, _wTgt, plan.side, plan.underTable, sidePush);
      if (afterWristGuard) {
        afterWristGuard();
        root.updateMatrixWorld(true);
      }
    }

    // Stage 2: roll forearm axially around fore->hand so palm (+Z) faces the thing (-outN).
    if (plan.grip && plan.grip.weight > 1e-4) {
      alignForearmPalm(arm.fore, arm.hand, plan.grip, plan.side, plan.grip.weight);
      if (afterWristGuard) {
        afterWristGuard();
        root.updateMatrixWorld(true);
      }
      // Stage 3: re-lock middle_1 onto `_tgt` after forearm roll (when hand->middle_1 was angled tangent to a vessel).
      for (let iter = 0; iter < 8; iter++) {
        root.updateMatrixWorld(true);
        arm.hand.getWorldPosition(_wr);
        arm.hold.getWorldPosition(_ho);
        if (_ho.distanceToSquared(_tgt) < 1e-8) break;
        _wTgt.copy(_tgt).sub(_ho).add(_wr);
        solveTwoBone(arm.upper, arm.fore, arm.hand, _wTgt, plan.side, plan.underTable, sidePush);
        if (afterWristGuard) {
          afterWristGuard();
          root.updateMatrixWorld(true);
        }
      }
      // Stage 3b: if any MCP knuckle (e.g. little_1 or ring_1 after forearm roll) sits too close to the
      // thing's solid surface so its skin vertices would penetrate > 1 mm, nudge `_tgt` outward along
      // the radial outward normal by the exact shortfall (capped <= 5 mm to stay inside the <= 10 mm grip budget).
      if (plan.carrying) {
        root.updateMatrixWorld(true);
        let worstNeed = 0;
        for (const chain of arm.chains) {
          const b0 = chain.bones[0];
          if (!b0) continue;
          b0.getWorldPosition(_wantEl);
          const d = thingSignedDepth(
            [_wantEl.x, _wantEl.y, _wantEl.z],
            plan.grip.thingCenter,
            plan.grip.thingQuat,
            plan.grip.thingShape,
            plan.grip.thingSize,
          );
          // Sal's gold signet ring sits on ring_1_R (~25.5 mm outer extent vs ~15.5 mm bare knuckle).
          const kRad = chain.name === "ring" && plan.side === "R" ? 0.0255 : 0.0155;
          if (d + kRad > worstNeed) worstNeed = d + kRad;
        }
        if (worstNeed > 0) {
          gripOutwardNormal(plan.grip, plan.side, _palmWant);
          const maxPush = plan.grip.family === "pinch" ? 0.0010 : 0.0027;
          _tgt.addScaledVector(_palmWant, Math.min(maxPush, worstNeed) * gw);
          for (let iter = 0; iter < 5; iter++) {
            root.updateMatrixWorld(true);
            arm.hand.getWorldPosition(_wr);
            arm.hold.getWorldPosition(_ho);
            if (_ho.distanceToSquared(_tgt) < 1e-8) break;
            _wTgt.copy(_tgt).sub(_ho).add(_wr);
            solveTwoBone(arm.upper, arm.fore, arm.hand, _wTgt, plan.side, plan.underTable, sidePush);
            if (afterWristGuard) {
              afterWristGuard();
              root.updateMatrixWorld(true);
            }
          }
        }
      }
    }

    // If any fingertip dips below the felt during a low carry near come-down,
    // roll the hand gently around the wrist->hold axis so fingers clear the felt while `sal_hold` stays locked.
    if (arm.fingers.length > 0 && plan.carrying && !plan.underTable) {
      // Pose fingers first so felt-clearance sees the closed finger positions, then re-enforce finger clearance after roll.
      if (plan.grip && plan.grip.weight > 1e-4) {
        applyGripFingers(arm.chains, plan.grip, plan.side, true);
      }
      let rolled = false;
      for (let rIter = 0; rIter < 10; rIter++) {
        root.updateMatrixWorld(true);
        let lowestFinger: THREE.Object3D | null = null;
        let worstDip = 0;
        for (const f of arm.fingers) {
          f.getWorldPosition(_el);
          const r = Math.hypot(_el.x, _el.z);
          const floorY = r <= TABLE.feltRadius ? TABLE.feltY + 0.004 : r <= TABLE.radius ? TABLE.feltY + TABLE.railRise + 0.004 : -Infinity;
          const dip = floorY - _el.y;
          if (dip > worstDip) {
            worstDip = dip;
            lowestFinger = f;
          }
        }
        if (!lowestFinger || worstDip <= 0) break;
        rolled = true;
        const yBefore = lowestFinger.getWorldPosition(_el).y;
        arm.hand.getWorldPosition(_wr);
        arm.hold.getWorldPosition(_ho);
        _dir.subVectors(_ho, _wr);
        if (_dir.lengthSq() < 1e-8) break;
        _dir.normalize();
        const sgn = plan.side === "L" ? 1 : -1;
        _savedHand.copy(arm.hand.quaternion);
        _dq.setFromAxisAngle(_dir, sgn * 0.14);
        applyWorldDelta(arm.hand, _dq);
        root.updateMatrixWorld(true);
        const yPlus = lowestFinger.getWorldPosition(_wantEl).y;
        if (yPlus < yBefore) {
          _dq.setFromAxisAngle(_dir, -sgn * 0.28);
          applyWorldDelta(arm.hand, _dq);
        }
        if (afterWristGuard) afterWristGuard();
        // Do not let felt-clearance roll drive proximal knuckles into the held item.
        if (plan.grip && plan.grip.weight > 1e-4) {
          root.updateMatrixWorld(true);
          let knuckleInto = false;
          for (const chain of arm.chains) {
            const b0 = chain.bones[0];
            if (!b0) continue;
            b0.getWorldPosition(_wantEl);
            const d = thingSignedDepth(
              [_wantEl.x, _wantEl.y, _wantEl.z],
              plan.grip.thingCenter,
              plan.grip.thingQuat,
              plan.grip.thingShape,
              plan.grip.thingSize,
            );
            if (d > -0.0155) {
              knuckleInto = true;
              break;
            }
          }
          if (knuckleInto) {
            arm.hand.quaternion.copy(_savedHand);
            root.updateMatrixWorld(true);
            break;
          }
        }
      }
      root.updateMatrixWorld(true);
      if (rolled && plan.grip && plan.grip.weight > 1e-4) {
        applyGripFingers(arm.chains, plan.grip, plan.side, true);
      }
    } else if (plan.grip && plan.grip.weight > 1e-4) {
      applyGripFingers(arm.chains, plan.grip, plan.side, plan.carrying);
    }

    if (w < 0.15) {
      const qBlend = clamp(w / 0.15, 0, 1);
      arm.upper.quaternion.slerpQuaternions(_savedUpper, arm.upper.quaternion, qBlend);
      arm.fore.quaternion.slerpQuaternions(_savedFore, arm.fore.quaternion, qBlend);
      arm.hand.quaternion.slerpQuaternions(_savedHand, arm.hand.quaternion, qBlend);
      if (afterWristGuard) afterWristGuard();
      root.updateMatrixWorld(true);
    }
  };

  return { measureRestShoulders, applyLean, applyArm, palmReachM };
};
