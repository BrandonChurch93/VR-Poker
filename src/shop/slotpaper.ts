// THE PAPER IN THE CAMERA'S SLOT (the lead's B5491 (3) and B5515, Dec 9, 2026; the row is held in the same words
// by the first table's builder):
//
//   "No paper stands in or out of the camera's slot when no print is on its way: not before the first snap, and
//    not after a print has left. From a snap's tick T the shop draws the paper coming out of the slot, level, along
//    the camera's +z, its far short edge at the slot's mouth on tick T and moving out evenly. On the tick H that the
//    table names, the paper is the print's whole length (107 mm) out; from H the shop draws no paper and the
//    table's print is in the room where the paper stood."
//
// H less T is ONE number of ticks, config.shop.printOutTicks; the slot's middle in the camera thing's own space is
// ONE place, config.shop.cameraSlotM. The table reads both from the config too (src/scenes/table opens no import
// from src/shop). What is here needs no page; the shape is in src/shop/slotpaper3d.ts.
import { config, type ShowcaseConfig } from "../core/config";
import type { ShopPrint, Thing, Vec3 } from "../core/world";

/** How many ticks a print is on its way out of the slot (H less T), at least 1. */
export const printOutTicks = (c: ShowcaseConfig = config): number => {
  const n = Math.floor(Number(c.shop.printOutTicks));
  return Number.isFinite(n) && n >= 1 ? n : 1;
};

/** The middle of the slot in the camera thing's own space, metres, the lens toward +z. */
export const cameraSlotAt = (c: ShowcaseConfig = config): Vec3 => {
  const at = c.shop.cameraSlotM;
  return [Number(at[0]), Number(at[1]), Number(at[2])];
};

/**
 * How far out the paper is at a tick, as a share of the print's length: over 0 and under 1 while a print is on its
 * way (after its snap's tick T and before H = T + outTicks), 0 when none is. The rows are oldest first; the newest
 * on its way is the one (the camera's recharge is longer than the way out, so there is never more than one).
 */
export const paperOut = (tick: number, rows: readonly Readonly<Pick<ShopPrint, "tick">>[], outTicks: number): number => {
  if (!Number.isFinite(tick) || !(outTicks >= 1)) return 0;
  for (let i = rows.length - 1; i >= 0; i--) {
    const since = tick - rows[i].tick;
    if (since > 0 && since < outTicks) return since / outTicks;
  }
  return 0;
};

/** The slot's middle in the room, for a camera thing as it stands; null when a number of it is not finite. */
export const slotOf = (camera: Readonly<Pick<Thing, "p" | "q">>, at: Readonly<Vec3>): Vec3 | null => {
  const [x, y, z, w] = camera.q;
  const [ax, ay, az] = at;
  const tx = 2 * (y * az - z * ay), ty = 2 * (z * ax - x * az), tz = 2 * (x * ay - y * ax);
  const p: Vec3 = [camera.p[0] + ax + w * tx + (y * tz - z * ty), camera.p[1] + ay + w * ty + (z * tx - x * tz), camera.p[2] + az + w * tz + (x * ty - y * tx)];
  for (let k = 0; k < 3; k++) if (!Number.isFinite(p[k])) return null;
  for (let k = 0; k < 4; k++) if (!Number.isFinite(camera.q[k])) return null;
  return p;
};
