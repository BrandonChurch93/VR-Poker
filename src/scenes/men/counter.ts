// The last step of the temper belongs to the thing that happened, not
// to a line. H2 can be used up while the hand still has to come back.
import type { ManState, Quat, Vec3, World } from "../../core/world";
import type { ManName } from "../../game/events";
import { add, norm, qAxis, rot, scale, sub } from "../../hands/math";
import { KEPT, keptAt } from "../../shop/kept";
import { HIP } from "./dip";
import { handFree, stroke } from "./gesture";

const recovery = 18;
const LATE = 0.08;

export function stepCounter(world: Readonly<World>, man: ManName, tick: number, k: number) {
  if (man === "Sal") return;
  const s = world.men[man];
  const prior = s.counter;
  if (prior) {
    const end = prior.man === "Donnie" ? prior.impactTick : prior.since + KEPT.restTicks;
    if (tick >= end + recovery * k) delete s.counter;
  }
  if (man === "Donnie") {
    const r = world.shop.returns?.at(-1);
    if (r && r.since <= tick && (!prior || r.since > prior.since)) {
      s.counter = { ...r, at: [...r.at], side: handFree(s, "L") ? "L" : "R" };
    }
  } else {
    // An order may contain several pieces. Take the first, not a
    // different piece on each draw or a second object at every tick.
    const rows = world.shop.kept;
    if (!rows?.length) return;
    const newest = rows[rows.length - 1]!.since;
    if (newest <= tick && tick - newest < KEPT.restTicks && (!prior || newest > prior.since)) {
      const item = rows.find(r => r.since === newest)!;
      s.counter = { ...item, p: [...item.p], source: [...item.source] };
    }
  }
}

type Lean = { q: Quat; shift: Vec3 };
export const leaned = (p: Vec3, lean: Lean): Vec3 =>
  add(add(HIP, lean.shift), rot(lean.q, sub(p, HIP)));

const contactShare = (since: number, impact: number, tick: number, k: number) => {
  const step = Math.floor(tick / k) - Math.floor(since / k);
  const out = Math.floor(impact / k) - Math.floor(since / k);
  // Keep the first steps clear of his simultaneous recoil. Split the
  // acceleration over the first three poses; still land on the sound.
  if (step > 0 && step < out) {
    const u = step / out;
    const v = u < 0.1875 ? u * u / (0.375 * 0.875)
      : u < 0.9375 ? (u - 0.09375) / 0.875 : 1 - (1 - u) ** 2 / (0.125 * 0.875);
    // The wrist travels further for each share near its start than near the cheek, and a return that
    // waited for a stroke of his (src/shop/laststep.ts) starts while his recoil comes home: the same
    // way out, a shade slower at first and faster at the end. It still lands on the sound.
    return v - LATE * v * (1 - v);
  }
  return step <= 0 ? 0 : stroke((out + recovery - step) / recovery);
};

// The same rigid transform in the drawing, the head and mouth used for
// contact, and the chain and jacket. No change to the player's view.
export function counterLean(s: ManState, tick: number, k: number): Lean | null {
  const r = s.counter;
  if (r?.man !== "Donnie") return null;
  const share = contactShare(r.since, r.impactTick, tick, k);
  if (!share) return null;
  const pat = r.how === "pat";
  return {
    q: qAxis(norm([0.76, 0, 0.65]), (pat ? 0.54 : 0.63) * share),
    shift: scale(pat ? [-0.093, 0.067, 0.112] : [-0.128, 0.143, 0.148], share),
  };
}

export function counterPose(s: ManState, tick: number, k: number) {
  const r = s.counter;
  if (!r || tick < r.since) return null;
  if (r.man === "Donnie") {
    const share = contactShare(r.since, r.impactTick, tick, k);
    const along: Vec3 = r.how === "slap" ? [-0.68, 0.24, 0.73] : [-0.62, -0.04, 0.78];
    return share ? { side: r.side, at: r.at, along, share, lift: 0.036 } : null;
  }
  const elapsed = (Math.floor(tick / k) - Math.floor(r.since / k)) * k;
  const share = stroke(Math.min(elapsed / KEPT.catchTicks, 1 - (elapsed - KEPT.restTicks) / (k * recovery)));
  if (!share) return null;
  const at = keptAt(r, r.since + Math.max(KEPT.catchTicks, elapsed));
  const along: Vec3 = [at[0] + 0.86, at[1] - 1.015, at[2] - 0.07];
  return { side: "R" as const, at, along, share, lift: 0.045 };
}
