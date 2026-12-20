// WHAT A BANG ON THE FELT KICKS (the lead's B8045 and B8145, Dec 15, 2026: "consequential"; kit/13-SHOP.md,
// section 5: the string of firecrackers "Cards and money near it jump", the bottle rocket "skitters across the felt").
//
// THE SHOP'S HALF: rows of world.shop.jolt, `{ p, reachM, mps }`, said for ONE tick and absent on every other.
// THE TABLE'S HALF (src/scenes/table/bought.ts, stepJolts; its builder's dcb07c6558, Dec 15, 2026, 9:54 PM MT): each
// loose thing within `reachM` of `p` (level distance d) leaves with mps x (1 - d / reachM) away from it and half
// that upward; cards and piles come back by a man's hand. "I read whatever is there each step, so a row left for 2
// ticks kicks twice": so each row here is said once.
//
// WHAT GIVES A ROW (every number is this builder's, the lead's to move):
//   the string lit        where the string is on the tick the flame takes it          0.25 m, 1.2 m/s
//   one cracker gone off  where the cracker is on the tick it goes off                0.10 m, 0.6 m/s
//   the rocket's skitter  where the rocket is 6, 12 and 18 ticks after the launch,    0.12 m, 0.8 m/s
//                         while it is no higher than 0.08 m over the felt and over it
// The poker's money is not touched: a jolt moves things of the table, never a dollar (the game's seats).
import type { Vec3, World } from "../core/world";
import { rocketPoseAt, type ShopRocket } from "./rocket";

export interface JoltRow {
  p: Vec3;
  reachM: number;
  mps: number;
}

export const JOLT = {
  string: { reachM: 0.25, mps: 1.2 },
  cracker: { reachM: 0.1, mps: 0.6 },
  rocket: { reachM: 0.12, mps: 0.8, afterTicks: [6, 12, 18] as readonly number[], lowM: 0.08 },
} as const;

const finite3 = (v: unknown): v is Vec3 => Array.isArray(v) && v.length >= 3 && Number.isFinite(v[0]) && Number.isFinite(v[1]) && Number.isFinite(v[2]);

/** Where a thing of the world is on this tick, or null (no such thing, away, or no place of three finite numbers). */
export const placeOfThing = (world: Readonly<World>, id: string | null): Vec3 | null => {
  const list = world.things?.list;
  if (id === null || !Array.isArray(list)) return null;
  for (const t of list) if (t && t.id === id) return t.where !== "away" && finite3(t.p) ? [t.p[0], t.p[1], t.p[2]] : null;
  return null;
};

/** The jolt of a lit string that is at `at`, or null where its place is not known. */
export const stringJolt = (at: Vec3 | null): JoltRow | null => (at === null ? null : { p: at, ...pick(JOLT.string) });
/** The jolt of one cracker that went off at `at`, or null. */
export const crackerJolt = (at: Vec3 | null): JoltRow | null => (at === null ? null : { p: at, ...pick(JOLT.cracker) });
const pick = (row: { reachM: number; mps: number }): { reachM: number; mps: number } => ({ reachM: row.reachM, mps: row.mps });

/**
 * The jolt of the rocket's skitter on this tick, or null: said on the ticks JOLT.rocket.afterTicks after the launch,
 * where the rocket as the shop shows it (rocketPoseAt) is within the felt's round and no higher than lowM over it.
 */
export const rocketJolt = (rocket: ShopRocket | null | undefined, tick: number, feltY: number, feltRadius: number): JoltRow | null => {
  if (!rocket || rocket.mounted || !JOLT.rocket.afterTicks.includes(tick - rocket.since)) return null;
  const p = rocketPoseAt(rocket, tick).p;
  if (!finite3(p) || p[1] - feltY > JOLT.rocket.lowM || p[1] < feltY - 0.01 || Math.hypot(p[0], p[2]) > feltRadius) return null;
  return { p: [p[0], p[1], p[2]], reachM: JOLT.rocket.reachM, mps: JOLT.rocket.mps };
};
