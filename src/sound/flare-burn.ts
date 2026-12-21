import type { SoundEvent, Vec3, World } from "../core/world";

const point = (p: Vec3 | null): boolean =>
  Array.isArray(p) && p.length === 3 && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Number.isFinite(p[2]);

/** The smoke can outlive the fire. A second strike may extend the burn, but
 * the original play must still belong to this order and this ignition. */
export function activeFlare(row: SoundEvent, world: Readonly<World>): boolean {
  if (row.id !== "flare.burn" || row.key !== row.id || row.kind !== "sound" || row.action !== "play" ||
      row.loop !== true || !point(row.at) || !Number.isSafeInteger(row.tick) || row.tick < 0 ||
      !Number.isSafeInteger(world.tick) || world.tick <= row.tick) return false;
  const { shop, things, hands } = world;
  const lit = shop?.flare;
  if (!lit || lit.since !== row.tick || !Number.isSafeInteger(lit.until) || world.tick >= lit.until ||
      typeof lit.thing !== "string" || !/^bought\.[1-9]\d*$/.test(lit.thing) ||
      row.source !== "thing:" + lit.thing || !Array.isArray(shop.bought) || !Array.isArray(things?.list)) return false;

  const receipts = shop.bought.filter(r => r?.uid === lit.thing);
  const paid = receipts[0];
  if (receipts.length !== 1 || !paid || paid.item !== "flare" ||
      !Number.isSafeInteger(paid.tick) || paid.tick < 0 || paid.tick > row.tick) return false;
  const matches = things.list.filter(t => t?.id === lit.thing);
  const t = matches[0];
  if (matches.length !== 1 || !t || t.kind !== "flare" || t.owner !== "You" || !point(t.p) ||
      t.data?.bought !== lit.thing || t.data.item !== "flare" || t.data.broken) return false;

  // The flare keeps burning in flight and after landing.
  if (t.where === "hand")
    return (t.heldBy === "left" || t.heldBy === "right") && hands?.[t.heldBy]?.holds === t.id;
  return t.heldBy === null && (t.where === "air" || t.where === "table" || t.where === "floor");
}
