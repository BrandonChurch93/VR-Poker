// THE MAKER OF THE LISTS OF PLACES (ruling B371, 4). Not run while the game plays.
//
// While the game plays, a bought thing lands on the first place of its order's list that is clear on the
// tick it begins to slide (bought.ts, `orderChoice`; landing.ts, `firstClear`). The lists are made here, with
// the search (`landingFor`), and kept in `serve-places.json`:
//   npx tsx pipeline/table/make_serve_places.ts          writes the file
//   npx tsx pipeline/table/make_serve_places.ts --check  says whether the file is what this makes
// tests/table.serve.places.test.ts holds the file to this maker.
//
// What a list holds, for the order's one outline (`orderKind`):
//   A. the place the search finds on T's table as `setPictureT` sets it, then the place it finds with a
//      like order standing on the first, and so on (up to `LIST.onT`): the places a second and a third buy
//      of the same thing take;
//   B. for each other order of the menu, the place the search finds on T's table with that order standing
//      on its own first place: the place taken after one other thing was bought;
//   A and B together in the order of the room each has on T's table alone, most first: so on T's table the
//   first place is the search's own, and the first clear one is the roomiest of the list that is clear;
//   C. then the places the search finds on the felt with nothing loose on it, each with the ones before it
//      standing (up to `LIST.onBare`): for a table the things of T's key have been taken off;
//   D. then the places the search finds on T's table with every seat's five cards lying in its row, each
//      with the ones before it standing (up to `LIST.onRows`): for a table in play. The cards of a row lie
//      under the way to more than one place of A, and a thing is not lifted over a card (`arcOver`,
//      `LANDING.overTopMostM`): measured over the 60 tables of tests/table.helpers.ts (`PLAYED_NIGHTS`),
//      without D the peanuts and the firecrackers went by the floor on 7 of them, the clippers on 8, the
//      camera and the extinguisher on 17; with D, on none.
// No more than `config.table.serve.placesTriedMost` in all. Every place is one the search found, so every
// one lies inside the reach line, within Sal's reach (`serveCarry`), and `LANDING.clearLeastM` or more
// clear of the felt's edge, the pot's disc, the card places and the resting hands.
//
// So the order of a list depends on the order's outline, the table's fixed layout AND T's key as set (for
// D, with the fans laid down by `layFanDown`). It does not depend on the world of any tick.
import { config } from "../../core/config";
import { emptyWorld, type Thing } from "../../core/world";
import { BOUGHT } from "./kinds";
import type { Flat } from "./layout";
import { landingFor, roomAt, shapeAt, type Landing } from "./landing";
import { orderKind, serveCarry, serveSide, serveStart } from "./bought";
import { layFanDown } from "./cards";
import { SEAT_NAMES } from "./layout";
import { setPictureT } from "./setup";

export const LIST = {
  /** The most places of kind A and of kind C. */
  onT: 12,
  onBare: 8,
  /** The most places of kind D. */
  onRows: 4,
} as const;

/** One row of the file: x and z of the middle in metres, the turn in degrees, the room on the bare felt in millimetres (rounded down). */
export type PlaceRow = [number, number, number, number];

const round = (v: number, digits: number): number => Number(v.toFixed(digits));

/** The place the search finds for an order on T's table (kept: every list asks for every other order's). */
const firsts = new Map<string, Landing | null>();
const firstOnT = (item: string, onT: readonly Thing[]): Landing | null => {
  if (!firsts.has(item)) {
    const kind = orderKind(item);
    firsts.set(item, kind ? landingFor(onT, kind, serveCarry(kind)) : null);
  }
  return firsts.get(item)!;
};

/** The list of one order of the menu, as rows of the file. */
export const makeServePlaces = (item: string): PlaceRow[] => {
  const kind = orderKind(item);
  if (!kind) return [];
  const carry = serveCarry(kind);
  const t = emptyWorld(config, config.seed);
  setPictureT(t.things);
  const onT = t.things.list;
  const out: { at: Flat; yaw: number; roomT: number }[] = [];
  const add = (l: Landing): boolean => {
    if (l.on !== "felt") return false;
    if (!out.some((p) => p.at[0] === l.at[0] && p.at[1] === l.at[1] && p.yaw === l.yaw)) out.push({ at: l.at, yaw: l.yaw, roomT: roomAt(onT, kind, l.at, l.yaw, serveStart(kind, serveSide(l.at[0]))) });
    return true;
  };
  // A.
  let standing: Flat[][] = [];
  for (let n = 0; n < LIST.onT; n++) {
    const l = landingFor(onT, kind, carry, standing);
    if (!add(l)) break;
    standing.push(shapeAt(kind, l.at[0], l.at[1], l.yaw));
  }
  // B.
  for (const other of Object.keys(BOUGHT)) {
    const otherKind = other === item ? null : orderKind(other);
    if (!otherKind) continue;
    const first = firstOnT(other, onT);
    if (first && first.on === "felt") add(landingFor(onT, kind, carry, [shapeAt(otherKind, first.at[0], first.at[1], first.yaw)]));
  }
  // Most room on T's table first; of two with the same room, the one found first.
  const found = new Map(out.map((p, n) => [p, n]));
  out.sort((a, b) => b.roomT - a.roomT || found.get(a)! - found.get(b)!);
  // C.
  standing = [];
  for (let n = 0; n < LIST.onBare; n++) {
    const l = landingFor([], kind, carry, standing);
    if (!add(l)) break;
    standing.push(shapeAt(kind, l.at[0], l.at[1], l.yaw));
  }
  // D.
  const play = emptyWorld(config, config.seed);
  setPictureT(play.things);
  for (const seat of SEAT_NAMES) layFanDown(play.things, seat, false);
  standing = [];
  for (let n = 0; n < LIST.onRows; n++) {
    const l = landingFor(play.things.list, kind, carry, standing);
    if (!add(l)) break;
    standing.push(shapeAt(kind, l.at[0], l.at[1], l.yaw));
  }
  return out.slice(0, config.table.serve.placesTriedMost).map((p) => {
    const at: Flat = [round(p.at[0], 4), round(p.at[1], 4)];
    const degrees = Math.round((p.yaw * 180) / Math.PI);
    const room = roomAt([], kind, at, (degrees * Math.PI) / 180, serveStart(kind, serveSide(at[0])));
    return [at[0], at[1], degrees, Math.floor(room * 100000) / 100];
  });
};

/** The whole file. */
export const makeServeFile = (): { about: string; places: Record<string, PlaceRow[]> } => {
  const places: Record<string, PlaceRow[]> = {};
  for (const item of Object.keys(BOUGHT)) places[item] = makeServePlaces(item);
  return {
    about: "Made by src/scenes/table/serve-list.ts (npx tsx pipeline/table/make_serve_places.ts); do not edit by hand. For each order of the menu, the places it may land on, first choice first: [x, z] of the middle of the order's outline in metres, its turn in degrees, and the room it has on the felt with nothing loose on it, in millimetres. tests/table.serve.places.test.ts holds this file to its maker.",
    places,
  };
};

/** The file's text, as it is written. */
export const serveFileText = (file: { about: string; places: Record<string, PlaceRow[]> }): string => {
  const rows = Object.entries(file.places).map(([item, places]) => `    ${JSON.stringify(item)}: [${places.map((p) => `[${p.join(", ")}]`).join(", ")}]`);
  return `{\n  "about": ${JSON.stringify(file.about)},\n  "places": {\n${rows.join(",\n")}\n  }\n}\n`;
};
