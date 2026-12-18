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
//   F. last, the places of THE FULL ROOM (see `FULL_ROOM`): the place the search finds for the order on T's
//      table with four other orders standing on the felt where the game would have put them.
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
import { LANDING, blockersOf, comeDownOf, firstClear, gapBetween, landingFor, landingQ, roomAt, shapeAt, type Landing, type ServePlace } from "./landing";
import { memberStep, orderKind, serveCarry, serveSide, serveStart } from "./bought";
import { layFanDown } from "./cards";
import { SEAT_NAMES, TABLE } from "./layout";
import { setPictureT } from "./setup";
import { halfOf, makeThing } from "./things";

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
 */
export const LEAVES: Readonly<Record<string, readonly string[]>> = { flare: ["bottle_rocket"], bottle_rocket: ["flare"] };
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

/**
 * G. THE PLACE AHEAD OF THE NEXT ORDER (B11329, B11360, Dec 18, 2026).
 * MEASURED before this (tests/shop.section7-livehands.test.ts row 3, and the game's own choice on T's table): the
 * lighter bought first lay at (0.23, 0.13), the roomiest place of T's table, in the middle of the one free patch at
 * the player's right, and with it there no place of the whiskey bottle's list was clear and the search found it no
 * felt place at all: the bottle bought next went by the floor. No list is changed for it, and an order bought by
 * itself lands where it did. For an order named in `AHEAD` one place more is written, to src/scenes/table/
 * serve-ahead.json, and the serve reads it (bought.ts, `orderChoice`) only when an order of `when` is NEXT in the
 * queue as the place is chosen. It is the roomiest of the order's A and B places that
 *   (i) leaves every other order of the menu that has a felt place on T's table a felt place still, by the search, and
 *   (ii) lets the orders of `when` and then of `then`, bought after it one after another in that order and each left
 *        standing, land on the felt: by the game's own choice (`firstClear`) from their lists A to F, and one that
 *        finds no place of its list clear, where the search then finds it; that place is added LAST in its list,
 *        after F, so no order that found a place of A to F lands anywhere else than before;
 * where none does, none is written.
 */
export const AHEAD: Readonly<Record<string, { when: readonly string[]; then: readonly string[] }>> = { lighter: { when: ["whiskey_bottle"], then: ["glass", "beer", "dice"] } };
/** An order stood on T's felt at a place, as the game would have left it. */
const stand = (w: ReturnType<typeof emptyWorld>, item: string, l: { at: Flat; yaw: number }): void => {
  for (let m = 0; m < Math.max(1, Math.floor(BOUGHT[item]!.count)); m++) {
    const step = memberStep(item, m, l.yaw);
    const t = makeThing(w.things, BOUGHT[item]!.kind, [l.at[0] + step[0], TABLE.feltY, l.at[1] + step[1]], { q: landingQ(l.yaw), owner: "You", where: "table", data: { bought: `stood.${item}`, item } });
    t.p[1] = TABLE.feltY + halfOf(t);
  }
};
export interface AheadRow { when: string[]; place: PlaceRow }
interface AheadMade { row: AheadRow | null; after: Map<string, PlaceRow[]> }
const aheads = new Map<string, AheadMade>();
export const makeAhead = (item: string): AheadRow | null => aheadMade(item).row;
const aheadMade = (item: string): AheadMade => {
  if (!aheads.has(item)) aheads.set(item, findAhead(item));
  return aheads.get(item)!;
};
/** G (ii): the places the search finds for this order after an order of `AHEAD` on its written place and those named before this one. */
const aheadAfter = (item: string, base: readonly PlaceRow[]): PlaceRow[] => {
  const out: PlaceRow[] = [];
  for (const [first, named] of Object.entries(AHEAD)) {
    if (first === item || ![...named.when, ...named.then].includes(item)) continue;
    for (const row of aheadMade(first).after.get(item) ?? []) {
      if (base.length + out.length >= config.table.serve.placesTriedMost) break;
      if (![...base, ...out].some((r) => r[0] === row[0] && r[1] === row[1] && r[2] === row[2])) out.push(row);
    }
  }
  return out;
};
// After an ante a pile or a moving card can close the last centimetre of a route found
// on the starting table. Keep the search winner first, then its clear axial neighbours.
// This is entirely offline: runtime still checks the actual flight and slide on this tick.
const aroundAfter = (list: readonly Thing[], kind: NonNullable<ReturnType<typeof orderKind>>, best: Landing): PlaceRow[] => {
  const rows = [rowOf(kind, best)];
  const carry = serveCarry(kind);
  const d = LANDING.fineGridM;
  const hands = blockersOf([], true).filter((b) => b.what.endsWith("hand at rest"));
  for (const [dx, dz] of [[0, -d], [0, d], [-d, 0], [d, 0]] as const) {
    const row = rowOf(kind, { at: [best.at[0] + dx, best.at[1] + dz], yaw: best.yaw });
    const [place] = asPlaces([row]);
    if (place.room < LANDING.clearLeastM) continue;
    const from = carry.from(place.at);
    const down = comeDownOf(from, place.at);
    if (!carry.reaches?.(place.at, down, place.yaw)) continue;
    // The near edge of the player's reach bounds the final spot, not the
    // start of Sal's push. Check the resting hands there, not a second slide.
    const start = shapeAt(kind, down[0], down[1], place.yaw);
    if (hands.some((b) => gapBetween(start, b.poly) < LANDING.clearLeastM)) continue;
    if (firstClear(list, kind, [place], carry.from).landing) rows.push(row);
  }
  return rows;
};
const findAhead = (item: string): AheadMade => {
  const kind = orderKind(item);
  const named = AHEAD[item];
  if (!kind || !named) return { row: null, after: new Map() };
  const t = emptyWorld(config, config.seed);
  setPictureT(t.things);
  const onT = t.things.list;
  const others = Object.keys(BOUGHT).filter((other) => other !== item && firstOnT(other, onT)?.on === "felt");
  for (const p of onTableList(item, onT, searchFirsts(onT)).out) {
    const here = [shapeAt(kind, p.at[0], p.at[1], p.yaw)];
    if (!others.every((other) => { const k = orderKind(other)!; return landingFor(onT, k, serveCarry(k), here).on === "felt"; })) continue;
    const w = emptyWorld(config, config.seed);
    setPictureT(w.things);
    stand(w, item, p);
    const after = new Map<string, PlaceRow[]>();
    const all = [...named.when, ...named.then].every((other) => {
      const k = orderKind(other);
      if (!k) return true;
      let l: { at: Flat; yaw: number } | null = firstClear(w.things.list, k, asPlaces(listAtoF(other)), (at) => serveStart(k, serveSide(at[0]))).landing ?? null;
      if (!l) {
        const found = landingFor(w.things.list, k, serveCarry(k));
        if (found.on !== "felt") return false;
        l = { at: found.at, yaw: found.yaw };
        after.set(other, aroundAfter(w.things.list, k, found));
      }
      stand(w, other, l);
      return true;
    });
    if (all) return { row: { when: [...named.when], place: rowOf(kind, p) }, after };
  }
  return { row: null, after: new Map() };
};
/** The second file, src/scenes/table/serve-ahead.json: the places ahead of a waiting order (G). */
export const makeAheadFile = (): { about: string; ahead: Record<string, AheadRow> } => {
  const ahead: Record<string, AheadRow> = {};
  for (const item of Object.keys(AHEAD)) {
    const row = makeAhead(item);
    if (row) ahead[item] = row;
  }
  return { about: "Made by src/scenes/table/serve-list.ts (G); do not edit by hand. For an order of the menu, the place it takes instead of its list's while an order of `when` waits in the queue, where that place is clear and leaves the waiting order a clear place of its own list that the list's own choice would not: [x, z] in metres, its turn in degrees, and its room on the felt with nothing loose on it, in millimetres.", ahead };
};
export const aheadFileText = (file: { about: string; ahead: Record<string, AheadRow> }): string => {
  const rows = Object.entries(file.ahead).map(([item, row]) => `    ${JSON.stringify(item)}: { "when": ${JSON.stringify(row.when)}, "place": [${row.place.join(", ")}] }`);
  return `{\n  "about": ${JSON.stringify(file.about)},\n  "ahead": {\n${rows.join(",\n")}\n  }\n}\n`;
};
/**
 * F. THE FULL ROOM (the shop's builder's ask, Dec 15, 2026). The shop lets eight bought things stand in the
 * room with three orders by the floor (src/shop/cap.ts, SHOP_CAP), so a fifth order must find the felt beside
 * four. A to E are found with at most one other order standing, and a place between four is none of theirs:
 * MEASURED with each seat's two piles laid apart (7df684ca79), the shop's night of eight and its made night
 * (tests/shop.takeoff-table, tests/shop.nomoney): with the lighter at (0.23, 0.13), a glass at (0.18, 0.10),
 * the hairspray at (-0.18, 0.07) and a beer at (-0.17, 0) no place of the quarters' list or of the ball's was
 * clear, both went by the floor as the fourth such order and the cap held them back, while the search found
 * each a felt place at (0.17, 0.02).
 * So, for each order: T's table is filled as the game fills it. The other orders of the menu, in the menu's
 * order begun at each order of it in turn, land each on the first place of its own A to E list that is clear
 * (landing.ts, `firstClear`: the game's own choice; one with no clear place goes by the floor and does not
 * stand) until `onFelt` stand; then the search is asked for this order. What it finds on the felt is added
 * LAST in the list, so no order that found a place of A to E lands anywhere else than before.
 */
export const FULL_ROOM = { onFelt: 4 } as const;

const asPlaces = (rows: readonly PlaceRow[]): ServePlace[] => rows.map((row) => ({ at: [row[0], row[1]] as Flat, yaw: (row[2] * Math.PI) / 180, room: row[3] / 1000 }));
const rowOf = (kind: NonNullable<ReturnType<typeof orderKind>>, p: { at: Flat; yaw: number }): PlaceRow => {
  const at: Flat = [round(p.at[0], 4), round(p.at[1], 4)];
  const degrees = Math.round((p.yaw * 180) / Math.PI);
  const room = roomAt([], kind, at, (degrees * Math.PI) / 180, serveStart(kind, serveSide(at[0])));
  return [at[0], at[1], degrees, Math.floor(room * 100000) / 100];
};
const fullRoom = (item: string, base: readonly PlaceRow[]): PlaceRow[] => {
  const kind = orderKind(item)!;
  const names = Object.keys(BOUGHT);
  const out: PlaceRow[] = [];
  for (let s = 0; s < names.length && base.length + out.length < config.table.serve.placesTriedMost; s++) {
    const w = emptyWorld(config, config.seed);
    setPictureT(w.things);
    let felt = 0;
    for (let n = 0; n < names.length && felt < FULL_ROOM.onFelt; n++) {
      const other = names[(s + n) % names.length]!;
      const otherKind = other === item ? null : orderKind(other);
      if (!otherKind) continue;
      const l = firstClear(w.things.list, otherKind, asPlaces(listAtoE(other)), (at) => serveStart(otherKind, serveSide(at[0]))).landing;
      if (!l) continue;
      for (let m = 0; m < Math.max(1, Math.floor(BOUGHT[other]!.count)); m++) {
        const step = memberStep(other, m, l.yaw);
        const t = makeThing(w.things, BOUGHT[other]!.kind, [l.at[0] + step[0], TABLE.feltY, l.at[1] + step[1]], { q: landingQ(l.yaw), owner: "You", where: "table", data: { bought: `full.${other}`, item: other } });
        t.p[1] = TABLE.feltY + halfOf(t);
      }
      felt += 1;
    }
    if (felt < FULL_ROOM.onFelt) continue;
    const l = landingFor(w.things.list, kind, serveCarry(kind));
    if (l.on !== "felt") continue;
    const row = rowOf(kind, l);
    if (![...base, ...out].some((r) => r[0] === row[0] && r[1] === row[1] && r[2] === row[2])) out.push(row);
  }
  return out;
};

/** The list of one order of the menu, as rows of the file. */
export const makeServePlaces = (item: string): PlaceRow[] => {
  const full = listAtoF(item);
  if (full.length === 0) return full;
  // G (ii): only fill unused slots. Never displace an existing A to F choice.
  return [...full, ...aheadAfter(item, full)];
};
const listAtoF = (item: string): PlaceRow[] => {
  const base = listAtoE(item);
  return base.length === 0 ? base : [...base, ...fullRoom(item, base)].slice(0, config.table.serve.placesTriedMost);
};

/** A to E of one order, as rows of the file (kept: F asks for every other order's). */
const listsAtoE = new Map<string, PlaceRow[]>();
const listAtoE = (item: string): PlaceRow[] => {
  let rows = listsAtoE.get(item);
  if (!rows) listsAtoE.set(item, (rows = makeAtoE(item)));
  return rows;
};
const makeAtoE = (item: string): PlaceRow[] => {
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
  return out.slice(0, config.table.serve.placesTriedMost).map((p) => rowOf(kind, p));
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
