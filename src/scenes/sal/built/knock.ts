// kit/13 §6: Sal's own cigar. Neither a head hit alone nor a reaching hand
// takes it. The table and shop still own the flight and its one response.
import type { Ctx, ManState, Vec3, World } from "../../../core/world";
import { add, lerp3, rot, sub } from "../../../hands/math";
import { looseBallContact, sweptBall } from "../../men/looseball";
import { cashPoseAt } from "../../men/cashplay";
import { returningGlass } from "../../men/return-hand";
import { handReplyPending } from "../../men/physicals";
import { headPlanAt } from "./headdrawn";
import places from "./places.json";

// The same rest head axes as mouthDrawnOf. Keep the inside third out of
// the test: a close shave of the lips isn't a blow to the exposed end.
const end = sub(places.cigarTip as Vec3, places.head.centre as Vec3);
const flight = looseBallContact();
const before = (w: World, tick: number): Vec3 | null => {
  const s = w.men.Sal;
  const hit = flight.before(w, tick, "Sal", (a, b) => {
    if (s.replacingCigar) return false;
    const h = s.headDrawn, c = h?.cigar;
    if (!h || !c?.atMouth) return false;
    const tip = add(h.p, rot(h.q, end));
    return sweptBall(a, b, tip, lerp3(c.p, tip, 1 / 3), 0.008);
  });
  return hit && !s.replacingCigar && s.headDrawn?.cigar?.atMouth ? hit : null;
};

// Whole puppet steps. The delay before the reach belongs to Sal, not to a
// script line: do not take his arm away from poker, a reply or a glass.
export const CIGAR_RETURN = { fall: 5, reach: 8, seat: 21, end: 33 } as const;
const free = (s: ManState, w: World) =>
  s.action === "idle" && !s.queue.length && !s.awaits.length && !s.counter &&
  !s.catchMotion && !s.handback && !s.carried.length && !handReplyPending(s) &&
  !(s.gesture && !s.gesture.done) && !w.shop?.serve && !w.shop?.takeOff;

const after = (w: World, tick: number, ctx: Ctx, hit: Vec3 | null) => {
  const s = w.men.Sal, T = tick + 1, k = ctx.clock.tickHz / ctx.clock.puppetStepHz;
  const row = s.replacingCigar;
  if (!row) {
    if (hit && flight.uncaught(w, "Sal", hit) && headPlanAt(s, T, ctx.config).cigar === "head") {
      const from = s.headDrawn?.cigar?.p;
      if (from) s.replacingCigar = { lost: tick, from: [...from] };
    }
    return;
  }
  if (T - row.lost < CIGAR_RETURN.fall * k) return;
  if (!free(s, w) || returningGlass(w, "Sal") || cashPoseAt(w, "Sal", T, k) ||
      (!(T % k) && headPlanAt(s, T, ctx.config).cigar !== "head")) {
    // If another action takes the arm, leave the cigar on the rail until
    // the next free reach. Once seated, the new pose owns the arm outright.
    if (row.seated) delete s.replacingCigar;
    else delete row.since;
    return;
  }
  if (T % k) return;
  row.since ??= T;
  if (T - row.since >= CIGAR_RETURN.seat * k) row.seated = true;
  if (T - row.since >= CIGAR_RETURN.end * k) delete s.replacingCigar;
};
export const salCigar = { reset: flight.reset, before, after };
