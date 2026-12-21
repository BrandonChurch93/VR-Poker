import type { ShowcaseConfig } from "../core/config";
import type { Vec3, World } from "../core/world";
import type { ManName } from "../game/events";
import { add, lerp3, qAxis, rot } from "../hands/math";
import { HEAD_SUM as D } from "../scenes/donnie/built/headdrawn";
import { ownDrawnAt as donnie } from "../scenes/donnie/built/played";
import { cashPoseAt } from "../scenes/men/cashplay";
import { jacketReachAt } from "../scenes/men/jacketreach";
import { TABLE_GUARD_ROWS } from "../scenes/men/tableguard.rows";
import { headPlanAt, trunkTurnAt } from "../scenes/sal/built/headdrawn";
import { SAL } from "../scenes/sal/character";
import { actionMarks, MEN } from "../scenes/sal/puppet/api";
import { frameOf, pointOf, sizesOf, trunkAtRest } from "../scenes/sal/puppet/pose";
import { tidy3 } from "../scenes/sal/puppet/vec";
import { HEAD_SUM as V } from "../scenes/vince/built/headdrawn";
import { ownDrawnAt as vince } from "../scenes/vince/built/played";

// Bare grab step: chest -> hand_R, then half the way to middle_1_R, root
// space metres. tests/B16347 re-reads both GLBs and reach.ts's easing
// (three of four steps still to go for D/V); reach.ts itself loads THREE.
type Grab = { steps: number; step: number; share: number; arm: Vec3; half: Vec3 };
export const GRABS: Readonly<Record<ManName, Grab>> = {
  Donnie: { steps: 21, step: 5, share: .25, arm: [-.2005204,-.2859374,.1399046], half: [.0285807,-.0220251,.0287271] },
  Vince: { steps: 26, step: 6, share: .25, arm: [.0606555,.0248117,.1247316], half: [.0426314,-.0131326,.0278944] },
  Sal: { steps: 40, step: 10, share: 0, arm: [-.1682578,.0724887,.3163554], half: [.0479146,.0296948,-.0004409] },
};
const turn = (v: Vec3, yaw: number) => rot(qAxis([0,1,0], yaw), v);

/** Only the fresh, whole top-up at its own grab. Never read a future stack position. */
export function jacketGrabAt(w: Readonly<World>, source: string, c: ShowcaseConfig, k: number): Vec3 | null {
  const man = MEN.find(m => source === "seat:" + m), t = w.tick;
  if (!man || !Number.isSafeInteger(t) || !c?.clock || k !== 4 || c.clock.tickHz !== 60 ||
      c.clock.puppetStepHz !== 15 || !Array.isArray(w.things?.list) || !Array.isArray(w.talk?.speaking)) return null;
  try {
    const s = w.men[man], { steps, step, share, arm, half } = GRABS[man];
    const name = man.toLowerCase() + ".action.top-up-his-money.1";
    if (s.action !== "top up" || s.variant !== 0 || s.args.length || s.cut !== false || s.cutOf !== null || s.carried.length ||
        s.actionUntil - s.actionSince !== steps * k || !Number.isSafeInteger(s.actionSince) ||
        s.dip || s.counter || s.handback || s.catchMotion || s.showdownLoss ||
        (s.gesture && s.gesture.cue <= t && t < s.gesture.until) ||
        cashPoseAt(w, man, t, k) || !actionMarks(w, man).some(m => m.mark === "grab" && m.tick === t)) return null;
    const seen = new Set<number>();
    for (const item of w.things.list) {
      const d = item.data;
      if (d.mvSeat !== man || d.mvKind !== "top_up" || d.mvSince !== s.actionSince) continue;
      const i = d.mvNth;
      if (item.kind !== "stack" || item.owner !== man || item.where === "away" || d.mvAction !== s.action ||
          d.mvUntil !== s.actionUntil || d.mvKnown !== s.actionSince || d.mvFirst !== s.actionSince - 1 ||
          d.mvCut !== null || d.mvVariant !== s.variant || d.mvArgs !== "[]" || d.mvFromHand !== true ||
          d.mvAlone || d.mvOf !== 20 || typeof i !== "number" || !Number.isInteger(i) || i < 0 || i >= 20 || seen.has(i)) return null;
      seen.add(i);
    }
    if (seen.size !== 20) return null;
    const frame = frameOf(man, c), sum = man === "Donnie" ? D : V;
    if (man === "Sal") {
      // Sal's shoulder sum alone is insufficient on imposed side looks.
      const table = tidy3(pointOf("table", SAL, frame, sizesOf(SAL, c), trunkAtRest(SAL, c)));
      if (s.lookAt !== "table" || s.lookSince > s.actionSince || table.some((x,i) => x !== s.lookPoint[i])) return null;
      const plan = headPlanAt(s, t, c);
      if (plan.base || plan.chain.length || plan.now.name !== name || plan.now.step !== step) return null;
    } else {
      const drawn = (man === "Donnie" ? donnie : vince)(s, t, k), laid = sum.laidAt(w, t, c);
      if (drawn.from || drawn.arm || drawn.over || laid.laugh || laid.name !== name || laid.step !== step) return null;
    }
    const { chest, yaw, riseM } = man === "Sal" ? trunkTurnAt(w, t, c) : sum.trunkAt(w, t, c);
    const start = turn(arm, yaw);
    start[1] += man === "Donnie" ? Math.max(0, riseM) : riseM;
    const wrist = lerp3(start, add(arm, jacketReachAt(name, step) ?? [0,0,0]), share);
    const guard: Vec3 = [...(TABLE_GUARD_ROWS[name]?.steps[step] ?? [0,0,0])];
    const local = add(add(wrist, guard), turn(half, yaw * (1 - share)));
    const at = add(chest, turn(local, Math.atan2(frame.f[0], frame.f[2])));
    return at.every(Number.isFinite) ? at : null;
  } catch {
    return null; // Missing pose history in a partial world: retain the seat.
  }
}
