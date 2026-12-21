import type { ShowcaseConfig } from "../core/config";
import type { Before, ManState, SoundEvent, Vec3, World } from "../core/world";
import { placeOf } from "./places";
import type { ManName } from "../game/events";
import { add, lerp3, qAxis, rot } from "../hands/math";
import { HEAD_SUM as D } from "../scenes/donnie/built/headdrawn";
import { ownDrawnAt as donnie } from "../scenes/donnie/built/played";
import { cashPoseAt } from "../scenes/men/cashplay";
import { jacketReachAt } from "../scenes/men/jacketreach";
import { TABLE_GUARD_ROWS } from "../scenes/men/tableguard.rows";
import { headPlanAt, trunkTurnAt } from "../scenes/sal/built/headdrawn";
import { PLAN_BLEND_STEPS } from "../scenes/sal/built/plan";
import { SAL } from "../scenes/sal/character";
import { actionMarks, actionSeconds, MEN } from "../scenes/sal/puppet/api";
import { frameOf, pointOf, sizesOf, trunkAtRest } from "../scenes/sal/puppet/pose";
import { tidy3 } from "../scenes/sal/puppet/vec";
import { HEAD_SUM as V } from "../scenes/vince/built/headdrawn";
import { ownDrawnAt as vince } from "../scenes/vince/built/played";

// Bare grab step: chest -> hand_R, then half the way to middle_1_R, root
// space metres. tests/B16349 re-reads both GLBs and reach.ts's easing
// (three of four steps still to go for D/V); reach.ts itself loads THREE.
type Grab = { steps: number; step: number; share: number; arm: Vec3; half: Vec3 };
export const GRABS: Readonly<Record<ManName, Grab>> = {
  Donnie: { steps: 21, step: 5, share: .25, arm: [-.2005204,-.2859374,.1399046], half: [.0285807,-.0220251,.0287271] },
  Vince: { steps: 26, step: 6, share: .25, arm: [.0606555,.0248117,.1247316], half: [.0426314,-.0131326,.0278944] },
  Sal: { steps: 40, step: 10, share: 0, arm: [-.1682578,.0724887,.3163554], half: [.0479146,.0296948,-.0004409] },
};
const turn = (v: Vec3, yaw: number) => rot(qAxis([0,1,0], yaw), v);

// cutOf describes the PREVIOUS action. It persists after the visual mix
// ends. Admit only Sal's measured line-free lean-back entries, not a sip
// walk home, a nested transition or a cut of the current money (mvCut).
function settledEntry(s: ManState, t: number, c: ShowcaseConfig, k: number, name: string, step: number) {
  const b = s.cutOf;
  if (s.cut !== true || !b || b.action !== "lean back" || (b.variant !== 0 && b.variant !== 2) ||
      b.line !== null || !Number.isSafeInteger(b.lineSince) || b.lineSince < 0 || b.lineSince > b.since ||
      !Number.isSafeInteger(b.since) || b.since < 0 || b.since % k || s.actionSince % k ||
      s.homing || s.lineAtStart !== null || s.lineId !== null || s.befores.length !== 1) return false;
  const span = k * Math.floor(Math.round(actionSeconds(b.action, []) * c.clock.tickHz) / k);
  const elapsed = s.actionSince - b.since;
  const same = (old?: Before | null) => old && old.action === b.action && old.variant === b.variant &&
    old.line === b.line && old.lineSince === b.lineSince && old.since === b.since && old.span === span;
  if (elapsed < PLAN_BLEND_STEPS * k || elapsed >= span || !same(s.before) ||
      !same(s.befores[0]) || !same(s.beforesLong[0]) || t - k < s.actionSince + PLAN_BLEND_STEPS * k) return false;
  // Elapsed steps are not proof: use the drawer's own plan, on both
  // sides of the last step boundary. The caller checks the current plan.
  const last = headPlanAt(s, t - k, c);
  return !last.base && !last.chain.length && !last.carryingCutSip && !last.cigarGlide &&
    last.now.name === name && last.now.step === step - 1 && last.now.as === "PLAYS";
}

/** Current grabbing hand, not garment contact. Never read a future stack position. */
export function jacketGrabAt(w: Readonly<World>, source: string, c: ShowcaseConfig, k: number): Vec3 | null {
  return grab(w, source, c, k, false);
}

function grab(w: Readonly<World>, source: string, c: ShowcaseConfig, k: number, paid: boolean): Vec3 | null {
  const man = MEN.find(m => source === "seat:" + m), t = w.tick;
  if (!man || !Number.isSafeInteger(t) || !c?.clock || k !== 4 || c.clock.tickHz !== 60 ||
      c.clock.puppetStepHz !== 15 || !Array.isArray(w.things?.list) || !Array.isArray(w.talk?.speaking)) return null;
  try {
    const s = w.men[man], { steps, step, share, arm, half } = GRABS[man];
    const name = man.toLowerCase() + ".action.top-up-his-money.1";
    if (s.action !== "top up" || s.variant !== 0 || s.args.length || s.carried.length ||
        s.actionUntil - s.actionSince !== steps * k || !Number.isSafeInteger(s.actionSince) ||
        s.dip || s.counter || s.handback || s.catchMotion || s.showdownLoss ||
        (s.gesture && s.gesture.cue <= t && t < s.gesture.until) ||
        cashPoseAt(w, man, t, k) || !actionMarks(w, man).some(m => m.mark === "grab" && m.tick === t)) return null;
    if (s.cut !== false || s.cutOf !== null) {
      if (man !== "Sal" || !settledEntry(s, t, c, k, name, step)) return null;
    } else if (s.before && s.before.action !== "idle" && s.before.since + (s.before.span ?? 0) > s.actionSince) {
      return null; // A live prior action with its cut metadata stripped.
    }
    if (paid && !reserved(w, man, s.actionSince)) return null;
    const seen = new Set<number>();
    for (const item of w.things.list) {
      const d = item.data;
      if (d.mvSeat !== man || d.mvKind !== "top_up" || d.mvSince !== s.actionSince) continue;
      const i = d.mvNth;
      if (item.kind !== "stack" || (!paid && item.owner !== man) || item.where === "away" || d.mvAction !== s.action ||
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
      if (plan.base || plan.chain.length || plan.carryingCutSip || plan.cigarGlide ||
          plan.now.as !== "PLAYS" || plan.now.name !== name || plan.now.step !== step) return null;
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

// pushToPot has assigned the last stacks to the pot, but stepPotWaits
// has not sent them yet. Never accept a partial group or a later award.
function reserved(w: Readonly<World>, man: ManName, since: number): boolean {
  const ids = new Set<string>();
  let count = 0, size = 0, kind = "";
  for (const t of w.things.list) {
    const d = t.data;
    if (d.mvKind !== "top_up" || d.mvSeat !== man || d.mvSince !== since) {
      if (d.potSeat === man && d.potWait !== undefined) return false;
      continue;
    }
    if (!t.id || ids.has(t.id) || t.heldBy !== null || (t.where !== "man" && t.where !== "air" && t.where !== "table") ||
        d.potThen !== undefined || d.potFrom !== undefined || d.potHeld !== undefined || d.potLand !== undefined) return false;
    ids.add(t.id);
    if (t.owner === man) {
      if (d.spot !== "pile" || d.potSeat !== undefined || d.potWait !== undefined || d.potOf !== undefined || d.potNth !== undefined) return false;
      continue;
    }
    const n = d.potNth, total = d.potOf, reason = d.potWait;
    if (t.owner !== null || d.spot !== "pot" || d.pile !== -1 || d.potSeat !== man ||
        (reason !== "ante" && reason !== "bet" && reason !== "call" && reason !== "raise") ||
        typeof total !== "number" || !Number.isInteger(total) || total < 1 || total > 20 ||
        typeof n !== "number" || !Number.isInteger(n) || n < 0 || n >= total || d.mvNth !== 19 - n ||
        (count && (size !== total || kind !== reason))) return false;
    count++;
    size = total;
    kind = reason;
  }
  // The caller also checks mvNth is unique and complete across all twenty.
  return count > 0 && count === size && ids.size === 20 &&
    w.things.list.filter(t => ids.has(t.id)).length === 20;
}

// The pose is available on the mark, not necessarily on the next draw.
// Remember only the point for that exact row, never a World or a live hand.
export function liveJackets(c: ShowcaseConfig) {
  let points = new WeakMap<SoundEvent, { log: SoundEvent[]; index: number; at: Vec3 }>();
  return {
    clear() { points = new WeakMap(); },
    mark(w: Readonly<World>, index: number) {
      const log = w.sound.events, row = log[index];
      if (w.mode !== "live" || w.game.over || w.game.view?.nightOver || row?.id !== "money.jacket" ||
          row.kind !== "sound" || row.action !== "play" || row.loop || row.key !== null ||
          row.tick !== w.tick || !row.source || !row.at) return;
      const seat = placeOf(row.source, w, c);
      if (!seat || !seat.every((x,i) => x === row.at![i])) return;
      const at = grab(w, row.source, c, 4, true);
      if (at) points.set(row, { log, index, at });
    },
    origin(row: SoundEvent, w: Readonly<World>) {
      const point = points.get(row);
      if (!point) return null;
      points.delete(row);
      return w.mode === "live" && !w.game.over && !w.game.view?.nightOver && w.tick > row.tick &&
        w.sound.events === point.log && point.log[point.index] === row ? point.at : null;
    },
  };
}
