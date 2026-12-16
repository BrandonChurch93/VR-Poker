// THE LIST OF VIEWS that `still`, `sheet` and the address's `camera` read, for the game's presets
// (src/core/CONTRACT.md, section H). Plain numbers in room space (the origin is the floor under the
// table's centre); no three.js here, so a test can read the list with no browser.
// Each folder keeps its own views and this file only names them:
//   room.v1, room.v2, room.v3     src/scenes/room (stillViews: the three views from the seat, kit/06)
//   table.top, table.player       src/scenes/table (VIEW_FROM_ABOVE, VIEW_FROM_SEAT)
//   shop.things                   src/shop/showrows.ts (VIEW_SHOP_THINGS: the eighteen in rows, from the seat)
// "eyes" is not in the list: it is the player's head of the world at that tick.
import type { Vec3 } from "../core/world";
import { stillViews } from "../scenes/room/views";
import { VIEW_FROM_ABOVE, VIEW_FROM_SEAT } from "../scenes/table/layout";
import { VIEW_SHOP_THINGS } from "../shop/showrows";

export interface ViewNumbers {
  from: Vec3;
  aim: Vec3;
  up: Vec3;
  /** The upright field of view, in degrees. */
  fovDegrees: number;
  /** Nothing nearer the camera than this is drawn; left out, the camera keeps its own. */
  near?: number;
}

const fromRoom = (v: { from: Vec3; to: Vec3; fovDegrees: number }): ViewNumbers => ({ from: [...v.from] as Vec3, aim: [...v.to] as Vec3, up: [0, 1, 0], fovDegrees: v.fovDegrees });
const fromTable = (v: { from: readonly number[]; aim: readonly number[]; up: readonly number[]; fieldOfViewDegrees: number; near: number }): ViewNumbers => ({
  from: [...v.from] as Vec3,
  aim: [...v.aim] as Vec3,
  up: [...v.up] as Vec3,
  fovDegrees: v.fieldOfViewDegrees,
  near: v.near,
});

export const gameViews: Readonly<Record<string, ViewNumbers>> = {
  "room.v1": fromRoom(stillViews["room.v1"]),
  "room.v2": fromRoom(stillViews["room.v2"]),
  "room.v3": fromRoom(stillViews["room.v3"]),
  [VIEW_FROM_ABOVE.name]: fromTable(VIEW_FROM_ABOVE),
  [VIEW_FROM_SEAT.name]: fromTable(VIEW_FROM_SEAT),
  [VIEW_SHOP_THINGS.name]: fromTable(VIEW_SHOP_THINGS),
};
export const gameViewNames = (): string[] => Object.keys(gameViews);

/**
 * THE ONE PLACE the angle of the player's eyes is read from, for the capture, the page, the mouse hands and
 * the caption placer (src/ui/placer.ts, seatView): the camera's UPRIGHT angle in degrees, as three.js takes it.
 * Settled by the lead (Decision B29, Dec 2, 2026): formats.seatFovDegrees (70) is the upright angle of the
 * capture camera; the view is then 102.4 degrees wide at 16:9. Picture T seats Vince and Donnie 43.7 degrees
 * off the line to Sal as seen from the seat, so the framing check of kit/02-SUBJECT.md (all three heads in
 * the frame, in thirds) can only pass at that angle. `aspect` is the frame's width over its height.
 */
export const eyesFovDegrees = (c: { formats: { seatFovDegrees: number } }, _aspect: number): number => c.formats.seatFovDegrees;
