import type { ShopSlice, SoundEvent, Thing, Vec3, World } from "../core/world";

const pose = (p: Vec3 | null): p is Vec3 =>
  Array.isArray(p) && p.length === 3 && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Number.isFinite(p[2]);

export const motorPlay = (row: SoundEvent): boolean =>
  row.id === "clip.buzz" && row.key === row.id && row.source === "clippers" &&
  row.kind === "sound" && row.action === "play" && row.loop === true && pose(row.at);

// Validate, never select by pose or by grip. Both clocks here are absolute:
// a shop step at T first appears in the snapshot at T+1.
export function motorPlace(since: number, now: number, shop: ShopSlice, things: World["things"]): Vec3 | null {
  const motor = shop?.clipperMotor;
  if (!motor || motor.since !== since || !Number.isSafeInteger(since) || since < 0 ||
      !Number.isSafeInteger(now) || now <= since || typeof motor.thing !== "string" ||
      !/^bought\.[1-9]\d*$/.test(motor.thing) || !Array.isArray(shop.bought) || !Array.isArray(things?.list)) return null;
  const id = motor.thing;
  let paid = false;
  for (const receipt of shop.bought) {
    if (receipt?.uid !== id) continue;
    if (paid || receipt.item !== "clippers" || !Number.isSafeInteger(receipt.tick) ||
        receipt.tick < 0 || receipt.tick > now) return null;
    paid = true;
  }
  if (!paid) return null;
  let owner: Thing | undefined;
  for (const t of things.list) {
    if (t?.id !== id) continue;
    if (owner || t.kind !== "clippers" || t.data?.bought !== id || t.data.broken ||
        t.where !== "hand" || (t.heldBy !== "left" && t.heldBy !== "right") || !pose(t.p)) return null;
    owner = t;
  }
  return owner?.p ?? null;
}
