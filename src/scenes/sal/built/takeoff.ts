// SAL'S TAKE-OFF (rulings B930 (2) & B931 (1)): pure 2-bone arm IK + spine lean that runs Sal's serve
// backward over 228 ticks when `world.shop.takeOff = { thing, since }` is set by the shop.
//
// Timeline (all offsets in 60 Hz ticks from `since`):
//   0..48   : reach from rest to the thing (touch at since + 48). Before since + 48 the player's hands
//             may take the thing; if `world.shop.takeOff` flips to null on tick `t < since + 48`, the
//             reach runs backward from where the hand is back to rest, with no step over 60 mm/tick.
//   48..60  : grasp settle on the thing (from since + 48 on the thing is Sal's).
//   60..156 : lift and carry the thing backward along the serve's way to outside the table rail.
//   156..196: drop outside the rail and stow under the table edge (thing is away at since + 196).
//   196..228: return empty hand out from under the rail and back to rest (at rest at since + 228).
import type { Quat, Thing, Vec3 } from "../../../core/world";
import { kindOf } from "../../table/kinds";
import { TABLE } from "../../table/layout";
import { serveStart } from "../../table/bought";
import { serveGripFamily, VESSEL_KINDS, type ServePlan, type ServeSide } from "./serve";

/** Exact tick offsets of Sal's take-off (B931 (1) / B930 (2)). */
export const TAKE_OFF_TICKS = {
  touch: 48,
  lift: 60,
  railOut: 156,
  away: 196,
  rest: 228,
} as const;

/** Shape of `world.shop.takeOff` written by `src/shop/takeoff.ts`. */
export interface ShopTakeOff {
  readonly thing: string;
  readonly since: number;
}

const MAX_TAKEOFF_LEAN_RAD = (25 * Math.PI) / 180;
/**
 * B3765 (i), B3795 (1): the most he leans to reach the thing at the touch. At 25 degrees his arm did not reach
 * the clippers' hold at z +0.16 (22.5 mm short on rough, 28.4 mm on film; MEASURED Dec 8, 2026). It reaches at
 * 28 on rough and at 29 on both tiers, but the shop's bound on how far his head leans (THE LEAN'S BOUND of
 * tests/shop.drawnhead-asks.test.ts, 0.42 m, which does not move) reads 412.7 mm up to 27 degrees, 421.8 mm at
 * 28 and 432.5 mm at 29: 27 is the most that bound lets through. `MAX_LEAN_RAD` of ./serve.ts is the same.
 */
const MAX_TAKEOFF_TOUCH_LEAN_RAD = (27 * Math.PI) / 180;
/**
 * C, A TRIAL (the lead's B3795 (3)): at a take-off's touch his chest turns about his own upright, the reaching
 * shoulder forward, as his lean goes from 20 degrees to the touch's bound; 4 degrees at the most. It is laid
 * where the face's turn of his shoulders is laid (./man.ts `yawOnTop`) and summed where that is summed
 * (./headdrawn.ts), so his head as drawn and as summed are one. A serve has none.
 */
const TAKE_OFF_TRUNK_YAW_RAD = (4 * Math.PI) / 180;
const TAKE_OFF_TRUNK_YAW_FROM_RAD = (20 * Math.PI) / 180;
/** The turn of his chest about his upright for a take-off's lean, radians; under 0 turns his left shoulder forward. */
export const takeOffTrunkYawRad = (leanRad: number, side: ServeSide): number => {
  const span = MAX_TAKEOFF_TOUCH_LEAN_RAD - TAKE_OFF_TRUNK_YAW_FROM_RAD;
  if (!(span > 0) || !Number.isFinite(leanRad)) return 0;
  const over = smoothstep01(clamp((leanRad - TAKE_OFF_TRUNK_YAW_FROM_RAD) / span, 0, 1));
  return (side === "L" ? -1 : 1) * TAKE_OFF_TRUNK_YAW_RAD * over;
};
const SAL_GLASS_XZ: readonly [number, number] = [0.219, -0.38];
const SAL_GLASS_TOP_Y = 0.835;
const SAL_GLASS_CLEAR_R = 0.088;

const clamp = (v: number, lo: number, hi: number): number => (v < lo ? lo : v > hi ? hi : v);
const smoothstep01 = (t: number): number => {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
};
const lerp3 = (a: readonly [number, number, number], b: readonly [number, number, number], t: number): Vec3 => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];

const clearSalGlass = (p: Vec3): Vec3 => {
  const yW = 1 - smoothstep01((p[1] - (SAL_GLASS_TOP_Y + 0.005)) / 0.055);
  if (yW <= 0) return p;
  const dx = p[0] - SAL_GLASS_XZ[0];
  const dz = p[2] - SAL_GLASS_XZ[1];
  const d = Math.hypot(dx, dz);
  if (d >= SAL_GLASS_CLEAR_R) return p;
  const rW = 1 - smoothstep01((d - SAL_GLASS_CLEAR_R * 0.45) / (SAL_GLASS_CLEAR_R * 0.55));
  const liftY = Math.max(p[1], SAL_GLASS_TOP_Y + 0.06);
  return [p[0], p[1] + (liftY - p[1]) * yW * rW, p[2]];
};

/**
 * B9745 (the lead): THE HAND OVER HIS GLASS, not the hold alone. `clearSalGlass` keeps the hold's own target
 * over the glass; the rest of the hand hangs under the hold (the base of the little finger 54 mm, the wrist
 * 35 mm) and went through the glass at the whole arm weight (MEASURED, tests/scene.sal.takeoff-glass.test.ts, a
 * dart in line with the glass: little_1_L 9.9 mm inside at age 17, hand_L 9.8 mm inside at age 150 of the
 * second reach). Within TAKE_GLASS_OVER_R_M of the glass the target stands no lower than the height the rig
 * itself lifts a hold to there at a part weight (./serve.ts: the top and 80 mm, within 148 mm), so the two are
 * one height where the weight becomes whole; outside it the lift is out over TAKE_GLASS_OVER_FADE_M. A thing
 * that itself lies by the glass is still come down to: `share` is none at the touch (the caller's, by how far
 * the target still is from it), so the target is the touch's own on the touch.
 */
const TAKE_GLASS_OVER_Y = SAL_GLASS_TOP_Y + 0.08;
const TAKE_GLASS_OVER_R_M = SAL_GLASS_CLEAR_R + 0.06;
const TAKE_GLASS_OVER_FADE_M = 0.06;
/** How far from the touch the lift over the glass is whole; none at the touch. */
const TAKE_GLASS_OVER_LAND_M = 0.15;
const overSalGlass = (p: Vec3, share: number): Vec3 => {
  if (p[1] >= TAKE_GLASS_OVER_Y || share <= 0) return p;
  const d = Math.hypot(p[0] - SAL_GLASS_XZ[0], p[2] - SAL_GLASS_XZ[1]);
  const rW = (1 - smoothstep01((d - TAKE_GLASS_OVER_R_M) / TAKE_GLASS_OVER_FADE_M)) * share;
  return rW <= 0 ? p : [p[0], p[1] + (TAKE_GLASS_OVER_Y - p[1]) * rW, p[2]];
};

const findThing = (things: readonly Thing[] | undefined, id: string): Thing | null => {
  if (!things) return null;
  for (const t of things) {
    if (t && t.id === id) return t;
  }
  return null;
};

interface TakeOffSnapshot {
  thingId: string;
  since: number;
  kindName: string;
  side: ServeSide;
  restP: Vec3;
  restQ: Quat;
  lastAge: number;
  lastCarryTarget?: Vec3;
  lastCarryLeanRad?: number;
}

interface AbortRewind {
  snapshot: TakeOffSnapshot;
  abortAge: number;
  abortTick: number;
  /**
   * B9711 (the lead): where his holds stood in his performance on the tick of the call. The reach runs back on
   * the way it came: its rest end is this, and not the hold of the action he is in by then. MEASURED in
   * tests/scene.sal.takeoff-draw.test.ts (the draw sent at age 45: called off at 46, "deal the draw" from 48):
   * with the live hold for the rest end the way back took a share of every whole step of his deal (the hold
   * about 55 and 53 mm into ages 64 and 68) and the wrist stepped 60.4 and 134.7 mm there; with this the wrist
   * steps at most 57.8 mm (into age 85) on the whole run back, rough and film. His arm comes to the action he
   * is in over the run back's last 16 ticks, by the reach's own arm weight, as the rig lays it (./serve.ts).
   */
  restHold: Record<ServeSide, Vec3>;
}

/**
 * Computes the hold target for `sal_hold_{L|R}` on a thing at center `p`.
 * Keeps vessels side-held below the rim and all holds cleanly above the felt while over the table;
 * once the thing drops outside/under the rail (`p[1] < TABLE.feltY - 0.01`), follows `p[1]` directly.
 */
const holdTargetFor = (p: readonly [number, number, number], kindName: string, side: ServeSide, liftM = 0): Vec3 => {
  const sgn = side === "L" ? 1 : -1;
  const k = kindOf(kindName);
  const rHalf = k.size[0] * 0.5;
  const rOff = rHalf + (rHalf >= 0.029 ? 0.02 : 0.015);
  const r = Math.hypot(p[0], p[2]);
  const overFeltW = p[1] < TABLE.feltY - 0.05 ? 0 : 1 - smoothstep01((r - (TABLE.radius - 0.04)) / 0.06);
  let y = p[1];
  if (VESSEL_KINDS.has(kindName)) {
    const rimY = p[1] + k.size[1] * 0.5;
    const minY = k.size[1] <= 0.06 ? TABLE.feltY + 0.018 : TABLE.feltY + 0.028;
    const clampedY = Math.min(rimY - 0.02, Math.max(y, minY));
    const freeY = Math.min(rimY - 0.02, y);
    y = freeY + (clampedY - freeY) * overFeltW;
  } else {
    // `liftM` (B3765 (i)): how far over the thing's middle the hold stands for the whole of one take-off.
    const freeY = y + liftM;
    const clampedY = Math.max(freeY, TABLE.feltY + 0.022);
    y = freeY + (clampedY - freeY) * overFeltW;
  }
  return [p[0] + sgn * rOff * 0.85, y, p[2] - rOff * 0.5];
};

/** Ticks after the thing is away over which the last sixth of the grip's weight goes out (B9626; see phase 5). */
const LET_GO_TAIL = 6;

/** Pure take-off `ServePlan` at a given `age` (`0 <= age < 228`) for a captured thing snapshot. */
export const takeOffPlanAtAge = (
  snap: Readonly<TakeOffSnapshot>,
  liveThing: Readonly<Thing> | null,
  age: number,
  restShoulder: Record<ServeSide, Vec3>,
  restHold: Record<ServeSide, Vec3>,
  palmReachM: number,
): ServePlan | null => {
  if (!Number.isFinite(age) || age < 0 || age >= TAKE_OFF_TICKS.rest) return null;
  const side = snap.side;
  const sgn = side === "L" ? 1 : -1;
  const thingKind = kindOf(snap.kindName);
  const gripFamily = serveGripFamily(snap.kindName);

  const pRest = restHold[side];
  const pTouch = holdTargetFor(snap.restP, snap.kindName, side);
  const pLift: Vec3 = [pTouch[0], Math.max(pTouch[1] + 0.075, TABLE.feltY + 0.12), pTouch[2]];
  const rawStart = serveStart(thingKind);
  const pRailStart: Vec3 = [Math.abs(rawStart[0]) * sgn, rawStart[1], rawStart[2]];
  const pOut: Vec3 = [sgn * 0.46, TABLE.feltY + 0.04, -0.62]; // r = 0.772 m > TABLE.radius (0.600 m)
  const pDrop: Vec3 = [sgn * 0.43, TABLE.feltY - 0.17, -0.6]; // outside rail, under rail top
  const pUnder: Vec3 = [sgn * 0.31, TABLE.feltY - 0.19, -0.49]; // cleanly under table edge

  const sh = restShoulder[side];
  const leanForTarget = (pt: Vec3, baseLeanRad: number): number => {
    if (pt[2] <= sh[2]) return baseLeanRad;
    const d = Math.hypot(pt[0] - sh[0], pt[1] - sh[1], pt[2] - sh[2]);
    const need = clamp((d - (palmReachM - 0.14)) / 0.14, 0, 1) * MAX_TAKEOFF_LEAN_RAD;
    // The base may be the touch's lean on its way down (over 25 degrees); what the place needs is as before.
    return Math.min(MAX_TAKEOFF_TOUCH_LEAN_RAD, Math.max(baseLeanRad, need));
  };
  const distTouch = Math.hypot(pTouch[0] - sh[0], pTouch[1] - sh[1], pTouch[2] - sh[2]);
  const reachLeanRad = Math.min(
    MAX_TAKEOFF_TOUCH_LEAN_RAD,
    Math.max(0.35, clamp((distTouch - (palmReachM - 0.28)) / 0.14, 0, 1)) * MAX_TAKEOFF_TOUCH_LEAN_RAD,
  );

  // B3765 (i): the hold stands as far over the thing's middle while he carries it as it stood at the touch.
  // The hold is kept 22 mm over the felt, so over a thing that lies lower (the clippers' middle: 16.5 mm) it
  // stood 5.5 mm over the middle at the touch and level with it once the thing was lifted: the thing rose that
  // far into a hand whose fingers are one hold's (B3714 (2c)). Two bounds, both from B1428 (3)'s row of
  // tests/scene.sal.takeoff.test.ts: at most 9 mm, since that row keeps the hold within 10 mm of the thing's
  // own height (the dice stand 14 mm under the hold at the touch, and so 5 mm of the old rise stay); and none
  // where the touch stands 2.5 mm or less over the middle, since that row holds the bottle rocket's hold on the
  // thing's own height to 0.01 mm at age 156 (its 2.0 mm of rise stay).
  const touchOverM = pTouch[1] - snap.restP[1];
  const liftM = VESSEL_KINDS.has(snap.kindName) || touchOverM <= 0.0025 ? 0 : Math.min(0.009, touchOverM);
  const makeGrip = (center: Vec3, quat: Quat, weight: number): ServePlan["grip"] => {
    const hold = holdTargetFor(center, snap.kindName, side, liftM);
    return {
      family: gripFamily,
      thingKind: snap.kindName,
      thingShape: thingKind.shape,
      thingSize: [thingKind.size[0], thingKind.size[1], thingKind.size[2]],
      thingCenter: center,
      thingQuat: quat,
      palm: [hold[0] - center[0], hold[1] - center[1], hold[2] - center[2]],
      weight,
    };
  };

  // B3714 (2b), (2c): the take-off's one hold; the same on every tick. It is solved with the thing where he
  // has it at the start of the way back over the rail, turned as it lay: a place his arm reaches whole. At the
  // touch the arm may fall short of the hold's target (the clippers at z +0.16: 24 to 26 mm), and a hold solved
  // there is a hold for a hand that is not where it carries.
  const heldCenter: Vec3 = [pRailStart[0] - (pTouch[0] - snap.restP[0]), pRailStart[1] - liftM, pRailStart[2] - (pTouch[2] - snap.restP[2])];
  const heldTarget = holdTargetFor(heldCenter, snap.kindName, side, liftM);
  const heldAs: NonNullable<ServePlan["heldAs"]> = {
    target: heldTarget,
    thingCenter: heldCenter,
    thingQuat: snap.restQ,
    leanRad: leanForTarget(heldTarget, (6 * Math.PI) / 180),
  };

  // 1. Reach from rest to touch (0 <= age < 48).
  if (age < TAKE_OFF_TICKS.touch) {
    const u = smoothstep01(age / TAKE_OFF_TICKS.touch);
    const arcY = 0.06 * Math.sin(Math.PI * u);
    const raw: Vec3 = [
      pRest[0] + (pTouch[0] - pRest[0]) * u,
      pRest[1] + (pTouch[1] - pRest[1]) * u + arcY,
      pRest[2] + (pTouch[2] - pRest[2]) * u,
    ];
    const cleared = overSalGlass(clearSalGlass(raw), smoothstep01(Math.hypot(raw[0] - pTouch[0], raw[1] - pTouch[1], raw[2] - pTouch[2]) / TAKE_GLASS_OVER_LAND_M));
    const clearW = smoothstep01(age / 16);
    const target = lerp3(raw, cleared, clearW);
    const armWeight = smoothstep01(age / 16);
    const gripW = age >= 40 ? smoothstep01((age - 40) / 8) * 0.5 : 0;
    return {
      phase: "sliding",
      side,
      target,
      armWeight,
      leanRad: reachLeanRad * u,
      carrying: false,
      underTable: false,
      ...(gripW > 0 ? { grip: makeGrip(snap.restP, snap.restQ, gripW), heldAs } : {}),
    };
  }

  // 2. Grasp settle on the thing (48 <= age < 60): from since + 48 on the thing is Sal's.
  if (age < TAKE_OFF_TICKS.lift) {
    const u = smoothstep01((age - TAKE_OFF_TICKS.touch) / (TAKE_OFF_TICKS.lift - TAKE_OFF_TICKS.touch));
    return {
      phase: "sliding",
      side,
      target: pTouch,
      armWeight: 1,
      leanRad: reachLeanRad,
      carrying: false,
      underTable: false,
      grip: makeGrip(snap.restP, snap.restQ, 0.5 + 0.5 * u),
      heldAs,
    };
  }

  // 3. Lift & carry backward to outside the table rail (60 <= age < 156).
  if (age < TAKE_OFF_TICKS.railOut) {
    let target: Vec3;
    let thingCenter: Vec3;
    let thingQuat: Quat = snap.restQ;
    const tableMoved =
      liveThing &&
      liveThing.where !== "away" &&
      Math.hypot(liveThing.p[0] - snap.restP[0], liveThing.p[1] - snap.restP[1], liveThing.p[2] - snap.restP[2]) > 0.005;

    if (tableMoved && liveThing) {
      thingCenter = [liveThing.p[0], liveThing.p[1], liveThing.p[2]];
      thingQuat = liveThing.q;
      target = holdTargetFor(thingCenter, snap.kindName, side, liftM);
    } else if (age < 76) {
      const u = smoothstep01((age - 60) / 16);
      target = lerp3(pTouch, pLift, u);
      thingCenter = lerp3(snap.restP, [snap.restP[0], snap.restP[1] + 0.075, snap.restP[2]], u);
    } else if (age < 136) {
      const u = smoothstep01((age - 76) / 60);
      target = clearSalGlass(lerp3(pLift, pRailStart, u));
      thingCenter = [target[0], target[1], target[2]];
    } else {
      const u = smoothstep01((age - 136) / 20);
      target = lerp3(pRailStart, pOut, u);
      thingCenter = [target[0], target[1], target[2]];
    }

    const leanU = smoothstep01((age - 60) / 96);
    const leanRad = leanForTarget(target, reachLeanRad * (1 - leanU) + ((6 * Math.PI) / 180) * leanU);
    return {
      phase: "sliding",
      side,
      target,
      armWeight: 1,
      leanRad,
      carrying: true,
      underTable: false,
      grip: makeGrip(thingCenter, thingQuat, 1),
      heldAs,
    };
  }

  // 4. Drop outside the rail and stow under the table edge (156 <= age < 196; thing away at 196).
  if (age < TAKE_OFF_TICKS.away) {
    let target: Vec3;
    let thingCenter: Vec3;
    let thingQuat: Quat = snap.restQ;
    let leanDeg: number;
    const tableMoved =
      liveThing &&
      liveThing.where !== "away" &&
      Math.hypot(liveThing.p[0] - snap.restP[0], liveThing.p[1] - snap.restP[1], liveThing.p[2] - snap.restP[2]) > 0.005;

    if (age < 176) {
      const u = smoothstep01((age - 156) / 20);
      leanDeg = 6 - 2 * u;
      target = lerp3(pOut, pDrop, u);
    } else {
      const u = smoothstep01((age - 176) / 20);
      leanDeg = 4 + 6 * u;
      target = lerp3(pDrop, pUnder, u);
    }

    if (tableMoved && liveThing) {
      thingCenter = [liveThing.p[0], liveThing.p[1], liveThing.p[2]];
      thingQuat = liveThing.q;
      target = holdTargetFor(thingCenter, snap.kindName, side, liftM);
    } else {
      thingCenter = target;
    }

    const leanRad = leanForTarget(target, (leanDeg * Math.PI) / 180);
    // B3714 (2c): the letting go is six even ticks. Eased at both ends, its middle ticks took 24 hundredths of
    // the fingers' whole way each (23 mm at a fingertip); even, each takes a sixth.
    const gripW = age < 190 ? 1 : 1 - clamp((age - 190) / 6, 0, 1);
    return {
      phase: "reaching_under",
      side,
      target,
      armWeight: 1,
      leanRad,
      carrying: true,
      underTable: age >= 162,
      ...(gripW > 0 ? { grip: makeGrip(thingCenter, thingQuat, gripW), heldAs } : {}),
    };
  }

  // 5. Return empty hand from under the rail back to rest (196 <= age < 228; at rest at 228).
  //
  // B9626 (the lead, Dec 16, 2026), THE HAND'S EXIT. MEASURED in the live night of
  // tests/scene.sal.takeoff-exit.test.ts (seed 1, the take-offs the shop names with no deal begun in them,
  // rough), the taking hand's wrist bone in one tick: 93.4, 91.2 and 82.6 mm into age 196, and 104.3 and
  // 108.6 mm into age 223 (the left hand only). Neither was a step of this plan's target (B528's 60 mm holds
  // on every tick of it); both were what the rig (./serve.ts, not changed) makes of what it is handed:
  //  - 196: the letting go's six even ticks (B3714 (2c)) end on a grip of one sixth, and the rig turns the palm
  //    by the grip's weight once in each of its passes, so a sixth still holds most of the palm's turn: the
  //    last sixth let all of it go in one tick (16, 34, then 83 to 93 mm at ages 194, 195, 196). Here the last
  //    sixth goes out over LET_GO_TAIL more ticks, eased, the fingers on the same kept hold: 14, 15 and 13 mm
  //    into age 196, at most 27 mm from there to 206. The fingers' six even ticks are as they were.
  //  - 223: on the way home the arm's weight goes out (216..228), and under a part weight the rig lifts a hand
  //    whose plan is not `carrying` to 80 mm over glass.Sal's top on the tick its target comes within 148 mm of
  //    the glass: the left hand's hold went up 87 mm in that one tick. The plans of the way home say
  //    `carrying: true` (27 mm into age 223).
  //
  // WHAT `carrying: true` SAYS HERE, AND WHAT IT DOES NOT (the lead's B9643). It is a word to the arm's rig and
  // to nothing else: the rig lays the hand along the forearm's line to its target and does not lift it over
  // the glass. On a take-off's plan it is read in ./serve.ts `solveArm` and nowhere else (./man.ts on one line
  // and `serveLeanAt` read it on plans that are not a take-off's). It does NOT say that he has the thing: from
  // age 196 the hand is empty. Whose the thing is and where it is are the world's to say (`thing.where` is
  // "away" from the tick after 196, the table's own stamp; ../../table/takeoff.ts), and nothing is drawn, heard
  // or decided from this flag. The grip of the tail likewise is the fingers' pose on their way open, its weight
  // under a sixth, not a hold on a thing: with `heldAs` the rig solves no finger against the thing and asks no
  // place of it.
  // MEASURED without the lift (tests/scene.sal.takeoff-exit.test.ts, both tiers): the nearest bone of the hand
  // or its fingers to the solid of glass.Sal on the way home, swept, 43.8 and 40.0 mm, where his own rest after
  // it has 52.6 and 47.5.
  const pFrom: Vec3 = snap.lastCarryTarget ?? pUnder;
  const leanFromRad = snap.lastCarryLeanRad ?? (10 * Math.PI) / 180;
  const pDropOut: Vec3 = [
    sgn * Math.max(Math.abs(pFrom[0]), Math.abs(pDrop[0])),
    Math.min(pFrom[1], pDrop[1]),
    Math.min(pFrom[2], pDrop[2]),
  ];
  const leanDropRad = leanForTarget(pDropOut, (6 * Math.PI) / 180);
  if (age < 206) {
    const u = smoothstep01((age - 196) / 10);
    const target = lerp3(pFrom, pDropOut, u);
    // The grip's last sixth (its weight at age 195), out by the square of what is left of the tail.
    const tailEnd = TAKE_OFF_TICKS.away + LET_GO_TAIL;
    const tailW = age < tailEnd ? ((tailEnd - age) / (LET_GO_TAIL + 1)) ** 2 / 6 : 0;
    // The thing as the world has it (where it went away, from 197 on); the kept hold does not ask where.
    const center: Vec3 = liveThing ? [liveThing.p[0], liveThing.p[1], liveThing.p[2]] : target;
    return {
      phase: "reaching_under",
      side,
      target,
      armWeight: 1,
      leanRad: leanFromRad + (leanDropRad - leanFromRad) * u,
      carrying: true,
      underTable: true,
      ...(tailW > 0 ? { grip: makeGrip(center, liveThing ? liveThing.q : snap.restQ, tailW), heldAs } : {}),
    };
  }
  if (age < 216) {
    const u = smoothstep01((age - 206) / 10);
    return {
      phase: "reaching_under",
      side,
      target: lerp3(pDropOut, pOut, u),
      armWeight: 1,
      leanRad: leanDropRad + (((3 * Math.PI) / 180) - leanDropRad) * u,
      carrying: true,
      underTable: age < 211,
    };
  }
  const u = smoothstep01((age - 216) / (TAKE_OFF_TICKS.rest - 216));
  return {
    phase: "reaching_under",
    side,
    target: lerp3(pOut, pRest, u),
    armWeight: 1 - u,
    leanRad: ((3 * (1 - u)) * Math.PI) / 180,
    carrying: true,
    underTable: false,
  };
};

/**
 * THE LAST CARRY FROM THE WORLD ALONE (B9643): the plan of age 195 asked of the thing where the world has it now.
 * The table leaves a thing that went away where it was on its last tick in the air (age 196), a tick further on
 * its way than age 195 had it, so the hold goes on over the thing for that tick and the way back begins there.
 * As `takeOffLeanAt` below reads it for the sum of his head. Null with no thing in the world (the way back then
 * begins under the table's edge, as it always did without a last carry).
 */
const lastCarryIn = (
  snap: Readonly<TakeOffSnapshot>,
  live: Readonly<Thing> | null,
  restShoulder: Record<ServeSide, Vec3>,
  restHold: Record<ServeSide, Vec3>,
  palmReachM: number,
): { target: Vec3; leanRad: number } | null => {
  if (!live) return null;
  const gone = live.where === "away";
  // A thing that is away is asked as where it was left.
  const seen = gone ? ({ ...live, where: "table" } as Thing) : live;
  // A snapshot first taken of a thing already away, with nothing kept on it of where it stood, has the thing's
  // last place for where it stood: it is asked as a thing the table has moved, which it is.
  const stood = Math.hypot(live.p[0] - snap.restP[0], live.p[1] - snap.restP[1], live.p[2] - snap.restP[2]) <= 0.005;
  const moved: Readonly<TakeOffSnapshot> = { ...snap, restP: [live.p[0], live.p[1] + 1, live.p[2]] };
  const from = gone && stood ? moved : snap;
  const last = takeOffPlanAtAge(from, seen, TAKE_OFF_TICKS.away - 1, restShoulder, restHold, palmReachM);
  return last ? { target: [last.target[0], last.target[1], last.target[2]], leanRad: last.leanRad } : null;
};

export interface TakeOffTracker {
  /** Resolves the active `ServePlan` for `world.shop.takeOff` (or pre-touch abort reverse-reach), or null. */
  planAt(
    takeOff: ShopTakeOff | null | undefined,
    things: readonly Thing[] | undefined,
    tick: number,
    restShoulder: Record<ServeSide, Vec3>,
    restHold: Record<ServeSide, Vec3>,
    palmReachM: number,
  ): ServePlan | null;
  reset(): void;
  /**
   * B3291 (2): true while the tracker holds a take-off or the run back of one called off before the touch. The
   * drawer asks `planAt` on a tick the shop names nothing for as long as this says so: the run back is the
   * tracker's own, and the shop's field is right to be null from the call on.
   */
  held(): boolean;
}

/**
 * Tracks the active take-off snapshot and pre-touch abort rewind (`age < 48` when `world.shop.takeOff`
 * flips to null) so the hand runs the reach curve backward from where it is to rest at <= 60 mm/tick.
 */
export const makeTakeOffTracker = (): TakeOffTracker => {
  let active: TakeOffSnapshot | null = null;
  let rewind: AbortRewind | null = null;

  return {
    reset() {
      active = null;
      rewind = null;
    },
    held() {
      return active !== null || rewind !== null;
    },
    planAt(takeOff, things, tick, restShoulder, restHold, palmReachM) {
      if (!Number.isFinite(tick)) return null;

      if (takeOff && typeof takeOff.thing === "string" && Number.isFinite(takeOff.since)) {
        const age = tick - takeOff.since;
        if (age < 0 || age >= TAKE_OFF_TICKS.rest) {
          active = null;
          rewind = null;
          return null;
        }
        rewind = null;
        const liveThing = findThing(things, takeOff.thing);
        if (!active || active.thingId !== takeOff.thing || active.since !== takeOff.since) {
          // B3753 (3): a tracker that first sees the take-off after the touch (a man joined anew, a take cut, a
          // replay from a tick) reads where the thing stood from what the table keeps on it from the touch on
          // (data.takeX, takeY, takeZ; as `takeOffLeanAt` below), not from where the hand has carried it to.
          const d = liveThing?.data;
          const kept: Vec3 | null =
            d && d.takeSince === takeOff.since && [d.takeX, d.takeY, d.takeZ].every((v) => typeof v === "number" && Number.isFinite(v))
              ? [Number(d.takeX), Number(d.takeY), Number(d.takeZ)]
              : null;
          const restP: Vec3 = kept ?? (liveThing ? [liveThing.p[0], liveThing.p[1], liveThing.p[2]] : [0.16, TABLE.feltY + 0.04, -0.32]);
          const restQ: Quat = liveThing ? [liveThing.q[0], liveThing.q[1], liveThing.q[2], liveThing.q[3]] : [0, 0, 0, 1];
          const kindName = liveThing ? liveThing.kind : "glass";
          const side: ServeSide = restP[0] < 0 ? "R" : "L";
          active = { thingId: takeOff.thing, since: takeOff.since, kindName, side, restP, restQ, lastAge: age };
        } else {
          active.lastAge = age;
        }
        // B9643 (the lead): the way back begins at the last carry, and the last carry is read from the world on
        // every tick of the way back (`lastCarryIn`), not kept from the draw of age 195. Kept, a draw that had
        // not drawn age 195 began the way back elsewhere: MEASURED in tests/scene.sal.takeoff-exit.test.ts, by
        // a direct seek 20 of the 38 ticks from 190 on (ages 196 to 215) were drawn up to 7.3 mm apart from the
        // night's own draw, and drawn every second tick from 190, up to 10 of 19 and 5.5 mm; rough and film
        // alike.
        if (age >= TAKE_OFF_TICKS.away) {
          const last = lastCarryIn(active, liveThing, restShoulder, restHold, palmReachM);
          if (last) {
            active.lastCarryTarget = last.target;
            active.lastCarryLeanRad = last.leanRad;
          } else {
            delete active.lastCarryTarget;
            delete active.lastCarryLeanRad;
          }
        }
        return takeOffPlanAtAge(active, liveThing, age, restShoulder, restHold, palmReachM);
      }

      // `world.shop.takeOff` is null: if we were in the pre-touch reach (age < 48), start reverse-reach rewind!
      if (active && active.lastAge >= 0 && active.lastAge < TAKE_OFF_TICKS.touch) {
        rewind = {
          snapshot: active,
          abortAge: active.lastAge,
          abortTick: tick,
          restHold: { L: [restHold.L[0], restHold.L[1], restHold.L[2]], R: [restHold.R[0], restHold.R[1], restHold.R[2]] },
        };
      }
      active = null;

      if (rewind) {
        const elapsed = tick - rewind.abortTick;
        if (elapsed < 0 || elapsed > rewind.abortAge) {
          rewind = null;
          return null;
        }
        const effectiveAge = rewind.abortAge - elapsed;
        return takeOffPlanAtAge(rewind.snapshot, null, effectiveAge, restShoulder, rewind.restHold, palmReachM);
      }

      return null;
    },
  };
};

/** The side of the hand that takes the thing, as the tracker's snapshot has it (where the thing stood when named). */
export const takeOffSideOf = (takeOff: ShopTakeOff, things: readonly Thing[] | undefined): ServeSide => {
  const live = findThing(things, takeOff.thing);
  const d = live?.data;
  const x = d && d.takeSince === takeOff.since && typeof d.takeX === "number" && Number.isFinite(d.takeX) ? d.takeX : live ? live.p[0] : 0.16;
  return x < 0 ? "R" : "L";
};
/**
 * B3174 (3): THE TAKE-OFF'S LEAN FROM THE WORLD ALONE, for the sum of where his head is drawn
 * (./headdrawn.ts), which holds no tracker. What the tracker keeps from draw to draw is found again in the world:
 *   - where the thing stood (`restP`): the thing's own place while it lies there (it does not move before
 *     since + 60), and from the touch on what the table keeps on it (data.takeX, takeY, takeZ; table/takeoff.ts);
 *   - the last carry (`lastCarryTarget`, `lastCarryLeanRad`, read on the way back from since + 196): the plan of
 *     age 195 asked of the thing where it now is. The table leaves the thing where it was when it went away, a
 *     tick further on its way than the drawer saw it on age 195 (MEASURED in tests/scene.sal.head-takeoff.test.ts
 *     with the rest: the row's number holds it).
 * NOT here: the reach run backward after a take-off called off before the touch (the tracker's `rewind`): once
 * world.shop.takeOff is null the world does not say that there was one, nor when it began.
 * Radians; 0 where the drawer's tracker gives no plan.
 */
export const takeOffLeanAt = (
  takeOff: ShopTakeOff | null | undefined,
  things: readonly Thing[] | undefined,
  tick: number,
  restShoulder: Record<ServeSide, Vec3>,
  palmReachM: number,
): number => {
  if (!takeOff || typeof takeOff.thing !== "string" || !Number.isFinite(takeOff.since) || !Number.isFinite(tick)) return 0;
  const age = tick - takeOff.since;
  if (age < 0 || age >= TAKE_OFF_TICKS.rest) return 0;
  const live = findThing(things, takeOff.thing);
  const d = live?.data;
  const kept: Vec3 | null =
    d && d.takeSince === takeOff.since && [d.takeX, d.takeY, d.takeZ].every((v) => typeof v === "number" && Number.isFinite(v))
      ? [Number(d.takeX), Number(d.takeY), Number(d.takeZ)]
      : null;
  const gone = live !== null && live.where === "away";
  const restP: Vec3 = kept ?? (live ? [live.p[0], live.p[1], live.p[2]] : [0.16, TABLE.feltY + 0.04, -0.32]);
  const restQ: Quat = live ? [live.q[0], live.q[1], live.q[2], live.q[3]] : [0, 0, 0, 1];
  const snap: TakeOffSnapshot = {
    thingId: takeOff.thing,
    since: takeOff.since,
    kindName: live ? live.kind : "glass",
    side: restP[0] < 0 ? "R" : "L",
    restP,
    restQ,
    lastAge: age,
  };
  // The hand's rest is asked for by the plan's targets alone, not by its lean.
  const restHold = restShoulder;
  if (age >= TAKE_OFF_TICKS.away && live) {
    // The way back: from the last carry, which the drawer kept of age 195 with the thing in his hand. A thing
    // that is away is asked as where it was left; where it stood is no longer kept, and is not asked for here.
    const seen = gone ? ({ ...live, where: "table" } as Thing) : live;
    const from: TakeOffSnapshot = gone && !kept ? { ...snap, restP: [live.p[0], live.p[1] + 1, live.p[2]] } : snap;
    const last = takeOffPlanAtAge(from, seen, TAKE_OFF_TICKS.away - 1, restShoulder, restHold, palmReachM);
    if (last) {
      snap.lastCarryTarget = [last.target[0], last.target[1], last.target[2]];
      snap.lastCarryLeanRad = last.leanRad;
    }
  }
  const plan = takeOffPlanAtAge(snap, live, age, restShoulder, restHold, palmReachM);
  return plan ? plan.leanRad : 0;
};
