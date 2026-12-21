import type { ManState, Thing, ThingsSlice, Vec3 } from "../../core/world";
import { add, qAxis, rot, sub } from "../../hands/math";
import { SEATS, TABLE } from "./layout";

// Clear strip between Vince's right side and the crate. Even the corners
// of a turned ten miss both posts. Leave room for the whole release arc.
const hip: Vec3 = [SEATS.Vince.at[0], .505, SEATS.Vince.at[1]];
export const sideThrow: Vec3 = [hip[0] + .13, TABLE.feltY + .1, hip[2] + .345];
const approach = 42, recovery = 22;
const ease = (x: number) => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
// Keeping all five is a tap, not a discard. Only a reach already under way
// may finish before the tap. Never start a new pickup over a request.
const tap = (s: { action?: string; args?: (string | number)[] }) =>
  s.action === "ask for cards" && s.args?.length === 1 && s.args[0] === 0;
export function sideFree(s: ManState | undefined, tick: number, reserved = false) {
  return !!s && (s.action === "idle" && (s.busyUntil == null || s.busyUntil <= tick) || reserved && tap(s)) &&
    !s.lineId && !(s.faceLineUntil && s.faceLineUntil > tick) &&
    !s.inbox?.some(r => r.action && !(reserved && tap(r))) &&
    !s.carried?.some(c => c.hand === "R") && !s.queue?.length && !s.awaits?.length &&
    !s.catchMotion && !s.counter && !s.handback && !s.homing && !s.replacingPick &&
    !s.replies?.waiting.length && (!s.gesture || !!s.gesture.done);
}

const inStrip = ([x, y, z]: Vec3) =>
  Math.abs(x - hip[0]) <= .15 && z >= .34 && z <= .5 && Math.abs(y - .003) <= .0001;

// During a short skid the drawn reach already follows t.p. Bound the entire
// excursion from the reserved point, not each step (which could drift forever).
// Never turn tracking a moving target into permission to lift it.
const tapBack = 16;
export function checkSide(t: Thing, tick: number, valid: boolean, s?: ManState) {
  const d = t.data;
  if (typeof d.sideSince !== "number") return;
  if (s && tap(s) && d.sideCancel == null && (d.sideLeave == null || tick <= Number(d.sideLeave)))
    d.sideTapEnd = s.actionUntil;
  if (typeof d.sideLeave === "number") {
    const end = d.sideTapEnd == null ? recovery : tapAfter(d.sideLeave, Number(d.sideTapEnd)) + tapBack;
    if (tick < d.sideLeave + end) return;
  } else {
    if (valid && inStrip(t.p) &&
        Math.hypot(t.p[0] - Number(d.sideX), t.p[2] - Number(d.sideZ)) <= .012) return;
    d.sideCancel = tick;
    delete d.sideTapEnd;
    d.sideLeave = tick + approach - recovery;
    return;
  }
  delete d.sideSince;
  delete d.sideX;
  delete d.sideZ;
  delete d.sideLeave;
  delete d.sideCancel;
  delete d.sideTapEnd;
}

// Use the outgoing arc of the throw to reach the fan. A longer performance
// can wait until the fan comes back from the far side of the felt.
const tapAfter = (leave: number, end: number) => Math.max(16, Math.min(36, end - leave - 9));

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
  if (!t || !sideFree(world.men.Vince, tick, true)) return;
  const d = t.data, now = tick - 1;
  let share = ease((now - Number(d.sideSince)) / approach);
  let at: Vec3 = t.p;
  let knock: { out: number; back: number; row?: Vec3 } | undefined;
  if (typeof d.sideCancel === "number") {
    share = ease((2 * d.sideCancel - now - 2 - Number(d.sideSince)) / approach);
    at = [Number(d.sideX), .003, Number(d.sideZ)];
  } else if (typeof d.sideLeave === "number") {
    if (t.where !== "man" && t.where !== "air" && !(d.sideTapEnd != null && t.where === "table")) return;
    if (now > d.sideLeave) {
      at = sideThrow;
      const elapsed = now - d.sideLeave;
      if (typeof d.sideTapEnd === "number") {
        const hit = tapAfter(d.sideLeave, d.sideTapEnd);
        // A puppet request does not itself pick the five up. His turn may
        // not have started: knock on the exposed end of his actual row.
        const card = world.things?.list.find(o => o?.kind === "card" && o.where === "table" &&
          o.data.seat === "Vince" && o.data.spot === "row" && o.data.slot === 0 && !o.data.path);
        knock = { out: ease(elapsed / hit), back: ease((elapsed - hit) / tapBack), row: card?.p };
        share = 1 - knock.back;
      } else share = ease(1 - elapsed / recovery);
    }
  } else if (t.where !== "floor" || t.heldBy) return;
  if (!share) return;
  const bend = share * Math.max(0, 1 - at[1] / sideThrow[1]);
  const q = knock?.row ? qAxis([0, 0, 1], -.21 * knock.out * share) : qAxis([1, 0, 0], .99 * bend);
  const pivot: Vec3 = [hip[0], hip[1], hip[2] - .085 * bend];
  return { at, share, knock, q, move: (p: Vec3) => add(pivot, rot(q, sub(p, hip))) };
}
