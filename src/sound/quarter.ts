import { valueAt } from "../core/random";
import { addSound, type Ctx, type HandSide, type SoundEvent, type Thing, type World } from "../core/world";
import { gainOfDb, trimDbOf } from "./levels";
import { forceOfSpeed, gainOfForce, indexOf, pieceOfForce, rankedOf } from "./log";
import { TUNING } from "./tuning";

type Memory = {
  tick: number;
  held: Partial<Record<HandSide, Thing>>;
  flying: Map<Thing, number>;
};
const nights = new WeakMap<SoundEvent[], Memory>();
const surfaces = new Set(["felt", "rail", "side table", "crate", "floor"]);

// The shop owns the cracked roll, the handful and the hit on a man.
// Only a tracked release of a single coin arms a landing. Remember the
// grip: the table clears flight stamps when a coin disappears into a glass.
export function stepQuarterLandings(world: World, ctx: Ctx, written: SoundEvent[]) {
  const { tick, hands, things, sound } = world;
  let mem = nights.get(sound.events);
  if (!mem || mem.tick !== tick - 1) {
    if (mem?.tick === tick) return;
    mem = { tick, held: {}, flying: new Map() };
    nights.set(sound.events, mem);
  }
  mem.tick = tick;
  for (const side of ["left", "right"] as const) {
    const hand = hands?.[side], more = hands?.more?.[side], prior = mem.held[side];
    if (prior && hand?.tracked && hand.holds === null && more?.lastHeld === prior.id &&
        more.letGoAt === tick && !more.sentTo && !prior.data.quarterThrow &&
        (prior.data.quarterAt === tick || prior.data.inGlass)) mem.flying.set(prior, tick);
    const id = hand?.tracked && hand.holds;
    const coin = id && things.list.find(t => t.id === id && t.kind === "quarter");
    mem.held[side] = coin && coin.heldBy === side && coin.where === "hand" &&
      !things.list.some(t => t.heldBy === side && t.data.quarterWith === id) ? coin : undefined;
  }
  for (const [coin, released] of mem.flying) {
    if (!things.list.includes(coin) || coin.heldBy !== null || coin.data.path || coin.data.quarterThrow ||
        tick - released > 3 * ctx.clock.tickHz || things.happened.some(h => h.id === coin.id &&
          h.what === "hit" && (h.on === "Sal" || h.on === "Vince" || h.on === "Donnie"))) {
      mem.flying.delete(coin);
      continue;
    }
    const hit = things.happened.find(h => h.id === coin.id && h.what === "landed");
    if (!hit && coin.data.quarterAt === released && !coin.asleep && coin.where !== "away" && coin.where !== "man") continue;
    mem.flying.delete(coin);
    if (!hit || !Number.isFinite(hit.speed) || hit.speed < 0 || !Array.isArray(hit.at) ||
        hit.at.length !== 3 || !hit.at.every(Number.isFinite)) continue;
    const glass = coin.data.inGlass === hit.on && things.list.some(t => t.id === hit.on && t.kind === "glass");
    if (!glass && (!(hit.speed > 0) || !surfaces.has(hit.on))) continue;

    // Use the ordinary force pool and last actual play (including shop
    // impacts), without drawing from the shop's piece or level streams.
    const id = "coins.single", ranks = rankedOf(id);
    if (!ranks.length) continue;
    const last = indexOf(world).lastPiece.get(id);
    const force = hit.speed > 0 ? forceOfSpeed(id, hit.speed) : TUNING.plainForce;
    const take = pieceOfForce(ranks, force, last, () => valueAt(world.seed, tick));
    const nominal = gainOfForce(force);
    const gain = Math.min(1, nominal * gainOfDb(trimDbOf(id, ctx.config.mix)));
    written.push(addSound(world, { id, take, gain: Math.round(gain * 1e6) / 1e6, at: [...hit.at] }));
  }
}
