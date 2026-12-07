// THE BUY CARD DOES NOT LIE UNDER HIS RESTING RIGHT HAND (the lead's B1722, 3: a row first; B1749, 1: "the card
// moves, the hands' rest does not"; B1768, 4: the card's way is left, by 45 mm, to (0.010, 0.29), the table's
// 0e33b7f5). The house card is the card he buys from; where it lies is the table's, where his hands rest is the
// hands'. This row reads the two together, so it is read on a tree that has both.
//
// How it is read, on every tick of hand.whole on seeds 1987, 2, 5 and 9:
//   - the card is the thing of kind house_card while it lies on the table (ThingShape.where "table"): its top
//     face, as points GRID_M apart over its own rectangle (ThingShape.flatHalf, turned as the card is turned);
//   - a hand RESTS on a tick when it holds nothing and its wrist has stood still (under STILL_MM a tick) for
//     REST_TICKS ticks up to that tick;
//   - the hand's solid is read from the hands' own 25 joints (src/hands/skeleton.ts, jointsOf): a ball at the
//     wrist (HAND.wristRadius), a rod from the wrist to each finger's root and on to its knuckle
//     (HAND.knuckleRadius), and a rod along each of the three bones of every finger and of the thumb
//     (HAND.tipRadius). The sleeve is not read: it lies on his side of the wrist;
//   - FROM HIS EYES (the world's head): a point of the card's face is hidden when the straight line from the eye
//     to it passes through the hand's solid. FROM ABOVE: a point is under the hand when the upright line through
//     it does.
// The bar (the lead's B1865, 3, Dec 6, 2026: "the reading that binds is from the player's eyes. Bar: at rest, both
// hands, the four seeds, 0 of the card's 1014 face points hidden"): on no tick on which a hand rests is any point
// of the card's face hidden from his eyes by it, or under it. Both hands.
//
// THE FACE AS IT IS DRAWN (the lead's B1978, 3, Dec 6, 2026: "The row reads the face as it is drawn. If the card is
// drawn with corners of 6 mm, a point outside that outline is no point of the card's face ... the hands' builder
// cuts his row's points to the outline made from that same number, read from the shop's code, and prints how many
// points the cut takes away. The table's flatHalf stays a rectangle"). The grid is laid over the table's rectangle
// as before; where this tree's shop names the radius its plate is made from (src/shop/draw3d.ts,
// HOUSE_CARD_CORNER_M, the shop's d7d4719c) a point is a point of the face only where the shop's own reading says
// so (onHouseCardPlate, with that number), and the row prints the radius and the points cut. On a tree whose shop
// names no radius nothing is cut and the row says so. The bar is unchanged: 0 hidden, 0 under.
//
// THE BAR AS RESTATED (the lead's B2289, 3, Dec 7, 2026: "tests/hands.buycard is restated row first on your branch:
// no hidden point lies on a word, figure, tab, tile, badge or picture; at most 5 of 1002 points hidden; at most 1
// hidden point on the border's line"). Why (B2278, B2289): with the ashtray at (-0.152, 0.182) and the house card at
// (0.005, 0.286), the table's 6a92fe0b, the resting right hand hides 5 of the 1002 points on every tick it rests:
// three on the card's right edge, one on his edge and one at the lower right corner. A place with 0 hidden stands
// the card 2.28 mm from the ashtray, under the 3 mm the table rests things at, and a card shoved to the left then
// passes the ashtray (tests/table.cardstop). B1865 (3)'s reason is what the player reads from his eyes; the border's
// line is not a thing he reads.
//
// WHAT A HIDDEN POINT LIES ON is read from the shop's own code, on the face as it is printed (src/shop/touch.ts,
// cardPointOfUv: u across from the card's left, v up from the edge on his side):
//   - A PRINT: the point is in a tab's or a tile's box of the card's grid (src/shop/card.ts, getHouseCardLayout), on
//     any of the card's categories and on the face the world shows on that tick. A lying card shows its grid
//     (src/shop/menu.ts, putDownHouseCard), and on the grid every word, figure, badge and picture is drawn inside a
//     tab or a tile (src/shop/draw3d.ts, renderHouseCardCanvas). Should the world's face on a resting tick be the
//     thing's big view, every hidden point inside the border's inner line counts as on a print.
//   - THE BORDER'S LINE: the point is within half a line's width of one of the two lines of the double border. Their
//     insets, widths and corners are numbers written out in renderHouseCardCanvas ("Double crimson diner border");
//     the row reads them out of that file's text and fails by name if they are no longer written so. BORDER_SLACK
//     is added to the half width: the card's canvas rounds the insets to whole pixels (0.14 mm at 512 px).
//   - THE GROUND: any other point (the card's stock, the rule under the grid, the coffee ring).
// From above nothing is restated: 0 points under a resting hand.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { startNight } from "../src/capture/worldtake";
import type { HandSide, Vec3 } from "../src/core/world";
import { rot } from "../src/hands/math";
import { HAND, jointPlace, jointsOf } from "../src/hands/skeleton";
import { tablePort } from "../src/hands/table-port";
import { getHouseCardLayout, type UvBox } from "../src/shop/card";
import { SHOP_CATEGORIES } from "../src/shop/catalog";
import { createHouseCardState } from "../src/shop/menu";
import { cardStateOfWorld } from "../src/shop/touch";
import { readTheList } from "../src/sound/testing/listread";

const SEEDS = [1987, 2, 5, 9];
const TICKS = 9300;
const SIDES: HandSide[] = ["left", "right"];
/** A wrist stands still when it moves less than this in a tick, mm. */
const STILL_MM = 0.01;
/** A hand rests when its wrist has stood still this many ticks. */
const REST_TICKS = 30;
/** The points of the card's face are this far apart, metres. */
const GRID_M = 0.005;

/** The most points of the card's face a resting hand may hide from his eyes (the lead's B2289, 3). */
const HIDDEN_MOST = 5;
/** The most hidden points that may lie on the border's line (B2289, 3). */
const ON_LINE_MOST = 1;
/** Added to half a border line's width, as a part of the card's width (0.19 mm): the canvas's whole pixels. */
const BORDER_SLACK = 0.001;

/** The double border as src/shop/draw3d.ts draws it: each line's inset, width and corner, as parts of the card's width. */
type BorderLine = { inset: number; width: number; corner: number };
const borderOfTheShop = (): BorderLine[] => {
  const text = readFileSync(resolve(__dirname, "../src/shop/draw3d.ts"), "utf8");
  const from = text.indexOf("// Double crimson diner border");
  const block = from < 0 ? "" : text.slice(from, text.indexOf("const layout = getHouseCardLayout", from));
  const num = (re: RegExp, what: string): number => {
    const m = re.exec(block);
    if (!m)
      throw new Error(
        `tests/hands.buycard: the border's ${what} is no longer written in src/shop/draw3d.ts (renderHouseCardCanvas, "Double crimson diner border") as this row reads it; the row's reading of the border's line is to be made again`,
      );
    return Number(m[1]);
  };
  return [
    {
      inset: num(/const padOut = Math\.round\(w \* ([\d.]+)\);/, "outer inset"),
      width: num(/ctx\.lineWidth = Math\.max\(3, w \* ([\d.]+)\);/, "outer line's width"),
      corner: num(/roundRect\(ctx, padOut, padOut, w - padOut \* 2, h - padOut \* 2, w \* ([\d.]+)\);/, "outer corner"),
    },
    {
      inset: num(/const padIn = Math\.round\(w \* ([\d.]+)\);/, "inner inset"),
      width: num(/ctx\.lineWidth = Math\.max\(1\.5, w \* ([\d.]+)\);/, "inner line's width"),
      corner: num(/roundRect\(ctx, padIn, padIn, w - padIn \* 2, h - padIn \* 2, w \* ([\d.]+)\);/, "inner corner"),
    },
  ];
};
/**
 * How far a point of the face stands outside (+) or inside (-) a border line's own path, in parts of the card's
 * width. `x` and `y` are from the card's middle, in parts of its width; `halfH` is half the card's height so.
 */
const offLine = (x: number, y: number, halfH: number, line: BorderLine): number => {
  const qx = Math.abs(x) - (0.5 - line.inset - line.corner);
  const qy = Math.abs(y) - (halfH - line.inset - line.corner);
  return (
    Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) +
    Math.min(Math.max(qx, qy), 0) -
    line.corner
  );
};

type Rod = { a: Vec3; b: Vec3; r: number };
const sub3 = (a: Vec3, b: Vec3): Vec3 => [
  a[0] - b[0],
  a[1] - b[1],
  a[2] - b[2],
];
const dot3 = (a: Vec3, b: Vec3): number =>
  a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** The least distance between the segments p1-q1 and p2-q2, metres. */
const segSeg = (p1: Vec3, q1: Vec3, p2: Vec3, q2: Vec3): number => {
  const d1 = sub3(q1, p1);
  const d2 = sub3(q2, p2);
  const r = sub3(p1, p2);
  const a = dot3(d1, d1);
  const e = dot3(d2, d2);
  const f = dot3(d2, r);
  let s = 0;
  let t = 0;
  if (a > 1e-12 && e > 1e-12) {
    const b = dot3(d1, d2);
    const c = dot3(d1, r);
    const den = a * e - b * b;
    s = den > 1e-12 ? Math.min(1, Math.max(0, (b * f - c * e) / den)) : 0;
    t = (b * s + f) / e;
    if (t < 0) {
      t = 0;
      s = Math.min(1, Math.max(0, -c / a));
    } else if (t > 1) {
      t = 1;
      s = Math.min(1, Math.max(0, (b - c) / a));
    }
  } else if (a > 1e-12) s = Math.min(1, Math.max(0, -dot3(d1, r) / a));
  else if (e > 1e-12) t = Math.min(1, Math.max(0, f / e));
  const x: Vec3 = [
    p1[0] + d1[0] * s - p2[0] - d2[0] * t,
    p1[1] + d1[1] * s - p2[1] - d2[1] * t,
    p1[2] + d1[2] * s - p2[2] - d2[2] * t,
  ];
  return Math.hypot(x[0], x[1], x[2]);
};
/** The hand's solid: the wrist's ball, and the rods of the palm, the fingers and the thumb. */
const solidOf = (joints: number[]): Rod[] => {
  const j = (i: number) => jointPlace(joints, i);
  const rods: Rod[] = [{ a: j(0), b: j(0), r: HAND.wristRadius }];
  rods.push({ a: j(0), b: j(1), r: HAND.knuckleRadius });
  for (let i = 1; i < 4; i++)
    rods.push({ a: j(i), b: j(i + 1), r: HAND.tipRadius });
  for (let f = 0; f < 4; f++) {
    const at = 5 + f * 5;
    rods.push({ a: j(0), b: j(at), r: HAND.knuckleRadius });
    rods.push({ a: j(at), b: j(at + 1), r: HAND.knuckleRadius });
    for (let i = 1; i < 4; i++)
      rods.push({ a: j(at + i), b: j(at + i + 1), r: HAND.tipRadius });
  }
  return rods;
};

describe("the buy card is not hidden by his resting hands (the lead's B1722, 3; B1865, 3; restated by B2289, 3)", () => {
  it(
    "at every tick of hand.whole on seeds 1987, 2, 5 and 9 on which a hand rests and the house card lies on the table, that hand hides from his eyes no point of the card's face that lies on a word, figure, tab, tile, badge or picture, at most 5 points in all and at most 1 on the border's line; no point is under it",
    { timeout: 600_000 },
    async () => {
      const read = await readTheList();
      console.log(`list read: ${read.said}`);
      const shop = (await import("../src/shop/draw3d")) as unknown as {
        HOUSE_CARD_CORNER_M?: number;
        onHouseCardPlate?: (x: number, z: number, r?: number) => boolean;
      };
      const cornerM =
        typeof shop.HOUSE_CARD_CORNER_M === "number" &&
        typeof shop.onHouseCardPlate === "function"
          ? shop.HOUSE_CARD_CORNER_M
          : null;
      /** Whether a point of the table's rectangle, in the card's own plane, is a point of the face as drawn. */
      const onFace = (u: number, v: number): boolean =>
        cornerM === null ||
        // (a hair inside, so a point on the rectangle's own edge is not lost to the last bit of a sum)
        shop.onHouseCardPlate!(u * (1 - 1e-9), v * (1 - 1e-9), cornerM);
      // What a hidden point lies on (this file's head).
      const border = borderOfTheShop();
      const gridBoxes: UvBox[] = [];
      for (const category of SHOP_CATEGORIES) {
        const state = createHouseCardState();
        state.category = category;
        state.view = "grid";
        state.selectedItemId = null;
        for (const region of getHouseCardLayout(state).regions)
          gridBoxes.push(region.uv);
      }
      console.log(
        `[buycard] the border as src/shop/draw3d.ts writes it, in parts of the card's width: ${border.map((l) => `inset ${l.inset}, width ${l.width}, corner ${l.corner}`).join("; ")}; ${gridBoxes.length} boxes of tabs and tiles over ${SHOP_CATEGORIES.length} categories`,
      );
      let cutSaid = false;
      for (const seed of SEEDS) {
        const night = startNight({ preset: "hand.whole", seed });
        const w = night.engine.world;
        const was: Record<HandSide, Vec3 | null> = { left: null, right: null };
        const still: Record<HandSide, number> = { left: 0, right: 0 };
        const row = () => ({
          rests: 0,
          hidTicks: 0,
          underTicks: 0,
          first: 0,
          last: 0,
          hidMost: 0,
          printMost: 0,
          lineMost: 0,
          underMost: 0,
          lie: "",
          points: 0,
          at: "",
        });
        const rows: Record<HandSide, ReturnType<typeof row>> = {
          left: row(),
          right: row(),
        };
        // (a hand at rest stands as it stood: one reading for each standing of the hand, the card and the eye)
        const readings = new Map<
          string,
          {
            hid: number;
            print: number;
            line: number;
            lie: string;
            under: number;
            points: number;
            cut: number;
          }
        >();
        let lies = 0;
        for (let t = 1; t <= TICKS; t++) {
          night.engine.step(1);
          const card = tablePort
            .all(w)
            .find((o) => o.kind === "house_card" && o.where === "table");
          if (card) lies++;
          for (const side of SIDES) {
            const hand = w.hands[side];
            const p = hand.wrist.p;
            const moved = was[side]
              ? Math.hypot(
                  p[0] - was[side]![0],
                  p[1] - was[side]![1],
                  p[2] - was[side]![2],
                ) * 1000
              : Infinity;
            was[side] = [p[0], p[1], p[2]];
            still[side] =
              hand.holds === null && moved < STILL_MM ? still[side] + 1 : 0;
            if (!card || !card.flatHalf || still[side] < REST_TICKS) continue;
            const eye = w.hands.head.p;
            const face = cardStateOfWorld(w);
            const key = JSON.stringify([
              face.view,
              face.category,
              face.selectedItemId,
              side,
              hand.wrist.p,
              hand.wrist.q,
              hand.pinch,
              hand.curl,
              card.p,
              card.q,
              eye,
            ]);
            let got = readings.get(key);
            if (!got) {
              const rods = solidOf(
                jointsOf(side, hand.wrist, hand.pinch, hand.curl),
              );
              const ax = rot(card.q, [1, 0, 0]);
              const az = rot(card.q, [0, 0, 1]);
              const top = card.p[1] + card.halfHeight;
              let hid = 0;
              let print = 0;
              let line = 0;
              const lie: string[] = [];
              const boxes = gridBoxes.concat(
                getHouseCardLayout(face).regions.map((region) => region.uv),
              );
              const wide = 2 * card.flatHalf[0];
              const high = 2 * card.flatHalf[1];
              let under = 0;
              let points = 0;
              let cut = 0;
              const nu = Math.round((2 * card.flatHalf[0]) / GRID_M);
              const nv = Math.round((2 * card.flatHalf[1]) / GRID_M);
              for (let iu = 0; iu <= nu; iu++)
                for (let iv = 0; iv <= nv; iv++) {
                  const u =
                    -card.flatHalf[0] + (2 * card.flatHalf[0] * iu) / nu;
                  const v =
                    -card.flatHalf[1] + (2 * card.flatHalf[1] * iv) / nv;
                  if (!onFace(u, v)) {
                    cut++;
                    continue;
                  }
                  const at: Vec3 = [
                    card.p[0] + ax[0] * u + az[0] * v,
                    top,
                    card.p[2] + ax[2] * u + az[2] * v,
                  ];
                  const up: Vec3 = [at[0], at[1] + 1, at[2]];
                  points++;
                  if (rods.some((r) => segSeg(eye, at, r.a, r.b) < r.r)) {
                    hid++;
                    // the face's own (u, v): src/shop/touch.ts, cardPointOfUv
                    const fu = u / wide + 0.5;
                    const fv = 0.5 - v / high;
                    const off = border.map((l) =>
                      offLine(u / wide, v / wide, high / (2 * wide), l),
                    );
                    const on =
                      boxes.some(
                        (b) =>
                          fu >= b[0] && fu <= b[2] && fv >= b[1] && fv <= b[3],
                      ) ||
                      (face.view === "detail" && off[1] < 0)
                        ? "a print"
                        : off.some(
                              (d, i) =>
                                Math.abs(d) <=
                                border[i].width / 2 + BORDER_SLACK,
                            )
                          ? "the border's line"
                          : "the ground";
                    if (on === "a print") print++;
                    if (on === "the border's line") line++;
                    lie.push(`(${fu.toFixed(3)}, ${fv.toFixed(2)}) on ${on}`);
                  }
                  if (rods.some((r) => segSeg(up, at, r.a, r.b) < r.r)) under++;
                }
              got = { hid, print, line, lie: lie.join(", "), under, points, cut };
              readings.set(key, got);
              if (!cutSaid) {
                cutSaid = true;
                console.log(
                  cornerM === null
                    ? `[buycard] this tree's shop names no corner radius (src/shop/draw3d.ts, HOUSE_CARD_CORNER_M): no point is cut, ${points} points over the table's rectangle ${(2000 * card.flatHalf[0]).toFixed(1)} by ${(2000 * card.flatHalf[1]).toFixed(1)} mm`
                    : `[buycard] the shop's corner radius ${(cornerM * 1000).toFixed(1)} mm (src/shop/draw3d.ts, HOUSE_CARD_CORNER_M): the cut to the face as drawn takes away ${cut} of ${points + cut} points of the table's rectangle ${(2000 * card.flatHalf[0]).toFixed(1)} by ${(2000 * card.flatHalf[1]).toFixed(1)} mm; ${points} remain`,
                );
              }
            }
            const r = rows[side];
            r.rests++;
            r.points = got.points;
            if (got.hid > 0) r.hidTicks++;
            if (got.under > 0) r.underTicks++;
            if (got.hid > 0 || got.under > 0) {
              if (r.first === 0) r.first = t;
              r.last = t;
            }
            r.printMost = Math.max(r.printMost, got.print);
            r.lineMost = Math.max(r.lineMost, got.line);
            if (got.hid > r.hidMost || r.at === "") {
              r.hidMost = Math.max(r.hidMost, got.hid);
              r.lie = got.lie;
              r.at = `tick ${t}, the card at (${card.p[0].toFixed(4)}, ${card.p[2].toFixed(4)}), the wrist at (${p[0].toFixed(4)}, ${p[1].toFixed(4)}, ${p[2].toFixed(4)}), the eye at (${eye[0].toFixed(3)}, ${eye[1].toFixed(3)}, ${eye[2].toFixed(3)})`;
            }
            r.underMost = Math.max(r.underMost, got.under);
          }
        }
        for (const side of SIDES) {
          const r = rows[side];
          console.log(
            `[buycard] seed ${seed}: the ${side} hand rests on ${r.rests} ticks while the card lies on the table (${lies} of ${TICKS}); hides some of the card's face from his eyes on ${r.hidTicks} of them, at the most ${r.hidMost} of ${r.points} points (${r.points > 0 ? ((100 * r.hidMost) / r.points).toFixed(1) : "0"}%)${r.hidMost > 0 ? `, at the most ${r.printMost} on a print and ${r.lineMost} on the border's line: ${r.lie}` : ""}; stands over it on ${r.underTicks}, at the most ${r.underMost} points${r.first > 0 ? `; ticks ${r.first} to ${r.last}` : ""}; ${r.at}`,
          );
        }
        for (const side of SIDES) {
          const r = rows[side];
          expect
            .soft(
              r.rests,
              `seed ${seed}: ticks on which the ${side} hand rests while the card lies on the table (the row reads something)`,
            )
            .toBeGreaterThan(0);
          expect
            .soft(
              r.printMost,
              `seed ${seed}: the most points on a word, figure, tab, tile, badge or picture that the resting ${side} hand hides from his eyes (${r.lie})`,
            )
            .toBe(0);
          expect
            .soft(
              r.hidMost,
              `seed ${seed}: the most points of the house card's face that the resting ${side} hand hides from his eyes, of ${r.points} (${r.lie})`,
            )
            .toBeLessThanOrEqual(HIDDEN_MOST);
          expect
            .soft(
              r.lineMost,
              `seed ${seed}: the most hidden points on the border's line, the resting ${side} hand (${r.lie})`,
            )
            .toBeLessThanOrEqual(ON_LINE_MOST);
          expect
            .soft(
              r.underTicks,
              `seed ${seed}: ticks on which the resting ${side} hand stands over the house card, seen from above`,
            )
            .toBe(0);
        }
      }
    },
  );
});
