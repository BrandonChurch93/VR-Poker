// kit/13 §6. A guard is not a loss. Only a released ball passing through the
// exposed end BEFORE its first table hit, and not caught there, qualifies.
import type { ManState, Vec3, World } from "../../core/world";
import { toLocal } from "../../hands/math";
import { looseBallContact, sweptBall } from "./looseball";
import { vinceHeldStill } from "../vince/still";
import { cashPoseAt } from "./cashplay";
import { gestureAt, gestureFree, gestureStep } from "./gesture";
import { knownNextTick } from "./known";
import { returningGlass } from "./return-hand";

// B14011: 67 mm long, 48.6/50.6 mm clear of the neutral film/rough skin.
// In headDrawn axes (mount minus middleOwn) the tips are (59.53,-127.17,162.69)
// and (59.15,-127.72,164.11) mm. Use only the common outer 20 mm. Require
// penetration, reserving 8 mm for tier differences and motion of the lip,
// rather than growing the radius by the pick's own thickness.
const tip: Vec3 = [0.05934, -0.12745, 0.1634];
const inner: Vec3 = [0.04568, -0.11929, 0.15128];
const flight = looseBallContact();
export function resetPick(world: World) {
  delete world.men.Vince.replacingPick;
  flight.reset(world);
}
export function pickHit(world: World, tick: number) {
  return flight.before(world, tick, "Vince", (a, b) => {
    const s = world.men.Vince, h = s.headDrawn;
    return !s.replacingPick && !!s.own?.toothpick && !!h && sweptBall(toLocal(h, a), toLocal(h, b), tip, inner, 0.008);
  });
}

// Borrow the actual guard's 16/8/16 stroke, not the touch or its dialogue.
export function pickStroke(s: Readonly<ManState>, tick: number, k: number) {
  return gestureStep({ id: "toothpick.vince", since: s.replacingPick?.since }, tick, k);
}

export function stepPick(world: World, tick: number, k: number, hz: number, impact: Vec3 | null) {
  const s = world.men.Vince, T = tick + 1;
  if (!s.replacingPick && flight.uncaught(world, "Vince", impact)) s.replacingPick = { lost: tick };
  const p = s.replacingPick;
  if (!p) return;
  if (T % k === 0 && T > p.lost + k) {
    // The jacket guard takes this same hand. Keep only the last whole
    // reach as its lead-in, through the first step of contact. No change
    // to either clock: the delivery below is still interrupted.
    if (!p.seated && (p.since != null || p.lapelFrom)) {
      const g = gestureAt(s, T, k);
      if (g?.id !== "C14.07" || s.gesture?.event !== "hands.jacket.vince" ||
          g.step > g.rise || (p.lapelFrom && p.lapelFrom.since !== s.gesture.since)) {
        delete p.lapelFrom;
      } else if (g.step === 0 && p.since != null) {
        const from = pickStroke(s, T - k, k);
        if (from && from.share > 0) p.lapelFrom = { since: T, share: from.share };
      }
    }
    const free = s.action === "idle" && gestureFree(s, T) && !vinceHeldStill(world, T, hz) &&
      !s.handback && !returningGlass(world, "Vince") &&
      (!s.gesture || s.gesture.done) && !s.replies?.waiting.length && !s.counter && !s.catchMotion &&
      !s.dip && !s.homing && !world.shop.dartHeld?.some(d => d.man === "Vince") &&
      !world.shop.ballHeld?.some(b => b.man === "Vince") &&
      !world.things.peanutActs?.some(a => a.man === "Vince") && !cashPoseAt(world, "Vince", T, k);
    // Never borrow an arm from poker. A cut before delivery waits for a
    // new gap; after delivery he already has it and needn't start again.
    if (!free) {
      if (p.seated) delete s.replacingPick;
      else delete p.since;
    } else {
      const g = gestureStep({ id: "toothpick.vince", since: p.since ?? T }, T, k)!;
      const duration = g.rise + g.hold + g.fall;
      if (p.since == null && T + duration * k <= knownNextTick(world, "Vince", s, T, hz, false, true)) p.since = T;
      if (g.step >= g.rise) p.seated = true;
      if (g.step >= duration) delete s.replacingPick;
    }
  }
  if (!p.seated && s.own) delete s.own.toothpick;
}
