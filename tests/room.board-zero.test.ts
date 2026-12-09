// The dartboard's zeros (src/scenes/room/dartboard.ts): the lead's B4351 (1), Dec 8, 2026.
//
// THE BAR, written before any mend (the lead's words): "the zero's glyph holds no stroke inside its ring:
// rows 2 to 6 have their three inner columns empty". It is read here on what the maker draws, not on the
// glyph's text: in the picture dartboardTexture makes with no stored file (film 512 px, rough 256 px), for
// the zero of 20 and the zero of 10 (the only numbers on the board that hold one), every px all four of whose
// sample points fall inside the ring (the glyph's rows 2 to 6, columns 2 to 4, counted from 1) is ground, not
// lettering. Lit means the red channel is 100 or more (lettering stands near 165 to 185, the ground near 30).
//
// THE PIN, so that the bar cannot pass by looking beside the digit: every px all four of whose sample points
// fall on the ring itself (rows 1 and 7 columns 2 to 4, rows 2 to 6 columns 1 and 5) is lit, and there is at
// least one such px, and at least one px inside the ring, for each zero at each size. The row finds the cells
// by the maker's own arithmetic, written out again below (the board's lean, the numbers' radius, the letter's
// width, height and gap); if the maker moves its numbers the pin goes red and says so.
//
// Why: reader y2 (sheet m325, Dec 8, 6:09 PM MT) read the board's top group from a test camera as "20, with
// 28 not ruled out", the second digit's middle being lit; the zero's glyph carried a slanting stroke (rows 3,
// 4 and 5 as 10011, 10101, 11001). The 2 is not touched: it reads as a 5 in the stored file alone, which is
// the board flipped top to bottom (the picture's first row is the board's foot), and as a 2 on the board.
//
// The stored files (public/baked/dartboard.256.webp and .512.webp) are not read here: tests/page.prebake
// row (a) reads them byte for byte against this same maker.
//
// Reads (all Dec 8, 2026, Mountain Time; `npx vitest run --project unit tests/room.board-zero`):
// - RED FIRST, before the mend, on the join's 6c54a09f with this file alone added, ended 6:40:37 PM:
//   2 failed | 2 passed (4), 1.12 s. Both pins passed. Film 512 px: the zero of 20, 29 lit of 137 px inside
//   (124 of 124 on the ring); the zero of 10, 29 lit of 133 (121 of 121). Rough 256 px: the zero of 20, 8
//   lit of 33 (24 of 24); the zero of 10, 6 lit of 29 (23 of 23).
// - After the mend (the zero's glyph alone: 01110 10001 10001 10001 10001 10001 01110), ended 6:50:44 PM:
//   4 passed (4), 0.96 s.
// - The stored files' pin, tests/page.prebake alone (`npx vitest run --project browser tests/page.prebake`),
//   with the glyph mended and the files not yet made again, ended 6:51:51 PM: 1 failed | 3 passed (4),
//   50.59 s; row (a) red by name, "dartboard rough byte mismatch". Then the two files made again by
//   tools/bake-pictures.ts (ended 6:52:46 PM; of its 40 files only the two dartboards changed).
// - On the mend's tree (51a9ea03, the join's 6c54a09f under it; these lines alone were added after), one at
//   a time: tsc exit 0 6:53:11 PM; this file 4 passed (4), 0.89 s, ended 6:53:12 PM; tests/table.dealjoin
//   5 passed (5), 81.36 s, ended 6:54:35 PM; tests/shop.economy-stress 12 passed (12), 91.54 s, ended
//   6:56:07 PM; tests/hands.playthrough 6 passed (6), 70.79 s, ended 6:57:19 PM; tests/page.prebake alone
//   4 passed (4), 74.63 s, ended 6:58:35 PM (software drawing).
// Never seen red: the pin (no read has had the maker's numbers moved under it).
import { describe, expect, it } from "vitest";
import { dartboardTexture } from "../src/scenes/room/dartboard";

const LEAN = (-2.4680705 * Math.PI) / 180;
const NUMBERS = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
const STEP = (Math.PI * 2) / 20;
const RADIUS = 0.865;
const WIDTH = 0.056;
const HEIGHT = 0.095;
const GAP = 0.012;

type Cell = { number: number; digit: string; column: number; row: number };

// Which cell of which digit a point of the picture falls in (nx, ny in -1..1), or nothing.
const cellAt = (nx: number, ny: number): Cell | undefined => {
  const c = Math.cos(-LEAN);
  const s = Math.sin(-LEAN);
  const x = nx * c - ny * s;
  const y = nx * s + ny * c;
  const r = Math.hypot(x, y);
  if (r < 0.785 || r > 0.945) return undefined;
  let angle = Math.atan2(x, y);
  if (angle < 0) angle += Math.PI * 2;
  const sector = Math.floor(((angle + STEP / 2) % (Math.PI * 2)) / STEP) % 20;
  const text = String(NUMBERS[sector]);
  let off = angle - sector * STEP;
  if (off > Math.PI) off -= Math.PI * 2;
  if (off < -Math.PI) off += Math.PI * 2;
  const lower = sector >= 6 && sector <= 14;
  const along = (lower ? -off : off) * RADIUS;
  const out = lower ? RADIUS - r : r - RADIUS;
  const whole = text.length * WIDTH + (text.length - 1) * GAP;
  const u = along + whole / 2;
  const v = HEIGHT / 2 - out;
  if (u < 0 || u >= whole || v < 0 || v >= HEIGHT) return undefined;
  const index = Math.floor(u / (WIDTH + GAP));
  const inLetter = u - index * (WIDTH + GAP);
  if (index < 0 || index >= text.length || inLetter >= WIDTH) return undefined;
  return {
    number: NUMBERS[sector],
    digit: text[index],
    column: Math.min(4, Math.floor((inLetter / WIDTH) * 5)),
    row: Math.min(6, Math.floor((v / HEIGHT) * 7)),
  };
};

const inside = (cell: Cell): boolean => cell.row >= 1 && cell.row <= 5 && cell.column >= 1 && cell.column <= 3;
const onRing = (cell: Cell): boolean =>
  ((cell.row === 0 || cell.row === 6) && cell.column >= 1 && cell.column <= 3) ||
  (cell.row >= 1 && cell.row <= 5 && (cell.column === 0 || cell.column === 4));

type Count = { inside: number; insideLit: number; ring: number; ringLit: number };

const countZeros = (tier: "rough" | "film"): { size: number; of: Record<string, Count> } => {
  const texture = dartboardTexture(tier);
  const size = texture.image.width as number;
  const data = texture.image.data as Uint8Array;
  const of: Record<string, Count> = {
    "20": { inside: 0, insideLit: 0, ring: 0, ringLit: 0 },
    "10": { inside: 0, insideLit: 0, ring: 0, ringLit: 0 },
  };
  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      // The maker's four sample points of this px.
      const cells: (Cell | undefined)[] = [];
      for (const oy of [-0.25, 0.25]) {
        for (const ox of [-0.25, 0.25]) {
          cells.push(cellAt(((px + 0.5 + ox) / size) * 2 - 1, ((py + 0.5 + oy) / size) * 2 - 1));
        }
      }
      const first = cells[0];
      if (!first || first.digit !== "0") continue;
      if (!cells.every((cell) => cell && cell.digit === "0" && cell.number === first.number)) continue;
      const count = of[String(first.number)];
      if (!count) continue;
      const lit = data[(py * size + px) * 4] >= 100;
      if (cells.every((cell) => inside(cell as Cell))) {
        count.inside += 1;
        if (lit) count.insideLit += 1;
      } else if (cells.every((cell) => onRing(cell as Cell))) {
        count.ring += 1;
        if (lit) count.ringLit += 1;
      }
    }
  }
  return { size, of };
};

describe("the dartboard's zeros hold no stroke inside the ring (B4351 (1))", () => {
  for (const tier of ["film", "rough"] as const) {
    const { size, of } = countZeros(tier);
    const said = Object.entries(of)
      .map(([number, c]) => `the zero of ${number}: ${c.insideLit} lit of ${c.inside} px inside, ${c.ringLit} lit of ${c.ring} px on the ring`)
      .join("; ");

    it(`${tier}, ${size} px: the pin, the row looks where the zeros' rings stand`, () => {
      for (const [number, c] of Object.entries(of)) {
        expect(c.ring, `${tier} ${size} px, the zero of ${number}: px on the ring (${said})`).toBeGreaterThan(0);
        expect(c.inside, `${tier} ${size} px, the zero of ${number}: px inside the ring (${said})`).toBeGreaterThan(0);
        expect(c.ringLit, `${tier} ${size} px, the zero of ${number}: every px on the ring is lit (${said})`).toBe(c.ring);
      }
    });

    it(`${tier}, ${size} px: no lit px inside the ring of the zero of 20 or of 10`, () => {
      for (const [number, c] of Object.entries(of)) {
        expect(c.insideLit, `${tier} ${size} px, the zero of ${number}: lit px inside the ring (${said})`).toBe(0);
      }
    });
  }
});
