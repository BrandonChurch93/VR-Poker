# SCRATCH C trial (B3795 (3)): applies on agent/sal2-takeoff-27 (2b803ae4). SCAN=1 leaves the scratch hooks (globalThis.__ZZ) in.
import os,sys
R='/home/user/workspace/vr/src/scenes/sal/built/'
SCAN=os.environ.get('SCAN')=='1'
YAW=os.environ.get('YAW','6'); Y0=os.environ.get('Y0','20')
# ---- takeoff.ts
p=R+'takeoff.ts'; s=open(p).read()
old="const MAX_TAKEOFF_TOUCH_LEAN_RAD = (27 * Math.PI) / 180;\n"
assert old in s
new=old+f"""/**
 * C, A TRIAL (the lead's B3795 (3)): at a take-off's touch his chest turns about his own upright, the reaching
 * shoulder forward, as his lean goes from {Y0} degrees to the touch's bound; {YAW} degrees at the most. It is laid
 * where the face's turn of his shoulders is laid (./man.ts `yawOnTop`) and summed where that is summed
 * (./headdrawn.ts), so his head as drawn and as summed are one. A serve has none.
 */
const TAKE_OFF_TRUNK_YAW_RAD = ({YAW} * Math.PI) / 180;
const TAKE_OFF_TRUNK_YAW_FROM_RAD = ({Y0} * Math.PI) / 180;
/** The turn of his chest about his upright for a take-off's lean, radians; under 0 turns his left shoulder forward. */
export const takeOffTrunkYawRad = (leanRad: number, side: ServeSide): number => {{
  const span = MAX_TAKEOFF_TOUCH_LEAN_RAD - TAKE_OFF_TRUNK_YAW_FROM_RAD;
  if (!(span > 0) || !Number.isFinite(leanRad)) return 0;
  const over = smoothstep01(clamp((leanRad - TAKE_OFF_TRUNK_YAW_FROM_RAD) / span, 0, 1));
  return (side === "L" ? -1 : 1) * TAKE_OFF_TRUNK_YAW_RAD * over;
}};
"""
if SCAN:
    new=new.replace("const span = MAX_TAKEOFF_TOUCH_LEAN_RAD - TAKE_OFF_TRUNK_YAW_FROM_RAD;","const zz = (globalThis as { __ZZ?: { yaw?: number } }).__ZZ;\n  const span = MAX_TAKEOFF_TOUCH_LEAN_RAD - TAKE_OFF_TRUNK_YAW_FROM_RAD;")
    new=new.replace("* TAKE_OFF_TRUNK_YAW_RAD * over;","* (zz?.yaw !== undefined ? (zz.yaw * Math.PI) / 180 : TAKE_OFF_TRUNK_YAW_RAD) * over;")
s=s.replace(old,new)
old="export const takeOffLeanAt = ("
assert old in s
a=s.rindex("/**",0,s.index(old))
side='''/** The side of the hand that takes the thing, as the tracker's snapshot has it (where the thing stood when named). */
export const takeOffSideOf = (takeOff: ShopTakeOff, things: readonly Thing[] | undefined): ServeSide => {
  const live = findThing(things, takeOff.thing);
  const d = live?.data;
  const x = d && d.takeSince === takeOff.since && typeof d.takeX === "number" && Number.isFinite(d.takeX) ? d.takeX : live ? live.p[0] : 0.16;
  return x < 0 ? "R" : "L";
};
'''
s=s[:a]+side+s[a:]
open(p,'w').write(s)
# ---- man.ts
p=R+'man.ts'; s=open(p).read()
old='import { makeTakeOffTracker, type ShopTakeOff } from "./takeoff";'
assert old in s; s=s.replace(old,'import { makeTakeOffTracker, takeOffTrunkYawRad, type ShopTakeOff } from "./takeoff";')
old="    let isTakeOffPlan = false;\n"
assert s.count(old)==1; s=s.replace(old,old+"    // C, a trial (B3795 (3)): the turn of his chest for a take-off's lean, laid with the shoulders' yaw below.\n    let takeYaw = 0;\n")
old="      if (leanRad > 0) serveRig.applyLean(leanRad);\n"
assert s.count(old)==1; s=s.replace(old,"      if (isTakeOffPlan && servePlan) takeYaw = takeOffTrunkYawRad(Math.min(leanRad, MAX_LEAN_RAD), servePlan.side);\n"+old)
old="yawOnTop(chest, face.shoulders.yaw);"
assert s.count(old)==2; s=s.replace(old,"yawOnTop(chest, face.shoulders.yaw + takeYaw);")
old='import { makeServeRig, serveLeanAt, type ServePlan } from "./serve";'
assert old in s; s=s.replace(old,'import { makeServeRig, MAX_LEAN_RAD, serveLeanAt, type ServePlan } from "./serve";')
open(p,'w').write(s)
# ---- headdrawn.ts
p=R+'headdrawn.ts'; s=open(p).read()
old='import { TAKE_OFF_TICKS, takeOffLeanAt, type ShopTakeOff } from "./takeoff";'
assert old in s; s=s.replace(old,'import {\n  TAKE_OFF_TICKS,\n  takeOffLeanAt,\n  takeOffSideOf,\n  takeOffTrunkYawRad,\n  type ShopTakeOff,\n} from "./takeoff";')
old="""export const serveLeanOf = (
  world: HeadDrawnWorld,
  tick: number,
  c: ShowcaseConfig,
  plan: Plan,
  toRoom: (v: Vec3) => Vec3,
  seen?: Readonly<TakeOffSeen> | null,
): number => {"""
assert old in s
new="""export const serveLeanOf = (
  world: HeadDrawnWorld,
  tick: number,
  c: ShowcaseConfig,
  plan: Plan,
  toRoom: (v: Vec3) => Vec3,
  seen?: Readonly<TakeOffSeen> | null,
): number => leanAndYawOf(world, tick, c, plan, toRoom, seen).lean;
const NO_LEAN = { lean: 0, yaw: 0 };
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
): { lean: number; yaw: number } => {"""
s=s.replace(old,new)
old="""  if (man.action !== "serve" && man.cutOf?.action !== "serve" && !takeOff)
    return 0;"""
assert old in s; s=s.replace(old,"""  if (man.action !== "serve" && man.cutOf?.action !== "serve" && !takeOff)
    return NO_LEAN;""")
old="""    if (age >= 0 && age < TAKE_OFF_TICKS.rest)
      leanRad = takeOffLeanAt(
        takeOff,
        things,
        safeTick,
        shoulders(),
        headSteps.palmReachM,
      );
  }
  return Math.max(0, Math.min(MAX_LEAN_RAD, leanRad));
};"""
assert old in s
new="""    if (age >= 0 && age < TAKE_OFF_TICKS.rest) {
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
      };
    }
  }
  return { lean: Math.max(0, Math.min(MAX_LEAN_RAD, leanRad)), yaw: 0 };
};"""
s=s.replace(old,new)
old="  shoulderLook: number;\n  seatTurn: Q;"
assert s.count(old)==1; s=s.replace(old,"  shoulderLook: number;\n  /** The turn of his chest a take-off's lean brings, radians (C, a trial). */\n  takeYaw: number;\n  seatTurn: Q;")
old="  const lean = serveLeanOf(world, tick, c, plan, toRoom, o.takeOffSeen);\n"
assert s.count(old)==1; s=s.replace(old,"  const { lean, yaw: takeYaw } = leanAndYawOf(\n    world,\n    tick,\n    c,\n    plan,\n    toRoom,\n    o.takeOffSeen,\n  );\n")
old="  return { plan, C, N, H, Qh, look, shoulderLook, seatTurn, toRoom, seat };"
assert old in s; s=s.replace(old,"  return {\n    plan,\n    C,\n    N,\n    H,\n    Qh,\n    look,\n    shoulderLook,\n    takeYaw,\n    seatTurn,\n    toRoom,\n    seat,\n  };")
old="  const yaw = qAbout(UP, face.shoulders.yaw * shoulderLook);"
assert s.count(old)==1; s=s.replace(old,"  const yaw = qAbout(\n    UP,\n    face.shoulders.yaw * shoulderLook + laid.takeYaw,\n  );")
open(p,'w').write(s)
print('applied', 'SCAN' if SCAN else 'plain')
