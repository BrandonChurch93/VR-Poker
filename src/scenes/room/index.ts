// The room (unit `room`): the back room from the seat, as the blockout of Phase 2. Stand-ins only: the layout,
// the sizes and the timing are real; the look is src/world's, in Phase 3.
// This file is what other folders read. It holds no three.js: the shapes are in shapes.ts (the Blender-made shapes, the
// second job's) and build.ts (the blockout's boxes, drawn if the shapes' file is missing), loaded only in a browser.
//
//   system              the room's System (CONTRACT.md, C and G): slot `room`, owner of world.room. It writes the sound rows only
//                       the room sees (chain, swing, beads, neon stutter); the sound system derives the rest from world.room
//   systemAlone         the same room writing every row itself (fan.tick, bed.neon set, the radio's play and stop): only for a
//                       build with no sound system. Never register both this and the sound system
//   world.room          lamp, fan, beads, neon, radio (src/core/world.ts says what each field is)
//   lampState(room)     the lamp for the light groups: its light 0 to 1, on / dimming / off / brightening, the bulb's place
//   lampPlaces(room)    the pivot, shade, bulb, rim, and the pull chain's top and handle, where they are now
//   soundPlace(id)      where a bed or a sound of the room sounds from; fanAt, neonAt, radioAt, streetAt, streetPath, beadsAt
//   bedGain(id, room)   how loud a bed is (the neon's hum comes up when the lamp is out)
//   eye, seatAt         the player's eyes at rest (seat.eyeHeightM up) and the seat under them
//   views, seenIn       V1, V2, V3 as named cameras for stills, and where a point falls in one; stillViews: the same as room.v1, room.v2, room.v3
//   solids, stopAtSolids, restUnder, solidAt   the floor, walls and big things, for loose things and hands
//   places, shell, door, lamp, fan, beads, neon, shelf, timing   the data file (layout.ts), with how each place was read
//   STREET, sirenHands, carTicks, hornTicks   the street's schedule by the seed alone (street.ts, STREET.md); the room
//                       writes the rows of street.siren_pass, street.car_pass and street.horn_far in both systems
//   PRESS               presses a script may give: one pull of the chain, a knock of the lamp, a stir of the beads
import type { FrameInfo, Stage, System, World } from "../../core/world";
import { initRoom, stepRoom, type RoomRows } from "./room";
import { stepStreet } from "./street";

export * from "./layout";
export * from "./room";
export * from "./solids";
export * from "./street";
export { seenIn, middleOf, stillViews, VIEW_NAMES, type Seen } from "./views";

interface Drawing {
  draw(world: Readonly<World>, frame: FrameInfo): void;
  dispose(): void;
}
let drawing: Drawing | null = null;

/** Tears down the currently mounted room drawing and releases all GPU resources. */
export const disposeRoom = (): void => {
  drawing?.dispose();
  drawing = null;
};

const shown: Pick<System, "build" | "draw"> = {
  async build(stage: Stage, ctx) {
    disposeRoom();
    // three.js is only ever loaded here (CONTRACT.md, C).
    // The shapes made in Blender (pipeline/blender/room/), in the one plain stand-in material; every part still flagged.
    // If the file is not there, the blockout's boxes are drawn instead, and the page says so.
    try {
      const { buildRoomShapes, loadLight, loadShapes, shapeFile, shapeSetOf } = await import("./shapes");
      const set = shapeSetOf(stage.tier);
      const shapes = await loadShapes(`${import.meta.env.BASE_URL}${shapeFile(set)}`, set);
      // The light map of the three groups (pipeline/blender/room/bake_light.py); without it, the plain stand-in light.
      const light = await loadLight(import.meta.env.BASE_URL, set);
      drawing = buildRoomShapes(stage, ctx, shapes, light);
    } catch (problem) {
      console.warn("room: the shapes could not be read; the blockout's boxes are drawn instead.", problem);
      const { buildRoom } = await import("./build");
      drawing = buildRoom(stage, ctx);
    }
  },
  draw(world, frame) {
    drawing?.draw(world, frame);
  },
};
const roomSystem = (rows: RoomRows): System => ({
  name: "room",
  slot: "room",
  init: initRoom,
  step: (world, inputs, tick, ctx) => {
    stepRoom(world, inputs, tick, ctx, rows);
    // The street outside: the siren, the car and the far horn (street.ts). Only the room writes these three rows.
    stepStreet(world, tick, ctx);
  },
  ...shown,
});
export const system: System = roomSystem("seen");
export const systemAlone: System = roomSystem("all");
