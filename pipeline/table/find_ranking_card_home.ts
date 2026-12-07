// The ranking card's home by the lead's rule of B1382 (2), Dec 6, 2026:
//   "the new home is the place nearest the present one, wholly on the player's side of his line, whose outline
//    stands at least 20 mm clear of (i) the three straight ways from his money's places to the pot's middle,
//    each taken as wide as its widest pile, (ii) his cards' row, his glass, the roll and the keys, (iii) the rail."
//
//   npx tsx pipeline/table/find_ranking_card_home.ts [--without dice.0,dice.1] [--out out/work/ranking_card_home.json]
//
// How each word is read here:
//   - The table is the night's own, as `system.init` lays it, on the seeds SEEDS below (a pile's stacks are
//     scattered by the seed: money.ts, PILE_SCATTER_M). A place counts only if it counts on every seed.
//   - The card is the card as it is (kinds.ts), turned as it lies now (90 degrees) first; the other turn
//     (0 degrees, its top edge away from the player) is searched too and printed beside it.
//   - "wholly on the player's side of his line": no point of the outline is across his line (money.ts,
//     isPastLineOf: inside the ring of LINE.radius, or on the far half of the felt).
//   - (i) a way: the outline round a money place's things (a pile's stacks as they lie; the roll) swept straight
//     until the place's middle is at the pot's middle. So a way is as wide as its pile is at its widest across
//     the way.
//   - (ii) his five card places (landing.ts, the fixed places), his glass, the roll and the keys, each as it lies.
//   - (iii) the rail: the felt's edge (TABLE.feltRadius).
//   - NOT IN THE RULE, AND HELD HERE TOO, the bars the card's place has already:
//       REST_M (5.0 mm, the lead's B1235, 1; tests/table.layout.test.ts) or more from every other thing as it
//       lies (the ashtray, the dice, the house card, the bottle, the lighter, the piles), on the night's table
//       and on picture T's (setPictureT: the cards dealt to their rows);
//       CLEAR_OF_LINE_M (5 mm) of felt between it and the gold line's cord (the cord's middle on LINE.radius,
//       2.2 mm to each side: the search of B603, so that no stitch lies on its face from the seat);
//       its middle inside T's seated reach (layout.ts, insideReach).
//     Without the first the nearest place by the rule alone lies on a die and the house card; both are printed.
// The grid is 1 mm. Nothing is written into the source: the place goes into layout.ts by hand.
import fs from "node:fs";
import path from "node:path";
import { clockNumbers, config } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld, type Ctx, type Thing } from "../../src/core/world";
import { LINE, PLACES, TABLE, blockersOf, footprintOf, gapBetween, hullOf, insideReach, kindOf, landingFor, orderKind, serveCarry, setPictureT, shapeAt, system } from "../../src/scenes/table";
import { isPastLineOf, moneyOf } from "../../src/scenes/table/money";

type Flat = [number, number];
const SEEDS = [config.seed, 2, 5, 9];
const CLEAR_M = 0.02;
const REST_M = 0.005;
/** The home the card had until B1382 (2): (0, 0.170), turned a quarter. The rule's "present one". */
const OLD_HOME: Flat = [0, 0.17];
const CORD_HALF_M = 0.0022;
const CLEAR_OF_LINE_M = 0.005;
const GRID_M = 0.001;
const arg = (name: string): string | undefined => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : undefined; };
const outFile = arg("--out") ?? "out/work/ranking_card_home.json";
/** --without dice.0,dice.1 : the search as it would be with those things taken off the table (what moving them would free). */
const without = new Set((arg("--without") ?? "").split(",").filter(Boolean));
const deg = (d: number) => (d * Math.PI) / 180;

interface Shape { what: string; poly: Flat[]; c: Flat; r: number; least: number; rule: boolean }
const shape = (what: string, poly: Flat[], least: number, rule: boolean): Shape => {
  let cx = 0;
  let cz = 0;
  for (const p of poly) { cx += p[0]; cz += p[1]; }
  cx /= poly.length;
  cz /= poly.length;
  let r = 0;
  for (const p of poly) r = Math.max(r, Math.hypot(p[0] - cx, p[1] - cz));
  return { what, poly, c: [cx, cz], r, least, rule };
};

/** What the card must stand clear of on one seed's table. */
const shapesOf = (seed: number): { shapes: Shape[]; home: Flat; yaw: number; ways: { from: Flat; wide: number; ids: number }[] } => {
  const world = emptyWorld(config, seed);
  const ctx: Ctx = { config, random: createRandom(seed), clock: clockNumbers() };
  system.init(world, ctx);
  const list = world.things.list;
  const card = list.find((t) => t.kind === "ranking_card")!;
  const shapes: Shape[] = [];
  // (i) the ways of his money's places.
  const places: Thing[][] = [];
  for (const t of moneyOf(world.things, "You")) {
    const p = places.find((q) => Math.hypot(q[0].p[0] - t.p[0], q[0].p[2] - t.p[2]) < 0.03);
    if (p) p.push(t);
    else places.push([t]);
  }
  const ways: { from: Flat; wide: number; ids: number }[] = [];
  for (const pile of places) {
    const pts: Flat[] = [];
    for (const t of pile) pts.push(...footprintOf(t));
    const mx = pile.reduce((a, t) => a + t.p[0], 0) / pile.length;
    const mz = pile.reduce((a, t) => a + t.p[2], 0) / pile.length;
    const swept = hullOf([...pts, ...pts.map((p): Flat => [p[0] - mx, p[1] - mz])]);
    // How wide it is across the way.
    const far = Math.hypot(mx, mz);
    const across = pts.map((p) => (p[0] * mz - p[1] * mx) / far);
    ways.push({ from: [mx, mz], wide: Math.max(...across) - Math.min(...across), ids: pile.length });
    shapes.push(shape(`the way of ${pile[0].kind === "roll" ? "the roll" : `the pile of ${pile.length}`} at (${mx.toFixed(3)}, ${mz.toFixed(3)})`, swept, CLEAR_M, true));
  }
  // (ii) his card places, his glass, the roll, the keys; and every other thing, by the layout's bar.
  for (const b of blockersOf(list, false, new Set([card.id]))) {
    if (/^You's card place/.test(b.what)) shapes.push(shape(b.what, b.poly as Flat[], CLEAR_M, true));
  }
  for (const t of list) {
    if (t === card || without.has(t.id) || t.where !== "table" || Math.hypot(t.p[0], t.p[2]) > TABLE.radius) continue;
    const named = t.id === "glass.You" || t.id === "keys" || (t.kind === "roll" && t.owner === "You");
    shapes.push(shape(t.id, footprintOf(t) as Flat[], named ? CLEAR_M : REST_M, named));
  }
  // Picture T's table: the same things, and the cards dealt to their rows.
  const t = emptyWorld(config, seed);
  setPictureT(t.things);
  for (const g of t.things.list) {
    if (g.kind === "ranking_card" || without.has(g.id) || g.where !== "table" || Math.hypot(g.p[0], g.p[2]) > TABLE.radius) continue;
    shapes.push(shape(`${g.id} (picture T)`, footprintOf(g) as Flat[], REST_M, false));
  }
  return { shapes, home: OLD_HOME, yaw: 90, ways };
};

const tables = SEEDS.map(shapesOf);
const kind = kindOf("ranking_card");
const reach = Math.hypot(kind.size[0], kind.size[2]) / 2;
const origin: Flat[] = [[0, 0], [1e-7, 0], [0, 1e-7]];

/** What turns a place away: "" when it counts. `ruleOnly`: the lead's rule alone, without the layout's bar. */
const wrong = (x: number, z: number, yaw: number, ruleOnly: boolean): string => {
  const poly = shapeAt(kind, x, z, yaw) as Flat[];
  for (const p of poly) {
    if (Math.hypot(p[0], p[1]) > TABLE.feltRadius - CLEAR_M) return "the rail";
    if (isPastLineOf("You", p)) return "his line";
  }
  if (gapBetween(poly, origin) < LINE.radius) return "his line";
  if (!ruleOnly && gapBetween(poly, origin) < LINE.radius + CORD_HALF_M + CLEAR_OF_LINE_M) return "the gold line's cord";
  if (!ruleOnly && !insideReach([x, z])) return "T's seated reach";
  for (const table of tables) for (const s of table.shapes) {
    if (ruleOnly && !s.rule) continue;
    if (Math.hypot(x - s.c[0], z - s.c[1]) - reach - s.r >= s.least) continue;
    if (gapBetween(poly, s.poly) < s.least) return s.what;
  }
  return "";
};

const home = tables[0].home;
const n = Math.round(TABLE.feltRadius / GRID_M);
const cells: { x: number; z: number; d: number }[] = [];
for (let ix = -n; ix <= n; ix++) for (let iz = 0; iz <= n; iz++) {
  const x = ix * GRID_M;
  const z = iz * GRID_M;
  if (Math.hypot(x, z) > TABLE.feltRadius) continue;
  cells.push({ x, z, d: Math.hypot(x - home[0], z - home[1]) });
}
cells.sort((a, b) => a.d - b.d || a.x - b.x || a.z - b.z);

// --keep-serves <file>: the bar of the lead's B457 as well, "with every serve's landing as it was": the places
// that count are walked nearest first, the card is laid at each, and the lists of places a bought thing lands
// on (serve-list.ts) are made anew; the first place at which the file is the file given is printed.
const keep = process.argv.indexOf("--keep-serves");
const keepFile = keep >= 0 ? (JSON.parse(fs.readFileSync(process.argv[keep + 1], "utf8")) as { places: Record<string, number[][]> }) : null;
const rankingPart = PLACES.find((p) => p.id === "ranking_card")!.parts[0] as { at: Flat; yaw: number };
let fresh = 0;
const servesAt = async (x: number, z: number, yaw: number): Promise<{ firstsKept: number; fileKept: boolean | null; lists: string }> => {
  rankingPart.at = [x, z];
  rankingPart.yaw = yaw;
  const t = emptyWorld(config, SEEDS[0]);
  setPictureT(t.things);
  let kept = 0;
  const items = Object.keys(keepFile!.places).filter((item) => keepFile!.places[item].length > 0);
  for (const item of items) {
    const k = orderKind(item)!;
    const l = landingFor(t.things.list, k, serveCarry(k));
    const was = keepFile!.places[item][0];
    if (l.on === "felt" && +l.at[0].toFixed(4) === was[0] && +l.at[1].toFixed(4) === was[1] && Math.round((l.yaw * 180) / Math.PI) === was[2]) kept++;
  }
  if (kept < items.length) return { firstsKept: kept, fileKept: null, lists: "" };
  // The whole file, with a maker that has not kept another place's answers.
  const maker = (await import(`../../src/scenes/table/serve-list.ts?fresh=${fresh++}`)) as typeof import("../../src/scenes/table/serve-list");
  const made = maker.makeServeFile().places as Record<string, number[][]>;
  const differ = Object.keys(made).filter((item) => JSON.stringify(made[item]) !== JSON.stringify(keepFile!.places[item]));
  return { firstsKept: kept, fileKept: differ.length === 0, lists: differ.join(", ") };
};

if (keepFile) {
  // The tool read against itself: at the old home the file given must be the file made.
  const r = await servesAt(OLD_HOME[0], OLD_HOME[1], deg(90));
  console.log(`the serves at the old home (${OLD_HOME.join(", ")}), yaw 90: ${r.firstsKept} of 17 first places as in the file, the whole file ${r.fileKept ? "the same" : `NOT the same (${r.lists})`}`);
}
const found: Record<string, unknown>[] = [];
for (const yawDeg of [90, 0]) for (const ruleOnly of [false, true]) {
  let hit: { x: number; z: number; d: number } | null = null;
  let count = 0;
  const counting: { x: number; z: number; d: number }[] = [];
  for (const c of cells) {
    if (wrong(c.x, c.z, deg(yawDeg), ruleOnly)) continue;
    count++;
    hit ??= c;
    counting.push(c);
  }
  if (!ruleOnly && counting.length) {
    const xs = counting.map((c) => c.x);
    const zs = counting.map((c) => c.z);
    console.log(`   the places that count lie in x ${Math.min(...xs).toFixed(3)}..${Math.max(...xs).toFixed(3)}, z ${Math.min(...zs).toFixed(3)}..${Math.max(...zs).toFixed(3)}`);
  }
  if (keepFile && !ruleOnly) {
    // Every 10 mm of the places that count (the serves' own grid), nearest first.
    let tried = 0;
    let most = 0;
    let got: { x: number; z: number; d: number } | null = null;
    let nearMiss = "";
    for (const c of counting) {
      if (Math.abs(c.x * 100 - Math.round(c.x * 100)) > 1e-6 || Math.abs(c.z * 100 - Math.round(c.z * 100)) > 1e-6) continue;
      tried++;
      const r = await servesAt(c.x, c.z, deg(yawDeg));
      most = Math.max(most, r.firstsKept);
      if (r.fileKept === false && !nearMiss) nearMiss = `(${c.x.toFixed(3)}, ${c.z.toFixed(3)}) keeps every first place and changes the lists of ${r.lists}`;
      if (r.fileKept) {
        got = c;
        break;
      }
    }
    console.log(`yaw ${yawDeg}, the serves kept as well: ${tried} places tried on a 10 mm grid; ${got ? `nearest (${got.x.toFixed(3)}, ${got.z.toFixed(3)}), ${(got.d * 1000).toFixed(1)} mm from the present home` : `NONE; the most first places kept at one place ${most} of 17`}${nearMiss ? `; ${nearMiss}` : ""}`);
    if (got) hit = got;
  }
  const row: Record<string, unknown> = { yawDegrees: yawDeg, bars: ruleOnly ? "the rule of B1382 (2) alone" : "the rule and the bars the place has already", placesThatCount: count };
  if (hit) {
    const poly = shapeAt(kind, hit.x, hit.z, deg(yawDeg)) as Flat[];
    const gaps: { what: string; mm: number }[] = [];
    for (const s of tables[0].shapes) gaps.push({ what: s.what, mm: +(gapBetween(poly, s.poly) * 1000).toFixed(1) });
    gaps.sort((a, b) => a.mm - b.mm);
    Object.assign(row, {
      at: [+hit.x.toFixed(3), +hit.z.toFixed(3)],
      fromThePresentHomeMm: +(hit.d * 1000).toFixed(1),
      outline: poly.map((p) => [+p[0].toFixed(4), +p[1].toFixed(4)]),
      toHisLineMm: +((gapBetween(poly, origin) - LINE.radius) * 1000).toFixed(1),
      toTheFeltsEdgeMm: +((TABLE.feltRadius - Math.max(...poly.map((p) => Math.hypot(p[0], p[1])))) * 1000).toFixed(1),
      nearest: gaps.slice(0, 8),
      // The straight way from the player's right shoulder at rest (the hands' builder's (0.2, 1.04, 0.9)) to the card's middle on the felt.
      fromHisRightShoulderM: +Math.hypot(hit.x - 0.2, TABLE.feltY - 1.04, hit.z - 0.9).toFixed(3),
    });
  }
  found.push(row);
  console.log(`yaw ${yawDeg}, ${row.bars}: ${count} places count; nearest ${hit ? `(${hit.x.toFixed(3)}, ${hit.z.toFixed(3)}), ${(hit.d * 1000).toFixed(1)} mm from the present home` : "NONE"}`);
  if (hit) console.log(`   from his right shoulder ${row.fromHisRightShoulderM} m (the present home ${Math.hypot(home[0] - 0.2, TABLE.feltY - 1.04, home[1] - 0.9).toFixed(3)} m)`);
  if (hit) console.log(`   to his line ${row.toHisLineMm} mm, to the felt's edge ${row.toTheFeltsEdgeMm} mm; nearest: ${(row.nearest as { what: string; mm: number }[]).map((g) => `${g.what} ${g.mm}`).join("; ")}`);
}
// What turns the present home away.
const now: string[] = [];
{
  const poly = shapeAt(kind, home[0], home[1], deg(90)) as Flat[];
  if (gapBetween(poly, origin) < LINE.radius) now.push(`his line (${((gapBetween(poly, origin) - LINE.radius) * 1000).toFixed(1)} mm)`);
  for (const s of tables[0].shapes) {
    const g = gapBetween(poly, s.poly);
    if (g < s.least) now.push(`${s.what} (${(g * 1000).toFixed(1)} mm of ${(s.least * 1000).toFixed(0)})`);
  }
}
console.log(`the present home (${home[0]}, ${home[1]}), yaw 90, is turned away by: ${now.join("; ")}`);
console.log(`the ways (seed ${SEEDS[0]}): ${tables[0].ways.map((w) => `from (${w.from[0].toFixed(3)}, ${w.from[1].toFixed(3)}), ${w.ids} thing(s), ${(w.wide * 1000).toFixed(1)} mm wide`).join("; ")}`);
fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, JSON.stringify({ seeds: SEEDS, clearM: CLEAR_M, gridM: GRID_M, presentHome: home, presentHomeTurnedAwayBy: now, ways: tables[0].ways, found }, null, 1));
console.log(`written ${outFile}`);
