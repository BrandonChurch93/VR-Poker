import { valueAt } from "../core/random";
import type { Ctx, World } from "../core/world";
import type { ShopSoundHook } from "../shop/catalog";
import { impactAt } from "../shop/impact-at";
import { SOUND, soundingSpanOf } from "./book";
import { gainOfDb, trimDbOf } from "./levels";
import { forceOfSpeed, gainOfForce, indexOf, pieceOfForce, rankedOf } from "./log";
import { TUNING } from "./tuning";
export const shopPlayback = (ctx: Ctx) => (world: World, hook: ShopSoundHook, speed?: number) => {
  if ((hook.action ?? "play") !== "play" || (hook.kind ?? "sound") !== "sound" ||
      hook.loop || hook.key !== undefined || "take" in hook || "gain" in hook) return;
  const id = hook.id, row = SOUND.get(id);
  if (!row || row.loop || (row.kind !== "one" && row.kind !== "perf")) return;
  const hand = row.group === "hands" && row.kind === "perf" && !!hook.source;
  if (!hand && row.group !== "shop") return row.group === "drinks" && row.kind === "one" ? wetImpact(world, hook) : undefined;
  const ranked = rankedOf(id);
  if (!ranked.length || (id !== "menu.tap" && ranked.length === 1)) return;
  // Only measured shop noise supplies force. Hand contacts vary the piece alone:
  // keep their original level and never draw from a level stream.
  const force = !hand && id !== "menu.tap" && speed !== undefined && Number.isFinite(speed) && speed >= 0
    ? forceOfSpeed(id, speed) : undefined;
  const last = indexOf(world).lastPiece.get(id);
  const take = ranked.length === 1 ? ranked[0] : force === undefined
    ? ctx.random.stream(`sound.piece.${id}`).pick(ranked.filter(piece => piece !== last))
    : pieceOfForce(ranked, force, last, () => ctx.random.stream(`sound.piece.${id}`).next());
  if (hand) return { take, gain: 1 };
  const spreadDb = (ctx.random.stream(`sound.level.${id}`).next() * 2 - 1) * TUNING.levelSpreadDb;
  const nominal = force === undefined ? 1 : gainOfForce(force);
  const gain = Math.min(1, nominal * gainOfDb(spreadDb + trimDbOf(id, ctx.config.mix)));
  const play = { take, gain: Math.round(gain * 1e6) / 1e6 };
  // Contact is now, but one splash has 980 ms of quiet before the water.
  // Keep 80 ms of lead like its partner. Seek in the chosen cut, never move the action.
  if (id === "tonic.splash") {
    const start = soundingSpanOf(id, take)?.start ?? 0;
    if (start > 0.08) return { ...play, offsetTicks: Math.floor((start - 0.08) * ctx.clock.tickHz) };
  }
  return play;
};

// Only the thrown drink has both a table impact and two liquid takes.
// Seed the first without advancing any stream; the log decides the next.
function wetImpact(world: World, hook: ShopSoundHook) {
  if (!hook.source || !hook.id.startsWith("liquid.") || !impactAt(hook)) return;
  const pair = rankedOf(hook.id);
  if (pair.length !== 2) return;
  const last = indexOf(world).lastPiece.get(hook.id);
  const take = last === undefined ? pair[Math.floor(valueAt(world.seed, hook.tick) * 2)]
    : last === pair[0] ? pair[1] : pair[0];
  return { take, gain: 1 };
}
