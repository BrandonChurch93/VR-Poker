// Where a named source is, from the world alone (kit/12-SOUND.md, section 8: "Every sound plays from
// its source's place"). The names are those of src/core/CONTRACT.md, section E, and four of the
// room's own: "fan", "neon", "street", "radio". "room" has no place: it is everywhere.
import type { ShowcaseConfig } from "../core/config";
import type { Vec3, World } from "../core/world";
// The room's own places, read from the room and never repeated here (its index loads no three.js).
import { fanAt, neonAt, radioAt, streetAt } from "../scenes/room/index";
import { STAND_IN_MOUTH, STAND_IN_SEAT_IN_FROM_RIM_M } from "./tuning";

const ROOM_PLACES: Record<string, Readonly<Vec3>> = { fan: fanAt, neon: neonAt, street: streetAt, radio: radioAt };

const fixed = new Map<string, Vec3>();

/** The men hand in the real places of what never moves (a mouth). A place given here beats the
 *  room's own place and the stand-in number of src/sound/tuning.ts. Give them before the night
 *  starts and the same in every mode: a place is written into the event log. */
export const setPlaces = (places: Record<string, Vec3>): void => {
  for (const [name, p] of Object.entries(places)) fixed.set(name, [p[0], p[1], p[2]]);
};
export const clearPlaces = (): void => fixed.clear();

const mouth = (man: string, c: ShowcaseConfig): Vec3 | null => {
  const rel = (c.seat.heightsRelativeToVince as Record<string, number>)[man];
  if (rel === undefined) return null;
  const out = c.seat.tableDiameterM / 2 + STAND_IN_MOUTH.beyondTableEdgeM;
  const y = c.seat.eyeHeightM * rel - STAND_IN_MOUTH.underEyesM;
  // src/core/world.ts: Sal sits at -z, Vince at -x (the player's left), Donnie at +x.
  return man === "Sal" ? [0, y, -out] : man === "Vince" ? [-out, y, 0] : [out, y, 0];
};

/** The place of a named source now, or null when it has none or is not known. */
export const placeOf = (source: string | null, world: Readonly<World>, c: ShowcaseConfig): Vec3 | null => {
  if (!source || source === "room") return null;
  const given = fixed.get(source);
  if (given) return [given[0], given[1], given[2]];
  if (source.startsWith("thing:")) {
    const id = source.slice(6);
    const thing = world.things.list.find((t) => t.id === id);
    return thing ? [thing.p[0], thing.p[1], thing.p[2]] : null;
  }
  if (source === "hand:left" || source === "hand:right") {
    const p = world.hands[source === "hand:left" ? "left" : "right"].wrist.p;
    return [p[0], p[1], p[2]];
  }
  if (source === "head") {
    const p = world.hands.head.p;
    return [p[0], p[1], p[2]];
  }
  if (source.endsWith(".mouth")) return mouth(source.slice(0, -6), c);
  if (source === "table") return [0, c.seat.tableHeightM, 0];
  if (source.startsWith("seat:")) {
    // src/core/world.ts: the player at +z, Sal at -z, Vince at -x, Donnie at +x.
    const way = ({ You: [0, 1], Sal: [0, -1], Vince: [-1, 0], Donnie: [1, 0] } as Record<string, [number, number]>)[source.slice(5)];
    const r = c.seat.tableDiameterM / 2 - STAND_IN_SEAT_IN_FROM_RIM_M;
    return way ? [way[0] * r, c.seat.tableHeightM, way[1] * r] : null;
  }
  const ofRoom = ROOM_PLACES[source];
  return ofRoom ? [ofRoom[0], ofRoom[1], ofRoom[2]] : null;
};
