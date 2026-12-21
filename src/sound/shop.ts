import type { Ctx, World } from "../core/world";
import type { ShopSoundHook } from "../shop/catalog";
import { gainOfDb, trimDbOf } from "./levels";
import { indexOf, rankedOf } from "./log";
import { TUNING } from "./tuning";

/** Only choose playback fields. The shop still places and writes the hook once, in cursor order. */
export const shopPlayback = (ctx: Ctx) => (world: World, hook: ShopSoundHook) => {
  const { id } = hook;
  if (id !== "menu.tap" || (hook.action ?? "play") !== "play" ||
      (hook.kind ?? "sound") !== "sound" || hook.loop || hook.key !== undefined) return;
  const ranked = rankedOf(id);
  if (!ranked.length) return;
  // A tap has no measured speed. Draw from the whole book except the preceding piece,
  // including a play already written this tick. Keep the hook's nominal unity level.
  const last = indexOf(world).lastPiece.get(id);
  const take = ranked.length === 1 ? ranked[0] :
    ctx.random.stream(`sound.piece.${id}`).pick(ranked.filter(piece => piece !== last));
  const spreadDb = (ctx.random.stream(`sound.level.${id}`).next() * 2 - 1) * TUNING.levelSpreadDb;
  const gain = Math.min(1, gainOfDb(spreadDb + trimDbOf(id, ctx.config.mix)));
  return { take, gain: Math.round(gain * 1e6) / 1e6 };
};
