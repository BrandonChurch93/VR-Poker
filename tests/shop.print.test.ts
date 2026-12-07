// The print of the buy card in the hand, against the bar the lead set from the first fresh reading (B1820, 3;
// the reading: fr1, Dec 6 2026, 2:10 to 2:16 PM MT, on three stills of the card in the hand at 25 px a degree):
//
//   On the card in the hand at 25 px a degree every word and digit a player is meant to read stands with a capital
//   or digit 12 px high or more and strokes 3 px or more, and no line runs through the middle of a digit. It holds
//   until a fresh reader reads a smaller print right at the stills' own size.
//
// What these rows read. The card's drawer (src/shop/draw3d.ts) is run on a canvas that keeps what is asked of it:
// each word with its type's size, each ruled line. A type's size is then seen from the eyes on the card as the
// preset shop.card.held leaves it in the left hand (the measure of tests/shop.card-rest: px of a picture at
// `captions.readingPixelsPerDegree` to a degree, at the place of the card each word lies at), and a capital's height and a
// stroke's width follow from the type's own shapes.
//
// The type's shapes are the two faces that travel with the game (src/shop/type/; the lead's B1845, 6): Lekton Bold
// for the typewriter's print and Permanent Marker Regular for the pen's prices. The numbers below are read from
// those two files (a glyph drawn 1,000 px high and its runs counted). Before them the drawer asked the device for
// 'Courier New' and Georgia, and the proof machine drew Liberation Mono Bold and Noto Serif Bold Italic. What the
// headset's browser draws is the same two files; how they show in the headset is UNKNOWN.
//
// Whole pixels. A reader counts whole pixels: a stroke 2.7 px wide darkens 3, and an opening 2.8 px wide shows 2
// clear. So a height and a stroke are rounded to the nearest pixel, an opening is rounded down. CHECKED against the
// pixels of two stills of the card in the bundled faces (pipeline/look/bench/shop_pass63/, a pixel counted as ink
// under half the paper's light, or for the pale words of a badge over half the word's): in the grid of Buy it
// again the F of a tab 14 px high and its stem 4; the 1 of a plain price 15 high with a stem of 3, its nought 13
// high with sides of 2 and 3 and an inside 3 px wide in its middle rows with nothing in it; the 1 of a struck
// price 15 high (its strokes are not counted: the pen's stroke runs into them); and in the grid with a lighter
// owned the OWNED badge's capital 14 and its stems 3. The measure reads the glyph's own size and its outline, so
// it reads the same or less than a still: within 1 px for the tab and the badge, 3 px under for the outlined
// figures of the prices (two expected failures, each marked by hand with the two numbers that disagree in its
// name: the lead's B2025, 3).
//
// Since the lead's B2147 (5), Dec 6, 2026, the two figures of a sale tile in the grid are 1.4 times a plain price's
// size (GRID_SALE_FIGURES of src/shop/draw3d.ts; the row is tests/shop.card-layout's): the struck price in the grid
// reads 17 px by the measure, and in a still of the card in the hand drawn with that change the 1 of the struck
// "$15" of the second tile is 19 px high (rows 316 to 334 of card.tab1.buy-it-again.read.rough.png, by the same
// count: under half the median of the crop of the two figures, which is the paper's light; its lowest row holds
// 0.41 of the paper's light, and is not counted against a crop of the 1 alone, whose median is lower: 18 there).
// The measure is 2 px under the still: the same expected failure, with these two numbers.
//
// The rows that the bar was not met in were expected failures (it.fails), one to a kind of print, so that a mend
// turned its own row plain. NOT MET at be7046b9, the commit these rows came in with: the struck prices (9.9 px in
// the grid; the strike through the digits' middles everywhere), the badges OWNED, OWNED xN and SHORT (5 px in the
// grid, 7.2 on the opened tile), the plain 0 (2 px open, with a mark), and the names by the longest one alone
// ("Boombox with Donnie's tape" pressed to 0.82 of its width: its stems 2.5 px). The mends that followed turned
// every one of those rows plain, and every row of the bar is a plain row. No row in this file chooses its own mark
// when it runs (B2025, 3): a kind that falls short later is marked by hand, with the ruling's number in its name.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { stillInputs, type Vec3 } from "../src/core/world";
import { CARD_PALETTE, getHouseCardLayout, uvBoxToCanvasRect } from "../src/shop/card";
import { itemsInCategory, SHOP_CATEGORIES, SHOP_ITEMS, type ShopItemId } from "../src/shop/catalog";
import { renderHouseCardCanvas, TYPEWRITER_WEIGHT } from "../src/shop/draw3d";
import { createHouseCardState, type HouseCardState } from "../src/shop/menu";
import type { ShopPlate } from "../src/shop/plate";
import { CARD_HEIGHT_M, CARD_THICKNESS_M, CARD_WIDTH_M, cardLocal, cardPoseOfWorld } from "../src/shop/touch";

/** The bar (B1820, 3), in whole pixels of a picture at 25 to a degree. */
const BAR = { capitalPx: 12, strokePx: 3, zeroInsidePx: 3 } as const;

/**
 * The shapes of the card's two faces (src/shop/type/), as parts of the type's size (its em): the least of each
 * measure over the characters the card prints, counted on the files' own glyphs drawn 1,000 px high.
 */
const TYPE = {
  /** Lekton Bold, the typewriter's face. Its nought is open, with no mark. */
  mono: { capital: 0.655, digit: 0.635, stem: 0.104, digitStem: 0.094, zeroInside: 0.196, zeroMark: false, oInside: 0.229, ascent: 0.75, descent: 0.25 },
  /** Permanent Marker Regular, the pen's face: it writes figures only, so its capital is its lowest digit; its nought's inside is the least over the middle half of the inside's height. */
  pen: { capital: 0.709, digit: 0.709, stem: 0.167, digitStem: 0.137, zeroInside: 0.17, zeroMark: false, oInside: 0.17, ascent: 1.109, descent: 0.317 },
} as const;
type TypeName = keyof typeof TYPE;

/** `n`: the place of a word (its outline, when it has one) or a ruled line in the order the drawer asked for them: what is asked later lies over what was asked before. */
interface Word { text: string; type: TypeName; px: number; x: number; y: number; align: string; pressed: number; outline: number; noughtOutline: number; fill: string; inPicture: boolean; n: number }
interface Rule { x0: number; y0: number; x1: number; y1: number; width: number; style: string; n: number }
/** A filled shape of four straight sides, drawn where the canvas is whole (not inside a picture's own drawing): its corners in the order asked. */
interface Fill { points: [number, number][]; style: string; n: number }
/**
 * A nought drawn on its own: the one character 0, its middle at `x`, drawn `wide` times as wide as the face has it
 * (the canvas is widened across and not up for it, and nothing else is done to the canvas) with an outline of
 * `outline` before the widening. `filled`: its ink was asked for, not its outline alone.
 */
/** A figure drawn alone on a canvas sheared along the type's line: `lean` is how far the canvas is moved across for each 1 down. */
interface Stood { text: string; lean: number; x: number; y: number; px: number; type: TypeName; fill: string }
interface Nought { x: number; y: number; px: number; outline: number; wide: number; filled: boolean }

/** The faces' own advances, of the type's size: every character of the typewriter's face half its size and the room the drawer sets between characters (TYPEWRITER_WEIGHT, 0.04), the pen's each its own. */
const PEN_WIDE: Record<string, number> = { "0": 0.687, "1": 0.322, "2": 0.65, "3": 0.562, "4": 0.582, "5": 0.58, "6": 0.501, "7": 0.576, "8": 0.537, "9": 0.529, $: 0.493, ",": 0.204, " ": 0.37 };
const widthOf = (text: string, type: TypeName): number => (type === "pen" ? [...text].reduce((sum, ch) => sum + (PEN_WIDE[ch] ?? 0.55), 0) : text.length * (0.5 + TYPEWRITER_WEIGHT));

/** A canvas that keeps the words and the ruled lines asked of it and draws nothing. */
const keeper = (w: number, h: number): { canvas: HTMLCanvasElement; words: Word[]; rules: Rule[]; noughts: Nought[]; fills: Fill[]; stood: Stood[] } => {
  const words: Word[] = [];
  // The figures drawn alone on a canvas sheared along the type's line and by nothing else, and the words each was
  // joined back into: a word drawn in runs is kept as the one word it is.
  const stood: Stood[] = [];
  const joined = new Set<Word>();
  // What the canvas has been turned and stretched by since it was last whole, as the canvas writes it (a, b, c,
  // d): a point (x, y) stands at (a x + c y, b x + d y). A shear along the type's line is (1, 0, k, 1).
  let lin: [number, number, number, number] = [1, 0, 0, 1];
  const by = (m: [number, number, number, number]): void => { lin = [lin[0] * m[0] + lin[2] * m[1], lin[1] * m[0] + lin[3] * m[1], lin[0] * m[2] + lin[2] * m[3], lin[1] * m[2] + lin[3] * m[3]]; };
  const near = (a: number, b: number): boolean => Math.abs(a - b) < 1e-9;
  const shear = (): number | null => (near(lin[0], 1) && near(lin[1], 0) && near(lin[3], 1) && !near(lin[2], 0) ? lin[2] : null);
  const fills: Fill[] = [];
  const noughts: Nought[] = [];
  // How many times as wide the canvas draws: the product of the widenings across (and not up) asked for while
  // nothing else has been done to the canvas.
  let stretch = 1;
  const rules: Rule[] = [];
  const kept: Record<string, unknown>[] = [];
  let path: [number, number][] = [];
  let moved = 0;
  let asked = 0;
  // Where a picture's own drawing stands on the canvas: the sum of the moves made since the canvas was last whole.
  let at: [number, number] = [0, 0];
  const pxOf = (font: string): number => Number(/(\d+(?:\.\d+)?)px/.exec(font)?.[1] ?? 10);
  const typeOf = (font: string): TypeName => (font.includes("Shop Pen") ? "pen" : "mono");
  const wide = (text: string, font: string): number => widthOf(text, typeOf(font)) * pxOf(font);
  const now: Record<string, unknown> = { font: "10px monospace", fillStyle: "", strokeStyle: "", lineWidth: 1, textAlign: "left", textBaseline: "alphabetic", globalAlpha: 1 };
  const does: Record<string, (...a: never[]) => unknown> = {
    save: () => { kept.push({ ...now, moved, at, stretch, lin }); },
    restore: () => { const last = kept.pop(); if (last) { moved = last.moved as number; at = last.at as [number, number]; stretch = last.stretch as number; lin = last.lin as [number, number, number, number]; delete last.moved; delete last.at; delete last.stretch; delete last.lin; Object.assign(now, last); } },
    translate: (x: number, y: number) => { moved += 1; at = [at[0] + x, at[1] + y]; },
    rotate: (a: number) => { moved += 1; by([Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a)]); },
    scale: (sx: number, sy: number) => { if (sy === 1 && moved === 0 && sx > 0) stretch *= sx; else { moved += 1; by([sx, 0, 0, sy]); } },
    measureText: (text: string) => ({ width: wide(text, now.font as string) }),
    beginPath: () => { path = []; },
    moveTo: (x: number, y: number) => { path.push([x, y]); },
    lineTo: (x: number, y: number) => { path.push([x, y]); },
    fill: () => { if (path.length === 4 && moved === 0 && stretch === 1) fills.push({ points: path.map((q) => [q[0], q[1]] as [number, number]), style: now.fillStyle as string, n: asked++ }); },
    stroke: () => { if (path.length === 2 && moved === 0) rules.push({ x0: path[0][0], y0: path[0][1], x1: path[1][0], y1: path[1][1], width: now.lineWidth as number, style: now.strokeStyle as string, n: asked++ }); },
    strokeText: (text: string, x0: number, y0: number) => {
      if (stretch !== 1 && moved === 0) {
        expect([text, now.textAlign], "what is drawn on the widened canvas is a nought alone, by its middle").toEqual(["0", "center"]);
        noughts.push({ x: x0 * stretch, y: y0, px: pxOf(now.font as string), outline: now.lineWidth as number, wide: stretch, filled: false });
        return;
      }
      const [x, y] = [x0 + at[0], y0 + at[1]]; words.push({ text, type: typeOf(now.font as string), px: pxOf(now.font as string), x, y, align: now.textAlign as string, pressed: 1, outline: now.lineWidth as number, noughtOutline: 0, fill: "", inPicture: moved > 0, n: asked++ }); },
    fillText: (text: string, x0: number, y0: number, most?: number) => {
      if (stretch !== 1 && moved === 0) {
        expect([text, now.textAlign], "what is drawn on the widened canvas is a nought alone, by its middle").toEqual(["0", "center"]);
        const outlined = noughts.find((o) => !o.filled && o.x === x0 * stretch && o.y === y0);
        if (outlined) outlined.filled = true;
        else noughts.push({ x: x0 * stretch, y: y0, px: pxOf(now.font as string), outline: 0, wide: stretch, filled: true });
        return;
      }
      const font = now.font as string;
      const lean = shear();
      // A word of the same type, size and ink on the same line that ends where this one begins.
      const before = (x: number, y: number, only: (o: Word) => boolean): Word | undefined => words.find((o) => only(o) && !o.inPicture && o.type === typeOf(font) && o.px === pxOf(font) && o.fill === now.fillStyle && o.align === "left" && now.textAlign === "left" && o.y === y && Math.abs(o.x + wide(o.text, font) - x) < 1e-6 * pxOf(font));
      if (moved > 0 && lean !== null) {
        // Drawn on a canvas that is sheared and nothing else: the figure stands where the shear leaves its line.
        const [x, y] = [x0 + lean * y0 + at[0], y0 + at[1]];
        stood.push({ text, lean, x, y, px: pxOf(font), type: typeOf(font), fill: now.fillStyle as string });
        const run = before(x, y, () => true);
        if (run) { run.text += text; joined.add(run); }
        else { const alone: Word = { text, type: typeOf(font), px: pxOf(font), x, y, align: now.textAlign as string, pressed: 1, outline: 0, noughtOutline: 0, fill: now.fillStyle as string, inPicture: false, n: asked++ }; words.push(alone); joined.add(alone); }
        return;
      }
      const [x, y] = [x0 + at[0], y0 + at[1]];
      const drawn = wide(text, font);
      // The next run of a word a stood figure was joined into.
      const run = moved === 0 && most === undefined ? before(x, y, (o) => joined.has(o)) : undefined;
      if (run) { run.text += text; return; }
      // The outline drawn under a word: the same word, or a price with its noughts left out of the outline.
      const outlined = words.find((o) => o.fill === "" && o.x === x && o.y === y && (o.text === text || o.text === text.replace(/0/g, " ")));
      const word: Word = { text, type: typeOf(font), px: pxOf(font), x, y, align: now.textAlign as string, pressed: most !== undefined && most > 0 && drawn > most ? most / drawn : 1, outline: outlined ? outlined.outline : 0, noughtOutline: outlined && outlined.text === text ? outlined.outline : 0, fill: now.fillStyle as string, inPicture: moved > 0, n: outlined ? outlined.n : asked++ };
      if (outlined) words.splice(words.indexOf(outlined), 1);
      words.push(word);
    },
    createLinearGradient: () => ({ addColorStop: () => undefined }),
    createRadialGradient: () => ({ addColorStop: () => undefined }),
  };
  const ctx = new Proxy(now, {
    get: (t, k: string) => (k in does ? does[k] : k in t ? t[k] : () => undefined),
    set: (t, k: string, v) => { t[k] = v; return true; },
  });
  return { canvas: { width: w, height: h, getContext: () => ctx } as unknown as HTMLCanvasElement, words, rules, noughts, fills, stood };
};

/** The rough tier's canvas of the card, the one the stills are drawn with (tests/shop.card-layout, RESOLUTIONS). */
const W = 512;
const H = Math.round(W * (CARD_HEIGHT_M / CARD_WIDTH_M));

const EYES: Vec3 = stillInputs(0, config).head.p as Vec3;
const PX_PER_TAN = config.captions.readingPixelsPerDegree * (180 / Math.PI);
/** The card in the hand: where the eyes are in the card's own frame, and how far. */
const heldEye = (): { eye: Vec3; from: number } => {
  const night = startNight({ preset: "shop.card.held" });
  for (let i = 0; i < 330; i++) night.engine.step(1);
  const pose = cardPoseOfWorld(night.engine.world)!;
  expect([pose.how, pose.heldBy, pose.scale]).toEqual(["held", "left", 1]);
  const eye = cardLocal(pose, EYES);
  return { eye, from: Math.hypot(eye[0], eye[1], eye[2]) };
};
/** Pixels of the picture to the card's whole width at a place of the canvas, across the card and up it (the measure of tests/shop.card-rest). */
const seenAt = (eye: Vec3, x: number, y: number): { across: number; up: number } => {
  const u = x / W;
  const v = 1 - y / H;
  const r = [(u - 0.5) * CARD_WIDTH_M - eye[0], CARD_THICKNESS_M * 0.5 - eye[1], (0.5 - v) * CARD_HEIGHT_M - eye[2]];
  const d2 = r[0] * r[0] + r[1] * r[1] + r[2] * r[2];
  return { across: (CARD_WIDTH_M * Math.hypot(r[1], r[2]) / d2) * PX_PER_TAN, up: (CARD_WIDTH_M * Math.hypot(r[0], r[1]) / d2) * PX_PER_TAN };
};

const KINDS = [
  "tab", "name", "price", "pen's price", "struck price in the grid", "struck price on the opened tile",
  "OWNED in the grid", "OWNED xN in the grid", "SHORT", "OWNED on the opened tile", "OWNED xN on the opened tile",
  "ORDERED", "ORDERED xN", "NO MONEY", "TABLE'S FULL", "BUY", "the struck BUY", "BACK",
] as const;
type Kind = (typeof KINDS)[number];

interface Seen { kind: Kind; text: string; where: string; capital: number; stroke: number; word: Word }
interface Struck { where: string; view: "grid" | "detail"; text: string; lines: number; faults: string[]; widthOfStroke: number }
/** `side`: the width of the nought's two sides; `beside`: the stem of the figures it stands with, their outline in it. Both across the card, in px of the picture. */
interface Zero { where: string; text: string; face: TypeName; inside: number; mark: boolean; side: number; beside: number; ownDrawing: boolean }
/** A word drawn inside a thing's picture (a label on a drawn bottle), as it is seen: it is print as much as a name is. */
interface Pictured { where: string; text: string; capital: number; stroke: number }

const read = (): { seen: Seen[]; struck: Struck[]; zeros: Zero[]; pictured: Pictured[]; from: number; widths: [number, number]; noughtsDrawn: number; noughtsFound: number } => {
  const { eye, from } = heldEye();
  const widths: [number, number] = [Infinity, -Infinity];
  const seen: Seen[] = [];
  const struck: Struck[] = [];
  const zeros: Zero[] = [];
  const pictured: Pictured[] = [];
  let noughtsDrawn = 0;
  let noughtsFound = 0;
  /** The noughts drawn on their own whose middle is at this place of the canvas, within a tenth of the type's size. */
  const k9 = (list: Nought[], x: number, y: number, em: number): Nought[] => {
    const here = list.filter((o) => o.filled && Math.abs(o.x - x) <= em * 0.1 && Math.abs(o.y - y) <= em * 0.1 && o.px === em);
    noughtsFound += here.length;
    return here;
  };
  const names = new Set<string>(SHOP_ITEMS.map((it) => it.name));
  // The lines of a long name on the opened tile, and the lines of the names on the grid's tiles.
  const nameLines = new Set<string>(SHOP_ITEMS.flatMap((it) => it.name.split(" ").flatMap((_, i, parts) => (i > 0 ? [parts.slice(0, i).join(" "), parts.slice(i).join(" ")] : []))));
  const draw = (where: string, view: "grid" | "detail", state: Partial<HouseCardState>, dollars: number, owned: number, plate?: ShopPlate): void => {
    const full: HouseCardState = { ...createHouseCardState(config), open: true, view, hoveredItemId: null, selectedItemId: null, ...state };
    const ownedCounts: Partial<Record<ShopItemId, number>> = {};
    if (owned > 0) for (const it of SHOP_ITEMS) ownedCounts[it.id] = owned;
    const k = keeper(W, H);
    renderHouseCardCanvas(k.canvas, full, dollars, config, { ownedCounts, ...(plate ? { plate } : {}) });
    const k9s = k.noughts;
    noughtsDrawn += k9s.length;
    for (const word of k.words) {
      if (word.inPicture) {
        // A word inside a picture is seen where the picture stands on the card (the keeper adds the picture's place).
        const p = TYPE[word.type];
        const here = seenAt(eye, word.x, word.y);
        pictured.push({ where, text: word.text, capital: p.capital * (word.px / W) * here.up + (word.outline / W) * here.up, stroke: p.stem * (word.px / W) * here.across * word.pressed + (word.outline / W) * here.across });
        continue;
      }
      const t = TYPE[word.type];
      const isPrice = /^\$[\d,]+$/.test(word.text);
      // The rule drawn through a word: a ruled line that crosses the word's own height and width.
      const em = word.px;
      const across = widthOf(word.text, word.type) * em;
      const left = word.align === "right" ? word.x - across : word.align === "center" ? word.x - across / 2 : word.x;
      const right = left + across;
      const strikes = k.rules.filter((r) => Math.abs(r.y0 - r.y1) < em * 1.5 && Math.min(r.x0, r.x1) < right && Math.max(r.x0, r.x1) > left && Math.abs((r.y0 + r.y1) / 2 - word.y) < em * 0.5 && word.type === "mono" && isPrice);
      const through = strikes.length > 0;
      let kind: Kind | null = null;
      if ((SHOP_CATEGORIES as readonly string[]).includes(word.text)) kind = "tab";
      else if (names.has(word.text) || (view === "detail" && nameLines.has(word.text))) kind = "name";
      else if (isPrice) kind = word.type === "pen" ? "pen's price" : through ? (view === "grid" ? "struck price in the grid" : "struck price on the opened tile") : "price";
      else if (word.text === "OWNED") kind = view === "grid" ? "OWNED in the grid" : "OWNED on the opened tile";
      else if (/^OWNED x\d+$/.test(word.text)) kind = view === "grid" ? "OWNED xN in the grid" : "OWNED xN on the opened tile";
      else if (word.text === "SHORT") kind = "SHORT";
      else if (word.text === "ORDERED") kind = "ORDERED";
      else if (/^ORDERED x\d+$/.test(word.text)) kind = "ORDERED xN";
      else if (word.text === "NO MONEY" || word.text === "TABLE'S FULL" || word.text === "BACK") kind = word.text;
      else if (word.text === "BUY") kind = word.fill === CARD_PALETTE.struckText ? "the struck BUY" : "BUY";
      expect(kind, `${where}: a word no kind of print is named for: "${word.text}"`).not.toBeNull();
      // The word is seen where its middle lies on the card.
      const width = seenAt(eye, (left + right) / 2, word.y);
      widths[0] = Math.min(widths[0], width.across, width.up);
      widths[1] = Math.max(widths[1], width.across, width.up);
      const toPx = (key: "across" | "up"): number => (em / W) * width[key];
      const capital = (isPrice ? t.digit : t.capital) * toPx("up") + (word.outline / W) * width.up;
      const stroke = (isPrice ? t.digitStem : t.stem) * toPx("across") * word.pressed + (word.outline / W) * width.across;
      seen.push({ kind: kind as Kind, text: word.text, where, capital, stroke, word });
      if (isPrice && through) {
        // The strike (the lead's B1845, 4): ONE pen line across the whole old figure, from its lower left to its
        // upper right, in the pen's ink, no thicker than half a digit's stroke. The digits stand on the type's
        // line, which lies (ascent - descent) / 2 of the em under the middle the drawer aims at.
        const foot = word.y + ((t.ascent - t.descent) / 2) * em;
        const head = foot - t.digit * em;
        const faults: string[] = [];
        const line = strikes[0];
        const [lx0, ly0, lx1, ly1] = line.x0 <= line.x1 ? [line.x0, line.y0, line.x1, line.y1] : [line.x1, line.y1, line.x0, line.y0];
        const slack = 0.1 * em;
        if (strikes.length !== 1) faults.push(`${strikes.length} lines`);
        if (lx0 > left + slack || lx1 < right - slack) faults.push(`the line runs ${lx0.toFixed(1)} to ${lx1.toFixed(1)} across the canvas, the figure ${left.toFixed(1)} to ${right.toFixed(1)}`);
        if (ly0 < foot - slack || ly1 > head + slack) faults.push(`the line runs from ${ly0.toFixed(1)} to ${ly1.toFixed(1)} down the canvas, the digits' foot ${foot.toFixed(1)} and head ${head.toFixed(1)}`);
        if (line.style !== CARD_PALETTE.penBlue) faults.push(`the line's ink is ${line.style}`);
        const widthOfStroke = line.width / (t.digitStem * em + word.outline);
        if (widthOfStroke > 0.5) faults.push(`the line is ${line.width.toFixed(2)} wide on the canvas, a digit's stroke ${(t.digitStem * em + word.outline).toFixed(2)}`);
        struck.push({ where, view, text: word.text, lines: strikes.length, faults, widthOfStroke });
      }
      if (isPrice && !through && /[0O]/.test(word.text)) {
        // The nought as it is typed: the type's own 0 (with its mark), or the capital O (with none).
        const typedWithO = !word.text.includes("0");
        // A typed nought drawn once more on its own, wider and with its own outline (TYPED_NOUGHT of the drawer):
        // the one whose middle is the middle of the nought's own room in the word. The typewriter's face gives
        // every character half its size, and the drawer's room between characters follows each.
        const own = word.type === "mono" ? [...word.text].flatMap((ch, k) => (ch === "0" ? k9(k9s, left + (k * (0.5 + TYPEWRITER_WEIGHT) + 0.25) * em, word.y, em) : [])) : [];
        const noughtsIn = [...word.text].filter((ch) => ch === "0").length;
        const drawnOwn = own.length > 0;
        if (drawnOwn) expect(own.length, `${where}, ${word.text}: each nought of the word is drawn on its own, or none`).toBe(noughtsIn);
        const wide = drawnOwn ? Math.min(...own.map((o) => o.wide)) : 1;
        const outlineOf = drawnOwn ? Math.min(...own.map((o) => o.outline)) : word.noughtOutline;
        const moreOutline = drawnOwn ? Math.max(...own.map((o) => o.outline)) : word.noughtOutline;
        zeros.push({
          where, text: word.text, face: word.type,
          inside: ((typedWithO ? t.oInside : t.zeroInside) * em - moreOutline) * wide * (width.across / W) * word.pressed,
          mark: typedWithO ? false : t.zeroMark,
          side: (t.digitStem * em + outlineOf) * wide * (width.across / W) * word.pressed,
          beside: (t.digitStem * em + word.outline) * (width.across / W) * word.pressed,
          ownDrawing: drawnOwn,
        });
      }
    }
  };
  for (const category of SHOP_CATEGORIES) {
    draw(`${category}, the grid`, "grid", { category }, 999, 0);
    draw(`${category}, the grid, one of each owned and no money`, "grid", { category }, 0, 1);
    draw(`${category}, the grid, twelve of each owned and no money`, "grid", { category }, 0, 12);
    for (const it of itemsInCategory(category, config)) {
      const tile = { category, selectedItemId: it.id };
      draw(`${it.id}, the opened tile`, "detail", tile, 999, 0);
      draw(`${it.id}, the opened tile, one owned`, "detail", tile, 999, 1);
      draw(`${it.id}, the opened tile, twelve owned`, "detail", tile, 999, 12);
      draw(`${it.id}, the opened tile, no money`, "detail", tile, 0, 0);
      draw(`${it.id}, the opened tile, ordered`, "detail", tile, 999, 0, { word: "ORDERED", orders: 1 });
      draw(`${it.id}, the opened tile, ordered twice`, "detail", tile, 999, 0, { word: "ORDERED", orders: 2 });
      draw(`${it.id}, the opened tile, no money for the order`, "detail", tile, 999, 0, { word: "NO MONEY", orders: 0 });
      draw(`${it.id}, the opened tile, the table full`, "detail", tile, 999, 0, { word: "TABLE'S FULL", orders: 0 });
    }
  }
  return { seen, struck, zeros, pictured, from, widths, noughtsDrawn, noughtsFound };
};

describe("the print of the buy card in the hand at 25 px a degree, against the bar of the first fresh reading (B1820)", () => {
  const all = read();
  const least = (kind: Kind, key: "capital" | "stroke"): Seen => all.seen.filter((s) => s.kind === kind).reduce((a, b) => (b[key] < a[key] ? b : a));
  const table = KINDS.map((kind) => {
    const c = least(kind, "capital");
    const s = least(kind, "stroke");
    return { kind, capital: c.capital, stroke: s.stroke, at: s.where, text: s.text };
  });

  it("every kind of print is on the card, the card stands within 0.5 m of the eyes", () => {
    expect(all.from).toBeLessThanOrEqual(0.5);
    for (const kind of KINDS) expect(all.seen.some((s) => s.kind === kind), kind).toBe(true);
    console.log(`MEASURED the print of the card in the hand (px at ${config.captions.readingPixelsPerDegree} to a degree; the card's whole width ${all.widths[0].toFixed(1)} to ${all.widths[1].toFixed(1)} px where its words lie, ${all.from.toFixed(4)} m from the eyes; the rough tier's ${W} px canvas; the least of each kind, capital then stroke): ${table.map((r) => `${r.kind} ${r.capital.toFixed(1)} / ${r.stroke.toFixed(1)} ("${r.text}", ${r.at})`).join("; ")}`);
  });

  // The measure against the pixels of the stills (the head of this file): [kind, capital, stroke]. The measure is
  // the glyph's own size and its outline; the browser sets a glyph on whole pixels and softens its edge, so a still
  // shows as much or more. Every mark in this file is written by hand (the lead's B2025, 3): no row chooses at run
  // time whether it is an expected failure.
  const whole = (kind: Kind): [number, number] => { const r = table.find((x) => x.kind === kind)!; return [Math.round(r.capital), Math.round(r.stroke)]; };
  const agreesWithStill = (kind: Kind, capital: number, stroke: number | null): void => {
    const [c, s] = whole(kind);
    expect(Math.abs(c - capital), `${kind}: capital ${c} px by the measure, ${capital} px in the still`).toBeLessThanOrEqual(1);
    if (stroke !== null) expect(Math.abs(s - stroke), `${kind}: stroke ${s} px by the measure, ${stroke} px in the still`).toBeLessThanOrEqual(1);
  };
  it("tab: the measure agrees with the pixels of a still within 1 px (14 px high, a stroke 4 px there)", () => agreesWithStill("tab", 14, 4));
  it("OWNED in the grid: the measure agrees with the pixels of a still within 1 px (14 px high, a stroke 3 px there)", () => agreesWithStill("OWNED in the grid", 14, 3));
  // NOT MET, marked by hand (B2025, 3). The two numbers that disagree stand in each row's name: the measure reads
  // the figure's own height, the still shows the figure with its outline. A mend that brings the two within 1 px
  // turns the row red, and the mark is then taken off by hand.
  it.fails("price: NOT MET (B2025): the measure agrees with the pixels of a still within 1 px; the measure reads 12 px high, the still 15 px (a stroke 3 px in both)", () => agreesWithStill("price", 15, 3));
  // (17 and 19 since the sale tiles' figures are 1.4 times a price's, B2147, 5: the head of this file; 12 and 15 before.)
  it.fails("struck price in the grid: NOT MET (B2025): the measure agrees with the pixels of a still within 1 px; the measure reads 17 px high, the still 19 px", () => agreesWithStill("struck price in the grid", 19, null));
  it("the two numbers in the names of the rows marked NOT MET (B2025) are the ones read: 12 px by the measure for the price and 17 px for the struck price in the grid, 3 px for the price's stroke", () => {
    expect(whole("price")).toEqual([12, 3]);
    expect(whole("struck price in the grid")[0]).toBe(17);
  });

  for (const kind of KINDS) {
    it(`${kind}: the capital or digit is ${BAR.capitalPx} px high or more and the stroke ${BAR.strokePx} px or more`, () => {
      const r = table.find((x) => x.kind === kind)!;
      expect(Math.round(r.capital), `${kind}: capital ${r.capital.toFixed(1)} px ("${r.text}", ${r.at})`).toBeGreaterThanOrEqual(BAR.capitalPx);
      expect(Math.round(r.stroke), `${kind}: stroke ${r.stroke.toFixed(1)} px ("${r.text}", ${r.at})`).toBeGreaterThanOrEqual(BAR.strokePx);
    });
  }

  // The lead's row of B1820 (4a) held that the strike leaves each digit's middle bare; the strike built to it (a
  // short slash between two figures) did not read as a strike, and he changed the row in B1845 (4) to this one.
  // Its bar is the readers': the old figure read right and called struck at the still's own size.
  // The lead's B2190 (1), Dec 6, 2026, lifts B1845 (4) for the sale tiles of the grid alone: their strike is held
  // by the rows at the foot of this file, and this row holds the struck price of the opened tile, as it did.
  it("the strike of a struck price on the opened tile is one pen line across the whole old figure, from its lower left to its upper right, no thicker than half a digit's stroke", () => {
    const opened = all.struck.filter((s) => s.view === "detail");
    expect(opened.length).toBe(8 * 8);
    expect(opened.flatMap((s) => s.faults.map((f) => `${s.text} (${s.where}): ${f}`))).toEqual([]);
  });

  // Was NOT MET at be7046b9 (the device's type's 0: 2 px open, with a mark). The nought is typed as a digit in the
  // bundled faces (B1845, 6), whose noughts carry no mark; the typewriter's is left out of the price's outline and
  // the pen's figures carry no outline.
  it(`the nought of a price, typed or penned, has an open inside ${BAR.zeroInsidePx} px wide or more with no mark in it`, () => {
    expect(all.zeros.length).toBeGreaterThan(0);
    const shut = all.zeros.filter((z) => Math.floor(z.inside) < BAR.zeroInsidePx || z.mark).map((z) => `${z.text} (${z.where}): ${z.inside.toFixed(1)} px open${z.mark ? ", with a mark" : ""}`);
    expect(shut).toEqual([]);
  });

  // The reading of the stills of Dec 7, 2026 (the lead's B2256, 2 and 3): from the seat the nought of every plain
  // price is thinner and paler than the two signs before it, and the price can be taken for one dollar. The
  // nought was left out of the outline that gives the figures their weight, so its sides were the face's own:
  // 0.094 of the type's size against 0.159 for the stem of the 1 beside it. The bar: the nought's strokes no
  // thinner than the one's. Its inside stays 3 px open or more (the row above). On the still itself the bar is
  // read by tests/shop.canvas.browser.
  it("the typed nought of a price that stands alone has sides no thinner than the stem of the figures it stands with, their outline counted, and every nought drawn on its own is one of those", () => {
    const typed = all.zeros.filter((z) => z.face === "mono" && z.text.includes("0"));
    expect(typed.length).toBeGreaterThan(0);
    const thin = typed.filter((z) => z.side < z.beside - 1e-9).map((z) => `${z.text} (${z.where}): the nought's sides ${z.side.toFixed(2)} px, the stem beside it ${z.beside.toFixed(2)} px`);
    console.log(`MEASURED the typed nought of a plain price in the hand (tests/shop.print.test.ts): its sides ${[...new Set(typed.map((z) => z.side.toFixed(2)))].join(", ")} px across, the stem of the figures beside it ${[...new Set(typed.map((z) => z.beside.toFixed(2)))].join(", ")} px, its inside ${[...new Set(typed.map((z) => z.inside.toFixed(2)))].join(", ")} px; ${typed.filter((z) => z.ownDrawing).length} of ${typed.length} drawn on their own`);
    expect([...new Set(thin)].slice(0, 4), `${thin.length} of ${typed.length} noughts`).toEqual([]);
    expect(all.noughtsFound).toBe(all.noughtsDrawn);
  });

  // The third fresh reading (the lead's B1835): the words of the tonic's label touch its frame. MEASURED in the
  // proof of the opened tile (pipeline/look/bench/shop_pass63/card.tile.tonic.read-fov28.2.rough.jpg): CROWN 2 px
  // from the frame at its left and 1 px at its right, its capitals 8 px high, its strokes 1 to 2 px; in the grid
  // the same words about 4 px high. The bar is for every word a player is meant to read, and a word on a drawn
  // label is read as any other. So: at the bar, or not drawn.
  it(`no print under the bar inside a thing's picture: a word drawn there has a capital ${BAR.capitalPx} px high or more and a stroke ${BAR.strokePx} px or more, or is not drawn`, () => {
    const under = all.pictured.filter((w) => Math.round(w.capital) < BAR.capitalPx || Math.round(w.stroke) < BAR.strokePx);
    expect([...new Set(under.map((w) => `"${w.text}" ${w.capital.toFixed(1)} px high, a stroke ${w.stroke.toFixed(1)} px (${w.where})`))]).toEqual([]);
  });

  it("the typewriter's nought's inside agrees with the pixels of the still within 1 px (3 px there), and no nought on the card carries a mark", () => {
    const grid = all.zeros.filter((z) => z.where.endsWith("the grid") && /^\$\d[0O]$/.test(z.text) && z.face === "mono");
    expect(grid.length).toBeGreaterThan(0);
    expect(all.zeros.filter((z) => z.mark)).toEqual([]);
    for (const z of grid) expect(Math.abs(Math.floor(z.inside) - 3), `${z.text} (${z.where}): ${z.inside.toFixed(1)} px`).toBeLessThanOrEqual(1);
    console.log(`MEASURED the plain 0 in the grid: ${[...new Set(grid.map((z) => `${z.inside.toFixed(1)} px open${z.mark ? ", with the type's mark" : ""}`))].join("; ")}; the strike: one line, ${[...new Set(all.struck.map((x) => `${x.where.includes("grid") ? "grid" : "opened tile"} ${x.widthOfStroke.toFixed(2)} of a digit's stroke wide`))].join("; ")}`);
  });
});

// THE STRIKE ON A SALE TILE OF THE GRID, FROM THE SEAT (the lead's B2190, 1, Dec 6, 2026).
//
// Two readers of the card as it lies on the table, from the seat at 25 px a degree, saw no strike on the sale
// tiles: the line of B1845 (4), 0.067 of the type thick, came to about 0.6 px there. B2190 (1) lifts B1845 (4) for
// the sale tiles alone: the strike is drawn in the pen's colour at 0.13 of the type's size, beneath the figure's
// ink, its ends standing past the figure on both sides; from the seat the strike is seen on each struck figure
// and every digit keeps its openings (the 8 reads as 8).
//
// What these rows can say, by the measure of this file (the drawer on a canvas that keeps what is asked of it,
// in the order it is asked; a length on the card seen from the eyes, here on the card where it lies): that the
// line is the pen's, 0.13 of the type thick, asked before the figure's ink; how thick it is from the seat and how
// far its ends stand past the figure there; and where its band lies against the closed openings of the digits it
// runs under (the 8's two and the 4's one, read on the typewriter's face's own glyphs drawn 1,000 px high, along
// the digit's middle column, as parts of the digit's height over its foot). What they cannot say: what the
// room's renderer makes of it. That is read on the stills from the seat, by pixels and by a fresh eye.
//
// The line (B2256, 3): it ran nearly level on the 8's waist (0.41 to 0.55 of the digits' height), where a fresh
// reader could not tell the struck 8 from a struck 0. It runs nearly level about two thirds of the digits'
// height, from 0.66 at the figure's left to 0.74 at its right: at the 8's middle the band stands above the waist's ink and the lower opening is
// whole. A band 0.13 of the type thick is 0.20 of the 8's height; the upper opening (0.288 of it) is crossed.
const OPENINGS: Record<string, { high: number; closed: [number, number][] }> = {
  "8": { high: 0.653, closed: [[0.136, 0.443], [0.579, 0.867]] },
  "4": { high: 0.644, closed: [[0.325, 0.856]] },
};
// How much of a struck figure's ink lies in the strike's band (the lead's B2343, 3). The struck figure is the
// typewriter's face with the drawer's line about it (0.065 of the type's size in all). Its ink by height, read
// on the face's own glyphs drawn 1,000 px high (tests/shop.inkrows.py prints this table from the file in
// src/shop/type/): slices of 0.025 of the type's size from 0.30 under the line the type stands on to 0.90 over
// it; each glyph's ink in squares of the type's size, and its share in each slice in thousandths. The measure
// takes the band where it crosses each glyph's middle and lets it run level across that glyph; against the
// glyphs' own pixels under the band as drawn (1,000 px high, Dec 7, 2026) it agreed within 0.005 for a line
// that rises 0.08 of the digits' height across the figure. What it cannot say: what an eye loses of a figure.
const INK = { slice: 0.025, low: -0.3 } as const;
const INK_BY_HEIGHT: Record<string, { ink: number; by: number[] }> = {
  "$": { ink: 0.2493, by: [0, 0, 0, 0, 0, 0, 0, 14, 16, 16, 18, 33, 41, 43, 44, 45, 38, 21, 17, 17, 18, 23, 30, 35, 37, 37, 35, 29, 22, 18, 17, 19, 31, 44, 44, 43, 41, 36, 23, 17, 17, 16, 4, 0, 0, 0, 0, 0] },
  "1": { ink: 0.1860, by: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 16, 62, 63, 63, 63, 63, 59, 21, 21, 21, 21, 21, 21, 21, 21, 21, 21, 21, 21, 28, 38, 44, 46, 47, 46, 40, 32, 25, 11, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  "2": { ink: 0.2179, by: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 14, 54, 55, 55, 55, 55, 54, 28, 24, 26, 27, 28, 28, 27, 26, 24, 22, 21, 20, 20, 25, 32, 42, 51, 51, 47, 40, 31, 17, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  "3": { ink: 0.2253, by: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 13, 35, 46, 49, 50, 51, 47, 29, 20, 19, 20, 24, 41, 40, 39, 36, 37, 36, 25, 20, 19, 26, 39, 47, 47, 47, 44, 34, 19, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  "4": { ink: 0.2004, by: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 12, 20, 20, 20, 22, 61, 62, 62, 62, 62, 61, 46, 42, 42, 42, 42, 42, 42, 36, 21, 21, 21, 21, 21, 21, 21, 21, 21, 11, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  "5": { ink: 0.2412, by: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 12, 31, 41, 45, 46, 47, 45, 29, 19, 18, 18, 18, 24, 38, 46, 45, 43, 41, 39, 34, 19, 16, 33, 45, 45, 45, 45, 45, 27, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  "8": { ink: 0.2625, by: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 10, 26, 33, 38, 41, 44, 41, 34, 32, 32, 33, 37, 43, 40, 36, 35, 39, 42, 35, 32, 32, 32, 35, 42, 40, 38, 34, 28, 16, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
};
/** The share of a typed figure's ink inside a band: the band's middle at each glyph's middle and its whole thickness up the card, both of the type's size over the line the type stands on. */
const inkInBand = (text: string, middleAt: (i: number) => number, thick: number): number => {
  let [inside, all] = [0, 0];
  [...text].forEach((glyph, i) => {
    const g = INK_BY_HEIGHT[glyph];
    if (!g) throw new Error(`no ink by height for "${glyph}" of ${text}: add it with tests/shop.inkrows.py`);
    const [low, high] = [middleAt(i) - thick / 2, middleAt(i) + thick / 2];
    const share = g.by.reduce((sum, part, k) => sum + (part / 1000) * (Math.max(0, Math.min(INK.low + (k + 1) * INK.slice, high) - Math.max(INK.low + k * INK.slice, low)) / INK.slice), 0);
    inside += g.ink * share;
    all += g.ink;
  });
  return inside / all;
};
// The line the row holds the strike to (B2343, 3: "the strike hides no more of the struck figure's ink than
// p1's does"). Taken as p1: the line as it is drawn on Dec 7, 2026 (from 0.66 to 0.74 of the digits' height,
// 0.13 of the type thick), by this file's own measure on both tiers' canvases, to the thousandth above.
const P1_INK_IN_BAND: Record<string, number> = { "$15": 0.143, "$8": 0.146, "$35": 0.134, "$45": 0.136, "$25": 0.133 };
const SALE_TILES = ["whiskey_bottle", "beer", "darts", "camera", "boombox", "flare", "extinguisher", "tonic"] as const;
/** The card where the table lays it on a night's first ticks, shut (tests/shop.card-rest, lyingCard): the eyes in the card's own frame. */
const lyingEye = (): Vec3 => {
  const night = startNight({ preset: "night.first" });
  for (let i = 0; i < 120; i++) night.engine.step(1);
  const pose = cardPoseOfWorld(night.engine.world)!;
  expect(pose.how).toBe("lying");
  return cardLocal(pose, EYES);
};
/** Px of the picture to the card's whole width at a place of a canvas w by h, across the card and up it (seenAt, for any canvas). */
const seenOn = (eye: Vec3, x: number, y: number, w: number, h: number): { across: number; up: number } => {
  const r = [(x / w - 0.5) * CARD_WIDTH_M - eye[0], CARD_THICKNESS_M * 0.5 - eye[1], (0.5 - (1 - y / h)) * CARD_HEIGHT_M - eye[2]];
  const d2 = r[0] * r[0] + r[1] * r[1] + r[2] * r[2];
  return { across: (CARD_WIDTH_M * Math.hypot(r[1], r[2]) / d2) * PX_PER_TAN, up: (CARD_WIDTH_M * Math.hypot(r[0], r[1]) / d2) * PX_PER_TAN };
};
interface SaleStrike { where: string; id: string; text: string; lines: number; style: string; beneath: boolean; widthOfType: number; thickSeen: number; pastSeen: [number, number]; rises: boolean; insideTile: boolean; clearOfPen: number; inkInBand: number; kept: { digit: string; opening: [number, number]; share: number }[]; waists: { digit: string; clear: number; seen: number }[] }
const saleStrikes = (): SaleStrike[] => {
  const eye = lyingEye();
  const out: SaleStrike[] = [];
  for (const [tier, w] of [["rough", 512], ["film", 1024]] as const) {
    const h = Math.round(w * (CARD_HEIGHT_M / CARD_WIDTH_M));
    for (const category of SHOP_CATEGORIES) {
      const state: HouseCardState = { ...createHouseCardState(config), open: true, view: "grid", category, hoveredItemId: null, selectedItemId: null };
      const k = keeper(w, h);
      renderHouseCardCanvas(k.canvas, state, 999, config, { ownedCounts: {} });
      for (const tile of getHouseCardLayout(state, config).tiles) {
        const rect = uvBoxToCanvasRect(tile.uv, w, h);
        const inTile = (x: number, y: number): boolean => x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
        const prices = k.words.filter((o) => !o.inPicture && /^\$[\d,]+$/.test(o.text) && inTile(o.x, o.y));
        const typed = prices.find((o) => o.type === "mono");
        const penned = prices.find((o) => o.type === "pen");
        if (!typed || !penned) continue;
        const t = TYPE.mono;
        const em = typed.px;
        const across = widthOf(typed.text, "mono") * em;
        const left = typed.align === "right" ? typed.x - across : typed.x;
        const right = left + across;
        const pennedLeft = penned.align === "right" ? penned.x - widthOf(penned.text, "pen") * penned.px : penned.x;
        const lines = k.rules.filter((r) => r.style === CARD_PALETTE.penBlue && inTile((r.x0 + r.x1) / 2, (r.y0 + r.y1) / 2));
        const line = lines[0];
        if (!line) { out.push({ where: `${tier}, ${category}`, id: tile.id, text: typed.text, lines: 0, style: "", beneath: false, widthOfType: 0, thickSeen: 0, pastSeen: [0, 0], rises: false, insideTile: false, clearOfPen: 0, inkInBand: 0, kept: [], waists: [] }); continue; }
        const [x0, y0, x1, y1] = line.x0 <= line.x1 ? [line.x0, line.y0, line.x1, line.y1] : [line.x1, line.y1, line.x0, line.y0];
        const yAt = (x: number): number => y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
        const foot = typed.y + ((t.ascent - t.descent) / 2) * em;
        const seen = seenOn(eye, (left + right) / 2, typed.y, w, h);
        // The band's thickness up the card: the line's width, over the cosine of its slope.
        const thick = line.width * Math.hypot(1, (y1 - y0) / (x1 - x0));
        const kept: SaleStrike["kept"] = [];
        const waists: SaleStrike["waists"] = [];
        [...typed.text].forEach((digit, i) => {
          const o = OPENINGS[digit];
          if (!o) return;
          const middle = left + (i + 0.5) * (across / typed.text.length);
          const at = (foot - yAt(middle)) / (o.high * em);
          const half = thick / 2 / (o.high * em);
          for (const opening of o.closed) {
            const lost = Math.max(0, Math.min(opening[1], at + half) - Math.max(opening[0], at - half));
            kept.push({ digit, opening, share: 1 - lost / (opening[1] - opening[0]) });
          }
          // The waist: the ink between two closed openings, one over the other. How far the band stands from it,
          // as a part of the digit's height (under 0: the band lies on it), and in px from the seat.
          for (let n = 0; n + 1 < o.closed.length; n++) {
            const clear = Math.max(at - half - o.closed[n + 1][0], o.closed[n][1] - (at + half));
            waists.push({ digit, clear, seen: ((clear * o.high * em) / w) * seen.up });
          }
        });
        out.push({
          where: `${tier}, ${category}`, id: tile.id, text: typed.text, lines: lines.length, style: line.style, beneath: line.n < typed.n,
          widthOfType: line.width / em, thickSeen: (thick / w) * seen.up, pastSeen: [((left - x0) / w) * seen.across, ((x1 - right) / w) * seen.across],
          rises: y0 > y1 && yAt(left) < foot && yAt(right) > foot - t.digit * em,
          insideTile: inTile(x0, y0 + line.width / 2) && inTile(x1, y1 - line.width / 2), clearOfPen: ((pennedLeft - x1) / w) * seen.across, kept, waists,
          inkInBand: inkInBand(typed.text, (i) => (foot - yAt(left + (i + 0.5) * (across / typed.text.length))) / em, thick / em),
        });
      }
    }
  }
  return out;
};

describe("the strike on a sale tile of the grid, from the seat, on the card where it lies (B2190, 1)", () => {
  const strikes = saleStrikes();
  const said = (x: SaleStrike): string => `${x.text} of ${x.id} (${x.where})`;

  it("each of the eight sale tiles carries one line in the pen's colour, on both tiers' canvases; it is 0.13 of the struck type's size thick and is asked before the figure's ink, so that the ink lies over it", () => {
    expect(strikes.map((x) => x.id).sort()).toEqual([...SALE_TILES, ...SALE_TILES].sort());
    for (const x of strikes) {
      expect([x.lines, x.style], said(x)).toEqual([1, CARD_PALETTE.penBlue]);
      expect(x.widthOfType, `${said(x)}: the line's width, of the type's size`).toBeCloseTo(0.13, 6);
      expect(x.beneath, `${said(x)}: the line asked before the figure`).toBe(true);
    }
  });

  it("from the seat the strike is 1 px thick or more and each of its ends stands 2 px or more past the figure, inside the tile and clear of the pen's figure; it rises from left to right within the digits' height", () => {
    for (const x of strikes) {
      expect(x.thickSeen, `${said(x)}: the line's thickness from the seat, px`).toBeGreaterThanOrEqual(1);
      expect(x.pastSeen[0], `${said(x)}: the left end past the figure, px from the seat`).toBeGreaterThanOrEqual(2);
      expect(x.pastSeen[1], `${said(x)}: the right end past the figure, px from the seat`).toBeGreaterThanOrEqual(2);
      expect(x.insideTile, `${said(x)}: both ends inside the tile`).toBe(true);
      expect(x.clearOfPen, `${said(x)}: the right end to the pen's figure, px from the seat`).toBeGreaterThan(0);
      expect(x.rises, `${said(x)}: rises from left to right within the digits' height`).toBe(true);
    }
    const least = (f: (x: SaleStrike) => number): number => Math.min(...strikes.map(f));
    console.log(`MEASURED the strike on the sale tiles of the lying card from the seat (px at ${config.captions.readingPixelsPerDegree} to a degree, by the measure; the least of the sixteen): thick ${least((x) => x.thickSeen).toFixed(2)}; its ends past the figure ${least((x) => x.pastSeen[0]).toFixed(2)} at the left and ${least((x) => x.pastSeen[1]).toFixed(2)} at the right; from the right end to the pen's figure ${least((x) => x.clearOfPen).toFixed(2)}`);
  });

  it("the strike's band does not lie on the waist of a struck 8: at the 8's middle it stands clear of the waist's ink, and the opening under the waist is whole (B2256, 3)", () => {
    const all = strikes.flatMap((x) => x.waists.map((o) => ({ ...o, of: said(x), under: x.kept.filter((k) => k.digit === o.digit)[0] })));
    expect(all.filter((o) => o.digit === "8").length).toBe(2);
    for (const o of all) {
      expect(o.clear, `${o.of}: from the strike's band to the ${o.digit}'s waist, of the ${o.digit}'s height`).toBeGreaterThan(0);
      expect(o.under.share, `${o.of}: the ${o.digit}'s opening ${o.under.opening.join(" to ")} under its waist kept clear`).toBe(1);
    }
    console.log(`MEASURED the waist of the struck 8 against the strike's band (by the measure; the band's nearer edge to the waist's ink at the 8's middle, of the 8's height, and in px from the seat): ${all.map((o) => `${o.of}: ${o.clear.toFixed(3)}, ${o.seen.toFixed(2)} px`).join("; ")}`);
  });

  it("the closed openings of a struck digit against the strike's band, at the digit's middle: the 8's lower opening is whole and the 4's one keeps more than half of its height (0.6 or more, as it did); the 8's upper opening is the one the band crosses, and what it keeps is told (B2256, 3)", () => {
    const all = strikes.flatMap((x) => x.kept.map((o) => ({ ...o, of: said(x) })));
    expect(all.filter((o) => o.digit === "8").length).toBe(2 * 2);
    expect(all.filter((o) => o.digit === "4").length).toBe(2 * 1);
    // Set again by the lead's B2256 (3) (it read: each opening more than half, the 8's two 0.85 or more, the 4's
    // 0.6 or more, with the band on the 8's waist). The band now stands off the waist. It is 0.20 of the 8's
    // height and the 8's upper opening 0.288 of it, so the band cannot stand clear of both: the upper opening has
    // no bar here, its share is told. The 8's lower opening is whole (it was 0.85 or more); the 4's bar stands.
    const crossed = (o: { digit: string; opening: [number, number] }): boolean => o.digit === "8" && o.opening[0] === OPENINGS["8"].closed[1][0];
    expect(all.filter(crossed).length).toBe(2);
    for (const o of all) {
      if (crossed(o)) continue;
      expect(o.share, `${o.of}: the ${o.digit}'s opening ${o.opening.join(" to ")} kept clear`).toBeGreaterThan(0.5);
      expect(o.share, `${o.of}: the ${o.digit}'s opening ${o.opening.join(" to ")} kept clear`).toBeGreaterThanOrEqual(o.digit === "8" ? 1 : 0.6);
    }
    console.log(`MEASURED the closed openings of the struck digits against the strike's band (the share of each opening's height left clear, by the measure): ${[...new Set(all.map((o) => `${o.digit} ${o.opening.join(" to ")}: ${o.share.toFixed(2)}`))].join("; ")}`);
  });

  it("the strike's band holds no more of a struck figure's ink than the line of p1 does: for each of the sixteen figures the share of its ink that lies in the band, against p1's for the same figure (B2343, 3)", () => {
    expect(strikes.length).toBe(16);
    console.log(`MEASURED the share of a struck figure's ink in the strike's band (by the measure; rough, film; p1's in brackets): ${[...new Set(strikes.map((x) => x.text))].map((text) => `${text} ${strikes.filter((x) => x.text === text).map((x) => x.inkInBand.toFixed(4)).filter((v, i, a) => a.indexOf(v) === i).join(", ")} (${P1_INK_IN_BAND[text]})`).join("; ")}`);
    for (const x of strikes) {
      expect(P1_INK_IN_BAND[x.text], `${said(x)}: p1's share for this figure`).toBeGreaterThan(0);
      expect(x.inkInBand, `${said(x)}: the share of the figure's ink in the band`).toBeGreaterThan(0);
      expect(x.inkInBand, `${said(x)}: the share of the figure's ink in the band, against p1's ${P1_INK_IN_BAND[x.text]}`).toBeLessThanOrEqual(P1_INK_IN_BAND[x.text]);
    }
  });

  it.fails("both closed openings of the struck 8: NOT MET (B2343, 3): each keeps 0.85 or more of its height clear of the strike's band at the 8's middle, on both tiers; the upper one keeps 0.31", () => {
    const eights = strikes.flatMap((x) => x.kept.filter((o) => o.digit === "8").map((o) => ({ ...o, of: said(x) })));
    expect(eights.length).toBe(2 * 2);
    for (const o of eights) expect(o.share, `${o.of}: the 8's opening ${o.opening.join(" to ")} kept clear`).toBeGreaterThanOrEqual(0.85);
  });
});

// The pen's dollar sign. Permanent Marker's own (src/shop/type/) is an S with a stub over its head and nothing
// under its foot: no stroke runs through it. A fresh reader of the card from the seat (Dec 7, 2026; the lead's
// B2256, 2) called the hand-written dollar sign a squiggle. A hand writes the sign with a stroke through the S
// that stands out over it and under it, and that is what tells it from an S or a 5 at a few px.
//
// What these rows can say, by the measure of this file: that each pen's price carries one four-sided filled
// shape in the pen's colour, upright, through the neck of its dollar sign, no wider than the stem of the pen's
// 1, standing over the sign's head and reaching its foot; on the sale tiles of the lying card, how wide it is
// from the seat, how far it stands over the head there and how far its lower end stays from the tile's edge.
// What they cannot say: what a reader calls it.
//
// The sign, of the type's size, read on the file's own glyph drawn 1,000 px high: its head 0.732 over the type's
// line and its foot 0.023 under it; its neck (the narrowest run of the S between its two bows) 0.317 to 0.405
// from the sign's left.
const PEN_DOLLAR = { head: 0.732, foot: 0.023, neck: [0.317, 0.405] } as const;
interface PenBar { where: string; id: string; text: string; bars: number; lean: number; middle: number; widthOfType: number; past: [number, number]; wideSeen: number; pastSeen: [number, number]; insideTile: boolean; clear: number; clearSeen: number }
const penBars = (): { grid: PenBar[]; opened: PenBar[] } => {
  const eye = lyingEye();
  const t = TYPE.pen;
  const grid: PenBar[] = [];
  const opened: PenBar[] = [];
  const barOf = (where: string, id: string, penned: Word, found: Fill[], w: number, h: number, inTile: ((x: number, y: number) => boolean) | null, tileFoot: number): PenBar => {
    const none: PenBar = { where, id, text: penned.text, bars: found.length, lean: 0, middle: 0, widthOfType: 0, past: [0, 0], wideSeen: 0, pastSeen: [0, 0], insideTile: false, clear: 0, clearSeen: 0 };
    if (found.length === 0) return none;
    const em = penned.px;
    const left = penned.align === "right" ? penned.x - widthOf(penned.text, "pen") * em : penned.x;
    const byHeight = [...found[0].points].sort((a, b) => a[1] - b[1]);
    const [over, under] = [byHeight.slice(0, 2), byHeight.slice(2)];
    const mid = (two: [number, number][]): [number, number] => [(two[0][0] + two[1][0]) / 2, (two[0][1] + two[1][1]) / 2];
    const [top, bottom] = [mid(over), mid(under)];
    const wide = Math.min(Math.abs(over[0][0] - over[1][0]), Math.abs(under[0][0] - under[1][0]));
    const line = penned.y + ((t.ascent - t.descent) / 2) * em;
    const [head, foot] = [line - PEN_DOLLAR.head * em, line + PEN_DOLLAR.foot * em];
    const seen = seenOn(eye, (top[0] + bottom[0]) / 2, penned.y, w, h);
    return {
      ...none, lean: (top[0] - bottom[0]) / (bottom[1] - top[1]), middle: ((top[0] + bottom[0]) / 2 - left) / em, widthOfType: wide / em,
      past: [(head - top[1]) / em, (bottom[1] - foot) / em], wideSeen: (wide / w) * seen.across, pastSeen: [((head - top[1]) / w) * seen.up, ((bottom[1] - foot) / w) * seen.up],
      insideTile: inTile !== null && found[0].points.every((q) => inTile(q[0], q[1])), clear: (tileFoot - Math.max(under[0][1], under[1][1])) / em, clearSeen: ((tileFoot - Math.max(under[0][1], under[1][1])) / w) * seen.up,
    };
  };
  for (const [tier, w] of [["rough", 512], ["film", 1024]] as const) {
    const h = Math.round(w * (CARD_HEIGHT_M / CARD_WIDTH_M));
    for (const category of SHOP_CATEGORIES) {
      const state: HouseCardState = { ...createHouseCardState(config), open: true, view: "grid", category, hoveredItemId: null, selectedItemId: null };
      const k = keeper(w, h);
      renderHouseCardCanvas(k.canvas, state, 999, config, { ownedCounts: {} });
      for (const tile of getHouseCardLayout(state, config).tiles) {
        const rect = uvBoxToCanvasRect(tile.uv, w, h);
        const inTile = (x: number, y: number): boolean => x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
        const penned = k.words.find((o) => !o.inPicture && o.type === "pen" && /^\$[\d,]+$/.test(o.text) && inTile(o.x, o.y));
        if (!penned) continue;
        grid.push(barOf(`${tier}, ${category}`, tile.id, penned, k.fills.filter((f) => f.style === CARD_PALETTE.penBlue && inTile(f.points[0][0], f.points[0][1])), w, h, inTile, rect.y + rect.h));
      }
      for (const it of itemsInCategory(category, config)) {
        const k2 = keeper(w, h);
        renderHouseCardCanvas(k2.canvas, { ...state, view: "detail", selectedItemId: it.id }, 999, config, { ownedCounts: {} });
        const penned = k2.words.find((o) => !o.inPicture && o.type === "pen" && /^\$[\d,]+$/.test(o.text));
        if (!penned) continue;
        opened.push(barOf(`${tier}, the opened tile`, it.id, penned, k2.fills.filter((f) => f.style === CARD_PALETTE.penBlue), w, h, null, h));
      }
    }
  }
  return { grid, opened };
};

describe("the pen's dollar sign carries the pen's stroke through it (B2256, 2)", () => {
  const bars = penBars();
  const said = (x: PenBar): string => `${x.text} of ${x.id} (${x.where})`;

  it("each pen's price, on the eight sale tiles of the grid and on the eight opened tiles, on both tiers' canvases, carries one four-sided shape in the pen's colour: upright, its middle in the neck of the dollar sign, a tenth of the type's size wide or more and no wider than the stem of the pen's 1, a tenth of the type's size or more over the sign's head and down to the sign's foot or past it", () => {
    expect(bars.grid.map((x) => x.id).sort()).toEqual([...SALE_TILES, ...SALE_TILES].sort());
    expect(bars.opened.map((x) => x.id).sort()).toEqual([...SALE_TILES, ...SALE_TILES].sort());
    for (const x of [...bars.grid, ...bars.opened]) {
      expect(x.bars, `${said(x)}: shapes in the pen's colour`).toBe(1);
      expect(Math.abs(x.lean), `${said(x)}: how far the bar leans, across to up`).toBeLessThanOrEqual(0.1);
      expect(x.middle, `${said(x)}: the bar's middle from the sign's left, of the type's size`).toBeGreaterThanOrEqual(PEN_DOLLAR.neck[0]);
      expect(x.middle, `${said(x)}: the bar's middle from the sign's left, of the type's size`).toBeLessThanOrEqual(PEN_DOLLAR.neck[1]);
      expect(x.widthOfType, `${said(x)}: the bar's width, of the type's size`).toBeGreaterThanOrEqual(0.1);
      expect(x.widthOfType, `${said(x)}: the bar's width, of the type's size`).toBeLessThanOrEqual(TYPE.pen.digitStem);
      expect(x.past[0], `${said(x)}: the bar over the sign's head, of the type's size`).toBeGreaterThanOrEqual(0.1);
      expect(x.past[1], `${said(x)}: the bar under the sign's foot, of the type's size`).toBeGreaterThanOrEqual(0);
    }
  });

  // Under the foot the tile leaves little: by this measure the pen's sign ends 0.157 of the type's size over the
  // tile's lower edge, where the tile's own line is drawn. A bar that ended 0.056 over that edge ran into the
  // line on the rough still from the seat (Dec 7, 2026). The bar ends a tenth of the type's size or more over the
  // edge, so under the foot it has 0.057 at most: its px from the seat there are told, with no bar on them.
  it("from the seat, on the sale tiles of the card where it lies, the bar is 1 px wide or more and stands 1 px or more over the sign's head; its lower end is a tenth of the type's size or more clear of the tile's lower edge; its four corners are inside the tile", () => {
    expect(bars.grid.length).toBe(16);
    for (const x of bars.grid) {
      expect(x.wideSeen, `${said(x)}: the bar's width from the seat, px`).toBeGreaterThanOrEqual(1);
      expect(x.pastSeen[0], `${said(x)}: the bar over the sign's head, px from the seat`).toBeGreaterThanOrEqual(1);
      expect(x.insideTile, `${said(x)}: the bar's four corners inside the tile`).toBe(true);
      expect(x.clear, `${said(x)}: from the bar's lower end to the tile's lower edge, of the type's size`).toBeGreaterThanOrEqual(0.1);
    }
    const least = (f: (x: PenBar) => number): number => Math.min(...bars.grid.map(f));
    console.log(`MEASURED the bar of the pen's dollar sign on the sale tiles of the lying card from the seat (px at ${config.captions.readingPixelsPerDegree} to a degree, by the measure; the least of the sixteen): wide ${least((x) => x.wideSeen).toFixed(2)}; over the sign's head ${least((x) => x.pastSeen[0]).toFixed(2)}, under its foot ${least((x) => x.pastSeen[1]).toFixed(2)}; its lower end to the tile's lower edge ${least((x) => x.clear).toFixed(3)} of the type's size, ${Math.min(...bars.grid.map((x) => x.clearSeen)).toFixed(2)} px`);
  });
});

// THE PEN'S 1 AND 0 STAND UPRIGHT (the lead's B2343, 4 and B2354, 3, Dec 7, 2026: the hand-written figures need a
// close look, the 1 and the 0 among them; Permanent Marker stays, B1871). The face's own 0 is a loop whose long
// axis leans to the right and its 1 a stem that leans less. The numbers below are the shear, across for each 1
// up, that stands each figure's long axis upright: their footing is in tests/shop.canvas.browser.test.ts, which
// draws the two figures in the page's own browser, as the face has them and sheared by these numbers, and reads
// the axis of the ink. This row reads what the drawer asks of the canvas.
const PEN_LEAN: Record<string, number> = { "0": 0.164, "1": 0.114 };
const ONE_DEGREE = Math.tan(Math.PI / 180);

interface PenStood { where: string; id: string; text: string; figures: { ch: string; at: number; lean: number | null; offLine: number; offPlace: number; others: number }[]; strangers: number; headSeen: number }

const penStood = (): { prices: PenStood[]; stoodOnCards: number } => {
  const prices: PenStood[] = [];
  let stoodOnCards = 0;
  const eye = lyingEye();
  const t = TYPE.pen;
  const read = (where: string, id: string, penned: Word, stood: Stood[], w: number, h: number): PenStood => {
    const em = penned.px;
    const left = penned.align === "right" ? penned.x - widthOf(penned.text, "pen") * em : penned.x;
    const figures: PenStood["figures"] = [];
    const used = new Set<Stood>();
    for (const [at, ch] of [...penned.text].entries()) {
      if (PEN_LEAN[ch] === undefined) continue;
      const place = left + widthOf(penned.text.slice(0, at), "pen") * em;
      const mine = stood.filter((o) => o.text === ch && o.type === "pen" && o.px === em && o.fill === penned.fill && Math.abs(o.x - place) < 0.01 * em);
      for (const o of mine) used.add(o);
      figures.push({ ch, at, lean: mine.length === 1 ? mine[0].lean : null, offLine: mine.length === 1 ? Math.abs(mine[0].y - penned.y) / em : Infinity, offPlace: mine.length === 1 ? Math.abs(mine[0].x - place) / em : Infinity, others: mine.length - 1 });
    }
    // How far the shear moves a figure's head against its foot, px from the seat: the figure is `digit` high.
    const seen = seenOn(eye, left, penned.y, w, h);
    return { where, id, text: penned.text, figures, strangers: stood.filter((o) => !used.has(o)).length, headSeen: Math.max(0, ...figures.map((f) => (((f.lean ?? 0) * t.digit * em) / w) * seen.across)) };
  };
  for (const [tier, w] of [["rough", 512], ["film", 1024]] as const) {
    const h = Math.round(w * (CARD_HEIGHT_M / CARD_WIDTH_M));
    for (const category of SHOP_CATEGORIES) {
      const state: HouseCardState = { ...createHouseCardState(config), open: true, view: "grid", category, hoveredItemId: null, selectedItemId: null };
      const k = keeper(w, h);
      renderHouseCardCanvas(k.canvas, state, 999, config, { ownedCounts: {} });
      stoodOnCards += k.stood.length;
      for (const tile of getHouseCardLayout(state, config).tiles) {
        const rect = uvBoxToCanvasRect(tile.uv, w, h);
        const inTile = (x: number, y: number): boolean => x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
        const penned = k.words.find((o) => !o.inPicture && o.type === "pen" && /^\$[\d,]+$/.test(o.text) && inTile(o.x, o.y));
        if (!penned) continue;
        prices.push(read(`${tier}, ${category}`, tile.id, penned, k.stood.filter((o) => inTile(o.x, o.y)), w, h));
      }
      for (const it of itemsInCategory(category, config)) {
        const k2 = keeper(w, h);
        renderHouseCardCanvas(k2.canvas, { ...state, view: "detail", selectedItemId: it.id }, 999, config, { ownedCounts: {} });
        const penned = k2.words.find((o) => !o.inPicture && o.type === "pen" && /^\$[\d,]+$/.test(o.text));
        stoodOnCards += k2.stood.length;
        if (!penned) continue;
        prices.push(read(`${tier}, the opened tile`, it.id, penned, k2.stood, w, h));
      }
    }
  }
  return { prices, stoodOnCards };
};

describe("the pen's 1 and 0 stand upright (B2343, 4; B2354, 3)", () => {
  const got = penStood();
  const said = (x: PenStood): string => `${x.text} of ${x.id} (${x.where})`;

  it("each 1 and each 0 of a pen's price, on the eight sale tiles of the grid and on the eight opened tiles, on both tiers' canvases, is drawn alone on a canvas that is sheared along the type's line and nothing else, about the line the word is drawn by, at the place the face's advances give it, by the shear that stands its long axis upright within 1 degree (the 0's 0.164 across for each 1 up, the 1's 0.114); no other figure of a price and no other word on the card is sheared", () => {
    expect(got.prices.map((x) => x.id).sort()).toEqual([...SALE_TILES, ...SALE_TILES, ...SALE_TILES, ...SALE_TILES].sort());
    const figures = got.prices.flatMap((x) => x.figures.map((f) => ({ x, f })));
    expect(figures.filter(({ f }) => f.ch === "0").length, "noughts in the pen's prices").toBeGreaterThan(0);
    expect(figures.filter(({ f }) => f.ch === "1").length, "ones in the pen's prices").toBeGreaterThan(0);
    for (const { x, f } of figures) {
      const name = `${said(x)}, the ${f.ch} that is character ${f.at + 1}`;
      expect(f.lean, `${name}: drawn alone on a sheared canvas`).not.toBe(null);
      expect(f.others, `${name}: drawn more than once`).toBe(0);
      expect(Math.abs((f.lean ?? 0) - PEN_LEAN[f.ch]), `${name}: the shear against the one that stands it upright`).toBeLessThanOrEqual(ONE_DEGREE);
      expect(f.offLine, `${name}: the shear's own line against the line the word is drawn by, of the type's size`).toBeLessThanOrEqual(1e-6);
      expect(f.offPlace, `${name}: its place against the face's advances, of the type's size`).toBeLessThanOrEqual(1e-6);
    }
    for (const x of got.prices) expect(x.strangers, `${said(x)}: sheared and not a 1 or a 0 of the pen's price`).toBe(0);
    expect(got.stoodOnCards, "all that is sheared on the cards read").toBe(figures.length);
    console.log(`MEASURED the pen's 1 and 0 on the cards read (tests/shop.print.test.ts): ${figures.length} figures in ${got.prices.length} prices (${[...new Set(got.prices.map((x) => x.text))].join(", ")}), each sheared ${[...new Set(figures.map(({ f }) => `${f.ch} by ${(f.lean ?? 0).toFixed(3)}`))].join(", ")}; the head of a figure moves against its foot by ${Math.max(...got.prices.filter((x) => !x.where.includes("opened")).map((x) => x.headSeen)).toFixed(2)} px at the most on a sale tile of the lying card from the seat (px at ${config.captions.readingPixelsPerDegree} to a degree, by the measure)`);
  });
});
