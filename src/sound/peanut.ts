// A PEANUT ON A MAN'S HEAD (the manager's call M60 of 1:26 PM MT, Dec 2, 2026; the lead's ruling B267).
// The manager's words: "On a head with hair a peanut sounds as it does on a jacket: the row
// peanut.leather, its piece drawn as that row's pieces are drawn, played at the head's place 6 dB
// under the row's level (a starting number). No row, word or sound is added, and nothing is bought."
// The row peanut.head stays for bare scalp. The 6 dB is config `mix.peanutOnHairDb` (-6).
//
// This is the sound's part alone. The caller is the unit that sees the hit (phases 3 and 4): it
// knows whose head it is, where the peanut landed and whether that head has hair now (the shop's
// tonic and clippers change it).
//
// THE CALLER (the sound builder, Dec 15, 2026; the finishing order's rule k; the shop builder's mail of 8:00
// AM MT: "NOT taken: the peanut on a man's head or jacket"). The table says the hit itself: a row of
// world.things.happened, `what` "hit", the peanut, `on` the man's name, `at` the peanut's middle where they
// met, `speed` how fast (src/scenes/table/things.ts). The men say where each drawn head is
// (world.men.<man>.headDrawn: p, q, halfM; to a thing in flight the man's solid IS that head at the head's
// heights and a post below it). The shop says the hair (world.shop.hair). `stepPeanutsOnMen` of
// src/sound/peanutman.ts reads the three on the tick of the row, after the things, and writes:
//   on the head   peanutOnHead: peanut.head on bare scalp, peanut.leather 6 dB under on hair;
//   under it      on Vince or Donnie peanut.leather ("the man's jacket"), at the row's place and speed;
//                 on Sal, who wears no leather, peanut.land, unless the shop asked for its own on this tick.
// A head is bare (DECIDED, the world says no more than these three flags): Sal's while `salBald`; Vince's once
// `vinceHairCut`; Donnie's once `donnieMulletCut`.
// The shop's own asking (src/shop/items.ts, `throw_peanut`: peanut.land from the man's seat at gain 1) still
// stands beside a row written here until the shop takes that line out; its scripted throw with no peanut in
// the air (`peanuts`, throw_at_man) has no row of the table's and keeps the shop's sound alone.
import { men } from "../core/config";
import type { Ctx, SoundEvent, Vec3, World } from "../core/world";
import { peanutOnHairUnderDb } from "./levels";
import { sounding } from "./log";

/** The row of a peanut on bare scalp, and the row a head with hair borrows (the jacket's). */
export const PEANUT_ON_SCALP = "peanut.head";
export const PEANUT_ON_HAIR = "peanut.leather";

export interface PeanutOnHead {
  /** Whose head: "Sal", "Vince" or "Donnie". */
  man: string;
  /** Where the peanut landed, in room space: the row sounds from this point. */
  at: Vec3;
  /** Does that head have hair now. */
  hair: boolean;
  /** How hard it landed, 0 to 1, or how fast in metres a second; both left out: the middle (as `sounding`). */
  force?: number;
  speed?: number;
}

/**
 * A peanut landed on a man's head. Adds the row and returns it; null for a name that is no man's.
 * Bare: the row peanut.head, as any other sound. With hair: the row peanut.leather at the same
 * point, its piece drawn by peanut.leather's own stream and with that row's own memory of its last
 * piece (so it is "drawn as that row's pieces are drawn"), its level that of a plain peanut.leather
 * row of the same force less `mix.peanutOnHairDb`.
 */
export const peanutOnHead = (world: World, ctx: Ctx, hit: PeanutOnHead): SoundEvent | null => {
  if (!(men(ctx.config) as string[]).includes(hit.man)) return null;
  const how = { at: hit.at, force: hit.force, speed: hit.speed };
  return hit.hair ? sounding(world, ctx, { id: PEANUT_ON_HAIR, ...how, underDb: peanutOnHairUnderDb(ctx.config.mix) }) : sounding(world, ctx, { id: PEANUT_ON_SCALP, ...how });
};
