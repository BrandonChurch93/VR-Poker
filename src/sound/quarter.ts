import { valueAt } from "../core/random";
import { addSound, type Ctx, type HandSide, type SoundEvent, type Thing, type World } from "../core/world";
import { gainOfDb, trimDbOf } from "./levels";
import { forceOfSpeed, gainOfForce, indexOf, pieceOfForce, rankedOf } from "./log";
import { TUNING } from "./tuning";

type Memory = {
  tick: number;
  held: Partial<Record<HandSide, Thing[]>>;
  flying: Map<Thing[], number>;
};
const nights = new WeakMap<SoundEvent[], Memory>();
const surfaces = new Set(["felt", "rail", "side table", "crate", "floor"]);

// The shop owns the cracked roll and the hit on a man. Remember the
// actual grip: the table clears flight stamps on rest or inside a glass.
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
    if (prior && hand?.tracked && hand.holds === null && more?.lastHeld === prior[0].id &&
        more.letGoAt === tick && !more.sentTo) {
      const first = prior[0];
      const released = prior.length === 1
        ? !first.data.quarterThrow && (first.data.quarterAt === tick || first.data.inGlass)
        : prior.every(t => t.data.quarterThrow === first.id && t.data.quarterAt === tick);
      if (released) mem.flying.set(prior, tick);
    }
    const id = hand?.tracked && hand.holds;
    const coin = id && things.list.find(t => t.id === id && t.kind === "quarter");
    mem.held[side] = coin && coin.heldBy === side && coin.where === "hand"
      ? [coin, ...things.list.filter(t => t !== coin && t.kind === "quarter" && t.heldBy === side &&
          t.where === "hand" && t.data.quarterWith === id)] : undefined;
  }
  for (const [group, released] of mem.flying) {
    const coin = group[0], handful = group.length > 1;
    const member = (id: string) => group.some(t => t.id === id);
    // A regrip, replacement, glass or man contact cancels the whole handful,
    // even if a different member lands earlier in this tick's row order.
    const cancelled = group.some(t => {
      if (!things.list.includes(t) || t.heldBy !== null || t.data.path) return true;
      if (!handful) return !!t.data.quarterThrow;
      return t.data.scripted || t.data.script || t.data.inGlass || t.where === "man" || t.where === "away" ||
        (t.data.quarterThrow && t.data.quarterThrow !== coin.id) ||
        (typeof t.data.quarterAt === "number" && t.data.quarterAt >= 0 && t.data.quarterAt !== released);
    });
    if (cancelled || tick - released > 3 * ctx.clock.tickHz ||
        things.happened.some(h => h.what === "hit" && member(h.id) &&
          (h.on === "Sal" || h.on === "Vince" || h.on === "Donnie"))) {
      mem.flying.delete(group);
      continue;
    }
    const hit = things.happened.find(h => h.what === "landed" && member(h.id));
    if (!hit && group.every(t => t.data.quarterAt === released && !t.asleep &&
        t.where !== "away" && t.where !== "man")) continue;
    mem.flying.delete(group);
    if (!hit || !Number.isFinite(hit.speed) || hit.speed < 0 || !Array.isArray(hit.at) ||
        hit.at.length !== 3 || !hit.at.every(Number.isFinite)) continue;
    const glass = !handful && coin.data.inGlass === hit.on && things.list.some(t => t.id === hit.on && t.kind === "glass");
    if (!glass && (!(hit.speed > 0) || !surfaces.has(hit.on))) continue;

    // Use the ordinary force pool and last actual play (including shop
    // impacts), without drawing from the shop's piece or level streams.
    const id = handful ? "coins.scatter" : "coins.single", ranks = rankedOf(id);
    if (!ranks.length) continue;
    const last = indexOf(world).lastPiece.get(id);
    const force = hit.speed > 0 ? forceOfSpeed(id, hit.speed) : TUNING.plainForce;
    const take = pieceOfForce(ranks, force, last, () => valueAt(world.seed, tick));
    const nominal = gainOfForce(force);
    const gain = Math.min(1, nominal * gainOfDb(trimDbOf(id, ctx.config.mix)));
    written.push(addSound(world, { id, take, gain: Math.round(gain * 1e6) / 1e6, at: [...hit.at] }));
  }
}
