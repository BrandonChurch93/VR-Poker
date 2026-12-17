// THE CARD'S OWN CANVAS, DRAWN BY THE REAL BROWSER, AGAINST THE MEASURE OF tests/shop.print (the lead's B2078, 1).
//
// tests/shop.print reads the card's print by a measure: a type's size on a canvas that draws nothing, times the
// faces' own shapes. Two of its rows are marked NOT MET by hand (B2025, 3): for a price the measure reads a figure
// 12 px high where a still of the card shows 15. Neither is the canvas. This file opens the page in the real
// browser, has the card taken up (preset shop.card.held, the rough tier, whose canvas is 512 px wide), and counts
// the rows of ink of a plain price's $, 1 and 0 on the canvas the browser drew for the card's face.
//
// HOW IT READS. The shop's tool on the page (window.vrPokerShop.canvas, src/shop/draw3d.ts) gives the canvas'
// pixels, and the same drawing made once more on a canvas whose context keeps each word asked of it: the word,
// where, its type, and where each character begins across the canvas by the browser's own measure of the word.
// A plain price is a word of the typewriter's face that reads $ and figures and is not followed by the pen's
// price (a struck price is). A character's rows of ink are the rows of the canvas, within one size of the type
// above and under the word's middle, that hold a pixel under half the light of the lightest pixel of the word's
// own box, between the character's own edges; its height is the longest unbroken run of them. Rows of the canvas
// are turned into px of a picture at 25 to a degree as tests/shop.print turns them (the card in the left hand,
// seen from the eyes, at the place of the canvas the word lies at).
//
// WHAT IT READ (MEASURED Dec 6, 2026, rough tier, 512 by 337, the grid of Buy it again with four plain prices of
// $10): the 1 and the 0 are 11 rows of the canvas each, 11.7 to 12.0 px of the picture; the $ is 14 rows, 14.9 to
// 15.3 px. The figures stand with the measure's 12 and not with the still's 15.
//
// No bar moves here. The bar is B1820's: 12 px high or more.
//
// THE NOUGHT ON THE STILL FROM THE SEAT (the lead's B2256, 3; Dec 7, 2026). A fresh reader of the rough still of
// the lying card found the nought of every plain price thinner and paler than the two signs before it, so that
// the price can be taken for one dollar. The second group of rows has the page draw that still (the take
// hand.before-draw, frame 33, from the player's eyes through a lens aimed at the card that holds 25 px to a
// degree, 1280 by 720: the still the reader was given) and finds each plain price's 1 and 0 on it from the
// card's own canvas (each character's room across the canvas by the browser's measure, one size of the type
// high, carried to the still through the card's place and the lens).
//
// The bar was first held on the darkest px of each figure against the paper, (paper + 0.05) / (darkest + 0.05)
// in linear light, the number the reader's "to 1" is: the nought's at 0.8 or more of the one's. That measure
// moved with where the strokes fall on the still's pixels: the card was moved (B2313) with its drawing unchanged,
// and the four prices went from 1.11, 1.07, 1.55, 1.00 to 1.04, 0.87, 0.73, 1.00. The lead's B2357 (5) restated
// the row with the same share: "on the figure's middle row, or its two middle rows, the ink across each stroke
// cut at the valley on both sides, as your tool reads it; in every plain price on the rough still the nought's
// lesser side stands at 0.8 or more of its one's stem." The tool is tests/shop.inkacross.ts. MEASURED by it on
// the rough stills of both places (Dec 7, 2026): the least share 0.92 at the old place and 0.98 at the new. The
// darkest px of each figure is still told in the row's line, with no bar on it.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
// @ts-expect-error plain JavaScript helpers shared with the tools
import { openPage } from "../tools/lib/page.mjs";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { stillInputs, type Vec3 } from "../src/core/world";
import { PEN, SHOP_FACES } from "../src/shop/type";
import { CARD_HEIGHT_M, CARD_THICKNESS_M, CARD_WIDTH_M, cardLocal, cardPoseOfWorld } from "../src/shop/touch";
import { inkAcross, type InkAcross } from "./shop.inkacross";

interface KeptWord { how: "fill" | "stroke"; text: string; x: number; y: number; font: string; align: string; baseline: string; lineWidth: number; most: number | null; moved: boolean; edges: number[] }
interface CardCanvas { width: number; height: number; rgba: string; again: string; words: KeptWord[]; drew: { view: string; category: string; selectedItemId: string | null; dollars: number } }

/** The bar (B1820, 3), in whole px of a picture at 25 to a degree. */
const BAR_CAPITAL_PX = 12;
/** The price's figure by the measure of tests/shop.print, and in the still it is held against there (its rows marked NOT MET, B2025). */
const MEASURE_PX = 12;
const STILL_PX = 15;
const EYES: Vec3 = stillInputs(0, config).head.p as Vec3;
const PX_PER_TAN = config.captions.readingPixelsPerDegree * (180 / Math.PI);

/** The card in the hand: where the eyes are in the card's own frame (tests/shop.print, heldEye). */
const heldEye = (): Vec3 => {
  const night = startNight({ preset: "shop.card.held" });
  for (let i = 0; i < 330; i++) night.engine.step(1);
  const pose = cardPoseOfWorld(night.engine.world)!;
  expect([pose.how, pose.heldBy, pose.scale]).toEqual(["held", "left", 1]);
  return cardLocal(pose, EYES);
};
/** Px of the picture to the card's whole width at a place of the canvas, up the card (tests/shop.print, seenAt). */
const seenUp = (eye: Vec3, x: number, y: number, w: number, h: number): number => {
  const u = x / w;
  const v = 1 - y / h;
  const r = [(u - 0.5) * CARD_WIDTH_M - eye[0], CARD_THICKNESS_M * 0.5 - eye[1], (0.5 - v) * CARD_HEIGHT_M - eye[2]];
  const d2 = r[0] * r[0] + r[1] * r[1] + r[2] * r[2];
  return ((CARD_WIDTH_M * Math.hypot(r[0], r[1])) / d2) * PX_PER_TAN;
};

interface Glyph { ch: string; word: string; rows: number; seen: number; at: [number, number] }

it("repainting the preview house card matches a fresh canvas byte for byte (B10098)", async () => {
  // The card itself is 1024 x 674 on preview, independent of the viewport.
  const { page, close } = await openPage({ width: 320, height: 180, tier: "preview", seed: 1987, query: { preset: "night.later" } });
  try {
    const rows = await page.evaluate(async () => {
      const { vrPoker, vrPokerShop } = window as unknown as {
        vrPoker: { still(view: string, frame: number): Promise<string> };
        vrPokerShop: { plateForStill(p: null): void; canvas(): { width: number; height: number; rgba: string; again: string } };
      };
      await vrPoker.still("eyes", 0);
      const first = vrPokerShop.canvas();
      // Forget just the print key, not its canvas. A fresh first draw alone misses the stale rule.
      vrPokerShop.plateForStill(null);
      await vrPoker.still("eyes", 0);
      const { width, height, rgba, again } = vrPokerShop.canvas();
      const a = atob(rgba), b = atob(again), c = atob(first.rgba);
      let different = 0;
      for (let i = 0; i < a.length; i += 4) {
        if (a.slice(i, i + 4) !== b.slice(i, i + 4) || a.slice(i, i + 4) !== c.slice(i, i + 4)) different++;
      }
      return { width, height, different };
    });
    expect(rows).toEqual({ width: 1024, height: 674, different: 0 });
  } finally {
    await close();
  }
}, 180_000);

describe("the card's own canvas in the real browser: the rows of ink of a plain price's $, 1 and 0 (B2078, 1)", () => {
  let got: CardCanvas;
  let glyphs: Glyph[] = [];
  let differ = -1;
  let closePage: (() => Promise<void>) | null = null;

  beforeAll(async () => {
    const { page, close } = await openPage({ width: 320, height: 180, tier: "rough", seed: config.seed, query: { preset: "shop.card.held" } });
    closePage = close;
    got = (await page.evaluate(async ({ seed }: { seed: number }) => {
      const w = window as unknown as { vrPoker: { makeTake(o: unknown): Promise<{ text: string; ticks: number }>; loadTake(t: string): Promise<unknown>; still(view: string, frame: number): Promise<string> }; vrPokerShop: { canvas(): unknown } };
      const t = await w.vrPoker.makeTake({ preset: "shop.card.held", seed, script: [], ticks: 330 });
      await w.vrPoker.loadTake(t.text);
      // The card's canvas waits for its two faces; a still is drawn until the canvas has been.
      for (let i = 0; i < 40; i++) {
        await w.vrPoker.still("eyes", t.ticks);
        const c = w.vrPokerShop.canvas();
        if (c) return c;
        await new Promise((r) => setTimeout(r, 250));
      }
      return null;
    }, { seed: config.seed })) as CardCanvas;
    if (!got) throw new Error("the page drew no card canvas");
    const px = Buffer.from(got.rgba, "base64");
    const again = Buffer.from(got.again, "base64");
    differ = 0;
    for (let i = 0; i < px.length; i += 4) if (px[i] !== again[i] || px[i + 1] !== again[i + 1] || px[i + 2] !== again[i + 2]) differ += 1;
    const eye = heldEye();
    const light = (x: number, y: number): number => {
      const i = (y * got.width + x) * 4;
      return 0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2];
    };
    const fills = got.words.filter((w) => w.how === "fill" && !w.moved);
    const isPrice = (w: KeptWord): boolean => /^\$[\d,]+$/.test(w.text);
    const typed = (w: KeptWord): boolean => w.font.includes(SHOP_FACES.typewriter.family);
    // The pen's price may be drawn in runs (its 1 and 0 each alone): its first run is the $ and what figures follow it.
    const pensStart = (w: KeptWord): boolean => /^\$[\d,]*$/.test(w.text) && !typed(w);
    for (const [i, w] of fills.entries()) {
      if (!isPrice(w) || !typed(w)) continue;
      const next = fills[i + 1];
      if (next && pensStart(next)) continue; // a struck price: the pen's price follows it
      const em = Number(/(\d+(?:\.\d+)?)px/.exec(w.font)?.[1] ?? 0);
      const whole = w.edges[w.edges.length - 1];
      const pressed = w.most !== null && w.most > 0 && whole > w.most ? w.most / whole : 1;
      const left = w.align === "right" ? w.x - whole * pressed : w.align === "center" ? w.x - (whole * pressed) / 2 : w.x;
      const y0 = Math.max(0, Math.floor(w.y - em));
      const y1 = Math.min(got.height - 1, Math.ceil(w.y + em));
      const x0 = Math.max(0, Math.floor(left) - 1);
      const x1 = Math.min(got.width - 1, Math.ceil(left + whole * pressed) + 1);
      let most = 0;
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) most = Math.max(most, light(x, y));
      for (let k = 0; k < w.text.length; k++) {
        const ch = w.text[k];
        if (ch !== "$" && ch !== "1" && ch !== "0") continue;
        const c0 = Math.round(left + w.edges[k] * pressed);
        const c1 = Math.round(left + w.edges[k + 1] * pressed) - 1;
        let run = 0;
        let best = 0;
        for (let y = y0; y <= y1; y++) {
          let ink = false;
          for (let x = c0; x <= c1 && !ink; x++) ink = light(x, y) < most / 2;
          run = ink ? run + 1 : 0;
          best = Math.max(best, run);
        }
        glyphs.push({ ch, word: w.text, rows: best, seen: (best / got.width) * seenUp(eye, left + (whole * pressed) / 2, w.y, got.width, got.height), at: [Math.round(left), Math.round(w.y)] });
      }
    }
  }, 240_000);
  afterAll(async () => { await closePage?.(); });

  const of = (ch: string): Glyph[] => glyphs.filter((g) => g.ch === ch);
  const span = (list: number[]): string => (list.length ? `${Math.min(...list)} to ${Math.max(...list)}` : "none");

  it("the canvas the tool reads is the card's: the same drawing made once more differs from it in 0 px, and plain prices with a $, a 1 and a 0 are on it", () => {
    expect([got.width, got.drew.view]).toEqual([512, "grid"]);
    expect(differ).toBe(0);
    for (const ch of ["$", "1", "0"]) expect(of(ch).length, ch).toBeGreaterThan(0);
    console.log(`MEASURED the card's own canvas in the real browser (tests/shop.canvas.browser.test.ts; rough tier, ${got.width} by ${got.height}; ${got.drew.category}, ${got.drew.view}, ${got.drew.dollars} dollars): rows of ink on the canvas, and px of a picture at ${config.captions.readingPixelsPerDegree} to a degree in the hand: ${["$", "1", "0"].map((ch) => `${ch} in ${of(ch).length} plain prices ${span(of(ch).map((g) => g.rows))} rows, ${span(of(ch).map((g) => +g.seen.toFixed(1)))} px`).join("; ")}. Each: ${glyphs.map((g) => `${g.ch} of ${g.word} at ${g.at.join(",")} ${g.rows} rows ${g.seen.toFixed(1)} px`).join(" | ")}`);
  });

  // The bar (B1820, 3), as tests/shop.print reads it: a height in whole px of the picture, rounded to the nearest.
  // MEASURED on this row (rough tier, the four plain prices of the grid): the 1 and the 0 read 11.7 to 12.0 px,
  // the $ 14.9 to 15.3 px. The row stays plain in whole px (the lead, 9:28 PM MT Dec 6): 11.7 rounds to 12. The
  // 0.3 px under 12 is named by the lead in the status beside the two rows of tests/shop.print that stand NOT MET.
  it(`the 1 and the 0 of a plain price stand ${BAR_CAPITAL_PX} px high or more on the canvas the browser drew, seen in the hand; the $ too`, () => {
    for (const ch of ["1", "0", "$"]) for (const g of of(ch)) expect(Math.round(g.seen), `${ch} of ${g.word} at ${g.at.join(",")}: ${g.rows} rows, ${g.seen.toFixed(1)} px`).toBeGreaterThanOrEqual(BAR_CAPITAL_PX);
  });

  // The two numbers of the rows marked NOT MET in tests/shop.print (B2025, 3): 12 px by its measure, 15 px in a
  // still. The canvas stands with the measure. So the 3 px that a still shows over the measure are not drawn on
  // the canvas: they come between the canvas and the still. Where: UNKNOWN to this row.
  it(`the figures of a plain price on the canvas agree with the measure of tests/shop.print within 1 px (${MEASURE_PX} px there), and stand more than 1 px under the ${STILL_PX} px of the still`, () => {
    for (const ch of ["1", "0"]) {
      for (const g of of(ch)) {
        expect(Math.abs(Math.round(g.seen) - MEASURE_PX), `${ch} of ${g.word} at ${g.at.join(",")}: ${g.seen.toFixed(1)} px on the canvas, ${MEASURE_PX} by the measure`).toBeLessThanOrEqual(1);
        expect(STILL_PX - Math.round(g.seen), `${ch} of ${g.word} at ${g.at.join(",")}: ${g.seen.toFixed(1)} px on the canvas, ${STILL_PX} in the still`).toBeGreaterThan(1);
      }
    }
  });
});

/** The bar of B2256 (3), restated by B2357 (5): the ink across the nought's lesser side, of the ink across its one's stem. */
const NOUGHT_OF_ONE = 0.8;
/** How far past the two figures' own rooms the line across them is read, px of the still: to the valleys on both sides. */
const PAST_PX = 2;

interface SeatFigure { ch: string; word: string; contrast: number; darkest: number; paper: number; box: [number, number, number, number] }
/** A plain price's 1 and the 0 after it on the still: the line across the two on their middle rows, and its strokes. */
interface SeatPair { word: string; one: SeatFigure; nought: SeatFigure; read: InkAcross }

describe("the rough still of the lying card from the seat: the nought of a plain price against its one (B2256, 3)", () => {
  const FORMAT = config.formats.preview;
  const FRAME = 33;
  const FOV = +((2 * Math.atan(FORMAT.height / 2 / PX_PER_TAN) * 180) / Math.PI).toFixed(2);
  let figures: SeatFigure[] = [];
  let pairs: SeatPair[] = [];
  let drew: CardCanvas["drew"] | null = null;
  let centreOff = Infinity;
  let closePage: (() => Promise<void>) | null = null;

  beforeAll(async () => {
    // The card where it lies in that take, by the game itself.
    const night = startNight({ preset: "hand.before-draw", seed: config.seed });
    for (let i = 0; i < FRAME * (config.clock.tickHz / config.clock.captureFps); i++) night.engine.step(1);
    const pose = cardPoseOfWorld(night.engine.world)!;
    expect(pose.how).toBe("lying");
    const { page, close } = await openPage({ width: FORMAT.width, height: FORMAT.height, tier: "rough", seed: config.seed, query: { preset: "hand.before-draw" } });
    closePage = close;
    const got = (await page.evaluate(async ({ seed, frame, place, aim, fov }: { seed: number; frame: number; place: number[]; aim: number[]; fov: number }) => {
      const w = window as unknown as { vrPoker: { makeTake(o: unknown): Promise<{ text: string }>; loadTake(t: string): Promise<unknown>; setCamera(place: number[], aim: number[], fov: number): unknown; still(view: string, frame: number): Promise<string> }; vrPokerShop: { canvas(): unknown; card(): { centre: number[]; scale: number } } };
      const t = await w.vrPoker.makeTake({ preset: "hand.before-draw", seed });
      await w.vrPoker.loadTake(t.text);
      w.vrPoker.setCamera(place, aim, fov);
      let url = "";
      let canvas: unknown = null;
      // The card's canvas waits for its two faces; the still is drawn until the canvas has been, and once more.
      for (let i = 0; i < 40 && !canvas; i++) {
        url = await w.vrPoker.still("eyes", frame);
        canvas = w.vrPokerShop.canvas();
        if (!canvas) await new Promise((r) => setTimeout(r, 250));
      }
      if (!canvas) return null;
      url = await w.vrPoker.still("eyes", frame);
      const img = new Image();
      await new Promise<void>((res, rej) => { img.onload = () => res(); img.onerror = () => rej(new Error("the still did not load")); img.src = url; });
      const c = document.createElement("canvas");
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      const ctx = c.getContext("2d")!;
      ctx.drawImage(img, 0, 0);
      const data = ctx.getImageData(0, 0, c.width, c.height).data;
      let bin = "";
      for (let i = 0; i < data.length; i += 32768) bin += String.fromCharCode(...data.subarray(i, i + 32768));
      return { canvas, card: w.vrPokerShop.card(), width: c.width, height: c.height, rgba: btoa(bin) };
    }, { seed: config.seed, frame: FRAME, place: [...EYES], aim: pose.p.map((v) => +v.toFixed(4)), fov: FOV })) as { canvas: CardCanvas; card: { centre: number[]; scale: number }; width: number; height: number; rgba: string } | null;
    if (!got) throw new Error("the page drew no card canvas");
    drew = got.canvas.drew;
    centreOff = Math.hypot(got.card.centre[0] - pose.p[0], got.card.centre[1] - pose.p[1], got.card.centre[2] - pose.p[2]);
    expect([got.width, got.height]).toEqual([FORMAT.width, FORMAT.height]);
    const px = Buffer.from(got.rgba, "base64");
    const lin = (v: number): number => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
    const light = (x: number, y: number): number => { const i = (y * got.width + x) * 4; return 0.2126 * lin(px[i]) + 0.7152 * lin(px[i + 1]) + 0.0722 * lin(px[i + 2]); };
    // The lens: at the eyes, aimed at the card's middle, `FOV` degrees up and down.
    const aim = pose.p.map((v) => +v.toFixed(4));
    const sub = (a: readonly number[], b: readonly number[]): number[] => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
    const dot = (a: readonly number[], b: readonly number[]): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const unit = (a: number[]): number[] => { const n = Math.hypot(a[0], a[1], a[2]); return [a[0] / n, a[1] / n, a[2] / n]; };
    const cross = (a: number[], b: number[]): number[] => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    /** A vector turned by a unit quaternion. */
    const rot = (q: readonly number[], v: readonly number[]): number[] => {
      const t = cross([q[0], q[1], q[2]], [...v]).map((c) => 2 * c);
      const u = cross([q[0], q[1], q[2]], t);
      return [v[0] + q[3] * t[0] + u[0], v[1] + q[3] * t[1] + u[1], v[2] + q[3] * t[2] + u[2]];
    };
    const fwd = unit(sub(aim, EYES));
    const right = unit(cross(fwd, [0, 1, 0]));
    const up = cross(right, fwd);
    const F = FORMAT.height / 2 / Math.tan((FOV * Math.PI) / 360);
    const cw = got.canvas.width;
    const ch = got.canvas.height;
    /** A point of the card's canvas on the still. */
    const onStill = (cx: number, cy: number): [number, number] => {
      const local: Vec3 = [(cx / cw - 0.5) * CARD_WIDTH_M * pose.scale, CARD_THICKNESS_M * 0.5 * pose.scale, (cy / ch - 0.5) * CARD_HEIGHT_M * pose.scale];
      const turned = rot(pose.q, local);
      const d = sub([pose.p[0] + turned[0], pose.p[1] + turned[1], pose.p[2] + turned[2]], EYES);
      return [FORMAT.width / 2 + (F * dot(d, right)) / dot(d, fwd), FORMAT.height / 2 - (F * dot(d, up)) / dot(d, fwd)];
    };
    /** The whole pixels of the still inside a rectangle of the canvas. */
    const boxOf = (x0: number, y0: number, x1: number, y1: number): [number, number, number, number] => {
      const pts = [onStill(x0, y0), onStill(x1, y0), onStill(x0, y1), onStill(x1, y1)];
      return [Math.ceil(Math.min(...pts.map((q) => q[0]))), Math.ceil(Math.min(...pts.map((q) => q[1]))), Math.floor(Math.max(...pts.map((q) => q[0]))), Math.floor(Math.max(...pts.map((q) => q[1])))];
    };
    const fills = got.canvas.words.filter((w) => w.how === "fill" && !w.moved);
    const isPrice = (w: KeptWord): boolean => /^\$[\d,]+$/.test(w.text);
    const typed = (w: KeptWord): boolean => w.font.includes(SHOP_FACES.typewriter.family);
    // The pen's price may be drawn in runs (its 1 and 0 each alone): its first run is the $ and what figures follow it.
    const pensStart = (w: KeptWord): boolean => /^\$[\d,]*$/.test(w.text) && !typed(w);
    for (const [i, w] of fills.entries()) {
      if (!isPrice(w) || !typed(w)) continue;
      const next = fills[i + 1];
      if (next && pensStart(next)) continue; // a struck price: the pen's price follows it
      const em = Number(/(\d+(?:\.\d+)?)px/.exec(w.font)?.[1] ?? 0);
      const whole = w.edges[w.edges.length - 1];
      const pressed = w.most !== null && w.most > 0 && whole > w.most ? w.most / whole : 1;
      const left = w.align === "right" ? w.x - whole * pressed : w.align === "center" ? w.x - (whole * pressed) / 2 : w.x;
      // The paper: the median light of the price's own box, half a size of the type more on every side.
      const about = boxOf(left - em / 2, w.y - em, left + whole * pressed + em / 2, w.y + em);
      const lights: number[] = [];
      for (let y = about[1]; y <= about[3]; y++) for (let x = about[0]; x <= about[2]; x++) lights.push(light(x, y));
      lights.sort((a, b) => a - b);
      const paper = lights[Math.floor(lights.length / 2)];
      for (let k = 0; k < w.text.length; k++) {
        const chr = w.text[k];
        if (chr !== "1" && chr !== "0") continue;
        const box = boxOf(left + w.edges[k] * pressed, w.y - em / 2, left + w.edges[k + 1] * pressed, w.y + em / 2);
        let darkest = Infinity;
        for (let y = box[1]; y <= box[3]; y++) for (let x = box[0]; x <= box[2]; x++) darkest = Math.min(darkest, light(x, y));
        figures.push({ ch: chr, word: w.text, contrast: (paper + 0.05) / (darkest + 0.05), darkest, paper, box });
        const one = figures[figures.length - 2];
        if (chr !== "0" || k === 0 || w.text[k - 1] !== "1" || !one || one.word !== w.text) continue;
        // The 1 and the 0 after it: the rows of ink of the two figures' own rooms, the line read 2 px past them.
        const [x0, x1] = [one.box[0], box[2]];
        pairs.push({ word: w.text, one, nought: figures[figures.length - 1], read: inkAcross(light, paper, [x0, Math.min(one.box[1], box[1]) - PAST_PX, x1, Math.max(one.box[3], box[3]) + PAST_PX], [x0 - PAST_PX, x1 + PAST_PX]) });
      }
    }
  }, 240_000);
  afterAll(async () => { await closePage?.(); });

  it("the still is the lying card's first tab from the seat, the card where the game lays it, and plain prices with a 1 and a 0 are on it", () => {
    expect([drew?.view, drew?.category]).toEqual(["grid", "Buy it again"]);
    expect(centreOff).toBeLessThan(1e-4);
    for (const ch of ["1", "0"]) expect(figures.filter((f) => f.ch === ch).length, ch).toBeGreaterThan(0);
    for (const f of figures) expect(f.paper / Math.max(1e-9, f.darkest), `${f.ch} of ${f.word} at ${f.box.join(",")}: ink is in its box`).toBeGreaterThan(1.5);
  });

  it(`the ink across the nought's lesser side is ${NOUGHT_OF_ONE} or more of the ink across its one's stem, on the figures' middle rows, in every plain price on the still (B2357, 5)`, () => {
    const lines: string[] = [];
    const short: string[] = [];
    for (const p of pairs) {
      // Three strokes stand in the line, left to right: the 1's stem and the nought's two sides. What stands
      // before them is the dollar sign's right side, cut off at the valley.
      const strokes = p.read.strokes;
      expect(strokes.length, `${p.word} at ${p.one.box[0]},${p.one.box[1]}: strokes on rows ${p.read.rows.join(" and ")}: ${p.read.lost.map((v) => v.toFixed(2)).join(" ")}`).toBeGreaterThanOrEqual(3);
      const [stem, left, right] = strokes.slice(-3);
      const at = (peak: number): number => p.one.box[0] - PAST_PX + peak;
      expect(at(stem.peak), `${p.word}: the stem's peak is in the 1's room`).toBeGreaterThanOrEqual(p.one.box[0] - 1);
      expect(at(stem.peak), `${p.word}: the stem's peak is in the 1's room`).toBeLessThanOrEqual(p.one.box[2] + 1);
      for (const side of [left, right]) {
        expect(at(side.peak), `${p.word}: a side's peak is in the 0's room`).toBeGreaterThanOrEqual(p.nought.box[0] - 1);
        expect(at(side.peak), `${p.word}: a side's peak is in the 0's room`).toBeLessThanOrEqual(p.nought.box[2] + 1);
      }
      const lesser = Math.min(left.ink, right.ink);
      const line = `${p.word} at ${p.one.box[0]},${p.one.box[1]}, row${p.read.rows.length > 1 ? "s" : ""} ${p.read.rows.join(" and ")}: the 1's stem ${stem.ink.toFixed(2)}, the 0's sides ${left.ink.toFixed(2)} and ${right.ink.toFixed(2)} px of full ink (the lesser ${(lesser / stem.ink).toFixed(2)} of the stem; darkest px: the 1 ${p.one.contrast.toFixed(1)} to 1, the 0 ${p.nought.contrast.toFixed(1)} to 1; paper ${p.one.paper.toFixed(3)})`;
      lines.push(line);
      if (lesser < NOUGHT_OF_ONE * stem.ink) short.push(line);
    }
    console.log(`MEASURED on the rough still of the lying card from the seat (tests/shop.canvas.browser.test.ts; ${FORMAT.width} by ${FORMAT.height}, ${FOV} degrees, frame ${FRAME} of hand.before-draw), the ink across each stroke on the figures' middle rows (tests/shop.inkacross.ts): ${lines.join(" | ")}`);
    expect(lines.length).toBeGreaterThan(0);
    expect(short).toEqual([]);
  });
});

// THE FOOTING OF THE PEN'S SHEAR (the lead's B2343, 4 and B2354, 3, Dec 7, 2026; Permanent Marker stays, B1871).
// tests/shop.print asks that each 1 and each 0 of a pen's price is drawn alone on a canvas sheared by a number of
// its own, 0.164 for the 0 and 0.114 for the 1, across for each 1 up. What those numbers do to the figures is
// read here, in the page's own browser and with the page's own face: each figure drawn 400 px high as the face
// has it and once more on a canvas sheared by its number, and the long axis of its ink read from the pixels (the
// axis the ink is spread widest along, by its second moments; a px counts when half or more of it is ink).
const PEN_LEAN: Record<string, number> = { "0": 0.164, "1": 0.114 };
const UPRIGHT_DEGREES = 1.5;
interface PenAxis { ch: string; asFace: number; stood: number; ink: number }

describe("the pen's 1 and 0 in the page's own browser: the long axis of each figure's ink, as the face has it and sheared by the numbers of tests/shop.print (B2354, 3)", () => {
  let axes: PenAxis[] = [];
  let closePage: (() => Promise<void>) | null = null;

  beforeAll(async () => {
    const { page, close } = await openPage({ width: 320, height: 180, tier: "rough", seed: config.seed, query: { preset: "shop.card.held" } });
    closePage = close;
    axes = (await page.evaluate(async ({ font, leans }: { font: string; leans: Record<string, number> }) => {
      // The page's own face: the card's drawer asks for it by this name; it is waited for, not made up.
      for (let i = 0; i < 40 && !document.fonts.check(font); i++) {
        await document.fonts.load(font).catch(() => undefined);
        if (!document.fonts.check(font)) await new Promise((r) => setTimeout(r, 250));
      }
      if (!document.fonts.check(font)) return [];
      const side = 900;
      const axisOf = (ch: string, lean: number): { degrees: number; ink: number } => {
        const c = document.createElement("canvas");
        c.width = side;
        c.height = side;
        const x = c.getContext("2d")!;
        x.fillStyle = "#fff";
        x.fillRect(0, 0, side, side);
        x.fillStyle = "#000";
        x.font = font;
        x.textBaseline = "middle";
        x.textAlign = "left";
        // Sheared along the type's line about the row the figure is drawn by: a point over it moves to the left.
        x.setTransform(1, 0, lean, 1, 0, side / 2);
        x.fillText(ch, 300, 0);
        const px = x.getImageData(0, 0, side, side).data;
        let [n, sx, sy] = [0, 0, 0];
        const at: [number, number][] = [];
        for (let row = 0; row < side; row++) for (let col = 0; col < side; col++) if (px[(row * side + col) * 4] < 128) { at.push([col, row]); n += 1; sx += col; sy += row; }
        if (n === 0) return { degrees: NaN, ink: 0 };
        const [mx, my] = [sx / n, sy / n];
        let [cxx, cyy, cxy] = [0, 0, 0];
        for (const [col, row] of at) { cxx += (col - mx) ** 2; cyy += (row - my) ** 2; cxy += (col - mx) * (row - my); }
        // The long axis, as an angle from the row; told from upright, to the right as the figure's head goes right.
        const along = 0.5 * Math.atan2(2 * cxy, cxx - cyy);
        let [vx, vy] = [Math.cos(along), Math.sin(along)];
        if (vy > 0) [vx, vy] = [-vx, -vy];
        return { degrees: (Math.atan2(vx, -vy) * 180) / Math.PI, ink: n };
      };
      return Object.entries(leans).map(([ch, lean]) => ({ ch, asFace: axisOf(ch, 0).degrees, stood: axisOf(ch, lean).degrees, ink: axisOf(ch, 0).ink }));
    }, { font: `bold italic 400px ${PEN}`, leans: PEN_LEAN })) as PenAxis[];
  }, 240_000);
  afterAll(async () => { await closePage?.(); });

  it(`the face's own 0 and 1 lean to the right; sheared by the numbers of tests/shop.print (the 0 by 0.164, the 1 by 0.114) each stands within ${UPRIGHT_DEGREES} degrees of upright`, () => {
    console.log(`MEASURED in the page's own browser (tests/shop.canvas.browser.test.ts), the pen's figures 400 px high, the long axis of the ink from upright, to the right: ${axes.map((a) => `the ${a.ch} ${a.asFace.toFixed(1)} degrees as the face has it (${a.ink} px of ink), ${a.stood.toFixed(1)} sheared by ${PEN_LEAN[a.ch]}`).join("; ") || "the page had no pen's face"}`);
    expect(axes.map((a) => a.ch).sort()).toEqual(["0", "1"]);
    for (const a of axes) {
      expect(a.ink, `the ${a.ch}: px of ink`).toBeGreaterThan(1000);
      expect(a.asFace, `the ${a.ch} as the face has it: degrees from upright`).toBeGreaterThan(UPRIGHT_DEGREES);
      expect(Math.abs(a.stood), `the ${a.ch} sheared by ${PEN_LEAN[a.ch]}: degrees from upright`).toBeLessThanOrEqual(UPRIGHT_DEGREES);
    }
  });
});

