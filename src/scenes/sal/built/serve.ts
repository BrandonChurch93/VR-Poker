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

/** Vessel kinds: palm faces the vessel's side and the rim stays completely free (B474 #4). */
export const VESSEL_KINDS = new Set([
  "glass",
  "whiskey_bottle",
  "beer_bottle",
  "peanut_bowl",
  "hairspray",
  "extinguisher",
  "tonic",
]);

/** Five small kinds that need thumb + at least one opposing finger (B474 #4). */
export const SMALL_PINCH_KINDS = new Set(["lighter", "die", "dart", "quarters", "bottle_rocket"]);

/** Flat or slender horizontal boxes carried pinched between thumb above (`+Y`) and fingers below (`-Y`). */
const isTopBottomPinch = (kind: string): boolean =>
  kind === "firecrackers" || kind === "flare" || kind === "dart" || kind === "bottle_rocket" || kind === "clippers";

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

/** Unit outward surface direction in world space from `center` at world point `pt`. */
export const thingOutwardDir = (
  pt: readonly [number, number, number],
  center: readonly [number, number, number],
  quat: Quat,
  shape: Kind["shape"],
  size: readonly [number, number, number],
  out: THREE.Vector3,
): THREE.Vector3 => {
  const dx = pt[0] - center[0];
  const dy = pt[1] - center[1];
  const dz = pt[2] - center[2];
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
  let nx = 0;
  let ny = 0;
  let nz = 0;
  if (shape === "disc") {
    const r = size[0] * 0.5;
    const rad = Math.hypot(lx, lz);
    const drIn = r - rad;
    const dyIn = hy - Math.abs(ly);
    if (drIn <= dyIn) {
      if (rad > 1e-6) {
        nx = lx / rad;
        nz = lz / rad;
      } else {
        nx = 1;
      }
    } else {
      ny = ly >= 0 ? 1 : -1;
    }
  } else {
    const hx = size[0] * 0.5;
    const hz = size[2] * 0.5;
    const ox = Math.max(0, Math.abs(lx) - hx);
    const oy = Math.max(0, Math.abs(ly) - hy);
    const oz = Math.max(0, Math.abs(lz) - hz);
    const oLen = Math.hypot(ox, oy, oz);
    if (oLen > 1e-7) {
      nx = (Math.sign(lx) * ox) / oLen;
      ny = (Math.sign(ly) * oy) / oLen;
      nz = (Math.sign(lz) * oz) / oLen;
    } else {
      const dxIn = hx - Math.abs(lx);
      const dyIn = hy - Math.abs(ly);
      const dzIn = hz - Math.abs(lz);
      if (dyIn <= dxIn && dyIn <= dzIn) ny = ly >= 0 ? 1 : -1;
      else if (dxIn <= dzIn) nx = lx >= 0 ? 1 : -1;
      else nz = lz >= 0 ? 1 : -1;
    }
  }
  // Rotate local normal by quat.
  const px = quat[0];
  const py = quat[1];
  const pz = quat[2];
  const pw = quat[3];
  const ux = 2 * (py * nz - pz * ny);
  const uy = 2 * (pz * nx - px * nz);
  const uz = 2 * (px * ny - py * nx);
  return out.set(
    nx + pw * ux + (py * uz - pz * uy),
    ny + pw * uy + (pz * ux - px * uz),
    nz + pw * uz + (px * uy - py * ux),
  ).normalize();
};

export interface ServeGrip {
  family: GripFamily;
  /** A delivery onto the felt, not a take-off. Pinch these low pieces from above. */
  fromAbove?: boolean;
  /** Held thing's `kind` key (e.g. `"glass"`, `"firecrackers"`, `"lighter"`). */
  thingKind: string;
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

/** Direction only: turning an open hand must not start a grip or a finger-contact solve. */
type PalmAim = Pick<ServeGrip, "thingKind" | "thingSize" | "palm" | "fromAbove">;
type PalmTurn = PalmAim & { weight: number };
const pinchUnder = (g: PalmAim): boolean => !g.fromAbove && isTopBottomPinch(g.thingKind);
const pinchOver = (kind: string): boolean => kind === "die" || kind === "dart";

/** Maximum forward lean on spine_1 during a serve, matching `sal.action.push-a-bet.3` (25 deg; B368). */
export const MAX_SERVE_LEAN_DEG = 25;
export const MAX_SERVE_LEAN_RAD = (MAX_SERVE_LEAN_DEG * Math.PI) / 180;
/**
 * The most the rig leans for any plan (the lead's B3795 (1): 27 degrees, the most the shop's bound on his
 * head's lean lets through). A serve's plan stays at `MAX_SERVE_LEAN_RAD` by its own sum; a take-off's touch
 * asks up to this (./takeoff.ts).
 */
export const MAX_LEAN_RAD = (27 * Math.PI) / 180;

/** Sal's glass world centre and keep-out radius in XZ (setup.ts: glass.Sal at [0.219, 0.7825, -0.380]). */
const SAL_GLASS_XZ: readonly [number, number] = [0.219, -0.38];
const SAL_GLASS_TOP_Y = 0.835;
const SAL_GLASS_CLEAR_R = 0.088;

const clamp = (v: number, lo: number, hi: number): number => (v < lo ? lo : v > hi ? hi : v);
/** Ticks of the short push after the thing is down, and of the hand's and the lean's way home after it. */
export const SERVE_PUSH_TICKS = 8;
export const SERVE_RETURN_TICKS = 68;
/** Degrees of lean the reach under the table ends on: the carry and the one tick before the thing is made start from it (B3114). */
const REACH_END_LEAN_DEG = 6;
/**
 * B9668: a thing that goes by the floor: the shares of the slide's ticks by which his hand is out past the rail
 * and then under the table, before it shoves. NOT IN config/showcase.json AND NOT IN THE KIT: the two shares
 * are the reach's own for the same two stretches of its way down (`servePlanAt`, "reaching_under": 0.2 and
 * 0.42), kept here in one place.
 */
const FLOOR_WAY_IN: readonly [number, number] = [0.2, 0.42];
/**
 * Where an EMPTY hand waits over the rail. The order's kind is known, its landing, yaw and even
 * whether it can go on the felt aren't. Do not ask the table for a place before it makes the order.
 * The wrist trails the knuckles and the loose hand points in. Allow for that across a narrow grip,
 * and wait behind the near end of a long, flat pinch. A tall order's centre can be above his shoulder:
 * an empty hand going there would turn the elbow over before he even knows which way to serve it.
 * None of these offsets moves a thing, or applies to the hand once he has it.
 */
const readyHold = (item: string, side: ServeSide): Vec3 => {
  const sgn = side === "L" ? 1 : -1;
  const row = BOUGHT[item];
  if (!row) return [0.19 * sgn, TABLE.feltY + 0.14, -0.52];
  const kind = kindOf(row.kind);
  const [x, y, z] = serveStart(kind, sgn);
  const flat = isTopBottomPinch(row.kind);
  const halfWidth = Math.min(kind.size[0], kind.size[2]) / 2;
  // Let both open hands approach from above before the table assigns the order to a side.
  if (row.kind === "die") return [x + sgn * 0.024, y + 0.065, z - 0.019];
  if (row.kind === "dart") return [x + sgn * 0.034, y + 0.065, z - 0.005];
  const across = flat ? -0.015 : kind.shape === "disc" ? halfWidth - 0.077 : halfWidth - 0.026;
  const up = flat ? 0.026 : kind.size[1] >= 0.09 ? 0.027 : 0;
  const back = flat ? Math.min(0.055, kind.size[2] / 2) : 0.018;
  return [x + sgn * across, Math.min(TABLE.feltY + 0.20, y + up), z - back];
};
/** Ticks the lean takes to come in from the start of his "serve" and to go out under an action that cuts it (B3114). */
export const SERVE_LEAN_EASE_TICKS = 16;
/**
 * B9557: the ticks his serving arm takes to come in to the serve's plan from where his performance has it, and to
 * go out to his performance again. The same count as the lean's, and as what the shop keeps of a reach for his
 * hand to come back to it (src/shop/buying.ts, SERVE_REGRIP_TICKS): the arm is whole in the plan before a slide.
 */
export const SERVE_ARM_EASE_TICKS = SERVE_LEAN_EASE_TICKS;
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
  /** Forward lean angle about `spine_1` in radians (`0 <= leanRad <= MAX_LEAN_RAD`; a serve's own plan at most `MAX_SERVE_LEAN_RAD`). */
  leanRad: number;
  /** True during the carry sub-phase of `sliding` (`fromTick <= tick <= downTick`, `!byFloor`). */
  carrying: boolean;
  /** True while the hand is under the table (`reaching_under` dip or `byFloor` shove): skip above-felt lift. */
  underTable: boolean;
  /** Elbows over the rail on a real tabletop delivery only. Includes the push and the way back. */
  overRail?: number;
  /**
   * B9847: on a ServeLean's `armOut` alone, where a must has cut the carry and his arm is kept on the thing
   * (`serveArmKeptAt`): that share, 1 to the letting go and then out. Absent on every other plan, so the drawer
   * can tell a kept arm (the serve's own clearances go on, the clear of his standing money comes back as the
   * arm leaves) from an arm that left at the cut (B9557).
   */
  kept?: number;
  /** Active grip specification for closed finger posing and palm orientation (B408 #3). */
  grip?: ServeGrip;
  /** The palm can turn before an order is made, but his fingers are still free. */
  readyPalm?: PalmTurn;
  /**
   * B9557: how far his serving arm is in the plan at a seam of his "serve", as a share of SERVE_ARM_EASE_TICKS:
   * 0 = the arm as his performance has it, 1 or absent = the plan's (as it always was). In between the hold goes
   * from his performance's place to the plan's target by `seamShares`: straight to a target over the table, out
   * over the rail first and down after to a target under it. Set by `serveLeanAt` alone.
   */
  armIn?: number;
  /** The skin-clearance correction comes in over the push, from zero at set-down to full on release. */
  releaseLift?: number;
  /**
   * The one hold of a take-off (B3714 (2b), (2c)): a place and turn of the thing, the hold's target for it and a
   * lean, the same on every tick. Given on every tick with a grip, the hold is solved once there, in the pose
   * the rig was built in, and kept: the fingers go between the clip's curl and that hold by the grip's
   * weight, and through the carry the hand keeps that hold's place against the thing. Without it (a serve) the
   * hold is solved on each tick as before.
   */
  heldAs?: { target: Vec3; thingCenter: Vec3; thingQuat: Quat; leanRad: number };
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
 * B3114: the way of a bought thing that has come to rest or been taken up, from the numbers it keeps of its way
 * (data.pathT0, pathFly, pathSlide and the places: the table leaves them on it; MEASURED on ticks 261 to 330 of
 * night.later seed 1987 after the clippers came down). It is the table's own `serveWayOf`, asked of a copy of the
 * thing that says it is still on its way; nothing of the thing or of the table is changed. Null for a thing that
 * was not bought or keeps no such numbers.
 */
const keptWayOf = (things: readonly Thing[], t: Thing): ServeWay | null => {
  if (!t || typeof t.data?.bought !== "string") return null;
  if (t.data.path === true && t.heldBy === null) return null;
  return serveWayOf(things, { ...t, heldBy: null, data: { ...t.data, path: true } } as Thing);
};

/**
 * B3114: the serve the shop has ended while Sal's hand and trunk are still on their way home. The shop clears
 * `world.shop.serve` on the tick the thing comes to rest (the way's `restTick`); the plan below brings his hand
 * and his lean home over SERVE_PUSH_TICKS + SERVE_RETURN_TICKS after `downTick`, which is later (MEASURED,
 * night.later seed 1987, clippers: down 243, rest 260, home 319: his trunk went from 24 degrees of lean to none
 * in one tick, the drawn crown 272.1 mm). The record is made again from the thing's kept numbers, so the plan
 * stays a function of the world and the tick alone. Null where no bought thing came down over the felt within
 * that many ticks before `tick`.
 */
export const serveAfterOf = (things: readonly Thing[] | undefined, tick: number): ShopServe | null => {
  if (!things || !Number.isFinite(tick)) return null;
  let best: Thing | null = null;
  let bestDown = -Infinity;
  for (const t of things) {
    if (!t || typeof t.data?.bought !== "string") continue;
    const t0 = Number(t.data.pathT0);
    const fly = Number(t.data.pathFly);
    if (!Number.isFinite(t0) || !Number.isFinite(fly) || fly <= 0) continue;
    const down = t0 + fly;
    if (tick > down && tick < down + SERVE_PUSH_TICKS + SERVE_RETURN_TICKS && down > bestDown) {
      best = t;
      bestDown = down;
    }
  }
  if (!best) return null;
  return { uid: String(best.data.bought), item: typeof best.data.item === "string" ? best.data.item : "", phase: "sliding", since: Number(best.data.pathT0) };
};

/**
 * Which hand serves this order (B368 #2): left hand (`"L"`) for landings at `rest.x >= 0`,
 * right hand (`"R"`) for landings at `rest.x < 0`. Before the thing is spawned (during
 * `taking_payment` and `reaching_under`), defaults to `"L"` (the primary `serveStart` side).
 */
export const serveSideOf = (things: readonly Thing[] | undefined, serve: Readonly<ShopServe> | null | undefined): ServeSide => {
  const t = servedThingOf(things, serve);
  if (t && things) {
    const way = serveWayOf(things, t) ?? keptWayOf(things, t);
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

/**
 * B9776: a way along several points, by its length: `s` 0 at the first, 1 at the last, the same share of the
 * whole length gone at every `s` (one ease laid over all of it, no stop at a point between).
 */
const alongWay = (points: readonly Vec3[], s: number): Vec3 => {
  const lens: number[] = [];
  let whole = 0;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1]!, b = points[i]!;
    lens.push(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]));
    whole += lens[i - 1]!;
  }
  let left = clamp(s, 0, 1) * whole;
  for (let i = 1; i < points.length; i++) {
    const len = lens[i - 1]!;
    if (left <= len || i === points.length - 1) return lerp3(points[i - 1]!, points[i]!, len > 0 ? clamp(left / len, 0, 1) : 1);
    left -= len;
  }
  return points[points.length - 1]!;
};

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

  const defaultStart = readyHold(serve.item, side);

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
    } else if (u < 0.92) {
      target = lerp3(pDrop, pOut, smoothstep01((u - 0.85) / 0.07));
      underTable = u < 0.89;
      leanDeg = 6;
    } else {
      target = lerp3(pOut, defaultStart, smoothstep01((u - 0.92) / 0.08));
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
  const live: ServeWay | null = thing && things ? serveWayOf(things, thing) : null;
  // B3114: once the thing is down, his hand's and his lean's way home goes on from the thing's kept numbers
  // where the thing has come to rest or a hand has taken it up (`keptWayOf`). Before it is down a thing taken
  // out of his hand ends the carry as before.
  const kept: ServeWay | null = !live && thing && things ? keptWayOf(things, thing) : null;
  const way: ServeWay | null =
    live ?? (kept && !kept.byFloor && tick > kept.downTick && tick < kept.downTick + SERVE_PUSH_TICKS + SERVE_RETURN_TICKS ? kept : null);
  const slideTicks = Math.max(1, Math.round(c.shop.slideAcrossSeconds * clock.tickHz));

  if (way && !way.byFloor && thing && things) {
    // Compute the exact lean needed at `downTick` so the torso glides smoothly into set-down
    // rather than saturating early and forcing the elbow to snap straight on the last ticks.
    const thingKind = kindOf(thing.kind);
    const gripFamily = serveGripFamily(thing.kind);
    const fromAbove = pinchOver(thing.kind);
    const palm = way.palm ?? [0, 0, 0];
    // Compute the exact hold target offset from `thingCenter` for real physical grips (B474 #4):
    // - Vessels & wraps: side-held at mid-height (`rim` stays completely free), palm on the Sal-side wall.
    // - Firecrackers: edge-pinched with thumb above (+Y) and fingers below (-Y).
    // - Small pinch kinds: side-pinched across the narrowest horizontal axis so thumb and opposing finger(s) close cleanly.
    const downPose = servePoseAt(things, thing, way.downTick);
    const supportRadiusXZ = (dirX: number, dirZ: number, quat: Quat): number => {
      const [sx, , sz] = thingKind.size;
      if (thingKind.shape === "disc") return sx * 0.5;
      // Rotate horizontal direction (dirX, 0, dirZ) into thing-local frame by conjugate of quat.
      const qx = -quat[0];
      const qy = -quat[1];
      const qz = -quat[2];
      const qw = quat[3];
      const tx = 2 * (qy * dirZ);
      const ty = 2 * (qz * dirX - qx * dirZ);
      const tz = 2 * (-qy * dirX);
      const lx = dirX + qw * tx + (qy * tz - qz * ty);
      const lz = dirZ + qw * tz + (qx * ty - qy * tx);
      return Math.abs(lx) * (sx * 0.5) + Math.abs(lz) * (sz * 0.5);
    };
    const outSideXZ = (() => {
      const px = palm[0];
      const pz = palm[2];
      const hLen = Math.hypot(px, pz);
      const prefX = hLen > 1e-4 ? px / hLen + sgn * 0.65 : sgn * 0.80;
      const prefZ = hLen > 1e-4 ? pz / hLen - 0.25 : -0.60;
      const prefL = Math.hypot(prefX, prefZ);
      let bx = prefX / prefL;
      let bz = prefZ / prefL;
      if (sgn * bx < 0.72) {
        bx = sgn * 0.80;
        bz = -0.60;
      }
      if (isTopBottomPinch(thing.kind)) {
        // Approach from Sal's near side (`outSideXZ ≈ [0, -1]`) so fingers point forward (`+Z`) beneath the pack/rod.
        const q = downPose.q;
        const axX = 1 - 2 * (q[1] * q[1] + q[2] * q[2]);
        const axZ = 2 * (q[0] * q[2] - q[3] * q[1]);
        const azX = 2 * (q[0] * q[2] + q[3] * q[1]);
        const azZ = 1 - 2 * (q[0] * q[0] + q[1] * q[1]);
        const cands: Array<readonly [number, number]> = [
          [axX, axZ],
          [-axX, -axZ],
          [azX, azZ],
          [-azX, -azZ],
        ];
        let best: readonly [number, number] = [0, -1];
        let bestScore = -Infinity;
        for (const [cx, cz] of cands) {
          const cl = Math.hypot(cx, cz);
          if (cl < 1e-4) continue;
          const nx = cx / cl;
          const nz = cz / cl;
          const score = -nz + 0.15 * sgn * nx;
          if (score > bestScore) {
            bestScore = score;
            best = [nx, nz];
          }
        }
        // With the palm down the long axis of the dart points forward and the fingers
        // close across the narrow faces. An underneath grip went through the felt.
        return thing.kind === "dart" ? [-best[0], -best[1]] as const : best;
      }
      if (thingKind.shape === "box") {
        // Pick a horizontal box face normal on Sal's outer/near side whose tangent finger axis points forward (`+Z`).
        // Prefer the narrower horizontal axis when its tangent still points forward (`tangZ >= 0.45`).
        const [sx, , sz] = thingKind.size;
        const q = downPose.q;
        const axX = 1 - 2 * (q[1] * q[1] + q[2] * q[2]);
        const axZ = 2 * (q[0] * q[2] - q[3] * q[1]);
        const azX = 2 * (q[0] * q[2] + q[3] * q[1]);
        const azZ = 1 - 2 * (q[0] * q[0] + q[1] * q[1]);
        const cands: Array<{ nx: number; nz: number; narrow: boolean }> = [];
        for (const [cx, cz, narrow] of [
          [axX, axZ, sx <= sz],
          [-axX, -axZ, sx <= sz],
          [azX, azZ, sz < sx],
          [-azX, -azZ, sz < sx],
        ] as const) {
          const cl = Math.hypot(cx, cz);
          if (cl > 1e-4) cands.push({ nx: cx / cl, nz: cz / cl, narrow });
        }
        let best: readonly [number, number] = [bx, bz];
        let bestScore = -Infinity;
        for (const c of cands) {
          const tangZ = sgn * c.nx;
          if (tangZ < 0.35) continue;
          const score = tangZ * 0.75 - c.nz * 0.45 + (c.narrow ? 0.35 : 0);
          if (score > bestScore) {
            bestScore = score;
            best = [c.nx, c.nz];
          }
        }
        return best;
      }
      return [bx, bz] as const;
    })();
    const tangXZ: readonly [number, number] = [-sgn * outSideXZ[1], sgn * outSideXZ[0]];
    const holdOffsetFor = (quat: Quat): Vec3 => {
      // B9802: the actual target is the middle knuckle. Leave a finger's reach above
      // either tiny piece; for the ball and lighter lift the existing side grasp.
      if (fromAbove || thing.kind === "ball" || thing.kind === "lighter") {
        const [across, along, up] = thing.kind === "die" ? [0.024, -0.019, 0.065]
          : thing.kind === "dart" ? [-0.005, -0.034, 0.065]
          : thing.kind === "ball" ? [0.047, -0.020, 0.028] : [0.027, -0.010, 0.032];
        return [
          outSideXZ[0] * across + tangXZ[0] * along, up,
          outSideXZ[1] * across + tangXZ[1] * along,
        ];
      }
      const [, sy] = thingKind.size;
      const hy = sy * 0.5;
      const rHalf = supportRadiusXZ(outSideXZ[0], outSideXZ[1], quat);
      const rMin = Math.min(thingKind.size[0], thingKind.size[2]) * 0.5;
      const phiMax =
        sy <= 0.020 ? 48 : sy <= 0.025 ? 26 : thing.kind === "clippers" ? 16 : rMin <= 0.022 && sy <= 0.075 ? 20 : 24;
      const phi = sy < 0.14 ? clamp((0.14 - sy) / 0.09, 0, 1) * ((phiMax * Math.PI) / 180) : 0;
      const thumbShift = 0.055 * Math.sin(phi);
      if (isTopBottomPinch(thing.kind)) {
        // Pinch at the near edge: `middle_1` sits slightly inside the near edge beneath the pack so fingers press up on `-Y`
        // while `thumb_3` presses squarely down onto the top face (`+Y`, well inside the edge).
        const edgeOff = Math.max(0.014, rHalf - 0.005);
        return [outSideXZ[0] * edgeOff, -hy - 0.006, outSideXZ[1] * edgeOff];
      }
      if (rHalf >= 0.029) {
        // Medium/wide side-held items (glass, whiskey_bottle, beer, peanuts, extinguisher, camera, tonic, clippers):
        let tFwd = Math.min(0.012, Math.max(-0.014, rHalf * 0.25 + thumbShift * 0.25 - 0.016));
        let rOff = rHalf + 0.022;
        if (thing.kind === "extinguisher" || thing.kind === "camera") rOff += 0.010;
        if (thing.kind === "peanut_bowl") tFwd -= 0.006;
        return [
          outSideXZ[0] * rOff + tangXZ[0] * tFwd,
          0,
          outSideXZ[1] * rOff + tangXZ[1] * tFwd,
        ];
      }
      // The remaining narrow side-held items (hairspray, bottle_rocket, flare, quarters).
      const tFwd = Math.min(0.002, Math.max(-0.016, rHalf * 0.25 - 0.015));
      const rOff = rHalf + 0.016;
      return [
        outSideXZ[0] * rOff + tangXZ[0] * tFwd,
        0,
        outSideXZ[1] * rOff + tangXZ[1] * tFwd,
      ];
    };
    const clampHoldY = (rawY: number, centerY: number): number => {
      if (VESSEL_KINDS.has(thing.kind)) {
        const rimY = centerY + thingKind.size[1] * 0.5;
        // Keep palm at mid-height (below rim by >= 20 mm) while clearing the felt on low bowls.
        const minY = thingKind.size[1] <= 0.06 ? TABLE.feltY + 0.018 : TABLE.feltY + 0.028;
        return Math.min(rimY - 0.020, Math.max(rawY, minY));
      }
      if (isTopBottomPinch(thing.kind)) {
        return Math.max(rawY, TABLE.feltY + 0.006);
      }
      const minY = thingKind.size[1] <= 0.04 ? TABLE.feltY + 0.015 : TABLE.feltY + 0.022;
      return Math.max(rawY, minY);
    };
    const downOff = holdOffsetFor(downPose.q);
    const downPalm: Vec3 = [
      way.down[0] + downOff[0],
      clampHoldY(way.down[1] + downOff[1], way.down[1]),
      way.down[2] + downOff[2],
    ];
    const sh = restShoulder[side];
    const distDown = Math.hypot(downPalm[0] - sh[0], downPalm[1] - sh[1], downPalm[2] - sh[2]);
    const downLeanRad = Math.min(
      MAX_SERVE_LEAN_RAD,
      Math.max(0.45, clamp((distDown - (palmReachM - 0.28)) / 0.14, 0, 1)) * MAX_SERVE_LEAN_RAD,
    );

    // Carry sub-phase: hand holds the item cleanly with opposing thumb + finger pads.
    if (tick <= way.downTick) {
      const pose = servePoseAt(things, thing, tick);
      const off = holdOffsetFor(pose.q);
      const target: Vec3 = [
        pose.p[0] + off[0],
        clampHoldY(pose.p[1] + off[1], pose.p[1]),
        pose.p[2] + off[2],
      ];
      const carryProgress = clamp((tick - way.fromTick) / Math.max(1, way.downTick - way.fromTick), 0, 1);
      // Lean smoothly along the carry so the shoulder advances with the hand before reaching `downTick`,
      // keeping the elbow inside 174 deg and angular rate <= 400 deg/s.
      // B3114: the carry's lean starts on what the reach under the table ended on (it started on 0.14 of the
      // set-down's lean: 3.5 degrees after the reach's 6, and the drawn crown stepped 53.8 mm in that tick).
      const startLeanRad = Math.min(downLeanRad, (REACH_END_LEAN_DEG * Math.PI) / 180);
      const leanRad = startLeanRad + (downLeanRad - startLeanRad) * smoothstep01(clamp(carryProgress / 0.70, 0, 1));
      return {
        phase,
        side,
        target,
        overRail: smoothstep01((tick - way.fromTick) / 12),
        armWeight: 1,
        leanRad,
        carrying: true,
        underTable: false,
        grip: {
          family: gripFamily,
          fromAbove,
          thingKind: thing.kind,
          weight: 1,
          thingCenter: pose.p,
          thingQuat: pose.q,
          thingShape: thingKind.shape,
          thingSize: thingKind.size,
          palm: [outSideXZ[0], 0, outSideXZ[1]],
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

    const pushTicks = SERVE_PUSH_TICKS;
    const returnTicks = SERVE_RETURN_TICKS;
    const poseNow = servePoseAt(things, thing, tick);
    if (dt <= pushTicks) {
      const pv = smoothstep01(dt / pushTicks);
      const target = lerp3(downPalm, pushEnd, pv);
      return {
        phase,
        side,
        target,
        // The little finger opens past the lighter as soon as it starts sliding.
        // Ease its clearance in over the first half of the push, still zero at set-down.
        releaseLift: thing.kind === "lighter" ? smoothstep01(2 * dt / pushTicks) : pv,
        overRail: 1,
        armWeight: 1,
        leanRad: downLeanRad,
        carrying: true,
        underTable: false,
        grip: {
          family: gripFamily,
          fromAbove,
          thingKind: thing.kind,
          weight: 1 - 0.15 * pv,
          thingCenter: poseNow.p,
          thingQuat: poseNow.q,
          thingShape: thingKind.shape,
          thingSize: thingKind.size,
          palm: [outSideXZ[0], 0, outSideXZ[1]],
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
      overRail: armWeight,
      leanRad: downLeanRad * (1 - easeRv),
      carrying: rv < 0.35,
      underTable: false,
      grip: releaseW > 1e-4
        ? {
            family: gripFamily,
            fromAbove,
            thingKind: thing.kind,
            weight: releaseW,
            thingCenter: poseNow.p,
            thingQuat: poseNow.q,
            thingShape: thingKind.shape,
            thingSize: thingKind.size,
            palm: [outSideXZ[0], 0, outSideXZ[1]],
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
    // B9776 (the lead): THE HAND GOES ROUND THE RIM, NOT THROUGH IT. The hold went straight from `pOut` (over
    // the rail, outside the table) to `pUnder`, and straight back from `pShove` to `pOut`: the hold itself
    // passed under the slab, his fingers ahead of it did not. MEASURED (tests/scene.sal.floor-clear.test.ts,
    // both tiers): the last bone of his middle finger 42.7 mm in the slab on the way down and on the way back
    // (boombox, extinguisher, clippers, his left hand), the last of his thumb 13.1 mm on the way back (clippers,
    // quarters, his right). Both ways now go by `pDrop`, the reach's own point for it (`servePlanAt`,
    // "reaching_under": outside the table's radius, r 0.738 m, and under the slab): down outside the radius,
    // in under the felt, and out the same way. The shares of the slide, the shove's end and its place, the
    // lean, the weights and the grips are as they were.
    const pDrop: Vec3 = [sgn * 0.43, TABLE.feltY - 0.17, -0.6];
    if (u < 0.5) {
      // B9668: the reach under the table ends with his hand up over the rail (`defaultStart`, where a carried
      // thing starts), and a thing that goes by the floor is made only on the slide's first tick. The shove
      // began under the table at once: MEASURED his wrist 214 to 516 mm in that one tick. His hand now goes
      // from where the reach ended out past the rail, down, and under, and shoves from there: the same shove,
      // ended on the same tick at the same place. The lean goes from the reach's last to the shove's 12
      // degrees (it began at 8: a step of 2 degrees, his other wrist 17 mm).
      const sv = smoothstep01(u / 0.5);
      const [out, under] = FLOOR_WAY_IN;
      const target =
        u < out ? lerp3(defaultStart, pOut, smoothstep01(u / out))
        : u < under ? alongWay([pOut, pDrop, pUnder], smoothstep01((u - out) / (under - out)))
        : lerp3(pUnder, pShove, smoothstep01((u - under) / (0.5 - under)));
      return {
        phase,
        side,
        target,
        armWeight: 1,
        leanRad: ((REACH_END_LEAN_DEG + (12 - REACH_END_LEAN_DEG) * sv) * Math.PI) / 180,
        carrying: false,
        underTable: u >= out,
      };
    }
    if (u < 0.72) {
      const ov = smoothstep01((u - 0.5) / 0.22);
      return {
        phase,
        side,
        target: alongWay([pShove, pDrop, pOut], ov),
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
    // B3114: the reach's last lean (it was 8 degrees for this one tick between the reach's 6 and the carry).
    leanRad: (REACH_END_LEAN_DEG * (1 - smoothstep01(u)) * Math.PI) / 180,
    carrying: false,
    underTable: false,
  };
};

/**
 * B9557: THE WAY OF HIS HOLD AT A SEAM. `t` is the share of the ease's ticks (0..1), `targetY` the plan's target
 * height. Gives how much of the way across (x, z) and how much of the way in height the hold has gone from his
 * performance's place to the plan's target.
 *
 *  - Target over the table's top: both go together, eased (a straight way).
 *  - Target under the table's top: across in the first half, in height in the second, each eased: his hand goes
 *    out past the rail before it goes down, and comes up before it comes in. (A straight way from the felt to a
 *    place under the table goes through the rim.)
 *  - Between the two, over SEAM_UNDER_BAND_M of height about the felt, the two rules are mixed by the height:
 *    no step where a reach's target passes the table's top during an ease.
 */
const SEAM_UNDER_BAND_M = 0.08;
const SEAM_TURN_SHARE = 0.25;
export const seamShares = (t: number, targetY: number): { across: number; height: number } => {
  const x = clamp(t, 0, 1);
  const straight = smoothstep01(x);
  const under = smoothstep01((TABLE.feltY + SEAM_UNDER_BAND_M / 2 - targetY) / SEAM_UNDER_BAND_M);
  return {
    across: straight + (smoothstep01(x / 0.5) - straight) * under,
    height: straight + (smoothstep01((x - 0.5) / 0.5) - straight) * under,
  };
};

/** What of his row the serve's lean is read from (world.men.Sal). */
export interface ServingMan {
  action: string;
  actionSince: number;
  cutOf?: { action: string; since: number } | null;
  /** What he did before the action he does now (written at every start): a "serve" that ended with his hand not yet home is read from it. */
  before?: { action: string; since: number } | null;
  /** The starts before this one, newest first (`befores[0]` is `before`); read only for a kept arm (`serveArmKeptAt`). */
  befores?: readonly { action: string; since: number }[] | null;
}

/**
 * B9809, B9821 (the lead, Dec 16, 2026): the actions of the game that take his body with no date while his hand
 * carries an order ("read a hand", "take a fold": the built body plays no part of its own for either, PLAYED.md).
 * Only these keep his serving arm; every other action that cuts a "serve" lets the arm go as it did.
 */
export const SERVE_KEPT_MUSTS: readonly string[] = ["read a hand", "take a fold"];

/**
 * The ticks a kept arm goes out over once the thing is let go. Longer than a seam's SERVE_ARM_EASE_TICKS: his
 * hand is at the end of its push, out over the table (MEASURED over 16 ticks: his wrist 62.8 and 68.6 mm a tick).
 */
export const SERVE_KEPT_OUT_TICKS = 24;

/** The way of the order `serve` names, on its way or kept after it; null with none or by the floor. */
const handWayOf = (things: readonly Thing[] | undefined, serve: Readonly<ShopServe> | null | undefined): ServeWay | null => {
  const t = servedThingOf(things, serve);
  const way = t && things ? serveWayOf(things, t) ?? keptWayOf(things, t) : null;
  return way && !way.byFloor ? way : null;
};

/** Whether his row may name a kept arm at all: asked before anything of the world is read. */
const mayBeKept = (man: Readonly<ServingMan>): boolean => {
  if (man.action !== "serve" && man.cutOf?.action === "serve") return SERVE_KEPT_MUSTS.includes(man.action);
  if (man.before && SERVE_KEPT_MUSTS.includes(man.before.action)) return true;
  if (man.befores) for (const b of man.befores) if (b && SERVE_KEPT_MUSTS.includes(b.action)) return true;
  return false;
};

/**
 * B9809, B9821: HIS SERVING ARM IS KEPT ON THE THING. A "read a hand" or a "take a fold" that cuts his "serve"
 * while the order is in his hand (the cut's tick from the way's first tick to its come-down, a way by hand) does
 * not take that arm: the thing would go on down its way with no hand on it (MEASURED: his hold 480.5 mm off it
 * at the come-down). The arm and the lean it needs stay the serve's until the thing is let go (the come-down and
 * the hand's push, SERVE_PUSH_TICKS), then go out over SERVE_KEPT_OUT_TICKS. By the way's ticks alone from the
 * cut on, whatever his row names next, so nothing steps where the must ends:
 *  - under the must itself (`cutOf` names his "serve");
 *  - under what follows the must, his "serve" taken up again or any other action (`before`, or `befores` down to
 *    the must with no "serve" newer than it; the start before the must, where the row still has it, is a "serve").
 * The share of the arm that is the serve's on `tick`: 1 whole, less on the way out, 0 where it is not kept.
 * A pure function of his row, the shop's serve, the things and the tick. `serve` is the shop's, or the one made
 * again from the thing's kept numbers (`serveAfterOf`) once the shop has ended it.
 */
export const serveArmKeptAt = (
  man: Readonly<ServingMan>,
  live: Readonly<ShopServe> | null | undefined,
  things: readonly Thing[] | undefined,
  tick: number,
): number => {
  if (!Number.isFinite(tick) || !mayBeKept(man)) return 0;
  const way = handWayOf(things, live ?? serveAfterOf(things, tick));
  return way ? keptShareAt(man, way, tick) : 0;
};
/** `serveArmKeptAt` on the way of the order, already found. */
const keptShareAt = (man: Readonly<ServingMan>, way: ServeWay, tick: number): number => {
  const inCarry = (b: { action: string; since: number } | null | undefined): boolean =>
    !!b && SERVE_KEPT_MUSTS.includes(b.action) && b.since >= way.fromTick && b.since <= way.downTick;
  let kept = false;
  if (man.action !== "serve" && man.cutOf?.action === "serve") kept = inCarry({ action: man.action, since: man.actionSince });
  else {
    const starts = man.befores && man.befores.length > 0 ? man.befores : man.before ? [man.before] : [];
    for (let i = 0; i < starts.length; i++) {
      const b = starts[i];
      if (!b || b.action === "serve") break;
      if (!inCarry(b)) continue;
      const older = starts[i + 1];
      kept = !older || older.action === "serve";
      break;
    }
  }
  if (!kept) return 0;
  const letGo = way.downTick + SERVE_PUSH_TICKS;
  return tick <= letGo ? 1 : 1 - clamp((tick - letGo) / SERVE_KEPT_OUT_TICKS, 0, 1);
};
/** The serve on a tick: the plan his arm follows (null where only his trunk still leans) and the lean, radians. */
export interface ServeLean {
  plan: ServePlan | null;
  leanRad: number;
  /**
   * B9557: on the ticks another action has cut his "serve": the serve's plan with `armIn` going out, for the
   * drawer to lay his serving arm by AFTER that action's own layers (his serving arm leaves the reach over
   * SERVE_ARM_EASE_TICKS and does not step). Absent once the arm is his performance's again. The drawer's own
   * plan stays null on these ticks: the cutting action's line, cash, pay and rise are drawn as without a serve.
   */
  armOut?: ServePlan;
  /**
   * B9633: on the ticks after a "serve" that ENDED (nothing cut it) with its plan still leaning: what is left of
   * that lean, going out over SERVE_LEAN_EASE_TICKS from the tick the next action began. Kept apart from
   * `leanRad`, which stays 0 there: the drawer's other plans (a take-off, the slide back, the roll, the keys)
   * begin only where `leanRad` is 0, and they begin when they did. The drawer lays this lean only where none of
   * them has him, and holds the clear of his standing money off for those ticks as a serve's plan does
   * (MEASURED with the clear on: his right hand lifted 155 mm at once).
   */
  leanOut?: number;
  /**
   * The spare arm. Comes up ready beside the reach, then goes home once the table chooses a side.
   * Always laid before the hand that actually carries the order.
   */
  sideOut?: ServePlan;
}
/**
 * B3114: THE SERVE'S LEAN ON A TICK, with no step in it at the serve's seams. A function of the world and the tick
 * alone, as the plan is: the drawer (./man.ts) and the sum of the drawn head (./headdrawn.ts) both ask it.
 *
 *  - His action is "serve": the plan of the shop's serve, or, once the shop has ended it, of the serve made again
 *    from the thing's kept numbers until his hand is home (`serveAfterOf`). The lean comes in from none over
 *    SERVE_LEAN_EASE_TICKS from the tick his "serve" began (it began at the plan's 6 degrees at once: the drawn
 *    crown stepped 72.5 mm).
 *  - Another action has cut his "serve" (world.men.Sal.cutOf names it): his arms are that action's, and the
 *    plan's lean goes out over SERVE_LEAN_EASE_TICKS from the tick that action began (it went at once: 108.3 mm).
 *    His serving arm goes out with it (`armOut`, B9557).
 *  - Another action has begun on a "serve" that ended with his hand not yet home (world.men.Sal.before names
 *    it; B9557): his serving arm goes out (`armOut`), and what the plan still leans goes out beside it
 *    (`leanOut`, B9633; it went at once: MEASURED 11.95 degrees in one tick, his other wrist 103.66 mm).
 *  - Else null: he does not lean for a serve.
 *
 * `shoulders` is asked only where a plan is made.
 */
export const serveLeanAt = (
  man: Readonly<ServingMan>,
  live: Readonly<ShopServe> | null | undefined,
  things: readonly Thing[] | undefined,
  tick: number,
  c: ShowcaseConfig,
  shoulders: () => Record<ServeSide, Vec3>,
  palmReachM: number,
): ServeLean | null => {
  if (!Number.isFinite(tick)) return null;
  const serving = man.action === "serve";
  const cutOf = serving ? null : man.cutOf?.action === "serve" ? man.cutOf : null;
  // B9557: a "serve" that ended with his hand not yet home and the next action begun on it (`before`; no cut is
  // written then. MEASURED: his call of the ante 27 ticks after the shop ended a serve, his serving wrist went
  // 194 mm in that tick). His arm goes out (`armOut`), and what is left of the lean beside it (`leanOut`, B9633:
  // the drawer holds the clear of his standing money off while it does; with the clear on his other hand lifted
  // 155 mm at once).
  const ended = serving || cutOf ? null : man.before?.action === "serve" ? man.before : null;
  const cut = cutOf ?? ended;
  // B9809, B9821: his serving arm kept on a thing a must has cut in the carry (`serveArmKeptAt`).
  const may = mayBeKept(man);
  if (!serving && !cut && !may) return null;
  const since = Number.isFinite(man.actionSince) ? man.actionSince : tick;
  const out = serving ? 1 : 1 - smoothstep01((tick - since) / SERVE_LEAN_EASE_TICKS);
  if (!(out > 0) && !may) return null;
  const serve = live ?? serveAfterOf(things, tick);
  if (!serve) return null;
  const keptWay = may ? handWayOf(things, serve) : null;
  const kept = keptWay ? keptShareAt(man, keptWay, tick) : 0;
  if (!serving && !(kept > 0) && (!cut || !(out > 0))) return null;
  const plan = servePlanAt(serve, things, tick, c, shoulders(), palmReachM);
  if (!plan) return null;
  // B9557: his hand is free of the thing: in the reach, and in a slide once it has let the thing go over the
  // table. Only there does the arm ease at a seam; with the thing in his hand, or shoved under the table, the
  // plan's hold is whole at once as it always was.
  const free = plan.phase !== "sliding" || (!plan.carrying && !plan.underTable);
  // The plan at a seam: the share of the arm's ease, and what is left of a letting-go by the same eased share.
  const atSeam = (armIn: number): ServePlan => ({ ...plan, armIn, grip: plan.grip ? { ...plan.grip, weight: plan.grip.weight * smoothstep01(armIn) } : undefined });
  if (serving) {
    // B9557: his serving arm comes in from the tick his "serve" began (it was the plan's at once: his wrist
    // stepped 162 mm where the serve began and 256 mm where it was taken up again after his ante). The shop
    // keeps the reach until the arm is whole (src/shop/buying.ts, SERVE_REGRIP_TICKS).
    // B9809: taken up again after a must that kept his arm: the arm and the lean go on from the share they were
    // kept by on the tick it is taken up, and are whole again by the same eases (whole at once where kept whole).
    const keptWas = keptWay ? keptShareAt(man, keptWay, since) : 0;
    const armIn = keptWas > 0 ? keptWas + (1 - keptWas) * clamp((tick - since) / SERVE_ARM_EASE_TICKS, 0, 1) : free ? clamp((tick - since) / SERVE_ARM_EASE_TICKS, 0, 1) : 1;
    const leanWas = smoothstep01(keptWas);
    const leanRad = plan.leanRad * (leanWas + (1 - leanWas) * smoothstep01((tick - since) / SERVE_LEAN_EASE_TICKS));
    const lean: ServeLean = { plan: armIn < 1 ? atSeam(armIn) : plan, leanRad };
    // Both hands are ready on the unassigned tick. The table can now choose either side without
    // a one-tick reach from rest, even for a thing which must ride its hand from its first tick.
    const untilSlide = plan.phase === "reaching_under"
      ? serve.since + Math.round(c.shop.reachUnderSeconds * clockNumbers(c).tickHz) - tick
      : plan.phase === "sliding" ? serve.since - tick : Infinity;
    const ready = Math.min(armIn, 1 - Math.abs(untilSlide) / SERVE_ARM_EASE_TICKS);
    if (ready > 0) {
      const side = plan.side === "L" ? "R" : "L";
      lean.sideOut = {
        phase: plan.phase, side, target: readyHold(serve.item, side), armWeight: 1,
        leanRad, carrying: false, underTable: false, armIn: ready,
      };
      const kind = BOUGHT[serve.item]?.kind;
      if (kind && pinchOver(kind)) {
        const turn = (hand: ServeSide): PalmTurn => ({
          thingKind: kind, thingSize: kindOf(kind).size, fromAbove: true,
          palm: kind === "dart" ? [0, 0, 1] : [hand === "L" ? 1 : -1, 0, 0],
          weight: smoothstep01(ready),
        });
        lean.sideOut.readyPalm = turn(side);
        if (!lean.plan!.grip) lean.plan!.readyPalm = turn(plan.side);
      }
    }
    return lean;
  }
  if (kept > 0) {
    // B9809, B9821: the drawer's plan stays null (the must's line and layers are drawn as without a serve); the
    // arm is laid after them by `armOut`, whole to the letting go, and the lean beside it is the plan's, come in
    // as it was coming (from the tick his "serve" began, where his row still names it), out with the arm.
    const cameIn = cutOf && Number.isFinite(cutOf.since) ? smoothstep01((tick - cutOf.since) / SERVE_LEAN_EASE_TICKS) : 1;
    return { plan: null, leanRad: plan.leanRad * cameIn * smoothstep01(kept), armOut: { ...atSeam(kept), kept } };
  }
  if (!cut) return null;
  const cutSince = Number.isFinite(cut.since) ? cut.since : since;
  const wasIn = smoothstep01((since - cutSince) / SERVE_LEAN_EASE_TICKS);
  // B9557: the arm goes out the way it came in, from as far in as it was on the tick the next action began.
  const armWas = clamp((since - cutSince) / SERVE_ARM_EASE_TICKS, 0, 1);
  const armIn = free ? armWas * (1 - clamp((tick - since) / SERVE_ARM_EASE_TICKS, 0, 1)) : 0;
  const lean: ServeLean = { plan: null, leanRad: cutOf ? plan.leanRad * wasIn * out : 0 };
  if (armIn > 0) lean.armOut = atSeam(armIn);
  // B9633: an ended serve's lean, what the plan still has of it, out by the same ease as a cut one's.
  if (!cutOf && plan.leanRad > 0) lean.leanOut = plan.leanRad * wasIn * out;
  return cutOf || lean.armOut || lean.leanOut ? lean : null;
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
const _keptClavL = new THREE.Quaternion();
const _keptClavR = new THREE.Quaternion();
const _axisX = new THREE.Vector3(1, 0, 0);
const _axisY = new THREE.Vector3(0, 1, 0);
const _axisZ = new THREE.Vector3(0, 0, 1);
const _palmCur = new THREE.Vector3();
const _palmWant = new THREE.Vector3();
const _foreAxis = new THREE.Vector3();
const _cross = new THREE.Vector3();
const _probe = new THREE.Vector3();
const _ptBest = new THREE.Vector3();
const _thumbDir = new THREE.Vector3();
const _fDir = new THREE.Vector3();
const _qCurl = new THREE.Quaternion();
const _qAbd = new THREE.Quaternion();
const _qOpp = new THREE.Quaternion();

type FingerName = "thumb" | "index" | "middle" | "ring" | "little";
const FINGER_NAMES: readonly FingerName[] = ["thumb", "index", "middle", "ring", "little"];

/** 26 unit directions (±1, ±1, ±1) for extracting exact extremal surface vertices in each finger bone's local frame. */
const EXTREMAL_DIRS: readonly [number, number, number][] = (() => {
  const dirs: [number, number, number][] = [];
  for (let x = -1; x <= 1; x++) {
    for (let y = -1; y <= 1; y++) {
      for (let z = -1; z <= 1; z++) {
        if (x === 0 && y === 0 && z === 0) continue;
        const l = Math.hypot(x, y, z);
        dirs.push([x / l, y / l, z / l]);
      }
    }
  }
  return dirs;
})();

interface PackedSkinVerts {
  count: number;
  bx: Float32Array;
  by: Float32Array;
  bz: Float32Array;
  i0: Int32Array;
  i1: Int32Array;
  i2: Int32Array;
  i3: Int32Array;
  w0: Float32Array;
  w1: Float32Array;
  w2: Float32Array;
  w3: Float32Array;
}

const packSkinVerts = (mesh: THREE.SkinnedMesh, indices: Int32Array): PackedSkinVerts => {
  const pos = mesh.geometry.getAttribute("position") as THREE.BufferAttribute;
  const sIdx = mesh.geometry.getAttribute("skinIndex") as THREE.BufferAttribute;
  const sWgt = mesh.geometry.getAttribute("skinWeight") as THREE.BufferAttribute;
  const n = indices.length;
  const bx = new Float32Array(n);
  const by = new Float32Array(n);
  const bz = new Float32Array(n);
  const i0 = new Int32Array(n);
  const i1 = new Int32Array(n);
  const i2 = new Int32Array(n);
  const i3 = new Int32Array(n);
  const w0 = new Float32Array(n);
  const w1 = new Float32Array(n);
  const w2 = new Float32Array(n);
  const w3 = new Float32Array(n);
  const v = new THREE.Vector3();
  const bm = mesh.bindMatrix;
  for (let k = 0; k < n; k++) {
    const vi = indices[k]!;
    v.fromBufferAttribute(pos, vi).applyMatrix4(bm);
    bx[k] = v.x;
    by[k] = v.y;
    bz[k] = v.z;
    i0[k] = Math.round(sIdx.getX(vi)) * 16;
    i1[k] = Math.round(sIdx.getY(vi)) * 16;
    i2[k] = Math.round(sIdx.getZ(vi)) * 16;
    i3[k] = Math.round(sIdx.getW(vi)) * 16;
    w0[k] = sWgt.getX(vi);
    w1[k] = sWgt.getY(vi);
    w2[k] = sWgt.getZ(vi);
    w3[k] = sWgt.getW(vi);
  }
  return { count: n, bx, by, bz, i0, i1, i2, i3, w0, w1, w2, w3 };
};

interface BoneSkinSamples {
  /** Unique `(mesh, vertexIndex)` pairs for extremal vertices weighted to this phalanx bone, plus bone index in skeleton. */
  entries: {
    mesh: THREE.SkinnedMesh;
    pos: THREE.BufferAttribute;
    boneIndex: number;
    indices: Int32Array;
    allIndices: Int32Array;
    padIndices: Int32Array;
    packedExt: PackedSkinVerts;
    packedAll: PackedSkinVerts;
    packedPad: PackedSkinVerts;
  }[];
}

/**
 * Extracts exact extremal skinned-mesh vertex indices (26 directions), full per-bone vertex lists
 * (`allIndices`, weight >= 0.25 for penetration clearance), and dominant-bone distal pad vertices
 * (`padIndices`, dominant bone weight >= 0.35) for every finger phalanx bone and `hand_L/R`.
 */
const extractFingerSkinSamples = (root: THREE.Object3D): Map<string, BoneSkinSamples> => {
  root.updateMatrixWorld(true);
  const byBone = new Map<string, Map<THREE.SkinnedMesh, { ext: Set<number>; all: number[]; pad: number[] }>>();
  const v = new THREE.Vector3();
  const invBone = new Map<string, THREE.Matrix4>();

  root.traverse((o) => {
    if (!(o as THREE.SkinnedMesh).isSkinnedMesh) return;
    const sm = o as THREE.SkinnedMesh;
    const skel = sm.skeleton;
    if (!skel) return;
    const pos = sm.geometry.getAttribute("position") as THREE.BufferAttribute | undefined;
    const sIdx = sm.geometry.getAttribute("skinIndex");
    const sWgt = sm.geometry.getAttribute("skinWeight");
    if (!pos || !sIdx || !sWgt) return;

    const fingerBoneIndices = new Map<number, { name: string; inv: THREE.Matrix4 }>();
    for (let bi = 0; bi < skel.bones.length; bi++) {
      const b = skel.bones[bi]!;
      if (!/^((thumb|index|middle|ring|little)_[123]|hand)_[LR]$/.test(b.name)) continue;
      let inv = invBone.get(b.name);
      if (!inv) {
        inv = b.matrixWorld.clone().invert();
        invBone.set(b.name, inv);
      }
      fingerBoneIndices.set(bi, { name: b.name, inv });
    }
    if (fingerBoneIndices.size === 0) return;

    const accByBone = new Map<string, { bestProj: Float64Array; bestIdx: Int32Array; all: number[]; pad: number[] }>();
    for (let i = 0; i < pos.count; i++) {
      const w0 = sWgt.getX(i), w1 = sWgt.getY(i), w2 = sWgt.getZ(i), w3 = sWgt.getW(i);
      const i0 = Math.round(sIdx.getX(i)), i1 = Math.round(sIdx.getY(i)), i2 = Math.round(sIdx.getZ(i)), i3 = Math.round(sIdx.getW(i));
      // Consider every bone with weight >= 0.25 so joint-crease vertices are included on both adjacent phalanges.
      const pairs: readonly [number, number][] = [[i0, w0], [i1, w1], [i2, w2], [i3, w3]];
      let domBi = -1;
      let domW = 0;
      for (const [bi, w] of pairs) {
        if (w > domW) {
          domW = w;
          domBi = bi;
        }
      }
      for (const [bi, w] of pairs) {
        if (w < 0.25) continue;
        const entry = fingerBoneIndices.get(bi);
        if (!entry) continue;
        v.fromBufferAttribute(pos, i).applyMatrix4(sm.matrixWorld).applyMatrix4(entry.inv);
        let acc = accByBone.get(entry.name);
        if (!acc) {
          const bestProj = new Float64Array(EXTREMAL_DIRS.length);
          bestProj.fill(-Infinity);
          const bestIdx = new Int32Array(EXTREMAL_DIRS.length);
          bestIdx.fill(-1);
          acc = { bestProj, bestIdx, all: [], pad: [] };
          accByBone.set(entry.name, acc);
        }
        acc.all.push(i);
        if (bi === domBi && domW >= 0.35) acc.pad.push(i);
        for (let d = 0; d < EXTREMAL_DIRS.length; d++) {
          const dir = EXTREMAL_DIRS[d]!;
          const p = v.x * dir[0] + v.y * dir[1] + v.z * dir[2];
          if (p > acc.bestProj[d]!) {
            acc.bestProj[d] = p;
            acc.bestIdx[d] = i;
          }
        }
      }
    }

    for (const [bName, acc] of accByBone) {
      let meshMap = byBone.get(bName);
      if (!meshMap) {
        meshMap = new Map();
        byBone.set(bName, meshMap);
      }
      let rec = meshMap.get(sm);
      if (!rec) {
        rec = { ext: new Set(), all: [], pad: [] };
        meshMap.set(sm, rec);
      }
      for (let d = 0; d < acc.bestIdx.length; d++) {
        const vi = acc.bestIdx[d]!;
        if (vi >= 0) rec.ext.add(vi);
      }
      for (let k = 0; k < acc.all.length; k++) rec.all.push(acc.all[k]!);
      for (let k = 0; k < acc.pad.length; k++) rec.pad.push(acc.pad[k]!);
    }
  });

  const out = new Map<string, BoneSkinSamples>();
  for (const [bName, meshMap] of byBone) {
    const entries: BoneSkinSamples["entries"] = [];
    for (const [mesh, rec] of meshMap) {
      if (rec.ext.size === 0) continue;
      const bi = mesh.skeleton.bones.findIndex((b) => b.name === bName);
      if (bi < 0) continue;
      const indices = Int32Array.from(rec.ext);
      const allIndices = Int32Array.from(rec.all);
      const padIndices = Int32Array.from(rec.pad.length > 0 ? rec.pad : rec.all);
      entries.push({
        mesh,
        pos: mesh.geometry.getAttribute("position") as THREE.BufferAttribute,
        boneIndex: bi,
        indices,
        allIndices,
        padIndices,
        packedExt: packSkinVerts(mesh, indices),
        packedAll: packSkinVerts(mesh, allIndices),
        packedPad: packSkinVerts(mesh, padIndices),
      });
    }
    out.set(bName, { entries });
  }
  return out;
};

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
  /** The fingers of the kept hold (`plan.heldAs`, B3714 (2b)); read only while `gripEndSide` names this hand. */
  endQ: THREE.Quaternion[];
  /** Real skinned-mesh extremal vertex samples for each phalanx bone (true 4-bone LBS evaluation). */
  samples: (BoneSkinSamples | null)[];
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
  const boneSamples = extractFingerSkinSamples(root);
  const buildChains = (side: ServeSide): FingerChain[] =>
    FINGER_NAMES.map((name) => {
      const bones = [1, 2, 3].map((j) => root.getObjectByName(`${name}_${j}_${side}`) ?? null);
      const samples = [1, 2, 3].map((j) => boneSamples.get(`${name}_${j}_${side}`) ?? null);
      return {
        name,
        bones,
        restQ: bones.map((b) => (b ? b.quaternion.clone() : new THREE.Quaternion())),
        savedQ: bones.map(() => new THREE.Quaternion()),
        endQ: bones.map(() => new THREE.Quaternion()),
        samples,
      };
    });

  const arms: Record<
    ServeSide,
    {
      clavicle: THREE.Object3D | null;
      clavicleRest: THREE.Quaternion | null;
      upper: THREE.Object3D | null;
      fore: THREE.Object3D | null;
      hand: THREE.Object3D | null;
      hold: THREE.Object3D;
      fingers: THREE.Object3D[];
      chains: FingerChain[];
    }
  > = {
    L: {
      clavicle: root.getObjectByName("shoulder_L") ?? null,
      clavicleRest: root.getObjectByName("shoulder_L")?.quaternion.clone() ?? null,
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
      clavicle: root.getObjectByName("shoulder_R") ?? null,
      clavicleRest: root.getObjectByName("shoulder_R")?.quaternion.clone() ?? null,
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
    // Restore clavicles before measuring rest shoulders so `shoulder_{L|R}` (which has no idle clip track)
    // never carries previous-tick protraction into `servePlanAt`.
    // B9557: and both are given back as they stood: a measure moves nothing of his.
    if (arms.L.clavicle) _keptClavL.copy(arms.L.clavicle.quaternion);
    if (arms.R.clavicle) _keptClavR.copy(arms.R.clavicle.quaternion);
    if (arms.L.clavicle && arms.L.clavicleRest) arms.L.clavicle.quaternion.copy(arms.L.clavicleRest);
    if (arms.R.clavicle && arms.R.clavicleRest) arms.R.clavicle.quaternion.copy(arms.R.clavicleRest);
    root.updateMatrixWorld(true);
    const l = arms.L.upper ? arms.L.upper.getWorldPosition(_sh) : _sh.set(0.33, 1.01, -0.82);
    const L: Vec3 = [l.x, l.y, l.z];
    const r = arms.R.upper ? arms.R.upper.getWorldPosition(_el) : _el.set(-0.33, 1.01, -0.82);
    const R: Vec3 = [r.x, r.y, r.z];
    if (arms.L.clavicle) arms.L.clavicle.quaternion.copy(_keptClavL);
    if (arms.R.clavicle) arms.R.clavicle.quaternion.copy(_keptClavR);
    root.updateMatrixWorld(true);
    return { L, R };
  };

  const applyLean = (leanRad: number): void => {
    const clamped = clamp(leanRad, 0, MAX_LEAN_RAD);
    if (!spine1 || clamped <= 1e-5) return;
    root.updateMatrixWorld(true);
    // Rotate spine_1 forward toward +z around the room's +X axis.
    _dq.setFromAxisAngle(_axisX, clamped);
    applyWorldDelta(spine1, _dq);
    root.updateMatrixWorld(true);
  };

  // Where a refresh of world matrices starts. It is his root, but for the solves of `applyArm` after the
  // wrist guard's stage: there only the serving arm's upper arm, forearm, hand and fingers turn, so the
  // refresh starts at that upper arm. The parents' world matrices are as the last whole refresh left them
  // and the arithmetic below them is the same, so every bone comes out the same to the last bit.
  let refreshFrom: THREE.Object3D = root;
  const refresh = (): void => {
    refreshFrom.updateMatrixWorld(true);
  };

  // A bone's world place and turn read from its world matrix as it stands. Only for reads that stand right
  // after `refresh()` with no bone turned between: there three's getWorldPosition and getWorldQuaternion
  // would first recompute the bone's whole chain of parents, to the same numbers.
  const _freshP = new THREE.Vector3();
  const _freshS = new THREE.Vector3();
  const freshPlace = (o: THREE.Object3D, out: THREE.Vector3): THREE.Vector3 => out.setFromMatrixPosition(o.matrixWorld);
  const freshTurn = (o: THREE.Object3D, out: THREE.Quaternion): THREE.Quaternion => {
    o.matrixWorld.decompose(_freshP, out, _freshS);
    return out;
  };
  /** `applyWorldDelta` for a bone whose world matrix and whose parent's are fresh. */
  const freshWorldDelta = (bone: THREE.Object3D, worldDeltaQ: THREE.Quaternion): void => {
    freshTurn(bone, _wq);
    _wq.premultiply(worldDeltaQ);
    if (bone.parent) {
      freshTurn(bone.parent, _pq);
      bone.quaternion.copy(_pq.invert()).multiply(_wq);
    } else {
      bone.quaternion.copy(_wq);
    }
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
    // Every caller has refreshed and turned no bone since: no refresh here.
    freshPlace(upper, _sh);
    freshPlace(fore, _el);
    freshPlace(hand, _wr);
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
    let baseY = underTable ? -0.55 : 0.04;
    const solveEl = (by: number) => {
      _pole.set(sgn * (0.45 + 0.4 * sp), by + (-0.05 - by) * sp, -0.85 + 0.5 * sp);
      _bend.copy(_pole).addScaledVector(_dir, -_pole.dot(_dir));
      if (_bend.lengthSq() < 1e-6) _bend.set(sgn, 0, 0);
      else _bend.normalize();
      _wantEl
        .copy(_sh)
        .addScaledVector(_dir, L1 * cosA)
        .addScaledVector(_bend, L1 * sinA);
    };
    solveEl(baseY);
    if (!underTable) {
      const rEl = Math.hypot(_wantEl.x, _wantEl.z);
      const railClear = TABLE.feltY + TABLE.railRise + 0.016;
      if (rEl <= TABLE.radius + 0.02 && _wantEl.y < railClear) {
        baseY += 0.22 * smoothstep01((railClear - _wantEl.y) / 0.03);
        solveEl(baseY);
      }
    }

    // 1. Aim upper_arm -> forearm toward _wantEl.
    _curVec.subVectors(_el, _sh).normalize();
    _wantVec.subVectors(_wantEl, _sh).normalize();
    _dq.setFromUnitVectors(_curVec, _wantVec);
    freshWorldDelta(upper, _dq);
    refresh();

    // 2. Aim forearm -> hand toward wristTarget.
    freshPlace(fore, _el);
    freshPlace(hand, _wr);
    _curVec.subVectors(_wr, _el).normalize();
    _wantVec.subVectors(wristTarget, _el);
    if (_wantVec.lengthSq() > 1e-8) {
      _wantVec.normalize();
      _dq.setFromUnitVectors(_curVec, _wantVec);
      freshWorldDelta(fore, _dq);
      refresh();
    }
  };

  const _offsetMat = new THREE.Matrix4();
  const _thumbPref = new THREE.Vector3();
  const allSkinnedMeshes: THREE.SkinnedMesh[] = [];
  root.traverse((o) => {
    if ((o as THREE.SkinnedMesh).isSkinnedMesh) allSkinnedMeshes.push(o as THREE.SkinnedMesh);
  });
  const warmCache = new Map<string, [number, number, number, number, number]>();
  // Pure-function memoization keyed by exact quantized hand pose in the thing's local frame.
  // 100% stateless/deterministic (identical on live night & take cuts) and skips redundant grid
  // searches across rigid carry frames (10-30x speedup).
  const poseMemo = new Map<string, Record<string, [number, number, number, number, number]>>();
  const _memoPos = new THREE.Vector3();
  const _memoQuat = new THREE.Quaternion();
  const _memoThingPos = new THREE.Vector3();
  const _memoThingInv = new THREE.Quaternion();

  /** Updates only the 3 finger bone slots in each SkinnedMesh's `boneMatrices` (microseconds, exact 4-bone LBS). */
  const _mwBindInv = new THREE.Matrix4();

  const syncChainBones = (chain: FingerChain): void => {
    for (let j = 0; j < 3; j++) {
      const b = chain.bones[j];
      if (!b) continue;
      b.updateMatrix();
      if (b.parent) b.matrixWorld.multiplyMatrices(b.parent.matrixWorld, b.matrix);
      else b.matrixWorld.copy(b.matrix);
      const samp = chain.samples[j];
      if (!samp) continue;
      for (let ei = 0; ei < samp.entries.length; ei++) {
        const e = samp.entries[ei]!;
        const skel = e.mesh.skeleton;
        if (!skel.boneMatrices) skel.update();
        if (skel.boneMatrices) {
          _offsetMat.multiplyMatrices(b.matrixWorld, skel.boneInverses[e.boneIndex]!);
          _offsetMat.toArray(skel.boneMatrices, e.boneIndex * 16);
        }
      }
    }
  };

  /**
   * Maximum signed penetration depth (m) across real skinned-mesh extremal vertices
   * of phalanges `fromIdx..toIdx` of `chain`, using true 4-bone LBS (inline pre-packed arrays),
   * optionally returning the deepest world point in `outPt`.
   */
  const fingerDepth = (
    chain: FingerChain,
    fromIdx: number,
    grip: Readonly<ServeGrip>,
    toIdx = 2,
    outPt?: THREE.Vector3,
    useAll = false,
    skipSync = false,
  ): number => {
    if (!skipSync) syncChainBones(chain);
    let worst = -Infinity;
    let bestX = 0, bestY = 0, bestZ = 0;
    const cx = grip.thingCenter[0], cy = grip.thingCenter[1], cz = grip.thingCenter[2];
    const qx = -grip.thingQuat[0], qy = -grip.thingQuat[1], qz = -grip.thingQuat[2], qw = grip.thingQuat[3];
    const isDisc = grip.thingShape === "disc";
    const hx = grip.thingSize[0] * 0.5;
    const hy = grip.thingSize[1] * 0.5;
    const hz = grip.thingSize[2] * 0.5;
    const extents = PHALANX_EXTENTS[chain.name];
    for (let j = fromIdx; j <= toIdx; j++) {
      const b = chain.bones[j];
      if (!b) continue;
      const samp = chain.samples[j];
      if (samp && samp.entries.length > 0) {
        for (let ei = 0; ei < samp.entries.length; ei++) {
          const e = samp.entries[ei]!;
          const pk = useAll ? (fromIdx === 2 && toIdx === 2 ? e.packedPad : e.packedAll) : e.packedExt;
          const bm = e.mesh.skeleton.boneMatrices;
          if (!bm) continue;
          _mwBindInv.multiplyMatrices(e.mesh.matrixWorld, e.mesh.bindMatrixInverse);
          const m = _mwBindInv.elements;
          const m0 = m[0]!, m1 = m[1]!, m2 = m[2]!, m4 = m[4]!, m5 = m[5]!, m6 = m[6]!, m8 = m[8]!, m9 = m[9]!, m10 = m[10]!, m12 = m[12]!, m13 = m[13]!, m14 = m[14]!;
          const n = pk.count;
          const pbx = pk.bx, pby = pk.by, pbz = pk.bz;
          const pi0 = pk.i0, pi1 = pk.i1, pi2 = pk.i2, pi3 = pk.i3;
          const pw0 = pk.w0, pw1 = pk.w1, pw2 = pk.w2, pw3 = pk.w3;
          for (let k = 0; k < n; k++) {
            const vx = pbx[k]!, vy = pby[k]!, vz = pbz[k]!;
            let sx = 0, sy = 0, sz = 0;
            let w = pw0[k]!;
            if (w > 0) {
              const o = pi0[k]!;
              sx += w * (bm[o]! * vx + bm[o + 4]! * vy + bm[o + 8]! * vz + bm[o + 12]!);
              sy += w * (bm[o + 1]! * vx + bm[o + 5]! * vy + bm[o + 9]! * vz + bm[o + 13]!);
              sz += w * (bm[o + 2]! * vx + bm[o + 6]! * vy + bm[o + 10]! * vz + bm[o + 14]!);
            }
            w = pw1[k]!;
            if (w > 0) {
              const o = pi1[k]!;
              sx += w * (bm[o]! * vx + bm[o + 4]! * vy + bm[o + 8]! * vz + bm[o + 12]!);
              sy += w * (bm[o + 1]! * vx + bm[o + 5]! * vy + bm[o + 9]! * vz + bm[o + 13]!);
              sz += w * (bm[o + 2]! * vx + bm[o + 6]! * vy + bm[o + 10]! * vz + bm[o + 14]!);
            }
            w = pw2[k]!;
            if (w > 0) {
              const o = pi2[k]!;
              sx += w * (bm[o]! * vx + bm[o + 4]! * vy + bm[o + 8]! * vz + bm[o + 12]!);
              sy += w * (bm[o + 1]! * vx + bm[o + 5]! * vy + bm[o + 9]! * vz + bm[o + 13]!);
              sz += w * (bm[o + 2]! * vx + bm[o + 6]! * vy + bm[o + 10]! * vz + bm[o + 14]!);
            }
            w = pw3[k]!;
            if (w > 0) {
              const o = pi3[k]!;
              sx += w * (bm[o]! * vx + bm[o + 4]! * vy + bm[o + 8]! * vz + bm[o + 12]!);
              sy += w * (bm[o + 1]! * vx + bm[o + 5]! * vy + bm[o + 9]! * vz + bm[o + 13]!);
              sz += w * (bm[o + 2]! * vx + bm[o + 6]! * vy + bm[o + 10]! * vz + bm[o + 14]!);
            }
            const wx = m0 * sx + m4 * sy + m8 * sz + m12;
            const wy = m1 * sx + m5 * sy + m9 * sz + m13;
            const wz = m2 * sx + m6 * sy + m10 * sz + m14;
            const dx = wx - cx, dy = wy - cy, dz = wz - cz;
            const tx = 2 * (qy * dz - qz * dy);
            const ty = 2 * (qz * dx - qx * dz);
            const tz = 2 * (qx * dy - qy * dx);
            const lx = dx + qw * tx + (qy * tz - qz * ty);
            const ly = dy + qw * ty + (qz * tx - qx * tz);
            const lz = dz + qw * tz + (qx * ty - qy * tx);
            const dyIn = hy - (ly < 0 ? -ly : ly);
            const d = isDisc
              ? Math.min(hx - Math.hypot(lx, lz), dyIn)
              : Math.min(hx - (lx < 0 ? -lx : lx), dyIn, hz - (lz < 0 ? -lz : lz));
            if (d > worst) {
              worst = d;
              bestX = wx; bestY = wy; bestZ = wz;
            }
          }
        }
      } else {
        const ext = extents[j]!;
        const mw = b.matrixWorld;
        const yMid = (ext.y0 + ext.y1) * 0.5;
        for (let yi = 0; yi < 3; yi++) {
          const y = yi === 0 ? ext.y0 : yi === 1 ? yMid : ext.y1;
          for (let k = 0; k < 8; k++) {
            const ang = (k * Math.PI) / 4;
            _probe.set(Math.cos(ang) * ext.rx, y, Math.sin(ang) * ext.rz).applyMatrix4(mw);
            const d = thingSignedDepth(
              [_probe.x, _probe.y, _probe.z],
              grip.thingCenter,
              grip.thingQuat,
              grip.thingShape,
              grip.thingSize,
            );
            if (d > worst) {
              worst = d;
              bestX = _probe.x; bestY = _probe.y; bestZ = _probe.z;
            }
          }
        }
      }
    }
    if (outPt && worst > -Infinity) outPt.set(bestX, bestY, bestZ);
    return worst;
  };

  /** Computes the outward surface normal at the grip contact point (unit vector pointing away from the thing). */
  const gripOutwardNormal = (grip: Readonly<PalmAim>, side: ServeSide, out: THREE.Vector3): THREE.Vector3 => {
    if (pinchUnder(grip)) {
      return out.set(0, -1, 0);
    }
    const px = grip.palm[0];
    const pz = grip.palm[2];
    const hLen = Math.hypot(px, pz);
    if (hLen > 1e-4) return out.set(px / hLen, 0, pz / hLen);
    const sgn = side === "L" ? 1 : -1;
    return out.set(sgn * 0.85, 0, -0.52).normalize();
  };

  const _rotMat = new THREE.Matrix4();
  const _basisX = new THREE.Vector3();
  const _basisY = new THREE.Vector3();
  const _basisZ = new THREE.Vector3();

  /**
   * Aligns forearm axial roll AND sets `hand`'s exact world basis so:
   * - firecrackers: palm `+Z = (0, +1, 0)` (facing up under pack), `+Y = -outSideXZ` (inward under pack).
   * - vessels/wraps/pinches: palm `+Z = -outSideXZ` (strictly horizontal, `|palmN.y| = 0`),
   *   thumb side `-sgn * X = (0, +1, 0)`, `+Y = horizontal tangent (-sgn * outZ, 0, +sgn * outX)`.
   */
  const alignForearmPalm = (
    fore: THREE.Object3D,
    hand: THREE.Object3D,
    grip: Readonly<PalmAim>,
    side: ServeSide,
    weight: number,
  ): void => {
    // Every caller comes from a refresh with no bone turned since (the wrist guard's stage, `solveTwoBone`,
    // this function or `applyGripFingers`, each of which ends on one): no refresh here.
    const sgn = side === "L" ? 1 : -1;
    const gw = clamp(weight, 0, 1);

    // Build exact desired world-space hand orthonormal basis (_basisX, _basisY, _basisZ).
    if (grip.fromAbove) {
      // Palm down, fingers turned in towards the piece across the table plane.
      const n = gripOutwardNormal(grip, side, _palmWant);
      // Keep the wrist behind the longer piece as it lands. At 35 degrees the elbow
      // straightened at 413 degrees/s on the last tick even with a locked grip.
      const turn = (grip.thingKind === "dart" ? 40 : 18) * Math.PI / 180;
      const c = Math.cos(turn), s = Math.sin(turn);
      _basisZ.set(0, -1, 0);
      _basisY.set(-sgn * n.z * c + n.x * s, 0, sgn * n.x * c + n.z * s);
      _basisX.crossVectors(_basisY, _basisZ).normalize();
    } else if (pinchUnder(grip)) {
      const px = grip.palm[0];
      const pz = grip.palm[2];
      const hLen = Math.hypot(px, pz);
      _basisZ.set(0, 1, 0);
      if (hLen > 1e-4) _basisY.set(-px / hLen, 0, -pz / hLen);
      else _basisY.set(-sgn * 0.85, 0, 0.52).normalize();
      _basisX.crossVectors(_basisY, _basisZ).normalize();
    } else {
      gripOutwardNormal(grip, side, _basisZ).negate();
      _basisZ.y = 0;
      if (_basisZ.lengthSq() < 1e-6) _basisZ.set(-sgn, 0, 0);
      else _basisZ.normalize();
      // Rotate (_basisX, _basisY) in-plane around horizontal `_basisZ` (keeping `palmN.y === 0`!) on shorter items
      // (`sy < 0.14 m`) so `thumb_1` (+55 mm above `middle_1` at phi=0) drops to mid-height on the item's side wall
      // and stays well below vessel rims (e.g. 85 mm glass, 50 mm peanut bowl).
      const sy = grip.thingSize[1];
      const rMin = Math.min(grip.thingSize[0], grip.thingSize[2]) * 0.5;
      const phiMax =
        sy <= 0.020 ? 48 : sy <= 0.025 ? 26 : grip.thingKind === "clippers" ? 16 : rMin <= 0.022 && sy <= 0.075 ? 20 : 24;
      const phi = sy < 0.14 ? clamp((0.14 - sy) / 0.09, 0, 1) * ((phiMax * Math.PI) / 180) : 0;
      const cosP = Math.cos(phi);
      const sinP = Math.sin(phi);
      // Base horizontal tangent: `t0 = _basisZ x (0, -sgn, 0) = (sgn * _basisZ.z, 0, -sgn * _basisZ.x)`
      const tx = sgn * _basisZ.z;
      const tz = -sgn * _basisZ.x;
      _basisY.set(tx * cosP, sinP, tz * cosP).normalize();
      _basisX.crossVectors(_basisY, _basisZ).normalize();
    }

    // 1. First roll forearm axially around fore->hand so forearm aligns naturally with `_basisZ`.
    freshPlace(fore, _el);
    freshPlace(hand, _wr);
    _foreAxis.subVectors(_wr, _el);
    if (_foreAxis.lengthSq() > 1e-8) {
      _foreAxis.normalize();
      freshTurn(hand, _wq);
      _palmCur.set(0, 0, 1).applyQuaternion(_wq);
      _palmWant.copy(_basisZ);
      _palmCur.addScaledVector(_foreAxis, -_palmCur.dot(_foreAxis));
      _palmWant.addScaledVector(_foreAxis, -_palmWant.dot(_foreAxis));
      if (_palmCur.lengthSq() > 1e-6 && _palmWant.lengthSq() > 1e-6) {
        _palmCur.normalize();
        _palmWant.normalize();
        const cosA = clamp(_palmCur.dot(_palmWant), -1, 1);
        _cross.crossVectors(_palmCur, _palmWant);
        const sinA = _cross.dot(_foreAxis);
        const roll = Math.atan2(sinA, cosA) * gw;
        if (Math.abs(roll) > 1e-4) {
          _dq.setFromAxisAngle(_foreAxis, roll);
          freshWorldDelta(fore, _dq);
          refresh();
        }
      }
    }

    // 2. Set `hand` world quaternion cleanly to the desired basis (blended by `gw`), eliminating downward palm tilt.
    _rotMat.makeBasis(_basisX, _basisY, _basisZ);
    _dq.setFromRotationMatrix(_rotMat);
    if (hand.parent) {
      freshTurn(hand.parent, _pq);
      _wq.copy(_pq.invert()).multiply(_dq);
    } else {
      _wq.copy(_dq);
    }
    if (gw >= 1 - 1e-4) {
      hand.quaternion.copy(_wq);
    } else {
      hand.quaternion.slerp(_wq, gw);
    }
    refresh();
  };

  /** Sets a phalanx's local rotation from its bind-pose restQ + curl (+X), optional abduction (+Z), and optional opposition (+Y). */
  const setPhalanxPose = (chain: FingerChain, j: number, curlRad: number, abdRad = 0, oppRad = 0): void => {
    const b = chain.bones[j];
    if (!b) return;
    _qCurl.setFromAxisAngle(_axisX, curlRad);
    b.quaternion.copy(chain.restQ[j]!).multiply(_qCurl);
    if (Math.abs(abdRad) > 1e-5) {
      _qAbd.setFromAxisAngle(_axisZ, abdRad);
      b.quaternion.multiply(_qAbd);
    }
    if (Math.abs(oppRad) > 1e-5) {
      _qOpp.setFromAxisAngle(_axisY, oppRad);
      b.quaternion.multiply(_qOpp);
    }
  };

  /**
   * Poses all 5 fingers for a real physical opposing-pad hold (B474 #4):
   * - Thumb pad (`thumb_3`) and required finger pads (>= 2 fingers, or >= 1 for the 5 small kinds) land within
   *   `[-0.4 mm, +0.4 mm]` of the thing's surface (`<= 1.0 mm` gap, `<= 1.0 mm` penetration), on opposite sides
   *   (`> 120 deg` apart).
   * - For `firecrackers`, thumb presses on top (`+Y`) and >= 2 fingers press underneath (`-Y`).
   * - Every phalanx of every finger stays `<= 0.4 mm` inside the thing's solid volume.
   */
  const applyGripFingers = (chains: FingerChain[], grip: Readonly<ServeGrip>, side: ServeSide, enforceClearance: boolean): void => {
    const gw = clamp(grip.weight, 0, 1);
    if (gw <= 1e-4) return;
    const base = GRIP_BASE_CURLS[grip.family];
    const sgn = side === "L" ? 1 : -1;
    const isFirecrackers = pinchUnder(grip);
    const isVessel = VESSEL_KINDS.has(grip.thingKind);
    const vesselRimY = grip.thingCenter[1] + grip.thingSize[1] * 0.5;
    const maxPenM = 0.00065; // +0.65 mm ceiling on exact 4-bone LBS skinned vertices (strictly <= 1.0 mm)
    const minContactM = -0.00065; // -0.65 mm gap ceiling (strictly <= 1.0 mm)

    // Helper: set all 3 phalanges of a chain.
    const setChain = (chain: FingerChain, c0: number, c1: number, c2: number, abd0 = 0, opp0 = 0): void => {
      setPhalanxPose(chain, 0, c0, abd0, opp0);
      setPhalanxPose(chain, 1, c1);
      setPhalanxPose(chain, 2, c2);
    };

    // Helper: per-phalanx penetration guard checking ALL skinned vertices (`useAll = true`)
    // so every vertex of every phalanx `0..2` stays <= `maxPenM`.
    const clearChain = (chain: FingerChain, curls: [number, number, number], abd0: number, opp0: number): void => {
      for (let j = 0; j < 3; j++) {
        if (fingerDepth(chain, j, grip, j, undefined, true) <= maxPenM) continue;
        const minA = chain.name === "thumb" && j === 0 ? -0.6 : j === 0 ? -1.35 : -0.65;
        let lo = minA;
        let hi = curls[j]!;
        setPhalanxPose(chain, j, lo, j === 0 ? abd0 : 0, j === 0 ? opp0 : 0);
        if (fingerDepth(chain, j, grip, j, undefined, true) <= maxPenM) {
          for (let s = 0; s < 8; s++) {
            const mid = (lo + hi) * 0.5;
            setPhalanxPose(chain, j, mid, j === 0 ? abd0 : 0, j === 0 ? opp0 : 0);
            if (fingerDepth(chain, j, grip, j, undefined, true) > maxPenM) hi = mid;
            else lo = mid;
          }
          curls[j] = lo;
          setPhalanxPose(chain, j, curls[j]!, j === 0 ? abd0 : 0, j === 0 ? opp0 : 0);
        } else {
          curls[j] = lo;
          setPhalanxPose(chain, j, lo, j === 0 ? abd0 : 0, j === 0 ? opp0 : 0);
        }
      }
      if (fingerDepth(chain, 0, grip, 2, undefined, true) > maxPenM) {
        let lo = -1.55;
        let hi = curls[0]!;
        setChain(chain, lo, curls[1]!, curls[2]!, abd0, opp0);
        if (fingerDepth(chain, 0, grip, 2, undefined, true) <= maxPenM) {
          for (let s = 0; s < 8; s++) {
            const mid = (lo + hi) * 0.5;
            setChain(chain, mid, curls[1]!, curls[2]!, abd0, opp0);
            if (fingerDepth(chain, 0, grip, 2, undefined, true) > maxPenM) hi = mid;
            else lo = mid;
          }
          curls[0] = lo;
          setChain(chain, curls[0]!, curls[1]!, curls[2]!, abd0, opp0);
        } else {
          curls[0] = -1.55;
          curls[1] = 0;
          curls[2] = 0;
          setChain(chain, curls[0]!, 0, 0, abd0, opp0);
        }
      }
    };

    // Save clip's current finger rotations for smooth blend when releasing (`!enforceClearance`).
    for (const chain of chains) {
      for (let j = 0; j < 3; j++) {
        const b = chain.bones[j];
        if (b) chain.savedQ[j]!.copy(b.quaternion);
      }
    }

    if (!enforceClearance) {
      const toSolvedHold = gripEndSide === side;
      for (const chain of chains) {
        if (toSolvedHold) {
          // B3714 (2b): the blend's end is the take-off's one kept hold (`plan.heldAs`), the pose the fingers
          // have through the whole carry, so the tick he first carries is no step.
          for (let j = 0; j < 3; j++) chain.bones[j]?.quaternion.copy(chain.endQ[j]!);
        } else {
          const [c0, c1, c2] = base[chain.name];
          setChain(chain, c0, c1, c2, 0, 0);
        }
        if (gw < 1 - 1e-4) {
          for (let j = 0; j < 3; j++) {
            const b = chain.bones[j];
            // The receiver must not be an argument: slerpQuaternions copies its first into the receiver before
            // it reads the second, so handed itself it gives back the start at every share under 1.
            if (b) b.quaternion.slerpQuaternions(chain.savedQ[j]!, b.quaternion.clone(), gw);
          }
        }
      }
      refresh();
      return;
    }

    // Pure-function memo lookup keyed by exact quantized hand pose in the thing's local frame.
    let memoKey: string | null = null;
    const handNode = arms[side].hand;
    if (handNode) {
      handNode.getWorldPosition(_memoPos);
      handNode.getWorldQuaternion(_memoQuat);
      _memoThingPos.set(grip.thingCenter[0], grip.thingCenter[1], grip.thingCenter[2]);
      _memoThingInv.set(grip.thingQuat[0], grip.thingQuat[1], grip.thingQuat[2], grip.thingQuat[3]).invert();
      _memoPos.sub(_memoThingPos).applyQuaternion(_memoThingInv);
      _memoQuat.premultiply(_memoThingInv);
      if (_memoQuat.w < 0) _memoQuat.set(-_memoQuat.x, -_memoQuat.y, -_memoQuat.z, -_memoQuat.w);
      memoKey = `${side}:${grip.thingKind}:${Math.round(_memoPos.x * 4000)},${Math.round(_memoPos.y * 4000)},${Math.round(_memoPos.z * 4000)}:${Math.round(_memoQuat.x * 500)},${Math.round(_memoQuat.y * 500)},${Math.round(_memoQuat.z * 500)},${Math.round(_memoQuat.w * 500)}`;
      const hit = poseMemo.get(memoKey);
      if (hit) {
        for (const chain of chains) {
          const p = hit[chain.name];
          if (p) setChain(chain, p[0], p[1], p[2], p[3], p[4]);
        }
        refresh();
        for (let i = 0; i < allSkinnedMeshes.length; i++) allSkinnedMeshes[i]!.skeleton.update();
        const tc = chains.find((c) => c.name === "thumb");
        let hitOk = true;
        if (tc) {
          const td = fingerDepth(tc, 2, grip, 2, _ptBest, true, true);
          if (td < -0.00092 || td > 0.00092 || fingerDepth(tc, 0, grip, 2, undefined, true, true) > 0.00092) {
            hitOk = false;
          } else {
            thingOutwardDir([_ptBest.x, _ptBest.y, _ptBest.z], grip.thingCenter, grip.thingQuat, grip.thingShape, grip.thingSize, _thumbDir);
            const needF = SMALL_PINCH_KINDS.has(grip.thingKind) ? 1 : 2;
            let opp = 0;
            for (const ch of chains) {
              if (ch.name === "thumb") continue;
              if (fingerDepth(ch, 0, grip, 2, undefined, true, true) > 0.00092) { hitOk = false; break; }
              const fd = fingerDepth(ch, 2, grip, 2, _ptBest, true, true);
              if (fd >= -0.00092 && fd <= 0.00092) {
                thingOutwardDir([_ptBest.x, _ptBest.y, _ptBest.z], grip.thingCenter, grip.thingQuat, grip.thingShape, grip.thingSize, _fDir);
                if (_thumbDir.dot(_fDir) < -0.505) opp++;
              }
            }
            if (opp < needF) hitOk = false;
          }
        }
        if (hitOk) return;
      }
    }
    const memoEntry: Record<string, [number, number, number, number, number]> = {};

    // Refresh parent skeleton boneMatrices (hand_L/R) once so `syncChainBones` + `applyBoneTransform` is exact.
    refresh();
    for (let i = 0; i < allSkinnedMeshes.length; i++) {
      allSkinnedMeshes[i]!.skeleton.update();
    }

    // Preferred thumb contact outward direction:
    // - firecrackers: top face (+Y)
    // - vessels/wraps/pinches: near-thumb side (-tangXZ + 0.45 * outSideXZ) so fingers wrap around the far side (> 120 deg).
    if (isFirecrackers) {
      _thumbPref.set(0, 1, 0);
    } else {
      gripOutwardNormal(grip, side, _palmWant);
      const tx = -sgn * _palmWant.z;
      const tz = sgn * _palmWant.x;
      if (grip.thingShape === "box") {
        // On boxes, plant thumb on the `-tangXZ` face so `+tangXZ` fingers oppose at 180 deg (not 90 deg).
        _thumbPref.set(-tx, 0, -tz).normalize();
      } else {
        _thumbPref.set(_palmWant.x * 0.45 - tx * 0.89, 0, _palmWant.z * 0.45 - tz * 0.89).normalize();
      }
    }

    const scoreThumb = (dAll: number, dTip: number, pt: THREE.Vector3, dir: THREE.Vector3): number => {
      let sc = -Math.abs(dTip) * 1000;
      if (dAll > maxPenM) sc -= (dAll - maxPenM) * 6000;
      if (dTip > maxPenM) sc -= (dTip - maxPenM) * 6000;
      if (isVessel) {
        if (pt.y > vesselRimY - 0.006) sc -= (pt.y - (vesselRimY - 0.006)) * 12000;
        if (dir.y > 0.35) sc -= (dir.y - 0.35) * 4000;
      }
      if (isFirecrackers) {
        if (dir.y > 0.55) sc += 2500;
        else sc -= (0.6 - dir.y) * 2500;
      } else {
        // Prefer thumb on the near-thumb (-tangXZ) side so fingers wrap cleanly onto the opposite (+tangXZ/far) side (> 120 deg).
        sc += dir.dot(_thumbPref) * (grip.thingShape === "box" ? 550 : 260);
      }
      return sc;
    };

    // --- 1. Solve THUMB first so we know its exact contact outward direction `_thumbDir` ---
    const thumbChain = chains.find((c) => c.name === "thumb");
    let hasThumbDir = false;
    let thumbClean = false;
    _thumbDir.set(0, 1, 0);
    if (thumbChain) {
      const cacheKey = `${side}:${grip.thingKind}:thumb`;
      const cached = warmCache.get(cacheKey);
      let bestScore = -Infinity;
      let bestParams: [number, number, number, number, number] = cached ? [...cached] : [0.6, 0.4, 0.3, 0, 0];

      const evalThumb = (
        c0: number,
        c1: number,
        c2: number,
        abd0: number,
        opp0: number,
        useAll = false,
        useTipAll = true,
      ): { sc: number; ok: boolean } => {
        setChain(thumbChain, c0, c1, c2, abd0, opp0);
        const dAll = fingerDepth(thumbChain, 0, grip, 2, undefined, useAll, false);
        const dTip = fingerDepth(thumbChain, 2, grip, 2, _ptBest, useTipAll, true);
        thingOutwardDir([_ptBest.x, _ptBest.y, _ptBest.z], grip.thingCenter, grip.thingQuat, grip.thingShape, grip.thingSize, _fDir);
        const sc = scoreThumb(dAll, dTip, _ptBest, _fDir);
        const ok =
          dAll <= maxPenM + 1e-4 &&
          dTip >= -0.00088 &&
          dTip <= maxPenM + 1e-4 &&
          (!isVessel || (_ptBest.y <= vesselRimY - 0.006 && _fDir.y <= 0.35)) &&
          (!isFirecrackers || _fDir.y > 0.55);
        return { sc, ok };
      };

      const refineThumb = (
        init: [number, number, number, number, number],
        useAll = false,
      ): { params: [number, number, number, number, number]; sc: number; ok: boolean } => {
        let [c0, c1, c2, abd0, opp0] = init;
        let cur = evalThumb(c0, c1, c2, abd0, opp0, useAll, useAll);
        const steps = useAll ? [0.12, 0.04, 0.015] : [0.22, 0.08, 0.03, 0.01];
        for (const step of steps) {
          const tipAll = useAll || step <= 0.03;
          if (!useAll && step === 0.03) cur = evalThumb(c0, c1, c2, abd0, opp0, false, true);
          let improved = true;
          for (let pass = 0; pass < 2 && improved; pass++) {
            improved = false;
            const tryC = (nc0: number, nc1: number, nc2: number, nabd: number, nopp: number): boolean => {
              if (nc0 < -0.95 || nc0 > 1.85 || nc1 < -0.5 || nc1 > 1.65 || nc2 < -0.5 || nc2 > 1.65) return false;
              if (Math.abs(nabd) > 1.55 || Math.abs(nopp) > 1.35) return false;
              const r = evalThumb(nc0, nc1, nc2, nabd, nopp, useAll, tipAll);
              if (r.sc > cur.sc + 1e-4) {
                cur = r;
                c0 = nc0; c1 = nc1; c2 = nc2; abd0 = nabd; opp0 = nopp;
                return true;
              }
              return false;
            };
            if (tryC(c0 + step, c1, c2, abd0, opp0) || tryC(c0 - step, c1, c2, abd0, opp0)) improved = true;
            if (tryC(c0, c1 + step, c2, abd0, opp0) || tryC(c0, c1 - step, c2, abd0, opp0)) improved = true;
            if (tryC(c0, c1, c2 + step, abd0, opp0) || tryC(c0, c1, c2 - step, abd0, opp0)) improved = true;
            if (tryC(c0, c1, c2, abd0 + step, opp0) || tryC(c0, c1, c2, abd0 - step, opp0)) improved = true;
            if (tryC(c0, c1, c2, abd0, opp0 + step) || tryC(c0, c1, c2, abd0, opp0 - step)) improved = true;
          }
        }
        return { params: [c0, c1, c2, abd0, opp0], sc: cur.sc, ok: cur.ok };
      };

      // Try warm-start first: if cached pose is already a clean hold on this frame, skip refinement completely.
      let solved: { params: [number, number, number, number, number]; sc: number; ok: boolean } | null = null;
      if (cached) {
        const fast = evalThumb(cached[0], cached[1], cached[2], cached[3], cached[4], false, true);
        solved = fast.ok ? { params: [...cached], sc: fast.sc, ok: true } : refineThumb(bestParams);
      }
      if (!solved || !solved.ok) {
        const abdList = [-sgn * 0.65, 0, sgn * 0.65];
        const curl0List = [-0.2, 0.35, 0.85, 1.3];
        const oppList = [-sgn * 0.45, 0, sgn * 0.45];
        for (const opp0 of oppList) {
          for (const abd0 of abdList) {
            for (const c0 of curl0List) {
              const c1 = clamp(c0 * 0.55 + 0.15, -0.2, 1.15);
              const c2 = clamp(c0 * 0.4 + 0.1, -0.2, 1.0);
              const r = evalThumb(c0, c1, c2, abd0, opp0, false, false);
              if (r.sc > bestScore) {
                bestScore = r.sc;
                bestParams = [c0, c1, c2, abd0, opp0];
              }
            }
          }
        }
        const refined = refineThumb(bestParams);
        if (!solved || refined.sc > solved.sc) solved = refined;
      }

      // If any non-extremal thumb vertex penetrates > maxPenM, refine all 5 thumb DOFs on full vertices
      // so `thumb_3` stays locked on the surface while clearing `thumb_1`/`thumb_2` cleanly.
      setChain(thumbChain, solved.params[0], solved.params[1], solved.params[2], solved.params[3], solved.params[4]);
      if (fingerDepth(thumbChain, 0, grip, 2, undefined, true) > 0.0008) {
        solved = refineThumb(solved.params, true);
      }

      const [c0, c1, c2, abd0, opp0] = solved.params;
      warmCache.set(cacheKey, [c0, c1, c2, abd0, opp0]);
      const curls: [number, number, number] = [c0, c1, c2];
      setChain(thumbChain, c0, c1, c2, abd0, opp0);
      clearChain(thumbChain, curls, abd0, opp0);
      memoEntry[thumbChain.name] = [curls[0], curls[1], curls[2], abd0, opp0];
      const finalThumbTip = fingerDepth(thumbChain, 2, grip, 2, _ptBest, true);
      thumbClean = solved.ok && finalThumbTip >= -0.00095 && finalThumbTip <= 0.00095;
      thingOutwardDir([_ptBest.x, _ptBest.y, _ptBest.z], grip.thingCenter, grip.thingQuat, grip.thingShape, grip.thingSize, _thumbDir);
      hasThumbDir = true;
    }

    // --- 2. Solve FINGERS (`index`, `middle`, `ring`, `little`) on the OPPOSITE side of `_thumbDir` (> 120 deg) ---
    const reqOppFingers = SMALL_PINCH_KINDS.has(grip.thingKind) ? 1 : 2;
    let oppFingersSolved = 0;
    for (const chain of chains) {
      if (chain.name === "thumb") continue;
      if (oppFingersSolved >= reqOppFingers && (!isFirecrackers || chain.name === "little")) {
        const bc = base[chain.name];
        const curls: [number, number, number] = [bc[0] * gw, bc[1] * gw, bc[2] * gw];
        setChain(chain, curls[0], curls[1], curls[2], 0, 0);
        clearChain(chain, curls, 0, 0);
        memoEntry[chain.name] = [curls[0], curls[1], curls[2], 0, 0];
        continue;
      }
      const cacheKey = `${side}:${grip.thingKind}:${chain.name}`;
      const cached = warmCache.get(cacheKey);
      let bestScore = -Infinity;
      let bestParams: [number, number, number, number] = cached ? [cached[0], cached[1], cached[2], cached[3]] : [0.65, 0.9, 0.6, 0];

      const evalFinger = (c0: number, c1: number, c2: number, abd0: number, useTipAll = true): { sc: number; ok: boolean } => {
        setChain(chain, c0, c1, c2, abd0, 0);
        const dAll = fingerDepth(chain, 0, grip, 2, undefined, false, false);
        const dTip = fingerDepth(chain, 2, grip, 2, _ptBest, useTipAll, true);
        thingOutwardDir([_ptBest.x, _ptBest.y, _ptBest.z], grip.thingCenter, grip.thingQuat, grip.thingShape, grip.thingSize, _fDir);
        let sc = -Math.abs(dTip) * 1000;
        if (dAll > maxPenM) sc -= (dAll - maxPenM) * 6000;
        if (dTip > maxPenM) sc -= (dTip - maxPenM) * 6000;
        if (isVessel && _ptBest.y > vesselRimY - 0.004) {
          sc -= (_ptBest.y - (vesselRimY - 0.004)) * 6000;
        }
        let oppOk = true;
        if (hasThumbDir) {
          const dot = _thumbDir.dot(_fDir);
          if (dot < -0.54) sc += 280;
          else {
            sc -= (dot + 0.54) * 550;
            oppOk = false;
          }
        }
        let fcOk = true;
        if (isFirecrackers) {
          if (_fDir.y < -0.55) sc += 250;
          else {
            sc -= (_fDir.y + 0.55) * 550;
            fcOk = false;
          }
        }
        const ok =
          dAll <= maxPenM + 1e-4 &&
          dTip >= -0.00088 &&
          dTip <= maxPenM + 1e-4 &&
          oppOk &&
          fcOk &&
          (!isVessel || _ptBest.y <= vesselRimY - 0.004);
        return { sc, ok };
      };

      const refineFinger = (init: [number, number, number, number]): { params: [number, number, number, number]; sc: number; ok: boolean } => {
        let [c0, c1, c2, abd0] = init;
        let cur = evalFinger(c0, c1, c2, abd0, false);
        const steps = [0.22, 0.08, 0.03, 0.01];
        for (const step of steps) {
          const tipAll = step <= 0.03;
          if (step === 0.03) cur = evalFinger(c0, c1, c2, abd0, true);
          let improved = true;
          for (let pass = 0; pass < 2 && improved; pass++) {
            improved = false;
            const tryC = (nc0: number, nc1: number, nc2: number, nabd: number): boolean => {
              if (nc0 < -0.9 || nc0 > 1.7 || nc1 < -0.3 || nc1 > 1.65 || nc2 < -0.3 || nc2 > 1.5) return false;
              if (Math.abs(nabd) > 0.7) return false;
              const r = evalFinger(nc0, nc1, nc2, nabd, tipAll);
              if (r.sc > cur.sc + 1e-4) {
                cur = r;
                c0 = nc0; c1 = nc1; c2 = nc2; abd0 = nabd;
                return true;
              }
              return false;
            };
            if (tryC(c0 + step, c1, c2, abd0) || tryC(c0 - step, c1, c2, abd0)) improved = true;
            if (tryC(c0, c1 + step, c2, abd0) || tryC(c0, c1 - step, c2, abd0)) improved = true;
            if (tryC(c0, c1, c2 + step, abd0) || tryC(c0, c1, c2 - step, abd0)) improved = true;
            if (tryC(c0, c1, c2, abd0 + step) || tryC(c0, c1, c2, abd0 - step)) improved = true;
          }
        }
        return { params: [c0, c1, c2, abd0], sc: cur.sc, ok: cur.ok };
      };

      let solved: { params: [number, number, number, number]; sc: number; ok: boolean } | null = null;
      if (cached) {
        const fast = evalFinger(bestParams[0], bestParams[1], bestParams[2], bestParams[3], true);
        solved = fast.ok ? { params: [...bestParams], sc: fast.sc, ok: true } : refineFinger(bestParams);
      }
      if (!solved || !solved.ok) {
        const abdList = isFirecrackers ? [-0.25, 0, 0.25] : [-0.4, 0, 0.4];
        const c0List = isFirecrackers ? [-0.35, 0.3, 0.95] : [-0.15, 0.5, 1.15];
        const c12List: readonly [number, number][] = isFirecrackers
          ? [[0.2, 0.15], [0.85, 0.6]]
          : [[0.35, 0.25], [1.05, 0.72]];
        for (const abd0 of abdList) {
          for (const c0 of c0List) {
            for (const [c1, c2] of c12List) {
              const r = evalFinger(c0, c1, c2, abd0, false);
              if (r.sc > bestScore) {
                bestScore = r.sc;
                bestParams = [c0, c1, c2, abd0];
              }
            }
          }
        }
        const refined = refineFinger(bestParams);
        if (!solved || refined.sc > solved.sc) solved = refined;
      }

      const [c0, c1, c2, abd0] = solved.params;
      warmCache.set(cacheKey, [c0, c1, c2, abd0, 0]);
      const curls: [number, number, number] = [c0, c1, c2];
      setChain(chain, c0, c1, c2, abd0, 0);
      clearChain(chain, curls, abd0, 0);
      const finalTip = fingerDepth(chain, 2, grip, 2, _ptBest, true);
      if (solved.ok && finalTip >= -0.00095 && finalTip <= 0.00095) {
        oppFingersSolved++;
      }
      if (finalTip < minContactM - 0.02 && curls[0] < 0) {
        const [b0, b1, b2] = base[chain.name];
        curls[0] = b0;
        curls[1] = b1;
        curls[2] = b2;
        setChain(chain, b0, b1, b2, 0, 0);
        clearChain(chain, curls, 0, 0);
      }
      memoEntry[chain.name] = [curls[0], curls[1], curls[2], abd0, 0];
    }
    if (memoKey && thumbClean && oppFingersSolved >= reqOppFingers) {
      if (poseMemo.size > 4096) poseMemo.clear();
      poseMemo.set(memoKey, memoEntry);
    }
    refresh();
  };

  // B3714 (2b), (2c): a take-off's one hold. Every bone as the rig was built, to solve it in a pose that does
  // not hang on the tick drawn; every bone as the call found it, to put back after.
  const allBones: THREE.Object3D[] = [];
  root.traverse((o) => {
    if ((o as THREE.Bone).isBone) allBones.push(o);
  });
  const builtBone = allBones.map((o) => ({ p: o.position.clone(), q: o.quaternion.clone(), s: o.scale.clone() }));
  const foundBone = allBones.map(() => ({ p: new THREE.Vector3(), q: new THREE.Quaternion(), s: new THREE.Vector3() }));
  interface KeptHold {
    /** Each chain's three joints, in the order of `arms[side].chains`. */
    fingers: THREE.Quaternion[][];
    /** The way the solve moved the hold's target from the plan's (its palm clearance, dip guard and search). */
    moved: THREE.Vector3;
  }
  // A memo of a pure solve: its key holds all the solve reads but the rig, so whichever tick asks first, the
  // same hold comes back and a tick drawn alone is the tick drawn in a run.
  const keptHolds = new Map<string, KeptHold>();
  const _rootP = new THREE.Vector3();
  const _rootQ = new THREE.Quaternion();
  const keptHoldOf = (plan: Readonly<ServePlan>, g: Readonly<ServeGrip>, held: NonNullable<ServePlan["heldAs"]>, afterWristGuard?: () => void): KeptHold => {
    root.updateMatrixWorld(true);
    root.getWorldPosition(_rootP);
    root.getWorldQuaternion(_rootQ);
    // Each number whole, as JavaScript writes it: two plans share a hold only if they are the same to the last bit.
    const n = (v: number): string => String(v);
    const key = [plan.side, g.thingKind, g.family, ...held.target.map(n), ...held.thingCenter.map(n), ...held.thingQuat.map(n), n(held.leanRad), ..._rootP.toArray().map(n), ..._rootQ.toArray().map(n)].join(",");
    const hit = keptHolds.get(key);
    if (hit) return hit;
    for (let i = 0; i < allBones.length; i++) {
      const o = allBones[i]!;
      const f = foundBone[i]!;
      const b = builtBone[i]!;
      f.p.copy(o.position);
      f.q.copy(o.quaternion);
      f.s.copy(o.scale);
      o.position.copy(b.p);
      o.quaternion.copy(b.q);
      o.scale.copy(b.s);
    }
    // The finger solve's own memo may hold poses of a serve earlier in the night; emptied, this solve reads none.
    poseMemo.clear();
    applyLean(held.leanRad);
    solveArm(
      {
        phase: plan.phase,
        side: plan.side,
        target: held.target,
        armWeight: 1,
        leanRad: held.leanRad,
        carrying: true,
        underTable: false,
        grip: {
          ...g,
          thingCenter: held.thingCenter,
          thingQuat: held.thingQuat,
          palm: [held.target[0] - held.thingCenter[0], held.target[1] - held.thingCenter[1], held.target[2] - held.thingCenter[2]],
          weight: 1,
        },
      },
      afterWristGuard,
    );
    const kept: KeptHold = {
      fingers: arms[plan.side].chains.map((chain) => chain.bones.map((b) => (b ? b.quaternion.clone() : new THREE.Quaternion()))),
      moved: new THREE.Vector3(_tgt.x - held.target[0], _tgt.y - held.target[1], _tgt.z - held.target[2]),
    };
    for (let i = 0; i < allBones.length; i++) {
      const o = allBones[i]!;
      const f = foundBone[i]!;
      o.position.copy(f.p);
      o.quaternion.copy(f.q);
      o.scale.copy(f.s);
    }
    root.updateMatrixWorld(true);
    if (keptHolds.size > 64) keptHolds.clear();
    keptHolds.set(key, kept);
    return kept;
  };
  /** The hand whose chains' `endQ` hold the kept hold in this call; null when the plan gives none. */
  let gripEndSide: ServeSide | null = null;
  /** The kept hold's `moved` for this call, by the grip's weight. */
  const _keptMoved = new THREE.Vector3();

  const applyArm = (plan: Readonly<ServePlan>, afterWristGuard?: () => void): void => {
    gripEndSide = null;
    const g = plan.grip;
    if (g && plan.heldAs && clamp(g.weight, 0, 1) > 1e-4 && clamp(plan.armWeight, 0, 1) > 1e-4 && allBones.length > 0) {
      const kept = keptHoldOf(plan, g, plan.heldAs, afterWristGuard);
      const chains = arms[plan.side].chains;
      for (let c = 0; c < chains.length; c++) {
        for (let j = 0; j < 3; j++) chains[c]!.endQ[j]!.copy(kept.fingers[c]![j]!);
      }
      _keptMoved.copy(kept.moved).multiplyScalar(clamp(g.weight, 0, 1));
      gripEndSide = plan.side;
    }
    solveArm(plan, afterWristGuard);
    gripEndSide = null;
  };

  const solveArm = (plan: Readonly<ServePlan>, afterWristGuard?: () => void): void => {
    // Always clear per-tick warm cache and restore the clavicles to rest so `applyArm` is 100% pure and
    // stateless across frames (Test #4 take-cut determinism).
    // The finger chains are NOT set to their bind pose here (B3714 (2)): the drawer (./man.ts) writes the clip's
    // pose to every bone before each call, so they come in as the clip curls them, and they stay so until a
    // grip is given. Set to the bind pose, both hands' fingers sprang open in the first tick of a serve or a
    // take-off (61.7 mm at a fingertip in the hand's frame) and shut again in its last.
    warmCache.clear();
    refreshFrom = root;
    // B9557: only the collarbone of the arm that serves. His other arm is his performance's, collarbone and all
    // (set to rest with it, his other wrist stepped 117 mm on the tick a serve cut his call of the ante). And at
    // a seam (`armIn`) the serving arm's goes to rest by the share the arm is in: none of it at 0.
    const seamT = plan.armIn === undefined ? 1 : clamp(plan.armIn, 0, 1);
    const seam = seamT < 1;
    {
      const a = arms[plan.side];
      if (a.clavicle && a.clavicleRest) {
        if (seam) a.clavicle.quaternion.slerp(a.clavicleRest, smoothstep01(seamT));
        else a.clavicle.quaternion.copy(a.clavicleRest);
      }
    }
    const w = clamp(plan.armWeight, 0, 1);
    if (w <= 1e-4 || seamT <= 0) return;
    const arm = arms[plan.side];
    if (!arm.upper || !arm.fore || !arm.hand) return;

    _savedUpper.copy(arm.upper.quaternion);
    _savedFore.copy(arm.fore.quaternion);
    _savedHand.copy(arm.hand.quaternion);
    root.updateMatrixWorld(true);
    arm.hold.getWorldPosition(_savedHold);

    _tgt.set(plan.target[0], plan.target[1], plan.target[2]);
    // B3714 (2c): with a kept hold the hand stands against the thing as that hold was solved; nothing below
    // moves the target again (no palm clearance, no dip guard, no search), and no finger is solved.
    const kept = gripEndSide === plan.side;
    if (kept) _tgt.add(_keptMoved);
    const gw = plan.grip ? clamp(plan.grip.weight, 0, 1) : 0;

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
    if (seam) {
      // B9557: at a seam the hold is on its way from his performance's place to the target (`seamShares`).
      const sh = seamShares(seamT, _tgt.y);
      _tgt.set(_savedHold.x + (_tgt.x - _savedHold.x) * sh.across, _savedHold.y + (_tgt.y - _savedHold.y) * sh.height, _savedHold.z + (_tgt.z - _savedHold.z) * sh.across);
    }

    // Smooth, stateless scapular protraction on `shoulder_{L|R}` when reaching across the table,
    // advancing `upper_arm` forward (+Z) up to ~80 mm without increasing spine forward lean or locking the elbow.
    if (arm.clavicle && !plan.underTable) {
      arm.upper.getWorldPosition(_sh);
      const reachDist = _sh.distanceTo(_tgt);
      const protractFrac = smoothstep01(clamp((reachDist - 0.37) / 0.17, 0, 1));
      const protractRad = protractFrac * ((27.5 * Math.PI) / 180) * w;
      if (protractRad > 1e-4) {
        const sgn = plan.side === "L" ? 1 : -1;
        _palmWant.set(0, 1, 0);
        _dq.setFromAxisAngle(_palmWant, -sgn * protractRad);
        applyWorldDelta(arm.clavicle, _dq);
        root.updateMatrixWorld(true);
      }
    }

    const sidePush =
      plan.grip &&
      !pinchUnder(plan.grip) &&
      plan.grip.family === "wrap" &&
      plan.grip.thingSize[1] >= 0.075
        ? (plan.grip.thingShape === "disc" ? 0.35 : 0.7) * gw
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
        if (plan.grip && gw > 1e-4 && _wantVec.lengthSq() > 1e-8) {
          const sgn = plan.side === "L" ? 1 : -1;
          if (pinchUnder(plan.grip)) {
            // Aim hand -> middle_1 horizontally inward across the pack/rod so fingers slide underneath (-Y).
            const px = plan.grip.palm[0];
            const pz = plan.grip.palm[2];
            const hLen = Math.hypot(px, pz);
            if (hLen > 1e-4) {
              _palmCur.set(-px / hLen, 0, -pz / hLen);
              _wantVec.normalize().lerp(_palmCur, 0.75 * gw);
            }
          } else {
            // Side-held vessels, wraps, and small pinches: aim hand -> middle_1 horizontally tangent
            // `(-sgn * outZ, 0, +sgn * outX)` so palm faces the side (`|palmN.y| ~ 0`) and fingers wrap the far side.
            gripOutwardNormal(plan.grip, plan.side, _palmWant);
            _palmCur.set(-sgn * _palmWant.z, 0, sgn * _palmWant.x);
            if (_palmCur.lengthSq() > 1e-6) {
              _palmCur.normalize();
              _wantVec.normalize().lerp(_palmCur, 0.7 * gw);
            }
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

    const aUpper = arm.upper;
    const aFore = arm.fore;
    const aHand = arm.hand;
    const solveAtTarget = (tx: number, ty: number, tz: number) => {
      _tgt.set(tx, ty, tz);
      // Stage 2 & 3: lock hand world basis (horizontal palm on vessels/wraps/pinches, palm-up on firecrackers)
      // AND lock `middle_1` onto `_tgt` simultaneously.
      const turn = plan.grip ?? plan.readyPalm;
      if (turn && turn.weight > 1e-4) {
        for (let iter = 0; iter < 6; iter++) {
          alignForearmPalm(aFore, aHand, turn, plan.side, turn.weight);
          freshPlace(aHand, _wr);
          freshPlace(arm.hold, _ho);
          if (iter > 0 && _ho.distanceToSquared(_tgt) < 1e-8) break;
          _wTgt.copy(_tgt).sub(_ho).add(_wr);
          solveTwoBone(aUpper, aFore, aHand, _wTgt, plan.side, plan.underTable, sidePush);
        }
        alignForearmPalm(aFore, aHand, turn, plan.side, turn.weight);

        // Stage 3b: check ALL skinned palm (`hand_L/R`) and `thumb_1` vertices plus MCP knuckles against the solid surface
        // (2 passes so palm/thenar/thumb-base skin clears completely).
        if (plan.grip && plan.carrying && !kept) {
          const checkSamps = [boneSamples.get(`hand_${plan.side}`), boneSamples.get(`thumb_1_${plan.side}`)];
          for (let pass = 0; pass < 2; pass++) {
            refresh();
            for (let i = 0; i < allSkinnedMeshes.length; i++) {
              allSkinnedMeshes[i]!.skeleton.update();
            }
            let worstNeed = 0;
            for (let si = 0; si < checkSamps.length; si++) {
              const samp = checkSamps[si];
              if (!samp) continue;
              for (let ei = 0; ei < samp.entries.length; ei++) {
                const e = samp.entries[ei]!;
                const idx = e.indices;
                const mw = e.mesh.matrixWorld;
                for (let k = 0; k < idx.length; k++) {
                  const vi = idx[k]!;
                  _probe.fromBufferAttribute(e.pos, vi);
                  e.mesh.applyBoneTransform(vi, _probe);
                  _probe.applyMatrix4(mw);
                  const d = thingSignedDepth(
                    [_probe.x, _probe.y, _probe.z],
                    plan.grip.thingCenter,
                    plan.grip.thingQuat,
                    plan.grip.thingShape,
                    plan.grip.thingSize,
                  );
                  if (d + 0.0002 > worstNeed) worstNeed = d + 0.0002;
                }
              }
            }
            for (const chain of arm.chains) {
              const b0 = chain.bones[0];
              if (!b0) continue;
              freshPlace(b0, _wantEl);
              const d = thingSignedDepth(
                [_wantEl.x, _wantEl.y, _wantEl.z],
                plan.grip.thingCenter,
                plan.grip.thingQuat,
                plan.grip.thingShape,
                plan.grip.thingSize,
              );
              const kRad =
                chain.name === "ring" && plan.side === "R"
                  ? 0.026
                  : chain.name === "thumb"
                    ? 0.022
                    : 0.0165;
              if (d + kRad > worstNeed) worstNeed = d + kRad;
            }
            if (worstNeed <= 1e-4) break;
            if (pinchUnder(plan.grip)) {
              _palmWant.set(0, -1, 0);
              _tgt.addScaledVector(_palmWant, Math.min(0.008, worstNeed) * gw);
            } else {
              gripOutwardNormal(plan.grip, plan.side, _palmWant);
              _tgt.addScaledVector(_palmWant, Math.min(0.028, worstNeed) * gw);
            }
            for (let iter = 0; iter < 4; iter++) {
              alignForearmPalm(aFore, aHand, plan.grip, plan.side, plan.grip.weight);
              freshPlace(aHand, _wr);
              freshPlace(arm.hold, _ho);
              if (_ho.distanceToSquared(_tgt) < 1e-8) break;
              _wTgt.copy(_tgt).sub(_ho).add(_wr);
              solveTwoBone(aUpper, aFore, aHand, _wTgt, plan.side, plan.underTable, sidePush);
            }
            alignForearmPalm(aFore, aHand, plan.grip, plan.side, plan.grip.weight);
          }
        }
      }

      // Pose fingers for the real opposing-pad hold, and if any finger bone dips below felt during carry,
      // lift `_tgt.y` slightly (keeping palm horizontal on vessels and rim free).
      if (arm.fingers.length > 0 && plan.carrying && !plan.underTable && !kept) {
        if (plan.grip && plan.grip.weight > 1e-4) {
          applyGripFingers(arm.chains, plan.grip, plan.side, true);
        }
        let worstDip = 0;
        refresh();
        for (const f of arm.fingers) {
          freshPlace(f, _el);
          const r = Math.hypot(_el.x, _el.z);
          const floorY = r <= TABLE.feltRadius ? TABLE.feltY + 0.006 : r <= TABLE.radius ? TABLE.feltY + TABLE.railRise + 0.002 : -Infinity;
          const dip = floorY - _el.y;
          if (dip > worstDip) worstDip = dip;
        }
        if (worstDip > 0 && plan.grip && plan.grip.weight > 1e-4) {
          const maxLift = VESSEL_KINDS.has(plan.grip.thingKind)
            ? Math.max(0, plan.grip.thingCenter[1] + plan.grip.thingSize[1] * 0.5 - 0.016 - _tgt.y)
            : pinchUnder(plan.grip)
              ? 0.004
              : Math.min(0.018, Math.max(0, plan.grip.thingCenter[1] + plan.grip.thingSize[1] * 0.5 - 0.004 - _tgt.y));
          const lift = Math.min(maxLift, worstDip + 0.002);
          if (lift > 1e-4) {
            _tgt.y += lift;
            for (let iter = 0; iter < 4; iter++) {
              alignForearmPalm(aFore, aHand, plan.grip, plan.side, plan.grip.weight);
              freshPlace(aHand, _wr);
              freshPlace(arm.hold, _ho);
              if (_ho.distanceToSquared(_tgt) < 1e-8) break;
              _wTgt.copy(_tgt).sub(_ho).add(_wr);
              solveTwoBone(aUpper, aFore, aHand, _wTgt, plan.side, plan.underTable, sidePush);
            }
            alignForearmPalm(aFore, aHand, plan.grip, plan.side, plan.grip.weight);
            applyGripFingers(arm.chains, plan.grip, plan.side, true);
          }
        }
      } else if (plan.grip && plan.grip.weight > 1e-4) {
        // B3714 (2c): the kept hold is laid on by the grip's weight whether or not he carries.
        applyGripFingers(arm.chains, plan.grip, plan.side, plan.carrying && !kept);
      }
    };

    const evaluateHold = (): { ok: boolean; score: number } => {
      if (!plan.grip) return { ok: true, score: 0 };
      const g = plan.grip;
      const isFc = g.thingKind === "firecrackers";
      const isV = VESSEL_KINDS.has(g.thingKind);
      const rimR = g.thingSize[0] * 0.5;
      const rimTopY = g.thingCenter[1] + g.thingSize[1] * 0.5;
      const needF = SMALL_PINCH_KINDS.has(g.thingKind) ? 1 : 2;
      const thumbChain = arm.chains.find((c) => c.name === "thumb");
      if (!thumbChain) return { ok: true, score: 0 };
      const tDepth = fingerDepth(thumbChain, 2, g, 2, _ptBest, true);
      thingOutwardDir([_ptBest.x, _ptBest.y, _ptBest.z], g.thingCenter, g.thingQuat, g.thingShape, g.thingSize, _thumbDir);
      let worstPen = fingerDepth(thumbChain, 0, g, 2, undefined, false);
      let rimBlocked = false;
      const handSamp = boneSamples.get(`hand_${plan.side}`);
      if (handSamp) {
        for (let ei = 0; ei < handSamp.entries.length; ei++) {
          const e = handSamp.entries[ei]!;
          const idx = e.indices;
          const mw = e.mesh.matrixWorld;
          for (let k = 0; k < idx.length; k++) {
            const vi = idx[k]!;
            _probe.fromBufferAttribute(e.pos, vi);
            e.mesh.applyBoneTransform(vi, _probe);
            _probe.applyMatrix4(mw);
            const d = thingSignedDepth([_probe.x, _probe.y, _probe.z], g.thingCenter, g.thingQuat, g.thingShape, g.thingSize);
            if (d > worstPen) worstPen = d;
          }
        }
      }
      if (isV) {
        for (const ch of arm.chains) {
          for (let j = 0; j < 3; j++) {
            const samp = ch.samples[j];
            if (!samp) continue;
            for (let ei = 0; ei < samp.entries.length; ei++) {
              const e = samp.entries[ei]!;
              const idx = e.allIndices;
              const mw = e.mesh.matrixWorld;
              for (let k = 0; k < idx.length; k++) {
                const vi = idx[k]!;
                _probe.fromBufferAttribute(e.pos, vi);
                e.mesh.applyBoneTransform(vi, _probe);
                _probe.applyMatrix4(mw);
                if (
                  _probe.y > rimTopY - 0.004 &&
                  Math.hypot(_probe.x - g.thingCenter[0], _probe.z - g.thingCenter[2]) < rimR - 0.005
                ) {
                  rimBlocked = true;
                  break;
                }
              }
              if (rimBlocked) break;
            }
            if (rimBlocked) break;
          }
          if (rimBlocked) break;
        }
      }
      let oppF = 0;
      let fcBelow = 0;
      let bestFDist = 1;
      for (const ch of arm.chains) {
        if (ch.name === "thumb") continue;
        const cPen = fingerDepth(ch, 0, g, 2, undefined, false);
        if (cPen > worstPen) worstPen = cPen;
        const fDepth = fingerDepth(ch, 2, g, 2, _ptBest, true);
        if (Math.abs(fDepth) < bestFDist) bestFDist = Math.abs(fDepth);
        if (fDepth >= -0.00088 && fDepth <= 0.00088) {
          thingOutwardDir([_ptBest.x, _ptBest.y, _ptBest.z], g.thingCenter, g.thingQuat, g.thingShape, g.thingSize, _fDir);
          const dot = _thumbDir.x * _fDir.x + _thumbDir.y * _fDir.y + _thumbDir.z * _fDir.z;
          if (dot < -0.505) oppF++;
          if (isFc && _fDir.y < -0.5) fcBelow++;
        }
      }
      const thumbOk = tDepth >= -0.00088 && tDepth <= 0.00088 && (!isFc || _thumbDir.y > 0.5);
      const fingersOk = oppF >= needF && (!isFc || fcBelow >= 2);
      let penOk = worstPen <= 0.00088;
      if (thumbOk && fingersOk && penOk && !rimBlocked) {
        const tFull = fingerDepth(thumbChain, 0, g, 2, undefined, true);
        if (tFull > worstPen) worstPen = tFull;
        for (const ch of arm.chains) {
          if (ch.name === "thumb") continue;
          const cFull = fingerDepth(ch, 0, g, 2, undefined, true);
          if (cFull > worstPen) worstPen = cFull;
        }
        penOk = worstPen <= 0.00088;
      }
      const ok = thumbOk && fingersOk && penOk && !rimBlocked;
      let score = 0;
      score -= Math.abs(tDepth) * 4000;
      score += Math.min(oppF, needF) * 400;
      score -= bestFDist * 1000;
      if (worstPen > 0.00088) score -= (worstPen - 0.00088) * 20000;
      if (rimBlocked) score -= 5000;
      return { ok, score };
    };

    const baseTx = _tgt.x;
    const baseTy = _tgt.y;
    const baseTz = _tgt.z;
    // From here to the end of the solves only this arm turns (the wrist guard's stage above is over).
    // Should the hold not hang under the upper arm, the whole refresh stays.
    let holdUnderArm = false;
    for (let o: THREE.Object3D | null = arm.hold; o; o = o.parent) {
      if (o === aUpper) {
        holdUnderArm = true;
        break;
      }
    }
    refreshFrom = holdUnderArm ? aUpper : root;
    solveAtTarget(baseTx, baseTy, baseTz);

    // Stateless, deterministic micro-shift fallback: ONLY triggers on full-weight carry frames where the initial
    // hold offset didn't satisfy the B474 #4 1.0 mm opposing-pad bar (0 ms cost on items that already pass on try #0).
    if (arm.fingers.length > 0 && w >= 0.99 && plan.carrying && !plan.underTable && !kept && plan.grip && plan.grip.weight >= 0.99) {
      let bestEval = evaluateHold();
      if (!bestEval.ok) {
        let bestX = baseTx;
        let bestY = baseTy;
        let bestZ = baseTz;
        gripOutwardNormal(plan.grip, plan.side, _palmWant);
        const ox = _palmWant.x;
        const oz = _palmWant.z;
        const sgn = plan.side === "L" ? 1 : -1;
        const txDir = -sgn * oz;
        const tzDir = sgn * ox;
        const isVessel = VESSEL_KINDS.has(plan.grip.thingKind);
        // Ordered shifts `[dOut, dTang, dY]` in metres (vessels never shift upward so the rim stays free).
        const shifts: ReadonlyArray<readonly [number, number, number]> = [
          [0, -0.001, 0],
          [0, 0.001, 0],
          [0, 0, isVessel ? -0.001 : 0.001],
          [0, 0, -0.001],
          [0.0015, 0, 0],
          [-0.0015, 0, 0],
          [0, -0.002, 0],
          [0, 0.002, 0],
          [0, 0, isVessel ? -0.002 : 0.002],
          [0, 0, -0.002],
          [0.003, 0, 0],
          [-0.003, 0, 0],
          [0, -0.004, 0],
          [0, 0.004, 0],
          [0, 0, isVessel ? -0.004 : 0.004],
          [0, 0, -0.004],
          [0, -0.006, 0],
          [0, 0.006, 0],
          [0.006, 0, 0],
          [-0.006, 0, 0],
          [0, 0, isVessel ? -0.006 : 0.006],
          [0.010, 0, 0],
          [0.014, 0, 0],
          [0.014, -0.008, 0],
          [0.014, 0.008, 0],
          [-0.010, 0, 0],
          [0, 0, isVessel ? -0.010 : 0.010],
          [0, -0.012, 0],
          [0, 0.012, 0],
          [0, -0.024, 0],
          [0, -0.036, 0],
          [0.008, -0.014, 0],
          [0.008, 0.012, 0],
          [-0.008, -0.014, 0],
          [0.010, -0.028, 0],
          [0.008, -0.016, isVessel ? -0.014 : 0.014],
          [0.014, -0.032, isVessel ? -0.018 : -0.012],
          [0, -0.016, isVessel ? -0.024 : 0.018],
          [0, 0.024, 0],
          [-0.010, 0.014, 0],
          [0, 0, -0.010],
          [0, 0.012, -0.012],
          [0, -0.012, -0.014],
          [0.008, 0.010, -0.014],
          [-0.008, 0.020, -0.008],
          [0, 0.022, -0.014],
        ];
        for (let si = 0; si < shifts.length; si++) {
          const [dOut, dTang, dY] = shifts[si]!;
          const cx = baseTx + ox * dOut + txDir * dTang;
          const cy = baseTy + dY;
          const cz = baseTz + oz * dOut + tzDir * dTang;
          solveAtTarget(cx, cy, cz);
          const ev = evaluateHold();
          if (ev.ok) {
            bestEval = ev;
            bestX = cx;
            bestY = cy;
            bestZ = cz;
            break;
          }
          if (ev.score > bestEval.score) {
            bestEval = ev;
            bestX = cx;
            bestY = cy;
            bestZ = cz;
          }
        }
        if (!bestEval.ok) {
          solveAtTarget(bestX, bestY, bestZ);
        }
      }
    }

    refreshFrom = root;
    // B9557: at a seam the same turn of the three bones from his performance's, over the first SEAM_TURN_SHARE
    // of the ease (MEASURED over the shares 0.25, 0.375, 0.5: the most his wrist went in a tick where the serve
    // was taken up again was 49.09, 55.02, 50.51 mm).
    const wq = seam ? Math.min(w, 0.15 * smoothstep01(seamT / SEAM_TURN_SHARE)) : w;
    if (wq < 0.15) {
      const qBlend = clamp(wq / 0.15, 0, 1);
      arm.upper.quaternion.slerpQuaternions(_savedUpper, arm.upper.quaternion.clone(), qBlend);
      arm.fore.quaternion.slerpQuaternions(_savedFore, arm.fore.quaternion.clone(), qBlend);
      arm.hand.quaternion.slerpQuaternions(_savedHand, arm.hand.quaternion.clone(), qBlend);
      if (afterWristGuard) afterWristGuard();
      root.updateMatrixWorld(true);
    }
  };

  return { measureRestShoulders, applyLean, applyArm, palmReachM };
};
