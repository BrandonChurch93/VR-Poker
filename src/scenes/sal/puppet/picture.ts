// What the men's stand-ins take from the approved pictures T and L (kit/06-ASSETS.md). Read from
// copies of the pictures in out/work/men/, never from references/approved/ itself.
// Everything here is a READING OF A PICTURE, kept as the pixels that were read, so a test can check the
// stand-ins against the pictures and the lead can move the numbers into the config (key seat).
// The scale and the centre of picture T are the lead's (Dec 2, 2026, 12:58 AM MT), the same reading the
// table helper uses.
import { config, type ShowcaseConfig } from "../../../core/config";
import type { ManName, SeatName } from "../../../game/events";

export type V3 = [number, number, number];

/** Picture T: pixels a metre, and the pixel of the table's centre. */
export const PICTURE_T = { pixelsPerMetre: 561.7, centre: [790.5, 800.5] as const };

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

/**
 * Read by eye off picture T at 1430 pixels wide (so within about 0.02 m), as pixels of the full picture:
 * the numbered things a man's hand goes to. STAND-IN: the table helper's own places win once
 * world.things holds them.
 */
export const THING_PX = {
  pot: [789.4, 795.1],
  deck: [772.3, 591.6],
  discards: [867.4, 679.1],
  glass: { Sal: [913.0, 585.9], Vince: [570.6, 736.1], Donnie: [1013.8, 722.8], You: [924.4, 985.3] },
  money: { Sal: [646.7, 633.4], Vince: [584.0, 831.2], Donnie: [992.9, 821.7], You: [622.0, 985.3] },
  cards: { You: [789.4, 1032.8] },
} as const;

/**
 * STAND-IN copies of two things the table helper places and picture T does not draw (src/scenes/table/layout.ts
 * on agent/scenes-table at f6b2d9b: LINE.radius and ROWS): the ring a thing must be inside to be past a seat's
 * line, and the middle of each seat's row of cards on the felt, room x and z in metres. Kept here, in one
 * place, only until that folder is on main; then these two are read from it (tests/men.test.ts checks they
 * agree with it as soon as it is there).
 */
export const TABLE_STAND_IN = {
  lineRadiusM: 0.16,
  rows: { You: [0, 0.418], Sal: [-0.03, -0.255], Vince: [-0.26, -0.11], Donnie: [0.255, -0.095] },
} as const;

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
 *                   height"; this is an ordinary chair.
 */
export const NOT_IN_CONFIG = { vinceStandingM: 1.8, chairSeatM: 0.45 } as const;

/** How tall a man stands, in metres: Vince's height times seat.heightsRelativeToVince. */
export const standingM = (man: ManName, c: ShowcaseConfig = config): number => NOT_IN_CONFIG.vinceStandingM * c.seat.heightsRelativeToVince[man];

/** Where a seat is on the floor, from picture T: room x and z. */
export const seatPlace = (seat: SeatName): [number, number] => fromPictureT(HEAD_CIRCLE_PX[seat]);
