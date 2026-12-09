// NO PLACE OF AN ORDER'S LIST LIES ON THE LINE (the lead's B4526 (1), Dec 8, 2026: "The betting line is a
// thing of the table from now: no place of a bought or served thing may have an outline over a stitch or its
// middle past the line. YES to the row: a TEST commit of its own, red first: no place of any order's list
// lies across the line's stitches or has its middle past the line.")
//
// The line is the table model's part `table.the-line`: pipeline/blender/table/build_table.py,
// `build_betting_line`: on the ring of table.layout.json's line.radiusM, 24 stitches a seat over
// line.halfAngleDeg either side of each of the four seats' directions, each a cord of radius 2.2 mm (4.4 mm
// wide), 0.52 of its step long. It is drawn only: no thing, no kind, no body of the table's list names it,
// so the search (`landingFor`), `firstClear`, `roomAt` and the solver do not know it, and the maker of the
// lists (serve-list.ts) puts places across it.
//
// MEASURED before any mend (9b6eac12, the darts' sixth place (0.17, 0.05) turned 0, drawn by the lead's B4446):
// 6 stitches lie under a dart's outline, and one dart's middle is 158.1 mm from the table's middle, inside
// the ring of 160 mm: past the line by the game's own rule (money.ts, `isPastTheLine`).
//
// What is asked, of every place of every list of serve-places.json as the game reads it (`servePlacesOf`),
// for each thing of the order where it comes to rest on that place (`memberStep`, `landingQ`):
//   1. its outline seen from above (`footprintOf`) is over no stitch;
//   2. its middle is not past the line.
// The mend is the maker's (B4526 (2)), not this row's.
//
// BOTH LINES (the lead's B4544 (2), Dec 8, 2026: "The line's kind: the row holds both lines. A place is red if
// it lies over the film model's stitches or over the rough tier's; print the count by tier."). The rough
// tier's line is drawn by src/scenes/table/draw.ts: 9 stitches a seat, each a band 8 mm wide on the same ring
// over 0.76 of its step, begun 0.12 of a step in; table.layout.json's line.stitchesPerSeat and line.widthM
// name the same two numbers. Each of its stitches is held here as the six pieces `arc` draws it with.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { Thing } from "../src/core/world";
import { BOUGHT, isPastTheLine, servePlacesOf } from "../src/scenes/table";
import { memberStep } from "../src/scenes/table/bought";
import { footprintOf, gapBetween, landingQ } from "../src/scenes/table/landing";
import { hasKind, kindOf } from "../src/scenes/table/kinds";
import { LINE, SEATS, SEAT_NAMES, TABLE, type Flat } from "../src/scenes/table/layout";

/** As build_table.py's `build_betting_line` has them; the first row below holds them to that file. */
const STITCHES_A_SEAT = 24;
const CORD_RADIUS_M = 0.0022;
const DASH_OF_STEP = 0.52;
/** As src/scenes/table/draw.ts draws the rough tier's line; the first row below holds them to that file. */
const ROUGH_STITCHES_A_SEAT = 9;
const ROUGH_WIDTH_M = 0.008;
const ROUGH_BEGUN_OF_STEP = 0.12;
const ROUGH_DASH_OF_STEP = 0.76;
const ROUGH_PIECES = 6;

interface Stitch {
  name: string;
  /** Convex pieces; a thing is over the stitch when it is over any of them. */
  pieces: Flat[][];
}

/** The stitches seen from above: each the band of the cord's width over the stitch's arc of the ring. */
const stitches = (): Stitch[] => {
  const out: Stitch[] = [];
  const step = (2 * LINE.halfAngle) / STITCHES_A_SEAT;
  const at = (r: number, a: number): Flat => [r * Math.cos(a), r * Math.sin(a)];
  const outer = LINE.radius + CORD_RADIUS_M;
  const inner = LINE.radius - CORD_RADIUS_M;
  for (let seat = 0; seat < 4; seat++) {
    for (let k = 0; k < STITCHES_A_SEAT; k++) {
      const mid = seat * (Math.PI / 2) - LINE.halfAngle + step * (k + 0.5);
      const a0 = mid - (step * DASH_OF_STEP) / 2;
      const a1 = mid + (step * DASH_OF_STEP) / 2;
      // Convex: the inner chord and three points of the outer arc (the arc bulges 0.006 mm past its chord).
      out.push({ name: `stitch ${seat * STITCHES_A_SEAT + k}`, pieces: [[at(inner, a0), at(outer, a0), at(outer, mid), at(outer, a1), at(inner, a1)]] });
    }
  }
  return out;
};

/** The rough tier's stitches seen from above, by draw.ts's own angles: from +z toward +x about each seat. */
const roughStitches = (): Stitch[] => {
  const out: Stitch[] = [];
  const span = (2 * LINE.halfAngle) / ROUGH_STITCHES_A_SEAT;
  const at = (r: number, a: number): Flat => [Math.sin(a) * r, Math.cos(a) * r];
  const inner = LINE.radius - ROUGH_WIDTH_M / 2;
  const outer = LINE.radius + ROUGH_WIDTH_M / 2;
  for (const name of SEAT_NAMES) {
    const f = SEATS[name].facing;
    const middle = Math.atan2(-f[0], -f[1]);
    for (let i = 0; i < ROUGH_STITCHES_A_SEAT; i++) {
      const from = middle - LINE.halfAngle + span * (i + ROUGH_BEGUN_OF_STEP);
      const to = from + span * ROUGH_DASH_OF_STEP;
      const pieces: Flat[][] = [];
      for (let k = 0; k < ROUGH_PIECES; k++) {
        const a0 = from + ((to - from) * k) / ROUGH_PIECES;
        const a1 = from + ((to - from) * (k + 1)) / ROUGH_PIECES;
        pieces.push([at(inner, a0), at(outer, a0), at(outer, a1), at(inner, a1)]);
      }
      out.push({ name: `rough stitch ${i} before ${name}`, pieces });
    }
  }
  return out;
};

const ITEMS = Object.keys(BOUGHT);
/** The things of an order at rest on a place of its list. */
const atRest = (item: string, place: { at: Flat; yaw: number }): Thing[] => {
  const row = BOUGHT[item];
  const kind = kindOf(row.kind);
  return Array.from({ length: Math.max(1, Math.floor(row.count)) }, (_, n) => {
    const s = memberStep(item, n, place.yaw);
    return { id: `rest.${item}.${n + 1}`, kind: row.kind, p: [place.at[0] + s[0], TABLE.feltY + kind.size[1] / 2, place.at[1] + s[1]], q: landingQ(place.yaw), v: [0, 0, 0], w: [0, 0, 0], asleep: true, heldBy: null, where: "table", owner: "You", data: {} } as unknown as Thing;
  });
};
const degrees = (yaw: number): number => Math.round((yaw * 180) / Math.PI);

describe("the line's stitches and the places of the lists (B4526 (1))", () => {
  const line = stitches();
  const rough = roughStitches();
  /** Per order: places of its list, and how many of them are red by each cause. Printed by the last row. */
  const counted: { item: string; places: number; film: number; rough: number; past: number; any: number }[] = [];

  it("the stitches here are the stitches the table's model is built with", () => {
    const py = readFileSync("pipeline/blender/table/build_table.py", "utf8");
    const from = py.indexOf("def build_betting_line");
    const body = py.slice(from, py.indexOf("\ndef ", from + 1));
    expect(from).toBeGreaterThan(-1);
    expect(body).toContain(`stitches = ${STITCHES_A_SEAT}\n`);
    expect(body).toContain(`cord_r = ${CORD_RADIUS_M}\n`);
    expect(body).toContain(`dash_len = step * ${DASH_OF_STEP}\n`);
    expect(body).toContain("seat_angles = [0.0, math.pi * 0.5, math.pi, math.pi * 1.5]");
    const layout = JSON.parse(readFileSync("pipeline/blender/table/table.layout.json", "utf8")) as { line: { radiusM: number; halfAngleDeg: number } };
    expect(layout.line.radiusM).toBe(LINE.radius);
    expect((layout.line.halfAngleDeg * Math.PI) / 180).toBeCloseTo(LINE.halfAngle, 12);
    expect(line.length).toBe(4 * STITCHES_A_SEAT);
  });

  it("the rough tier's stitches here are the stitches draw.ts draws", () => {
    const ts = readFileSync("src/scenes/table/draw.ts", "utf8");
    expect(ts).toContain(`const STITCHES = ${ROUGH_STITCHES_A_SEAT};\n`);
    expect(ts).toContain(`const from = middle - LINE.halfAngle + span * (i + ${ROUGH_BEGUN_OF_STEP});`);
    expect(ts).toContain(`stitches.push(arc(LINE.radius, ${ROUGH_WIDTH_M}, from, from + span * ${ROUGH_DASH_OF_STEP}, TABLE.feltY + 0.0012));`);
    expect(ts).toContain(`const steps = ${ROUGH_PIECES};\n`);
    const layout = JSON.parse(readFileSync("pipeline/blender/table/table.layout.json", "utf8")) as { line: { stitchesPerSeat: number; widthM: number } };
    expect(layout.line.stitchesPerSeat).toBe(ROUGH_STITCHES_A_SEAT);
    expect(layout.line.widthM).toBe(ROUGH_WIDTH_M);
    expect(rough.length).toBe(4 * ROUGH_STITCHES_A_SEAT);
  });

  it.each(ITEMS)("%s: no place of its list has a thing's outline over a stitch of the line, the film's or the rough tier's, or a thing's middle past the line", (item) => {
    if (!hasKind(BOUGHT[item].kind)) return;
    const wrong: string[] = [];
    const count = { item, places: servePlacesOf(item).length, film: 0, rough: 0, past: 0, any: 0 };
    servePlacesOf(item).forEach((place, n) => {
      const over = new Set<string>();
      const overRough = new Set<string>();
      const past: string[] = [];
      for (const thing of atRest(item, place)) {
        const outline = footprintOf(thing) as Flat[];
        for (const stitch of line) if (stitch.pieces.some((piece) => gapBetween(outline, piece) <= 0)) over.add(stitch.name);
        for (const stitch of rough) if (stitch.pieces.some((piece) => gapBetween(outline, piece) <= 0)) overRough.add(stitch.name);
        if (isPastTheLine([thing.p[0], thing.p[2]])) past.push(`${thing.id} ${(Math.hypot(thing.p[0], thing.p[2]) * 1000).toFixed(1)} mm from the middle`);
      }
      if (over.size > 0) count.film++;
      if (overRough.size > 0) count.rough++;
      if (past.length > 0) count.past++;
      if (over.size > 0 || overRough.size > 0 || past.length > 0) {
        count.any++;
        wrong.push(`place ${n + 1} (${place.at[0]}, ${place.at[1]}) turned ${degrees(place.yaw)}: ${over.size} of the film's stitches and ${overRough.size} of the rough tier's under an outline${past.length ? `; past the line: ${past.join(", ")}` : ""}`);
      }
    });
    counted.push(count);
    expect(wrong, `${item}: ${wrong.length} of ${count.places} places of its list lie on the line (over the film's stitches ${count.film}, over the rough tier's ${count.rough}, a middle past the line ${count.past}): ${wrong.join(" | ")}`).toEqual([]);
  });

  it("the count by tier is printed (B4544 (2))", () => {
    const sum = (key: "places" | "film" | "rough" | "past" | "any"): number => counted.reduce((a, c) => a + c[key], 0);
    const rows = counted.map((c) => `  ${c.item}: ${c.any} of ${c.places} places red; over the film's stitches ${c.film}; over the rough tier's ${c.rough}; a middle past the line ${c.past}`);
    console.log(`MEASURED the places of the lists on the line, by tier (${counted.length} orders, ${sum("places")} places): red ${sum("any")}; over the film's stitches ${sum("film")}; over the rough tier's ${sum("rough")}; a middle past the line ${sum("past")}; orders red ${counted.filter((c) => c.any > 0).length}\n${rows.join("\n")}`);
    expect(counted.length).toBeGreaterThan(0);
  });
});
