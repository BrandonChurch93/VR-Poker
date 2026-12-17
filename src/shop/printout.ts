// THE PRINT COMES OUT OF THE CAMERA (kit/13-SHOP.md, section 5, the camera: "a print slides out"; the lead's B8185,
// Dec 15, 2026: "implement paper sliding out of camera").
//
// BEFORE THIS the print was beside the camera, whole, on the tick after the flash (src/scenes/table/bought.ts,
// makeMade: made 5 mm clear of the camera's end that is nearer the player, let go with no speed).
//
// THE SHOP'S HALF, a drawn place and a row, no push on anything. On the tick of the flash a row stands in
// world.shop.printOut, `{ id, from, since, outTick }`: `id` the print's thing (the table makes it on its next step),
// `from` the camera's thing, `outTick` = since + PRINT_OUT.ticks. Through `outTick` the shop's drawer shows the
// print at printOutAt(...): inside the camera's body on `since` (the print is 88 by 107 mm, the body 120 by 134: it
// is hidden there), and from there straight to where the table has the print on that tick, eased. So it leaves the
// camera at its end, and where the camera is in a hand and the print falls, the paper goes out and then down. From
// outTick + 1 the print is drawn where it is. The row is for the men's and the hands' drawers too.
import type { HandSide, Quat, Thing, Vec3 } from "../core/world";

export const PRINT_OUT = {
  /** Ticks from the flash until the print is wholly out: 0.75 s at 60 ticks. STATED, this builder's, the lead's to move. */
  ticks: 45,
  /** The slot is this far under the camera's middle, metres (the body is 95 mm high). */
  slotDownM: 0.03,
} as const;

export interface PrintOut {
  id: string;
  from: string;
  since: number;
  outTick: number;
  /**
   * THE SNAP'S OWN CAMERA, AS IT STOOD AT THE FLASH (the lead's B9519, Dec 16, 2026: "capture the source id and lens
   * pose at flash, do not sample a different camera or later aim"): the pose of the camera thing the snap was worked
   * on, as the hand held it on the snap's tick (the pose the snap's man was read on, src/shop/hears.ts), and the hand.
   * The print's picture is drawn through this (src/shop/printpicture.ts, pictureLensOf). Absent on a snap no hand
   * worked (a script's use): `from` still names the camera.
   */
  lens?: { p: Vec3; q: Quat; hand: HandSide | null };
}

const finite3 = (v: unknown): v is Vec3 => Array.isArray(v) && v.length >= 3 && Number.isFinite(v[0]) && Number.isFinite(v[1]) && Number.isFinite(v[2]);
const ease = (u: number): number => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));

/** Where the print is drawn on `tick`: in the camera's slot on `since`, where the print itself is (`printP`) from `outTick` on. */
export const printOutAt = (row: Readonly<PrintOut>, tick: number, cameraP: Readonly<Vec3>, printP: Readonly<Vec3>): Vec3 => {
  const span = row.outTick - row.since;
  const u = !(span > 0) || !Number.isFinite(tick) ? 1 : ease((tick - row.since) / span);
  const slot: Vec3 = [cameraP[0], cameraP[1] - PRINT_OUT.slotDownM, cameraP[2]];
  return [slot[0] + (printP[0] - slot[0]) * u, slot[1] + (printP[1] - slot[1]) * u, slot[2] + (printP[2] - slot[2]) * u];
};

/** The prints on their way out, as the world keeps them (world.shop.printOut; absent while none is). */
export const printsOutOf = (world: { shop?: unknown } | null | undefined): readonly PrintOut[] => {
  const rows = (world?.shop as { printOut?: unknown } | undefined)?.printOut;
  return Array.isArray(rows) ? (rows as PrintOut[]) : NO_ROWS;
};
const NO_ROWS: readonly PrintOut[] = [];

/**
 * Moves the prints that are on their way out, in the drawer's list of things, to printOutAt of the tick drawn. `list`
 * is the list of this draw (its entry is put anew: the thing in world.things is not written); `all` is
 * world.things.list (the camera is read there). A print or a camera that is not in the room is left as it is.
 * Returns how many were moved.
 */
export const placePrintsOutInList = (list: Thing[], rows: readonly PrintOut[], all: readonly Thing[] | null | undefined, tick: number): number => {
  if (rows.length === 0 || !Array.isArray(all)) return 0;
  let put = 0;
  for (const row of rows) {
    if (!row || !(tick <= row.outTick)) continue;
    const at = list.findIndex((t) => t.id === row.id);
    if (at < 0) continue;
    const print = list[at]!;
    const camera = all.find((x) => x && x.id === row.from);
    if (!camera || camera.where === "away" || !finite3(camera.p) || !finite3(print.p)) continue;
    list[at] = { ...print, p: printOutAt(row, tick, camera.p, print.p) } as Thing;
    put += 1;
  }
  return put;
};
