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
//   E. but an order named in `LEAVES` takes as its first place the roomiest of A and B that leaves each
//      order named beside it a felt place on T's table (see `LEAVES`);
//   C. then the places the search finds on the felt with nothing loose on it, each with the ones before it
//      standing (up to `LIST.onBare`): for a table the things of T's key have been taken off;
//   D. then the places the search finds on T's table with every seat's five cards lying in its row, each
//      with the ones before it standing (up to `LIST.onRows`): for a table in play. The cards of a row lie
//      under the way to more than one place of A, and a thing is not lifted over a card (`arcOver`,
//      `LANDING.overTopMostM`): measured over the 60 tables of tests/table.helpers.ts (`PLAYED_NIGHTS`),
//      without D the peanuts and the firecrackers went by the floor on 7 of them, the clippers on 8, the
//      camera and the extinguisher on 17; with D, on none.
//   F. then, for a table where SMALL THINGS stand on the list's own places (the lead's B4654 (3)): a die is
//      laid on the place the list gives on T's table (the first clear one, as the game takes it), then on
//      the place it gives next, and so on up to `LIST.onDice` dice; wherever the list so far holds no clear
//      place the search is asked with the dice lying, and its place is added. MEASURED before it, with the
//      line: two dice left the darts no place of their list where the search holds one
//      (tests/table.serve.promises.test.ts, "darts with 2 of its places taken"); a night can ask it (two
//      other orders standing by rule: the darts' 4th or 5th place in 4 of 139 tables). MEASURED with it:
//      places added to the glass (2), the darts (1), the ball (1) and the flare (1); one die on the first
//      place leaves the peanuts, the camera and the firecrackers no place by the search either, so their
//      lists get none.
// No more than `config.table.serve.placesTriedMost` in all. Every place is one the search found, so every
// one lies inside the reach line, within Sal's reach (`serveCarry`), and `LANDING.clearLeastM` or more
// clear of the felt's edge, the pot's disc, the card places and the resting hands.
//
// AND NO PLACE LIES ON THE LINE (the lead's B4526, Dec 8, 2026): the search takes no place where the
// order's outline is over a stitch of the betting line, the film tier's or the rough tier's, or its middle
// is past the line (landing.ts, `onTheLine`; line.ts). A place on the line is passed over and the next
// roomiest is taken. tests/table.linestitch.test.ts holds every place of the file to it. MEASURED before
// (6db6d172): 46 of the 223 places of the lists lay on the line, in 13 of the 18 orders; after, none of 215.
// Where the two grids hold no place off the line a last grid of 5 mm is tried (`LANDING.lastGridM`).
//
// So the order of a list depends on the order's outline, the table's fixed layout AND T's key as set (for
// D, with the fans laid down by `layFanDown`). It does not depend on the world of any tick.
import { config } from "../../core/config";
import { emptyWorld, type Thing } from "../../core/world";
import { BOUGHT } from "./kinds";
import type { Flat } from "./layout";
import { firstClear, landingFor, landingQ, roomAt, shapeAt, type Landing, type ServePlace } from "./landing";
import { layAt, makeThing } from "./things";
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
  /** The most dice laid for kind F: the list holds a clear place with none, one, two and three of them lying. */
  onDice: 3,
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

interface Found { at: Flat; yaw: number; roomT: number }
/**
 * A and B of one order's list on T's table, most room first. `first` says where each other order stands for
 * B: more than one place for an order may be given, and the place after each is asked.
 */
const onTableList = (item: string, onT: readonly Thing[], firsts: (other: string) => readonly { at: Flat; yaw: number }[]): { out: Found[]; add: (l: Landing) => boolean } => {
  const kind = orderKind(item)!;
  const carry = serveCarry(kind);
  const out: Found[] = [];
  const add = (l: Landing): boolean => {
    if (l.on !== "felt") return false;
    if (!out.some((p) => p.at[0] === l.at[0] && p.at[1] === l.at[1] && p.yaw === l.yaw)) out.push({ at: l.at, yaw: l.yaw, roomT: roomAt(onT, kind, l.at, l.yaw, serveStart(kind, serveSide(l.at[0]))) });
    return true;
  };
  // A.
  const standing: Flat[][] = [];
  for (let n = 0; n < LIST.onT; n++) {
    const l = landingFor(onT, kind, carry, standing);
    if (!add(l)) break;
    standing.push(shapeAt(kind, l.at[0], l.at[1], l.yaw));
  }
  // B.
  for (const other of Object.keys(BOUGHT)) {
    const otherKind = other === item ? null : orderKind(other);
    if (!otherKind) continue;
    for (const first of firsts(other)) add(landingFor(onT, kind, carry, [shapeAt(otherKind, first.at[0], first.at[1], first.yaw)]));
  }
  // Most room on T's table first; of two with the same room, the one found first.
  const found = new Map(out.map((p, n) => [p, n]));
  out.sort((a, b) => b.roomT - a.roomT || found.get(a)! - found.get(b)!);
  return { out, add };
};
const searchFirsts = (onT: readonly Thing[]) => (other: string): { at: Flat; yaw: number }[] => {
  const first = firstOnT(other, onT);
  return first && first.on === "felt" ? [first] : [];
};

/**
 * E. THE FIRST PLACE OF AN ORDER NAMED IN `LEAVES` (the lead's B4071, 2). MEASURED before this (Dec 8, 2026,
 * tests/table.rocketflare.test.ts, ten of the shop's nights): the flare bought first lay aslant at (0.200,
 * 0.160), the roomiest place of T's table, across the one free patch at the player's right; the rocket's four
 * places of that patch were under it and the rocket went by the floor in 9 nights of 9, where the shop's guard
 * lets no rocket be launched; the rocket bought first at (0.200, 0.140) sent the flare by the floor the same
 * way. On T's table the search finds the rocket no felt place at all with the flare on that first place, and
 * finds it one with the flare on (0.25, 0.16) lengthwise. So an order named here takes as its FIRST place the
 * roomiest of its A and B places that leaves each order named beside it a felt place on T's table by the
 * search; where none does, the search's own as before. The other places keep their order. Every other
 * order's list also holds the place the search finds for it after such a first place (B).
 *
 * MEASURED with it (the same row): the second of the two lies on the felt in 6 nights of 10, either way
 * round, against 9 for the rocket alone. NOT reached: hand.draw, hand.pot and hand.showdown of seed 1, where
 * a card of Donnie's row lies under the way to (0.25, 0.16) and nothing is lifted over a lying card
 * (`arcOver`); on that table no place within Sal's reach (whole centimetres, 12 turns) leaves the other one.
 *
 * THE EIGHT SMALL ORDERS (the lead's B4760 (4), a TRIAL). MEASURED before it (Dec 8, 2026, 289 ordered pairs
 * of the 17 orders with a list, the first lying on its first place): the second had no clear place of its
 * list in 138 pairs. Nine orders (`ONE_PATCH`) have their places in the one free patch at the player's
 * right; each of the eight small orders took its first place in that patch though it had another, outside
 * it, that left all 17 a place. Each of the eight is named here beside the nine: 75 pairs then, each of
 * them one of the nine after another of the nine.
 */
const ONE_PATCH = ["whiskey_bottle", "peanuts", "darts", "camera", "flare", "firecrackers", "bottle_rocket", "extinguisher", "clippers"] as const;
export const LEAVES: Readonly<Record<string, readonly string[]>> = {
  flare: ["bottle_rocket"], bottle_rocket: ["flare"],
  lighter: ONE_PATCH, glass: ONE_PATCH, beer: ONE_PATCH, dice: ONE_PATCH, ball: ONE_PATCH, quarters: ONE_PATCH, hairspray: ONE_PATCH, tonic: ONE_PATCH,
};
const listFirsts = new Map<string, { at: Flat; yaw: number } | null>();
const listFirst = (item: string, onT: readonly Thing[]): { at: Flat; yaw: number } | null => {
  if (!listFirsts.has(item)) {
    const kind = orderKind(item);
    const named = LEAVES[item];
    let first: { at: Flat; yaw: number } | null = null;
    if (kind && named) {
      for (const p of onTableList(item, onT, searchFirsts(onT)).out) {
        const here = [shapeAt(kind, p.at[0], p.at[1], p.yaw)];
        if (named.every((other) => { const k = orderKind(other); return !k || landingFor(onT, k, serveCarry(k), here).on === "felt"; })) {
          first = p;
          break;
        }
      }
    }
    listFirsts.set(item, first);
  }
  return listFirsts.get(item)!;
};

/** The list of one order of the menu, as rows of the file. */
export const makeServePlaces = (item: string): PlaceRow[] => {
  const kind = orderKind(item);
  if (!kind) return [];
  const carry = serveCarry(kind);
  const t = emptyWorld(config, config.seed);
  setPictureT(t.things);
  const onT = t.things.list;
  // A and B; for B each other order stands on the search's own place and, where E gives it another first place, on that too.
  const search = searchFirsts(onT);
  const { out, add } = onTableList(item, onT, (other) => {
    const own = search(other);
    const first = listFirst(other, onT);
    return first && !own.some((p) => p.at[0] === first.at[0] && p.at[1] === first.at[1] && p.yaw === first.yaw) ? [...own, first] : own;
  });
  // E.
  const mine = listFirst(item, onT);
  const at = mine ? out.findIndex((p) => p.at[0] === mine.at[0] && p.at[1] === mine.at[1] && p.yaw === mine.yaw) : -1;
  if (at > 0) out.unshift(...out.splice(at, 1));
  let standing: Flat[][] = [];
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
  /** A found place as its row of the file. */
  const rowOf = (p: Found): PlaceRow => {
    const at: Flat = [round(p.at[0], 4), round(p.at[1], 4)];
    const degrees = Math.round((p.yaw * 180) / Math.PI);
    const room = roomAt([], kind, at, (degrees * Math.PI) / 180, serveStart(kind, serveSide(at[0])));
    return [at[0], at[1], degrees, Math.floor(room * 100000) / 100];
  };
  // F. The list is read as the game reads it (bought.ts, `servePlacesOf`; landing.ts, `firstClear`).
  const dice = emptyWorld(config, config.seed);
  setPictureT(dice.things);
  for (let n = 0; n <= LIST.onDice; n++) {
    const places: ServePlace[] = out.slice(0, config.table.serve.placesTriedMost).map((p) => {
      const row = rowOf(p);
      return { at: [row[0], row[1]] as Flat, yaw: (row[2] * Math.PI) / 180, room: row[3] / 1000 };
    });
    let l: { at: Flat } | null = firstClear(dice.things.list, kind, places, (at) => serveStart(kind, serveSide(at[0]))).landing;
    if (!l) {
      const found = landingFor(dice.things.list, kind, carry);
      if (!add(found)) break;
      l = found;
    }
    if (n === LIST.onDice) break;
    const die = makeThing(dice.things, "die", [0, 0, 0], { id: `in-the-way.${n}`, owner: "You" });
    layAt(dice.things, die, l.at[0], l.at[1], landingQ(0));
  }
  return out.slice(0, config.table.serve.placesTriedMost).map(rowOf);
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
