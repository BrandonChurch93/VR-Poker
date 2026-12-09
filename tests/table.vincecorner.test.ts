/**
 * VINCE'S SECOND PILE IS 3 MM OR MORE FROM EVERY OTHER THING (the lead's B4843 (2), Dec 9, 2026: "The row first,
 * seen red on 26d2d379: Vince's second pile 3 mm or more from every other thing").
 * WHAT COUNTS (the lead's B4892 (3), Dec 9, 2026): "3 mm of room" counts everything but a man's own first pile;
 * that pair is read against the parting rule's own number, PARTED_LEAST_M below.
 *
 * THE ROAD (the second table builder's; the first builder's own count of this corner was made by a road he no
 * longer has, so this one is named whole):
 *   the table is set twice, as tests/table.audit.test.ts sets it: `setTable` (the start of a night) and
 *   `setPictureT` (T's key);
 *   the night's own `makeMoney` then lays stacks for Vince, one at a time, until his second pile (`data.pile`
 *   1) holds 200: so every stack lies where money.ts lays it, with money.ts's own scatter and turn, and his
 *   first pile is filled beside it by the same rule;
 *   each of those 200 stacks' outlines (landing.ts, `footprintOf`) is measured, seen from above, against:
 *     a. the outline (`footprintOf`) of every other thing at rest on the table, the stacks of his own first
 *        pile with them;
 *     b. the model's own box of every other thing that is not a stack or a card, read from
 *        public/models/table/table_props.film.glb as tests/table.audit.test.ts reads it (a circle for a round
 *        kind that is not a roll or the keys), grown 0.5 mm: the keys' and a roll's boxes are larger than
 *        their outlines;
 *     c. every card place of every seat's row (`rowPlace`, `ROWS`), a card's own size.
 *   The felt's edge is printed beside, with no bar: it is not a thing.
 * Held, on either table: of the 200 stacks, none nearer than 3 mm to any of a, b, c but the stacks of his own
 * first pile; and none nearer to a stack of his own first pile than the parting has the two piles (1 mm).
 * Height is not read: a pile grows, and what stands beside it at the felt stands beside every stack of it.
 * Headset: UNKNOWN.
 */
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { config } from "../src/core/config";
import { emptyWorld, type Thing } from "../src/core/world";
import { ROWS, SEAT_NAMES, TABLE, footprintOf, gapBetween, hasKind, kindOf, makeMoney, qTurn, rowPlace, setPictureT, setTable, type Flat } from "../src/scenes/table";

/** No stack of the pile nearer than this to any other thing (the lead's B4843 (2)). */
const ROOM_LEAST_M = 0.003;
/**
 * No stack of the second pile nearer than this to a stack of his own first pile: the parting rule's own number
 * (the first builder's 975afcd9, layout.ts: "At the scatter's cap (money.ts, PILE_CAP) the two piles' outlines
 * lie 1 mm apart"; the lead's B4892 (3)).
 */
const PARTED_LEAST_M = 0.001;
/** How many stacks of the second pile are laid and read. */
const STACKS = 200;
/** How far the model's own box is grown before it is measured against (as the second builder's counts of this corner were made). */
const BOX_GROWN_M = 0.0005;
const SEAT = "Vince";
const PILE = 1;

/** The kinds' meshes in the props' file, as tests/table.audit.test.ts names them (stack and card left out: they are read by their outlines). */
const PROP_GLB_NAME: Readonly<Record<string, string>> = {
  roll: "table.thing.roll", glass: "table.thing.whiskey-glass", whiskey_bottle: "table.thing.whiskey-bottle", beer_bottle: "table.thing.beer-bottle",
  beer_case: "table.thing.beer-case", ashtray: "table.thing.ashtray", lighter: "table.thing.lighter", die: "table.thing.dice", keys: "table.thing.car-keys",
  peanut_bowl: "table.thing.peanut-bowl", peanut: "table.thing.peanut", cigar: "table.thing.cigars", cigar_box: "table.thing.cigar-box",
  cigar_cutter: "table.thing.cigar-cutter", matchbook: "table.thing.matchbook", bottle_opener: "table.thing.bottle-opener", cap: "table.thing.bottle-caps",
};
type Box = { min: [number, number, number]; max: [number, number, number] };
/** Each mesh's own box, from the file's own numbers (tests/table.audit.test.ts, `meshBoundsMap`). */
const meshBoxes = (): Map<string, Box> => {
  const buf = readFileSync(resolve(process.cwd(), "public/models/table/table_props.film.glb"));
  const json = JSON.parse(buf.subarray(20, 20 + buf.readUInt32LE(12)).toString("utf8")) as {
    meshes?: { name?: string; primitives: { attributes: Record<string, number> }[] }[];
    accessors?: { min?: number[]; max?: number[] }[];
  };
  const out = new Map<string, Box>();
  for (const m of json.meshes ?? []) {
    const box: Box = { min: [Infinity, Infinity, Infinity], max: [-Infinity, -Infinity, -Infinity] };
    for (const p of m.primitives) {
      const acc = json.accessors![p.attributes.POSITION];
      for (let i = 0; i < 3; i++) { box.min[i] = Math.min(box.min[i], acc.min![i]); box.max[i] = Math.max(box.max[i], acc.max![i]); }
    }
    if (m.name) out.set(m.name, box);
  }
  return out;
};
/** A convex outline grown by m on every side. */
const grown = (poly: Flat[], m: number): Flat[] => {
  const cx = poly.reduce((a, p) => a + p[0], 0) / poly.length, cz = poly.reduce((a, p) => a + p[1], 0) / poly.length;
  const out = (p: Flat, q: Flat): Flat => {
    let nx = -(q[1] - p[1]), nz = q[0] - p[0];
    const l = Math.hypot(nx, nz);
    nx /= l; nz /= l;
    if ((p[0] - cx) * nx + (p[1] - cz) * nz < 0) { nx = -nx; nz = -nz; }
    return [nx, nz];
  };
  return poly.map((v, i) => {
    const a = out(poly[(i + poly.length - 1) % poly.length], v), b = out(v, poly[(i + 1) % poly.length]);
    return [v[0] + m * (a[0] + b[0]), v[1] + m * (a[1] + b[1])] as Flat;
  });
};
/** A circle of radius r as a polygon of n sides that holds it. */
const round = (at: Flat, r: number, n = 64): Flat[] =>
  Array.from({ length: n }, (_, i) => [at[0] + (r / Math.cos(Math.PI / n)) * Math.cos((2 * Math.PI * i) / n), at[1] + (r / Math.cos(Math.PI / n)) * Math.sin((2 * Math.PI * i) / n)] as Flat);
const rect = (at: Flat, yaw: number, lx: number, lz: number): Flat[] => {
  const c = Math.cos(yaw), s = Math.sin(yaw);
  return ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as Flat[]).map(([a, b]) => {
    const x = (a * lx) / 2, z = (b * lz) / 2;
    return [at[0] + x * c + z * s, at[1] - x * s + z * c] as Flat;
  });
};

interface Other { id: string; poly: Flat[] }
interface Read {
  table: string;
  /** The stacks of his second pile read. */
  stacks: number;
  /** How many of them are nearer than 3 mm to some other thing that is not a stack of his own first pile. */
  near: number;
  /** The least distance of any of them from any such thing, m, and to what, and which stack. */
  least: number; leastTo: string; leastOf: string;
  /** How many of them are nearer than the parting's number to a stack of his own first pile, and the least distance, m. */
  nearFirst: number; leastFirst: number;
  /** The least by each class of neighbour, and how many stacks are nearer than the bar to it, for the print. */
  by: Record<string, number>; nearBy: Record<string, number>;
  /** The least distance of any of them from the felt's edge, m (no bar). */
  rail: number;
}
const FIRST = "his first pile";
const classOf = (id: string): string =>
  id.startsWith(`stack.${SEAT}.`) ? FIRST : id.startsWith("stack.") ? "another man's stack" : id.startsWith("row.") ? (id.startsWith(`row.${SEAT}.`) ? "his card places" : "another's card places") : id.replace(/^box:/, "the model's box of ").replace(/\.\d+$/, "");

const readTable = (table: string, init: (things: ReturnType<typeof emptyWorld>["things"]) => void): Read => {
  const world = emptyWorld(config, config.seed);
  init(world.things);
  const ofPile = () => (world.things.list as Thing[]).filter((t) => t && t.kind === "stack" && t.owner === SEAT && t.data?.spot === "pile" && t.data?.pile === PILE);
  for (let n = 0; ofPile().length < STACKS && n < 4 * STACKS; n++) makeMoney(world.things, SEAT, 1, 0);
  const his = ofPile().slice(0, STACKS);
  const mine = new Set(his.map((t) => t.id));
  const boxes = meshBoxes();
  const others: Other[] = [];
  for (const t of world.things.list as Thing[]) {
    if (!t || !hasKind(t.kind) || t.where !== "table" || t.heldBy !== null || mine.has(t.id)) continue;
    if (t.kind === "stack" && t.owner === SEAT && t.data?.pile === PILE) continue;
    others.push({ id: t.id, poly: footprintOf(t) as Flat[] });
    const name = PROP_GLB_NAME[t.kind];
    const box = name ? boxes.get(name) : undefined;
    if (!box) continue;
    const k = kindOf(t.kind);
    if (k.shape === "disc" && t.kind !== "roll" && t.kind !== "keys") {
      const r = Math.max(Math.abs(box.min[0]), Math.abs(box.max[0]), Math.abs(box.min[2]), Math.abs(box.max[2]));
      others.push({ id: `box:${t.id}`, poly: round([t.p[0], t.p[2]], r + BOX_GROWN_M) });
    } else {
      const corners = ([[box.min[0], box.min[2]], [box.max[0], box.min[2]], [box.max[0], box.max[2]], [box.min[0], box.max[2]]] as Flat[]).map(([x, z]) => {
        const r = qTurn(t.q, [x, 0, z]);
        return [t.p[0] + r[0], t.p[2] + r[2]] as Flat;
      });
      others.push({ id: `box:${t.id}`, poly: grown(corners, BOX_GROWN_M) });
    }
  }
  const card = kindOf("card").size;
  for (const seat of SEAT_NAMES) for (let slot = 0; slot < 5; slot++) others.push({ id: `row.${seat}.${slot}`, poly: rect(rowPlace(seat, slot), ROWS[seat].yaw, card[0], card[2]) });
  const r: Read = { table, stacks: his.length, near: 0, nearFirst: 0, leastFirst: Infinity, least: Infinity, leastTo: "", leastOf: "", by: {}, nearBy: {}, rail: Infinity };
  for (const s of his) {
    const poly = footprintOf(s) as Flat[];
    let least = Infinity, to = "", first = Infinity;
    const nearTo = new Set<string>();
    for (const o of others) {
      const g = gapBetween(poly, o.poly);
      const c = classOf(o.id);
      const own = c === FIRST;
      if (r.by[c] === undefined || g < r.by[c]) r.by[c] = g;
      if (g < (own ? PARTED_LEAST_M : ROOM_LEAST_M) - 1e-9) nearTo.add(c);
      if (own) first = Math.min(first, g);
      else if (g < least) { least = g; to = o.id; }
    }
    for (const c of nearTo) r.nearBy[c] = (r.nearBy[c] ?? 0) + 1;
    if (least < ROOM_LEAST_M - 1e-9) r.near++;
    if (first < PARTED_LEAST_M - 1e-9) r.nearFirst++;
    r.leastFirst = Math.min(r.leastFirst, first);
    if (least < r.least) { r.least = least; r.leastTo = to; r.leastOf = s.id; }
    r.rail = Math.min(r.rail, ...poly.map((c) => TABLE.feltRadius - Math.hypot(c[0], c[1])));
  }
  return r;
};

describe("Vince's second pile is 3 mm or more from every other thing (the lead's B4843 (2))", () => {
  const mm = (v: number) => (v * 1000).toFixed(2);
  const reads = ([["setTable (the start of a night)", setTable], ["setPictureT (T's key)", setPictureT]] as const).map(([name, init]) => readTable(name, init));

  it.each(reads.map((r) => [r.table, r] as [string, Read]))(`%s: of ${STACKS} stacks laid on his second pile, none is nearer than ${ROOM_LEAST_M * 1000} mm to another thing, nor nearer than ${PARTED_LEAST_M * 1000} mm to a stack of his own first pile`, (_name, r) => {
    console.log(
      `MEASURED ${SEAT}'s second pile, ${r.table}: ${r.stacks} stacks read; nearer than ${ROOM_LEAST_M * 1000} mm to another thing (his own first pile left out): ${r.near} of ${r.stacks}; the least ${mm(r.least)} mm (${r.leastOf} to ${r.leastTo}); ` +
      `nearer than ${PARTED_LEAST_M * 1000} mm to a stack of his own first pile: ${r.nearFirst} of ${r.stacks}; the least ${mm(r.leastFirst)} mm; ` +
      `the least by neighbour: ${Object.entries(r.by).sort((a, b) => a[1] - b[1]).slice(0, 8).map(([k, g]) => `${k} ${mm(g)} (${r.nearBy[k] ?? 0} of ${r.stacks} nearer than its bar)`).join(", ")}; the felt's edge ${mm(r.rail)} mm (no bar)`,
    );
    expect(r.stacks).toBe(STACKS);
    expect(r.near, `${r.table}: ${r.near} of ${r.stacks} stacks nearer than ${ROOM_LEAST_M * 1000} mm; the least ${mm(r.least)} mm, ${r.leastOf} to ${r.leastTo}`).toBe(0);
    expect(r.nearFirst, `${r.table}: ${r.nearFirst} of ${r.stacks} stacks nearer than ${PARTED_LEAST_M * 1000} mm to a stack of his own first pile; the least ${mm(r.leastFirst)} mm`).toBe(0);
  });
});
