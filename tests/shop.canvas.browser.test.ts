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
import { afterAll, beforeAll, describe, expect, it } from "vitest";
// @ts-expect-error plain JavaScript helpers shared with the tools
import { openPage } from "../tools/lib/page.mjs";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { stillInputs, type Vec3 } from "../src/core/world";
import { SHOP_FACES } from "../src/shop/type";
import { CARD_HEIGHT_M, CARD_THICKNESS_M, CARD_WIDTH_M, cardLocal, cardPoseOfWorld } from "../src/shop/touch";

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
    for (const [i, w] of fills.entries()) {
      if (!isPrice(w) || !typed(w)) continue;
      const next = fills[i + 1];
      if (next && isPrice(next) && !typed(next)) continue; // a struck price: the pen's price follows it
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
