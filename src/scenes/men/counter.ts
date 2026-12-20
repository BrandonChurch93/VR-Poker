// The last step of the temper belongs to the thing that happened, not
// to a line. H2 can be used up while the hand still has to come back.
import type { ManState, Quat, Vec3, World } from "../../core/world";
import { config, type ShowcaseConfig } from "../../core/config";
import type { ManName } from "../../game/events";
import { add, norm, qAxis, rot, scale, sub } from "../../hands/math";
import { KEPT, keptAt } from "../../shop/kept";
import { returnAt, RETURNS, seatedReturn, type ShopReturn } from "../../shop/returns";
import { HIP } from "./dip";
import { handFree, stroke } from "./gesture";

const recovery = 18;

// A single whole pose covers the landing and up to k-1 ticks before it.
// The previous shop row is one tick behind the hands. Lead a steady retreat
// over that short interval, stopping at the seat; never extrapolate a jump.
function aim(world: Readonly<World>, r: ShopReturn, tick: number, k: number, c: ShowcaseConfig): Vec3 {
  const at = returnAt(world, r.how, c, r.at);
  const remaining = r.impactTick - tick;
  const seat = seatedReturn(r.how, c);
  const dx = at[0] - seat[0], dz = at[2] - seat[2];
  const speed = RETURNS.retreatMPerSecond / c.clock.tickHz;
  if (remaining < k) {
    if (remaining <= 0 || at === r.at) return at;
    const v = sub(at, r.at);
    if (Math.hypot(...v) > speed + 1e-6) return at;
    const projected = add(at, scale(v, remaining));
    if (dx * v[0] + dz * v[2] < 0 && dx * (projected[0] - seat[0]) + dz * (projected[2] - seat[2]) <= 0) {
      return [seat[0], projected[1], seat[2]];
    }
    return projected;
  }
  // While the player leans toward Donnie, allow room to sit back. Otherwise
  // the wrist has to cover its ordinary stroke PLUS the whole retreat at once.
  // Close that allowance one body step at a time, not on the last drawing.
  if (dx <= 0 || dz >= 0) return at;
  const lean = Math.hypot(dx, dz);
  const allowance = speed * (remaining - (remaining % k) / 2);
  const fraction = Math.max(0, 1 - allowance / lean);
  const reserved: Vec3 = [seat[0] + dx * fraction, at[1], seat[2] + dz * fraction];
  // The retreat allowance takes his fingers through a leaning player's
  // cheek. Sweep low and outside for the last four drawings, easing out
  // of the arc when the player will be seated well before contact.
  const steps = Math.floor(remaining / k);
  if (r.how !== "slap" || steps >= 5) return reserved;
  const u = steps / 5;
  const near = Math.max(0, Math.min(1, 1 + (lean - allowance) / (1.75 * k * speed)));
  return add(reserved, scale([0.025, -0.038, 0.007], 4 * u * (1 - u) * near));
}

export function stepCounter(world: Readonly<World>, man: ManName, tick: number, k: number, c: ShowcaseConfig = config) {
  if (man === "Sal") return;
  const s = world.men[man];
  const prior = s.counter;
  if (prior) {
    const end = prior.man === "Donnie" ? prior.impactTick : prior.since + KEPT.restTicks;
    if (tick >= end + recovery * k) delete s.counter;
  }
  if (man === "Donnie") {
    const r = world.shop.returns?.at(-1);
    if (r && r.since <= tick && tick <= r.impactTick && tick % k === 0 && (!prior || r.since >= prior.since)) {
      const side = prior?.man === "Donnie" && prior.since === r.since ? prior.side : handFree(s, "L") ? "L" : "R";
      s.counter = { ...r, at: aim(world, r, tick, k, c), side };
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
    const travel = u < 0.1875 ? u * u / (0.375 * 0.875)
      : u < 0.9375 ? (u - 0.09375) / 0.875 : 1 - (1 - u) ** 2 / (0.125 * 0.875);
    // Leaning back adds to the first part of the reach. Move a little
    // of that travel to the far half, keeping both endpoints and clocks.
    return travel - 0.05 * travel * (1 - travel);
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
