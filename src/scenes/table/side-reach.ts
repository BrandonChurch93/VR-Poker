import type { ManState, Thing, ThingsSlice, Vec3 } from "../../core/world";
import { add, qAxis, rot, sub } from "../../hands/math";
import { SEATS, TABLE } from "./layout";

// Clear strip between Vince's right side and the crate. Even the corners
// of a turned ten miss both posts. Leave room for the whole release arc.
const hip: Vec3 = [SEATS.Vince.at[0], .505, SEATS.Vince.at[1]];
export const sideThrow: Vec3 = [hip[0] + .13, TABLE.feltY + .1, hip[2] + .345];
const approach = 42, recovery = 22;
const ease = (x: number) => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
export function sideFree(s: ManState | undefined, tick: number) {
  return s?.action === "idle" && !s.lineId && !(s.faceLineUntil && s.faceLineUntil > tick) &&
    (s.busyUntil == null || s.busyUntil <= tick) && !s.inbox?.some(r => r.action) &&
    !s.carried?.some(c => c.hand === "R") && !s.queue?.length && !s.awaits?.length &&
    !s.catchMotion && !s.counter && !s.handback && !s.homing && !s.replacingPick &&
    !s.replies?.waiting.length && (!s.gesture || s.gesture.done);
}

const inStrip = ([x, y, z]: Vec3) =>
  Math.abs(x - hip[0]) <= .15 && z >= .34 && z <= .5 && Math.abs(y - .003) <= .0001;

// During a short skid the drawn reach already follows t.p. Bound the entire
// excursion from the reserved point, not each step (which could drift forever).
// Never turn tracking a moving target into permission to lift it.
export function checkSide(t: Thing, tick: number, valid: boolean) {
  const d = t.data;
  if (typeof d.sideSince !== "number") return;
  if (typeof d.sideLeave === "number") {
    if (tick < d.sideLeave + recovery) return;
  } else {
    if (valid && inStrip(t.p) &&
        Math.hypot(t.p[0] - Number(d.sideX), t.p[2] - Number(d.sideZ)) <= .012) return;
    d.sideCancel = tick;
    d.sideLeave = tick + approach - recovery;
    return;
  }
  delete d.sideSince;
  delete d.sideX;
  delete d.sideZ;
  delete d.sideLeave;
  delete d.sideCancel;
}

export function reserveSide(list: ThingsSlice["list"], t: Thing, tick: number, left: number) {
  const d = t.data;
  if (typeof d.sideSince === "number") {
    if (d.sideLeave != null) return "ordinary";
    return tick - d.sideSince > approach ? "contact" : "wait";
  }
  // Leave the full 40+40 travel budget unborrowed on the original clock.
  const [x, , z] = t.p;
  if (left < approach + 81 || !inStrip(t.p) || list.some(o => o?.data?.sideSince != null ||
        o?.data?.keptBy === "Vince" && o.data.path)) return "ordinary";
  d.sideSince = tick;
  d.sideX = x;
  d.sideZ = z;
  return "wait";
}

// Same rigid rotation for the skinned body and the simulation head.
// Times are table input ticks; the published pose is one tick later.
export function sidePose(world: { men: { Vince: ManState }; things?: ThingsSlice }, tick: number) {
  const t = world.things?.list?.find(o => typeof o?.data?.sideSince === "number");
  if (!t || !sideFree(world.men.Vince, tick)) return;
  const d = t.data, now = tick - 1;
  let share = ease((now - Number(d.sideSince)) / approach);
  let at: Vec3 = t.p;
  if (typeof d.sideCancel === "number") {
    share = ease((2 * d.sideCancel - now - 2 - Number(d.sideSince)) / approach);
    at = [Number(d.sideX), .003, Number(d.sideZ)];
  } else if (typeof d.sideLeave === "number") {
    if (t.where !== "man" && t.where !== "air") return;
    if (now > d.sideLeave) {
      at = sideThrow;
      share = ease(1 - (now - d.sideLeave) / recovery);
    }
  } else if (t.where !== "floor" || t.heldBy) return;
  if (!share) return;
  const bend = share * Math.max(0, 1 - at[1] / sideThrow[1]);
  const q = qAxis([1, 0, 0], .99 * bend);
  const pivot: Vec3 = [hip[0], hip[1], hip[2] - .085 * bend];
  return { at, share, q, move: (p: Vec3) => add(pivot, rot(q, sub(p, hip))) };
}
