import type { HandSide, SoundEvent, Thing, World } from "../core/world";
import { litLighterOf } from "../shop/things";

// A logged thing source doesn't record the hand. Remember only the current
// live cue per log; an interrupted grip cannot be reconstructed at draw time.
type Burn = { row: SoundEvent; key: string; tick: number; thing: Thing; id: string; hand: HandSide };
const burns = new WeakMap<SoundEvent[], Burn>();

function held(world: Readonly<World>, t: Thing, hand: HandSide): boolean {
  return t.id === world.shop.lighterThing && t.kind === "lighter" && t.owner === "You" &&
    t.where === "hand" && !t.data?.broken && t.p.length === 3 && t.heldBy === hand && world.hands?.[hand]?.holds === t.id &&
    world.hands?.[hand === "left" ? "right" : "left"]?.holds !== t.id;
}

/** Called with the shop's litLighterOf result, even on undrawn steps. */
export function observeFlame(world: World, t: Thing | null, start: SoundEvent | null) {
  const log = world.sound.events;
  if (start) {
    burns.delete(log);
    if (world.mode === "live" && t && (t.heldBy === "left" || t.heldBy === "right") && held(world, t, t.heldBy))
      burns.set(log, { row: start, key: start.id, tick: start.tick, thing: t, id: t.id, hand: t.heldBy });
    return;
  }
  const b = burns.get(log);
  if (b && (t !== b.thing || t.id !== b.id || !held(world, t, b.hand))) burns.delete(log);
}

/** Only stepLighter's original play can qualify. No script fallback to a spare. */
export function activeFlame(row: SoundEvent, world: Readonly<World>): boolean {
  const log = world.sound.events, b = burns.get(log);
  if (!b || b.row !== row || row.id !== b.key || row.key !== b.key || row.kind !== "sound" ||
      row.action !== "play" || !row.loop || row.source !== "thing:" + b.id || row.tick !== b.tick ||
      !Number.isSafeInteger(row.tick) || row.tick < 0 || !Number.isSafeInteger(world.tick) || world.tick <= row.tick ||
      !Array.isArray(row.at) || row.at.length !== 3 || !Number.isFinite(row.at[0]) ||
      !Number.isFinite(row.at[1]) || !Number.isFinite(row.at[2])) return false;
  const t = litLighterOf(world);
  if (t !== b.thing || t.id !== b.id || !held(world, t, b.hand) ||
      world.things.list.filter(x => x?.id === b.id).length !== 1) {
    burns.delete(log);
    return false;
  }
  if (b.id === "lighter") return t.data?.place === "lighter" && t.data.bought === undefined;
  if (!/^bought\.[1-9]\d*$/.test(b.id) || t.data?.bought !== b.id || t.data.item !== "lighter" ||
      !Array.isArray(world.shop.bought)) return false;
  const receipts = world.shop.bought.filter(r => r?.uid === b.id);
  return receipts.length === 1 && receipts[0].item === "lighter" && Number.isSafeInteger(receipts[0].tick) &&
    receipts[0].tick >= 0 && receipts[0].tick <= row.tick;
}
