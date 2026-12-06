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
// The type's shapes are not the drawer's: it asks the device for 'Courier New' and, for the pen's prices, Georgia.
// The machine the proofs are drawn on has neither and draws Liberation Mono Bold and Noto Serif Bold Italic in
// their place (fc-match). The numbers below are read from those two files (fontTools; a glyph drawn 1,000 px high
// and its runs counted). What the headset's browser draws for the two names is UNKNOWN.
//
// Whole pixels. A reader counts whole pixels: a stroke 2.7 px wide darkens 3, and an opening 2.8 px wide shows 2
// clear. So a height and a stroke are rounded to the nearest pixel, an opening is rounded down. CHECKED against the
// pixels of one still (pipeline/look/bench/shop_pass62/card.tab1.buy-it-again.read.rough.png, a pixel counted as
// ink under half the paper's light): a tab's capital 12 px and its stem 3; a plain price's digit 12, its stem 3,
// the inside of its 0 2 px with the type's own mark in it; a struck price's digit 11 and its stem 2; and of
// card.plate.owned.grid.read.rough.png: the OWNED badge's capital 5. The rows hold each of these within 1 px.
//
// The rows that the bar is not met in are expected failures (it.fails), one to a kind of print, so that a mend
// turns its own row plain. NOT MET on Dec 6: the struck prices (size in the grid; the strike through the digits'
// middles everywhere), the badges OWNED, OWNED xN and SHORT, the plain 0 (2 px open, with a mark), and the names
// by the longest one alone ("Boombox with Donnie's tape" is pressed to 0.82 of its width: its stems 2.5 px).
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { stillInputs, type Vec3 } from "../src/core/world";
import { CARD_PALETTE } from "../src/shop/card";
import { itemsInCategory, SHOP_CATEGORIES, SHOP_ITEMS, type ShopItemId } from "../src/shop/catalog";
import { renderHouseCardCanvas } from "../src/shop/draw3d";
import { createHouseCardState, type HouseCardState } from "../src/shop/menu";
import type { ShopPlate } from "../src/shop/plate";
import { CARD_HEIGHT_M, CARD_THICKNESS_M, CARD_WIDTH_M, cardLocal, cardPoseOfWorld } from "../src/shop/touch";

/** The bar (B1820, 3), in whole pixels of a picture at 25 to a degree. */
const BAR = { capitalPx: 12, strokePx: 3, zeroInsidePx: 3 } as const;

/** The shapes of the two types the proof machine draws, as parts of the type's size (its em). */
const TYPE = {
  /** Liberation Mono Bold, drawn for 'Courier New'. */
  mono: { capital: 0.659, digit: 0.659, stem: 0.144, digitStem: 0.135, zeroInside: 0.191, zeroMark: true, ascent: 0.8325, descent: 0.3003 },
  /** Noto Serif Bold Italic, drawn for Georgia. */
  pen: { capital: 0.714, digit: 0.718, stem: 0.157, digitStem: 0.129, zeroInside: 0.204, zeroMark: false, ascent: 1.069, descent: 0.293 },
} as const;
type TypeName = keyof typeof TYPE;

interface Word { text: string; type: TypeName; px: number; x: number; y: number; align: string; pressed: number; outline: number; fill: string; inPicture: boolean }
interface Rule { x0: number; y0: number; x1: number; y1: number; width: number; style: string }

/** A canvas that keeps the words and the ruled lines asked of it and draws nothing. */
const keeper = (w: number, h: number): { canvas: HTMLCanvasElement; words: Word[]; rules: Rule[] } => {
  const words: Word[] = [];
  const rules: Rule[] = [];
  const kept: Record<string, unknown>[] = [];
  let path: [number, number][] = [];
  let moved = 0;
  const pxOf = (font: string): number => Number(/(\d+(?:\.\d+)?)px/.exec(font)?.[1] ?? 10);
  const typeOf = (font: string): TypeName => (font.includes("Georgia") ? "pen" : "mono");
  const wide = (text: string, font: string): number => text.length * (typeOf(font) === "pen" ? 0.559 : 0.6) * pxOf(font);
  const now: Record<string, unknown> = { font: "10px monospace", fillStyle: "", strokeStyle: "", lineWidth: 1, textAlign: "left", textBaseline: "alphabetic", globalAlpha: 1 };
  const does: Record<string, (...a: never[]) => unknown> = {
    save: () => { kept.push({ ...now, moved }); },
    restore: () => { const last = kept.pop(); if (last) { moved = last.moved as number; delete last.moved; Object.assign(now, last); } },
    translate: () => { moved += 1; },
    rotate: () => { moved += 1; },
    scale: () => { moved += 1; },
    measureText: (text: string) => ({ width: wide(text, now.font as string) }),
    beginPath: () => { path = []; },
    moveTo: (x: number, y: number) => { path.push([x, y]); },
    lineTo: (x: number, y: number) => { path.push([x, y]); },
    stroke: () => { if (path.length === 2 && moved === 0) rules.push({ x0: path[0][0], y0: path[0][1], x1: path[1][0], y1: path[1][1], width: now.lineWidth as number, style: now.strokeStyle as string }); },
    strokeText: (text: string, x: number, y: number) => { words.push({ text, type: typeOf(now.font as string), px: pxOf(now.font as string), x, y, align: now.textAlign as string, pressed: 1, outline: now.lineWidth as number, fill: "", inPicture: moved > 0 }); },
    fillText: (text: string, x: number, y: number, most?: number) => {
      const font = now.font as string;
      const drawn = wide(text, font);
      const outlined = words.find((o) => o.fill === "" && o.text === text && o.x === x && o.y === y);
      const word: Word = { text, type: typeOf(font), px: pxOf(font), x, y, align: now.textAlign as string, pressed: most !== undefined && most > 0 && drawn > most ? most / drawn : 1, outline: outlined ? outlined.outline : 0, fill: now.fillStyle as string, inPicture: moved > 0 };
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
  return { canvas: { width: w, height: h, getContext: () => ctx } as unknown as HTMLCanvasElement, words, rules };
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
/** The kinds the bar is not met in (Dec 6, 2026): each is an expected failure until its mend. */
const NOT_MET: ReadonlySet<Kind> = new Set<Kind>(["name", "struck price in the grid", "OWNED in the grid", "OWNED xN in the grid", "SHORT", "OWNED on the opened tile", "OWNED xN on the opened tile"]);

interface Seen { kind: Kind; text: string; where: string; capital: number; stroke: number; word: Word }
interface Struck { where: string; text: string; digits: number; bareMiddle: boolean; band: [number, number]; middle: [number, number] }
interface Zero { where: string; text: string; inside: number; mark: boolean }

const read = (): { seen: Seen[]; struck: Struck[]; zeros: Zero[]; from: number; widths: [number, number] } => {
  const { eye, from } = heldEye();
  const widths: [number, number] = [Infinity, -Infinity];
  const seen: Seen[] = [];
  const struck: Struck[] = [];
  const zeros: Zero[] = [];
  const names = new Set<string>(SHOP_ITEMS.map((it) => it.name));
  const draw = (where: string, view: "grid" | "detail", state: Partial<HouseCardState>, dollars: number, owned: number, plate?: ShopPlate): void => {
    const full: HouseCardState = { ...createHouseCardState(config), open: true, view, hoveredItemId: null, selectedItemId: null, ...state };
    const ownedCounts: Partial<Record<ShopItemId, number>> = {};
    if (owned > 0) for (const it of SHOP_ITEMS) ownedCounts[it.id] = owned;
    const k = keeper(W, H);
    renderHouseCardCanvas(k.canvas, full, dollars, config, { ownedCounts, ...(plate ? { plate } : {}) });
    for (const word of k.words) {
      if (word.inPicture) continue;
      const t = TYPE[word.type];
      const isPrice = /^\$[\d,]+$/.test(word.text);
      // The rule drawn through a word: a ruled line that crosses the word's own height and width.
      const em = word.px;
      const left = word.align === "right" ? word.x - word.text.length * 0.6 * em : word.align === "center" ? word.x - word.text.length * 0.3 * em : word.x;
      const right = left + word.text.length * 0.6 * em;
      const through = k.rules.find((r) => Math.abs(r.y0 - r.y1) < em && Math.min(r.x0, r.x1) < right && Math.max(r.x0, r.x1) > left && Math.abs((r.y0 + r.y1) / 2 - word.y) < em * 0.5 && word.type === "mono" && isPrice);
      let kind: Kind | null = null;
      if ((SHOP_CATEGORIES as readonly string[]).includes(word.text)) kind = "tab";
      else if (names.has(word.text)) kind = "name";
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
        // The digits stand on the type's line, which lies (ascent - descent) / 2 of the em under the middle the
        // drawer aims at; the middle of a digit is the middle third of its height.
        const foot = word.y + ((t.ascent - t.descent) / 2) * em;
        const head = foot - t.digit * em;
        const middle: [number, number] = [head + (foot - head) / 3, head + (2 * (foot - head)) / 3];
        const x0 = Math.min(through.x0, through.x1);
        const x1 = Math.max(through.x0, through.x1);
        const yAt = (x: number): number => through.y0 + ((through.y1 - through.y0) * (x - through.x0)) / (through.x1 - through.x0 || 1);
        // The digits' columns: every character after the $.
        const digitsLeft = left + 0.6 * em;
        const ys = [yAt(Math.max(x0, digitsLeft)), yAt(Math.min(x1, right))];
        const band: [number, number] = [Math.min(...ys) - through.width / 2, Math.max(...ys) + through.width / 2];
        struck.push({ where, text: word.text, digits: word.text.length - 1, bareMiddle: band[1] < middle[0] || band[0] > middle[1], band, middle });
      }
      if (isPrice && !through && word.type === "mono" && word.text.includes("0")) zeros.push({ where, text: word.text, inside: (t.zeroInside * em - word.outline) * (width.across / W) * word.pressed, mark: t.zeroMark });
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
  return { seen, struck, zeros, from, widths };
};

describe("the print of the buy card in the hand at 25 px a degree, against the bar of the first fresh reading (B1820)", () => {
  const all = read();
  const least = (kind: Kind, key: "capital" | "stroke"): Seen => all.seen.filter((s) => s.kind === kind).reduce((a, b) => (b[key] < a[key] ? b : a));
  const table = KINDS.map((kind) => {
    const c = least(kind, "capital");
    const s = least(kind, "stroke");
    return { kind, capital: c.capital, stroke: s.stroke, at: s.where, text: s.text };
  });

  it("every kind of print is on the card, the card stands within 0.5 m of the eyes, and the measure agrees with the pixels of a still within 1 px", () => {
    expect(all.from).toBeLessThanOrEqual(0.5);
    for (const kind of KINDS) expect(all.seen.some((s) => s.kind === kind), kind).toBe(true);
    console.log(`MEASURED the print of the card in the hand (px at ${config.captions.readingPixelsPerDegree} to a degree; the card's whole width ${all.widths[0].toFixed(1)} to ${all.widths[1].toFixed(1)} px where its words lie, ${all.from.toFixed(4)} m from the eyes; the rough tier's ${W} px canvas; the least of each kind, capital then stroke): ${table.map((r) => `${r.kind} ${r.capital.toFixed(1)} / ${r.stroke.toFixed(1)} ("${r.text}", ${r.at})`).join("; ")}`);
    const whole = (kind: Kind): [number, number] => { const r = table.find((x) => x.kind === kind)!; return [Math.round(r.capital), Math.round(r.stroke)]; };
    // The pixels of the stills (the head of this file): [capital, stroke].
    const pixels: [Kind, number, number | null][] = [["tab", 12, 3], ["price", 12, 3], ["struck price in the grid", 11, 2], ["OWNED in the grid", 5, null]];
    for (const [kind, capital, stroke] of pixels) {
      const [c, s] = whole(kind);
      expect(Math.abs(c - capital), `${kind}: capital ${c} px by the measure, ${capital} px in the still`).toBeLessThanOrEqual(1);
      if (stroke !== null) expect(Math.abs(s - stroke), `${kind}: stroke ${s} px by the measure, ${stroke} px in the still`).toBeLessThanOrEqual(1);
    }
  });

  for (const kind of KINDS) {
    (NOT_MET.has(kind) ? it.fails : it)(`${kind}: the capital or digit is ${BAR.capitalPx} px high or more and the stroke ${BAR.strokePx} px or more`, () => {
      const r = table.find((x) => x.kind === kind)!;
      expect(Math.round(r.capital), `${kind}: capital ${r.capital.toFixed(1)} px ("${r.text}", ${r.at})`).toBeGreaterThanOrEqual(BAR.capitalPx);
      expect(Math.round(r.stroke), `${kind}: stroke ${r.stroke.toFixed(1)} px ("${r.text}", ${r.at})`).toBeGreaterThanOrEqual(BAR.strokePx);
    });
  }

  // NOT MET (Dec 6, 2026): the drawer rules the strike at the middle the type is set by, which lies 0.07 of the em
  // under the digits' own middle: inside the middle third of every struck digit, in the grid and on the opened tile.
  it.fails("the strike of a struck price leaves the middle third of each digit bare", () => {
    expect(all.struck.length).toBeGreaterThan(0);
    const crossed = all.struck.filter((s) => !s.bareMiddle).map((s) => `${s.text} (${s.where}): the strike at ${s.band.map((v) => v.toFixed(1)).join(" to ")}, the digits' middle at ${s.middle.map((v) => v.toFixed(1)).join(" to ")} of the canvas`);
    expect(crossed).toEqual([]);
  });

  // NOT MET (Dec 6, 2026): the plain 0 is the device's type's own: on the proof machine 2 px open, with a mark.
  it.fails(`the plain 0 of a price has an open inside ${BAR.zeroInsidePx} px wide or more with no mark in it`, () => {
    expect(all.zeros.length).toBeGreaterThan(0);
    const shut = all.zeros.filter((z) => Math.floor(z.inside) < BAR.zeroInsidePx || z.mark).map((z) => `${z.text} (${z.where}): ${z.inside.toFixed(1)} px open${z.mark ? ", with a mark" : ""}`);
    expect(shut).toEqual([]);
  });

  it("the plain 0's inside agrees with the pixels of the still within 1 px (2 px there), and the type the proof machine draws it with carries a mark", () => {
    const grid = all.zeros.filter((z) => z.where.endsWith("the grid") && /^\$\d0$/.test(z.text));
    expect(grid.length).toBeGreaterThan(0);
    for (const z of grid) expect(Math.abs(Math.floor(z.inside) - 2), `${z.text} (${z.where}): ${z.inside.toFixed(1)} px`).toBeLessThanOrEqual(1);
    console.log(`MEASURED the plain 0 in the grid: ${[...new Set(grid.map((z) => `${z.inside.toFixed(1)} px open${z.mark ? ", with the type's mark" : ""}`))].join("; ")}; the strike: ${[...new Set(all.struck.map((s) => `${s.where.includes("grid") ? "grid" : "opened tile"} ${s.bareMiddle ? "clear of" : "through"} the middle third`))].join("; ")}`);
  });
});
