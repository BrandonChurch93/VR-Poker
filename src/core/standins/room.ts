// STAND-IN for src/scenes/room (slot "room"). The real system swings the lamp and the beads, turns the
// fan, flickers the neon and plays the radio's pieces in turn. This one turns the fan at a fixed speed
// and names the radio's first piece; everything else stays as the empty world has it.
import { standIn } from "../parts";
import type { System } from "../world";

/** Turns a second. A stand-in's number: it has no key in the config because the real fan's speed is the room builder's. */
const STAND_IN_FAN_TURNS_A_SECOND = 0.5;

export const roomStandIn = (radioPieces: readonly string[]): System => ({
  name: "room",
  slot: "room",
  init(world) {
    for (const id of ["room.fan", "room.lamp", "room.radio"]) standIn(id);
    world.room.fan.speed = STAND_IN_FAN_TURNS_A_SECOND * 2 * Math.PI;
    world.room.radio = { pieceId: radioPieces[0] ?? null, since: 0 };
  },
  step(world, _inputs, tick, ctx) {
    // A function of the tick, not a running sum, so that it is the same however the ticks were grouped.
    const turn = ((tick + 1) * world.room.fan.speed) / ctx.clock.tickHz;
    world.room.fan.angle = turn % (2 * Math.PI);
  },
});
