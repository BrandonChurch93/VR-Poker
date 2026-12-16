// THE EIGHTEEN IN ROWS ON THE FELT: the places of the shop's fixed test view `shop.things` ("all eighteen things in
// rows on the felt", kit/07-QUALITY-BAR.md, Units and views), and the view's own numbers.
//
// Pure: the table's kinds give each thing's size (src/scenes/table/kinds.ts, BOUGHT and KINDS), this file gives each
// a place. Four rows across the felt as the player sees it, the tall things at the back and at the ends of the
// second row, the low ones before them; every thing at its true size, standing as its kind stands, turned 0 about the upright axis (its own
// x across the table). A buy of several (two dice, three darts) lies side by side in its place.
//
// THE FELT MUST BE BARE: MEASURED Dec 15, 2026 from the kinds' sizes, the eighteen take 0.65 to 0.79 m of each row
// and 0.62 m from the back row to the front one, on a felt 1.03 m across. They do not fit beside the men's money,
// the glasses, the deck and the ashtray. The house card's place (src/shop/card.ts) is left clear.
//
// HOW IT COMES: the press `shop.show` (SHOW_PRESS; given by the preset `show.things` alone, never by a played
// night) is said by the shop for one tick in world.shop.show, for the table to make the things real and to bare
// the felt (src/scenes/table/bought.ts reads it from the table's commit 33463f169e, Dec 15, 2026; in a tree
// without that commit nothing of the table's changes), and kept in world.shop.shown. The drawer shows each thing of world.shop.shown that the table
// has NOT made as the shop's own model at its place (placeShownInList, as a stuck dart is shown): such a thing is
// no thing of the room, no hand takes it, and the table's own things lie where they lay.
//
// Nothing here makes a thing. Every number is this builder's (Dec 15, 2026), the lead's to move.
import type { Inputs, InputSource, Quat, Thing, Vec3, World } from "../core/world";
import { BOUGHT, KINDS } from "../scenes/table/kinds";
import { TABLE, VIEW_FROM_SEAT } from "../scenes/table/layout";
import { thingIdsOfOrder } from "./buying";
import type { ShopItemId } from "./catalog";
import { MAX_DRAWN_THINGS } from "./things";

export const SHOW = {
  /** The rows from the back (toward Sal) to the front (toward the player): the middle of each, metres from the table's centre, and its things from the player's left to his right. */
  rows: [
    { z: -0.3, things: ["extinguisher", "boombox"] },
    { z: -0.13, things: ["whiskey_bottle", "beer", "glass", "peanuts", "camera", "tonic", "hairspray"] },
    { z: -0.01, things: ["flare", "bottle_rocket", "ball", "quarters"] },
    { z: 0.13, things: ["firecrackers", "clippers", "darts", "dice", "lighter"] },
  ] as readonly { z: number; things: readonly ShopItemId[] }[],
  /** The number of the first shown thing's order (shownUid). */
  orderFrom: 901,
  /** Clear felt between two things of a row, metres. */
  gapM: 0.04,
  /** Clear felt between two things of one buy, metres. */
  gapInBuyM: 0.02,
  /** No thing's outline comes nearer the felt's edge than this, metres. */
  edgeM: 0.02,
} as const;

/** One thing of the show: its id, the order it stands for, its place (the middle of its kind's box) and its turn. */
export interface ShownThing {
  id: string;
  uid: string;
  item: ShopItemId;
  kind: string;
  p: Vec3;
  yaw: number;
  /** Its outline on the felt: half its width (across the table) and half its depth, metres. */
  half: [number, number];
}

/**
 * The order the n-th thing of the show stands for, n from 1: `bought.901` to `bought.918` (src/shop/buying.ts,
 * orderUid). A night's own orders are named from `bought.1` by their count (nextOrderUid), so no buy made after
 * the show takes a shown thing's name.
 */
export const shownUid = (n: number): string => `bought.${SHOW.orderFrom + Math.max(1, Math.floor(n)) - 1}`;

/**
 * The eighteen, each thing of each buy: SHOW.rows laid out about the table's middle line, on a felt `feltY` high.
 * A thing the table has no kind for is left out (none today).
 */
export const shownThings = (feltY: number = TABLE.feltY): ShownThing[] => {
  const out: ShownThing[] = [];
  let n = 0;
  for (const row of SHOW.rows) {
    const cells = row.things.map((item) => {
      const b = BOUGHT[item];
      const kind = b ? KINDS[b.kind] : undefined;
      const count = b ? Math.max(1, Math.floor(b.count)) : 0;
      const wide = kind ? count * kind.size[0] + (count - 1) * SHOW.gapInBuyM : 0;
      return { item, b, kind, count, wide };
    }).filter((c) => c.b && c.kind);
    const whole = cells.reduce((sum, c) => sum + c.wide, 0) + SHOW.gapM * Math.max(0, cells.length - 1);
    let x = -whole / 2;
    for (const c of cells) {
      n += 1;
      const uid = shownUid(n);
      const ids = thingIdsOfOrder(uid, c.count);
      const size = c.kind!.size;
      for (let i = 0; i < c.count; i++) {
        const cx = x + size[0] / 2 + i * (size[0] + SHOW.gapInBuyM);
        out.push({ id: ids[i]!, uid, item: c.item, kind: c.b!.kind, p: [cx, feltY + size[1] / 2, row.z], yaw: 0, half: [size[0] / 2, size[2] / 2] });
      }
      x += c.wide + SHOW.gapM;
    }
  }
  return out;
};

/**
 * `shop.things`: from over the player's seat, as a man standing at his chair looks down on the table, the felt
 * filling the picture's width at 16:9: steep enough that a bottle hides little of the row behind it. Plain numbers,
 * as src/capture/views.ts keeps them.
 */
export const VIEW_SHOP_THINGS = {
  name: "shop.things",
  from: [0, 1.7, VIEW_FROM_SEAT.from[2]] as Vec3,
  aim: [0, TABLE.feltY + 0.06, -0.06] as Vec3,
  up: [0, 1, 0] as Vec3,
  fieldOfViewDegrees: 38,
  near: 0.05,
} as const;

/**
 * The frame of the preset's take the view is drawn at (a frame is two ticks): the things stand from tick 2, and
 * no line is on the screen before tick 13 (MEASURED in the page Dec 15, 2026: no caption at tick 12, one at 24).
 */
export const SHOW_FRAME = 4;

/**
 * The preset the view is drawn of. Not under `shop.`: those names are the eighteen things' own gags and the card's
 * plays, and nothing else (tests/shop.gags.test.ts).
 */
export const SHOW_PRESET = "show.things";

/** The press that sets the eighteen out. */
export const SHOW_PRESS = "shop.show";

/** What the shop says to the table for one tick (world.shop.show). `at`: the place of each thing of the buy, first to last; `p` is the first. */
export interface ShowFeed {
  bare: true;
  rows: { uid: string; item: ShopItemId; kind: string; p: Vec3; yaw: number; at: Vec3[] }[];
}
export const showFeedOf = (things: readonly ShownThing[]): ShowFeed => {
  const rows: ShowFeed["rows"] = [];
  for (const t of things) {
    const row = rows.find((r) => r.uid === t.uid);
    if (row) row.at.push([t.p[0], t.p[1], t.p[2]]);
    else rows.push({ uid: t.uid, item: t.item, kind: t.kind, p: [t.p[0], t.p[1], t.p[2]], yaw: t.yaw, at: [[t.p[0], t.p[1], t.p[2]]] });
  }
  return { bare: true, rows };
};

const finite3 = (v: unknown): v is Vec3 => Array.isArray(v) && v.length >= 3 && Number.isFinite(v[0]) && Number.isFinite(v[1]) && Number.isFinite(v[2]);

/** The things set out, as the world keeps them (world.shop.shown; absent until the press). */
export const shownOf = (world: Readonly<World> | null | undefined): readonly ShownThing[] => {
  const rows = (world?.shop as unknown as { shown?: unknown } | undefined)?.shown;
  return Array.isArray(rows) ? (rows as ShownThing[]) : NO_SHOWN;
};
const NO_SHOWN: readonly ShownThing[] = [];

/** Is this shown thing a thing of the room: the table has made it (a row of world.things under its id, not away). */
export const shownIsReal = (row: Readonly<ShownThing>, all: readonly Thing[] | null | undefined): boolean =>
  Array.isArray(all) && all.some((t) => t && t.id === row.id && t.where !== "away");

/**
 * Puts each shown thing the table has not made into the list of this draw, as the shop's own model at its place
 * (the list is written into; world.things is not). Returns how many were put in.
 */
export const placeShownInList = (list: Thing[], shown: readonly ShownThing[], all?: readonly Thing[] | null): number => {
  if (shown.length === 0) return 0;
  let put = 0;
  for (const row of shown) {
    if (!row || typeof row.id !== "string" || typeof row.kind !== "string" || !finite3(row.p)) continue;
    if (list.length >= MAX_DRAWN_THINGS || list.some((t) => t.id === row.id) || (Array.isArray(all) && all.some((t) => t && t.id === row.id))) continue;
    const half = Number.isFinite(row.yaw) ? row.yaw / 2 : 0;
    const q: Quat = [0, Math.sin(half), 0, Math.cos(half)];
    list.push({ id: row.id, kind: row.kind, p: [row.p[0], row.p[1], row.p[2]], q, v: [0, 0, 0], w: [0, 0, 0], asleep: true, heldBy: null, where: "felt", owner: "You", data: { bought: row.uid, item: row.item, shown: true } } as unknown as Thing);
    put += 1;
  }
  return put;
};

/** The preset's hands: `source` (hands at rest) with the press SHOW_PRESS on its first tick. */
export const showSource = (source: InputSource): InputSource => {
  let pressed = false;
  return {
    name: source.name,
    at: (tick: number, world: Readonly<World>): Inputs => {
      const inputs = source.at(tick, world);
      if (!pressed) {
        pressed = true;
        inputs.presses.push(SHOW_PRESS);
      }
      return inputs;
    },
  } as InputSource;
};
