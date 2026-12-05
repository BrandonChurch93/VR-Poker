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
import type { ShopServe, Thing, Vec3 } from "../../../core/world";
import { BOUGHT, kindOf } from "../../table/kinds";
import { TABLE } from "../../table/layout";
import { servePoseAt, serveStart, serveWayOf, type ServeWay } from "../../table/bought";
import type { Body } from "../../../faces/body";

export type ServeSide = "L" | "R";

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
    // Carry sub-phase: hand tracks `servePoseAt` exactly.
    if (tick <= way.downTick) {
      const pose = servePoseAt(things, thing, tick);
      const palm = way.palm ?? [0, 0, 0];
      const target: Vec3 = [
        pose.p[0] + palm[0],
        pose.p[1] + palm[1],
        pose.p[2] + palm[2],
      ];
      // Compute smooth lean angle (0..MAX_SERVE_LEAN_RAD) from distance to rest shoulder.
      // `sal_hold` is ~0.076 m past the wrist, so effective straight-arm reach to `sal_hold` is
      // `palmReachM - 0.036`; start leaning smoothly well before full extension so the arm never locks.
      const sh = restShoulder[side];
      const distRest = Math.hypot(target[0] - sh[0], target[1] - sh[1], target[2] - sh[2]);
      const comfortableReach = palmReachM - 0.14;
      const need = Math.max(0, distRest - comfortableReach);
      // 25 deg lean moves shoulder forward ~0.207 m; ramp smoothly and cap strictly <= MAX_SERVE_LEAN_RAD.
      const leanFrac = clamp(need / 0.16, 0, 1);
      // Add a small baseline lean during carry so the torso moves naturally with the arm.
      const carryProgress = clamp((tick - way.fromTick) / Math.max(1, way.downTick - way.fromTick), 0, 1);
      const baseLean = 0.25 * smoothstep01(carryProgress);
      const leanRad = Math.min(MAX_SERVE_LEAN_RAD, Math.max(leanFrac, baseLean) * MAX_SERVE_LEAN_RAD);
      return {
        phase,
        side,
        target,
        armWeight: 1,
        leanRad,
        carrying: true,
        underTable: false,
      };
    }

    // Push + return-to-rest sub-phase (`downTick < tick <= restTick`).
    const span = Math.max(1, way.restTick - way.downTick);
    const v = clamp((tick - way.downTick) / span, 0, 1);
    const dx = way.rest[0] - way.down[0];
    const dz = way.rest[2] - way.down[2];
    const len = Math.hypot(dx, dz);
    const dirX = len > 1e-5 ? dx / len : 0;
    const dirZ = len > 1e-5 ? dz / len : 1;
    // Follow-through push for the first 35%, then lift and ease back to rest over the remaining 65%.
    const pushMax = Math.min(0.05, len * 0.45);
    const palm = way.palm ?? [0, 0, 0];
    const downPalm: Vec3 = [
      way.down[0] + palm[0],
      Math.max(way.down[1] + palm[1], TABLE.feltY + 0.045),
      way.down[2] + palm[2],
    ];
    const pushEnd: Vec3 = [downPalm[0] + dirX * pushMax, downPalm[1], downPalm[2] + dirZ * pushMax];
    const sh = restShoulder[side];
    const distDown = Math.hypot(downPalm[0] - sh[0], downPalm[1] - sh[1], downPalm[2] - sh[2]);
    const downLeanRad = Math.min(MAX_SERVE_LEAN_RAD, Math.max(0.25, clamp((distDown - (palmReachM - 0.14)) / 0.16, 0, 1)) * MAX_SERVE_LEAN_RAD);

    if (v <= 0.35) {
      const pv = smoothstep01(v / 0.35);
      const target = lerp3(downPalm, pushEnd, pv);
      return {
        phase,
        side,
        target,
        armWeight: 1,
        leanRad: downLeanRad,
        carrying: false,
        underTable: false,
      };
    }
    // Return to rest: first lift cleanly above glass.Sal (top ~0.855 m) and out to Sal's side,
    // then ease armWeight down to 0 so the slerp to rest never sweeps through glass.Sal.
    const rv = clamp((v - 0.35) / 0.65, 0, 1);
    const pClear: Vec3 = [sgn * 0.42, TABLE.feltY + 0.23, -0.46];
    const pHome: Vec3 = [sgn * 0.4, TABLE.feltY + 0.19, -0.58];
    const retTarget: Vec3 =
      rv < 0.55
        ? lerp3(pushEnd, pClear, smoothstep01(rv / 0.55))
        : lerp3(pClear, pHome, smoothstep01((rv - 0.55) / 0.45));
    const armWeight = rv < 0.55 ? 1 : 1 - smoothstep01((rv - 0.55) / 0.45);
    return {
      phase,
      side,
      target: retTarget,
      armWeight,
      leanRad: downLeanRad * (1 - smoothstep01(rv)),
      carrying: false,
      underTable: false,
    };
  }

  // By-floor serve or fallback if thing hasn't spawned on this tick yet.
  const u = clamp((tick - since) / slideTicks, 0, 1);
  if (way?.byFloor) {
    const pUnder: Vec3 = [sgn * 0.28, TABLE.feltY - 0.17, -0.48];
    const pShove: Vec3 = [sgn * 0.34, TABLE.feltY - 0.16, -0.34];
    const pOut: Vec3 = [sgn * 0.42, TABLE.feltY + 0.03, -0.58];
    if (u < 0.45) {
      return {
        phase,
        side,
        target: lerp3(pUnder, pShove, smoothstep01(u / 0.45)),
        armWeight: 1,
        leanRad: (12 * Math.PI) / 180,
        carrying: false,
        underTable: true,
      };
    }
    if (u < 0.75) {
      return {
        phase,
        side,
        target: lerp3(pShove, pOut, smoothstep01((u - 0.45) / 0.3)),
        armWeight: 1,
        leanRad: ((12 * (1 - (u - 0.45) / 0.3)) * Math.PI) / 180,
        carrying: false,
        underTable: u < 0.65,
      };
    }
    const rv = smoothstep01((u - 0.75) / 0.25);
    return {
      phase,
      side,
      target: pOut,
      armWeight: 1 - rv,
      leanRad: 0,
      carrying: false,
      underTable: false,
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
  const arms: Record<
    ServeSide,
    {
      upper: THREE.Object3D | null;
      fore: THREE.Object3D | null;
      hand: THREE.Object3D | null;
      hold: THREE.Object3D;
      fingers: THREE.Object3D[];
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

    // Pole vector: elbows stay outward (+x for L, -x for R) and slightly down/back so forearm clears rail & glass.
    const sgn = side === "L" ? 1 : -1;
    _pole.set(sgn * 0.85, underTable ? -0.45 : -0.15, -0.35);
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

    // Iterate up to 8 times so `middle_1_{side}` converges onto `_tgt` to < 1 mm even after wristGuard.
    for (let iter = 0; iter < 8; iter++) {
      root.updateMatrixWorld(true);
      arm.hand.getWorldPosition(_wr);
      arm.hold.getWorldPosition(_ho);
      if (iter > 0 && _ho.distanceToSquared(_tgt) < 1e-8) break;
      // Align hand->hold along forearm->hand when carrying far so the wrist stays straight and never hits wristGuard.
      if (plan.carrying) {
        arm.fore.getWorldPosition(_el);
        _curVec.subVectors(_ho, _wr);
        _wantVec.subVectors(_tgt, _el);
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
      // Offset from wrist to hold in current orientation.
      _wTgt.copy(_tgt).sub(_ho).add(_wr);
      solveTwoBone(arm.upper, arm.fore, arm.hand, _wTgt, plan.side, plan.underTable);
      if (afterWristGuard) {
        afterWristGuard();
        root.updateMatrixWorld(true);
      }
    }

    // If any fingertip dips below the felt during a low carry near come-down,
    // roll the hand gently around the wrist->hold axis so fingers clear the felt while `sal_hold` stays locked.
    if (arm.fingers.length > 0 && plan.carrying && !plan.underTable) {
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
        const yBefore = lowestFinger.getWorldPosition(_el).y;
        arm.hand.getWorldPosition(_wr);
        arm.hold.getWorldPosition(_ho);
        _dir.subVectors(_ho, _wr);
        if (_dir.lengthSq() < 1e-8) break;
        _dir.normalize();
        const sgn = plan.side === "L" ? 1 : -1;
        _dq.setFromAxisAngle(_dir, sgn * 0.14);
        applyWorldDelta(arm.hand, _dq);
        root.updateMatrixWorld(true);
        const yPlus = lowestFinger.getWorldPosition(_wantEl).y;
        if (yPlus < yBefore) {
          _dq.setFromAxisAngle(_dir, -sgn * 0.28);
          applyWorldDelta(arm.hand, _dq);
        }
        if (afterWristGuard) afterWristGuard();
      }
      root.updateMatrixWorld(true);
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
