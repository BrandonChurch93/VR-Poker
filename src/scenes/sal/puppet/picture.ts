// What the men's stand-ins take from the approved pictures T and L (kit/06-ASSETS.md). Read from
// copies of the pictures in out/work/men/, never from references/approved/ itself.
// Everything here is a READING OF A PICTURE, kept as the pixels that were read, so a test can check the
// stand-ins against the pictures and the lead can move the numbers into the config (key seat).
// The scale and the centre of picture T are the lead's (Dec 2, 2026, 12:58 AM MT), read from the table
// helper's layout, which is also where every place of a thing on the felt comes from (pose.ts).
import { config, type ShowcaseConfig } from "../../../core/config";
import type { ManName, SeatName } from "../../../game/events";
import { PICTURE_T as TABLE_PICTURE, SEAT_HEIGHT_M } from "../../table/layout";

export type V3 = [number, number, number];

/** Picture T: pixels a metre, and the pixel of the table's centre. The table helper's reading, the one the lead gave (src/scenes/table/layout.ts). */
export const PICTURE_T = { pixelsPerMetre: TABLE_PICTURE.pixelsPerMetre, centre: TABLE_PICTURE.centrePixel } as const;

/**
 * MEASURED on picture T (2720x1530), Dec 2, 2026: the centre of each seat's head circle, in pixels,
 * as the centre of mass of the circle's flat colour.
 */
export const HEAD_CIRCLE_PX: Readonly<Record<SeatName, readonly [number, number]>> = {
  Sal: [789.5, 318.0],
  Vince: [308.0, 799.5],
  Donnie: [1271.0, 799.5],
  You: [789.5, 1303.5],
};

/** A pixel of picture T as a place on the floor plan: room x (to the player's right) and z (toward the player). */
export const fromPictureT = (px: readonly [number, number] | readonly number[]): [number, number] => [
  (px[0] - PICTURE_T.centre[0]) / PICTURE_T.pixelsPerMetre,
  (px[1] - PICTURE_T.centre[1]) / PICTURE_T.pixelsPerMetre,
];

/** MEASURED on picture L (2400x1792), Dec 2, 2026: each man from the top of his hair to the sole of his shoe, in pixels. */
export const HEIGHT_PX: Readonly<Record<ManName, number>> = { Vince: 1597, Sal: 1315, Donnie: 1531 };

/**
 * STAND-IN NUMBERS THE CONFIG DOES NOT HOLD (the lead moves them into the config, key seat, at the merge).
 *   vinceStandingM  how tall Vince would stand, in metres. The pictures give only how the three compare
 *                   (L) and that the three men's seated eyes are about level with each other and a
 *                   little above the player's own (V1). Chosen so that, with each man's proportions read
 *                   off L, the seated eyes come out between 0.10 and 0.16 m above seat.eyeHeightM.
 *   chairSeatM      the height of a chair's seat above the floor. Picture T only says the crate is "seat
 *                   height"; this is an ordinary chair. The table helper holds the same number for the
 *                   crate (SEAT_HEIGHT_M of src/scenes/table/layout.ts), and it is read from there.
 */
export const NOT_IN_CONFIG = { vinceStandingM: 1.8, chairSeatM: SEAT_HEIGHT_M } as const;

/** How tall a man stands, in metres: Vince's height times seat.heightsRelativeToVince. */
export const standingM = (man: ManName, c: ShowcaseConfig = config): number => NOT_IN_CONFIG.vinceStandingM * c.seat.heightsRelativeToVince[man];

/** Where a seat is on the floor, from picture T: room x and z. */
export const seatPlace = (seat: SeatName): [number, number] => fromPictureT(HEAD_CIRCLE_PX[seat]);
