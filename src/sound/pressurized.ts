import type { SoundEvent, Vec3, World } from "../core/world";

const point = (p: Vec3 | null): boolean =>
  Array.isArray(p) && p.length === 3 && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Number.isFinite(p[2]);

/** The file came back after the player gave up. Only a live, paid nozzle
 * still responsible for the original play may start now. Never pick a
 * different can by proximity, item name or order in the things list. */
export function activePressure(row: SoundEvent, world: Readonly<World>): boolean {
  const mist = row.id === "spray.stream";
  if ((!mist && row.id !== "ext.blast") || row.kind !== "sound" || row.action !== "play" ||
      row.key !== row.id || !row.loop || !point(row.at) || typeof row.source !== "string" ||
      !/^thing:bought\.[1-9]\d*$/.test(row.source) || !Number.isSafeInteger(row.tick) ||
      row.tick < 0 || !Number.isSafeInteger(world.tick) || world.tick <= row.tick) return false;
  const { shop, things, hands } = world;
  const id = row.source.slice("thing:".length);
  const item = mist ? "hairspray" : "extinguisher";
  if (!Array.isArray(shop?.bought) || !Array.isArray(things?.list)) return false;

  // A spray handoff stops and starts a new loop. A second extinguisher
  // joins one shared hiss; SET changes the horn but keeps the play tick.
  // The blast clock is stamped on the completed step, not the play row.
  let squeeze = row.tick;
  if (mist) {
    if (shop.sprayStream?.thing !== id || shop.sprayStream.since !== row.tick) return false;
  } else {
    if (shop.blast?.since !== row.tick + 1 || shop.blast.until !== null || !Array.isArray(shop.blastSources)) return false;
    const horns = shop.blastSources.filter(s => s?.thing === id && s.until === null);
    if (horns.length !== 1) return false;
    const since = horns[0]!.since;
    if (!Number.isSafeInteger(since) || since < shop.blast.since || since > world.tick) return false;
    squeeze = since - 1;
  }

  const receipts = shop.bought.filter(r => r?.uid === id);
  if (receipts.length !== 1) return false;
  const paid = receipts[0]!;
  if (paid.item !== item || !Number.isSafeInteger(paid.tick) || paid.tick < 0 || paid.tick > squeeze) return false;
  const held = things.list.filter(t => t?.id === id);
  if (held.length !== 1) return false;
  const t = held[0]!;
  return t.kind === item && t.owner === "You" && t.where === "hand" &&
    t.data?.bought === id && t.data.item === item && !t.data.broken && point(t.p) &&
    (t.heldBy === "left" || t.heldBy === "right") && hands?.[t.heldBy]?.holds === id;
}
