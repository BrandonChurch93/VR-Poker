import type { Ctx, World } from "../core/world";
import type { ShopSoundHook } from "../shop/catalog";
import { SOUND } from "./book";
import { gainOfDb, trimDbOf } from "./levels";
import { forceOfSpeed, gainOfForce, indexOf, pieceOfForce, rankedOf } from "./log";
import { TUNING } from "./tuning";

/** Only choose playback fields. The shop still places and writes the hook once, in cursor order. */
export const shopPlayback = (ctx: Ctx) => (world: World, hook: ShopSoundHook, speed?: number) => {
  const { id } = hook;
  if ((hook.action ?? "play") !== "play" || (hook.kind ?? "sound") !== "sound" ||
      hook.loop || hook.key !== undefined || "take" in hook || "gain" in hook) return;
  const row = SOUND.get(id);
  if (row?.group !== "shop" || row.loop || (row.kind !== "one" && row.kind !== "perf")) return;
  const ranked = rankedOf(id);
  // Use the shipped book, not the planned count (rocket.launch kept only one).
  if (!ranked.length || (id !== "menu.tap" && ranked.length === 1)) return;
  // Only an onset measured with the noise can supply force. As for menu.tap,
  // absent a measurement use the whole book and the hook's nominal unity level.
  const force = id !== "menu.tap" && speed !== undefined && Number.isFinite(speed) && speed >= 0
    ? forceOfSpeed(id, speed) : undefined;
  const last = indexOf(world).lastPiece.get(id);
  const take = ranked.length === 1 ? ranked[0] : force === undefined
    ? ctx.random.stream(`sound.piece.${id}`).pick(ranked.filter(piece => piece !== last))
    : pieceOfForce(ranked, force, last, () => ctx.random.stream(`sound.piece.${id}`).next());
  const spreadDb = (ctx.random.stream(`sound.level.${id}`).next() * 2 - 1) * TUNING.levelSpreadDb;
  const nominal = force === undefined ? 1 : gainOfForce(force);
  const gain = Math.min(1, nominal * gainOfDb(spreadDb + trimDbOf(id, ctx.config.mix)));
  return { take, gain: Math.round(gain * 1e6) / 1e6 };
};
