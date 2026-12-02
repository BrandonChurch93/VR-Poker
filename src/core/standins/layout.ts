// STAND-IN. Where the seats are, for the stand-in systems of this folder only: read off picture T's
// layout as the Phase 0 scene has it. The real places belong to src/scenes/table and the men's folders.
import type { ShowcaseConfig } from "../config";
import type { SeatName } from "../../game/events";
import type { Vec3 } from "../world";

const DIRECTION: Record<SeatName, [number, number]> = { You: [0, 1], Sal: [0, -1], Vince: [-1, 0], Donnie: [1, 0] };

/** A point on the felt in front of a seat, `inFromRim` metres in from the table's edge and `aside` metres to the seat's right. */
export const feltSpot = (c: ShowcaseConfig, seat: SeatName, inFromRim: number, aside = 0): Vec3 => {
  const [dx, dz] = DIRECTION[seat];
  const r = c.seat.tableDiameterM / 2 - inFromRim;
  return [dx * r - dz * aside, c.seat.tableHeightM, dz * r + dx * aside];
};
/** Where a man's mouth is, near enough for a stand-in voice and caption. */
export const mouthOf = (c: ShowcaseConfig, man: Exclude<SeatName, "You">): Vec3 => {
  const [dx, dz] = DIRECTION[man];
  const r = c.seat.tableDiameterM / 2 + 0.3;
  const scale = (c.seat.heightsRelativeToVince as Record<string, number>)[man] ?? 1;
  return [dx * r, c.seat.tableHeightM + 0.5 * scale, dz * r];
};
export const tableCentre = (c: ShowcaseConfig): Vec3 => [0, c.seat.tableHeightM, 0];
