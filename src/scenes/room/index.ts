// The room (unit `room`): the back room from the seat, as the blockout of Phase 2. Stand-ins only: the layout,
// the sizes and the timing are real; the look is src/world's, in Phase 3.
// This file is what other folders read. It holds no three.js: the shapes are in build.ts, loaded only in a browser.
//
//   system              the room's System (CONTRACT.md, C and G): slot `room`, owner of world.room
//   world.room          lamp, fan, beads, neon, radio (src/core/world.ts says what each field is)
//   lampState(room)     the lamp for the light groups: its light 0 to 1, on / dimming / off / brightening, the bulb's place
//   lampPlaces(room)    the pivot, shade, bulb, rim, and the pull chain's top and handle, where they are now
//   soundPlace(id)      where a bed or a sound of the room sounds from; fanAt, neonAt, radioAt, streetAt, streetPath, beadsAt
//   bedGain(id, room)   how loud a bed is (the neon's hum comes up when the lamp is out)
//   eye, seatAt         the player's eyes at rest (seat.eyeHeightM up) and the seat under them
//   views, seenIn       V1, V2, V3 as named cameras for stills, and where a point falls in one; stillViews: the same as room.v1, room.v2, room.v3
//   solids, stopAtSolids, restUnder, solidAt   the floor, walls and big things, for loose things and hands
//   places, shell, door, lamp, fan, beads, neon, shelf, timing   the data file (layout.ts), with how each place was read
//   PRESS               presses a script may give: one pull of the chain, a knock of the lamp, a stir of the beads
import type { FrameInfo, Stage, System, World } from "../../core/world";
import { initRoom, stepRoom } from "./room";

export * from "./layout";
export * from "./room";
export * from "./solids";
export { seenIn, middleOf, stillViews, VIEW_NAMES, type Seen } from "./views";

interface Drawing {
  draw(world: Readonly<World>, frame: FrameInfo): void;
}
let drawing: Drawing | null = null;

export const system: System = {
  name: "room",
  slot: "room",
  init: initRoom,
  step: stepRoom,
  async build(stage: Stage, ctx) {
    // three.js is only ever loaded here (CONTRACT.md, C).
    const { buildRoom } = await import("./build");
    drawing = buildRoom(stage, ctx);
  },
  draw(world, frame) {
    drawing?.draw(world, frame);
  },
};
