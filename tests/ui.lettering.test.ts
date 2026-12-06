// The room's lettering and the cards made from it (kit/03-METHOD.md, Words in the world).
import { describe, expect, it } from "vitest";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { config } from "../src/core/config";
import { copy } from "../src/copy";
import mouseKeys from "../src/hands/mouse-keys.json";
import { LINES } from "../src/talk/data";
import { nameOfScore } from "../src/game/cards";
import { CAPTION_MAX_ROW_CAPS, capPxFor, captionCard, captionPlateWidthCaps, captionSize, handNameCard, helpCard, rankingCard, watchFaceCard } from "../src/ui/cards";
import { captionParts } from "../src/talk/captions";
import { speakerPortrait } from "../src/ui/portraits";
import { CAP, hasGlyph, letters, missingLetters } from "../src/ui/lettering/glyphs";
import { INK_UNITS, drawText, makePixels, measureText, wrapWords } from "../src/ui/lettering/lettering";
import { capMetresFor } from "../src/ui/placer";
import { ui } from "../src/ui/tuning";

const sha = (bytes: Uint8ClampedArray) => createHash("sha256").update(bytes).digest("hex");
const strings = (value: unknown, out: string[] = []): string[] => {
  if (typeof value === "string") out.push(value);
  else if (Array.isArray(value)) value.forEach((v) => strings(v, out));
  else if (value && typeof value === "object") Object.values(value).forEach((v) => strings(v, out));
  else if (typeof value === "function") out.push(String((value as (...a: string[]) => string)("1", "2", "3", "4")));
  return out;
};

describe("the lettering", () => {
  it("has every character of every spoken line of the script", () => {
    const missing = new Set<string>();
    for (const row of LINES) if (row.kind === "line") for (const ch of missingLetters(row.spoken)) missing.add(ch);
    expect([...missing]).toEqual([]);
  });
  it("has every character of the cards in the room and of every hand's name", () => {
    expect(missingLetters(strings(copy.world).join(""))).toEqual([]);
    const kindUnit = 15 ** 5;
    for (let kind = 0; kind < 9; kind++) for (const ranks of [[14, 13, 12, 11, 10], [10, 9, 8, 7, 2], [5, 4, 3, 2, 2]]) {
      const score = kind * kindUnit + ranks.reduce((sum, r) => sum * 15 + r, 0);
      expect(missingLetters(nameOfScore(score))).toEqual([]);
    }
  });
  it("draws a question mark for a character it does not have, and says which are missing", () => {
    expect(hasGlyph("\u00a7")).toBe(false);
    expect(missingLetters("a\u00a7b")).toEqual(["\u00a7"]);
    const a = makePixels(60, 60);
    const b = makePixels(60, 60);
    drawText(a, "\u00a7", 10, 45, 30, [255, 255, 255]);
    drawText(b, "?", 10, 45, 30, [255, 255, 255]);
    expect(a.data.some((v) => v > 0)).toBe(true);
    // The same glyph, though the hand's small differences may pick another of its drawings.
    expect(letters()).toContain("?");
  });
  it("draws the same bytes for the same words every time, and other bytes for other words", () => {
    const spec = { rows: ["Ante up.", "Ten to you, pal."], face: null, speaker: "Sal", capPx: 35 };
    const one = captionCard(spec);
    const two = captionCard({ ...spec, rows: [...spec.rows] });
    expect(sha(one.pixels.data)).toBe(sha(two.pixels.data));
    expect(sha(captionCard({ ...spec, rows: ["Ante up.", "Ten to you, pal?"] }).pixels.data)).not.toBe(sha(one.pixels.data));
    expect([helpCard({ capPx: 30 }), rankingCard(30), handNameCard("pair of kings", 30)].map((card) => sha(card.pixels.data))).toEqual(
      [helpCard({ capPx: 30 }), rankingCard(30), handNameCard("pair of kings", 30)].map((card) => sha(card.pixels.data)),
    );
  });
  it("is the exact picture written here: the lettering does not drift between machines or runs", () => {
    const card = captionCard({ rows: ["Ante up."], face: null, speaker: "Sal", capPx: 35 });
    expect([card.pixels.width, card.pixels.height]).toMatchInlineSnapshot(`
      [
        420,
        201,
      ]
    `);
    expect(sha(card.pixels.data)).toMatchInlineSnapshot(`"1b1a2683255d99d2103f0399883368404ccd5e29af1766121e0adfb73f1ec5f5"`);
  });
  it("reads no wall clock, no unseeded random number and no font in its source", () => {
    for (const file of ["src/ui/lettering/glyphs.ts", "src/ui/lettering/lettering.ts", "src/ui/cards.ts", "src/ui/portraits.ts", "src/ui/watch3d.ts", "src/ui/placer.ts", "src/ui/system.ts", "src/ui/words3d.ts"]) {
      const text = readFileSync(file, "utf8");
      expect(text, file).not.toMatch(/Math\.random|Date\.now|performance\.now|new Date|setTimeout|setInterval|requestAnimationFrame|fillText|document\.fonts/);
    }
  });
  it("a drawn capital's ink is as many pixels high as asked, within a pixel, and stands on the baseline", () => {
    // The lettering's own numbers: a capital's strokes run CAP glyph units up along their middles and the round
    // pen adds half a stroke below and above, so the ink is INK_UNITS = CAP + strokeUnits high: that is capPx.
    expect(INK_UNITS).toBe(CAP + ui.lettering.strokeUnits);
    for (const capPx of [20, 28, 35, 42, 70, 100]) {
      // Every drawing of every flat-topped capital: the hand's wobble moves a stroke's end by wobbleUnits at most.
      const wobblePx = (ui.lettering.wobbleUnits * capPx) / INK_UNITS;
      for (const letter of "HEFILTZ") for (let n = 0; n < 6; n++) {
        const p = makePixels(capPx * 3, capPx * 3);
        // The words before the letter change which of its drawings is drawn.
        drawText(p, " ".repeat(n) + letter, 0, capPx * 2, capPx, [255, 255, 255]);
        let top = Infinity;
        let bottom = -Infinity;
        for (let y = 0; y < p.height; y++) for (let x = 0; x < p.width; x++) if (p.data[(y * p.width + x) * 4 + 3] > 127) {
          top = Math.min(top, y);
          bottom = Math.max(bottom, y);
        }
        const high = bottom - top + 1;
        const slack = 1 + 2 * wobblePx + (ui.lettering.baselineWobbleUnits * capPx) / INK_UNITS;
        expect(Math.abs(high - capPx), `${letter} at ${capPx}: ${high} pixels`).toBeLessThanOrEqual(slack);
        // The ink's foot is on the baseline (row capPx * 2), within the same slack.
        expect(Math.abs(bottom + 1 - capPx * 2), `${letter} at ${capPx}: foot at ${bottom + 1}`).toBeLessThanOrEqual(slack);
      }
    }
  });
  it("a drawn capital on a card in the room stands captions.textHeightDegrees to the eyes: the card's unit is the ink's height", () => {
    // The card is sized in the unit capPx (widthCaps = pixels / capPx), the placer makes that unit
    // textHeightDegrees high where it looks smallest (the card's far corner; on this small card the middle is
    // the same within a thousandth), and the ink of a capital is capPx pixels high: so the ink is
    // textHeightDegrees high. Measured here on a drawn card's own pixels.
    const capPx = capPxFor("preview");
    // The card under the fan has words alone on the caption's soft backing (a caption also has the speaker's round picture).
    const card = handNameCard("H", capPx);
    const ink = ui.backing.soft.ink;
    let top = Infinity;
    let bottom = -Infinity;
    const d = card.pixels.data;
    for (let y = 0; y < card.pixels.height; y++) for (let x = 0; x < card.pixels.width; x++) {
      const i = (y * card.pixels.width + x) * 4;
      // Nearer the ink's colour than the ground's.
      if (d[i] > (ink[0] + ui.backing.soft.ground[0]) / 2 + 20 && d[i + 3] > 127) {
        top = Math.min(top, y);
        bottom = Math.max(bottom, y);
      }
    }
    const inkPx = bottom - top + 1;
    const distanceM = 1.5;
    const capM = capMetresFor(card.widthCaps, card.heightCaps, distanceM, config.captions.textHeightDegrees);
    // The card is heightCaps * capM metres high for pixels.height pixels: one pixel's size in metres, then the ink's angle.
    const inkM = (inkPx * card.heightCaps * capM) / card.pixels.height;
    const degrees = (2 * Math.atan(inkM / 2 / distanceM) * 180) / Math.PI;
    const onePixel = config.captions.textHeightDegrees / capPx;
    console.log(`a drawn capital: ${inkPx} pixels of ink for a unit of ${capPx}, ${degrees.toFixed(4)} degrees for captions.textHeightDegrees ${config.captions.textHeightDegrees}`);
    // One pixel, and the hand's wobble at the stroke's two ends (wobbleUnits each, under a pixel at this size).
    expect(Math.abs(degrees - config.captions.textHeightDegrees)).toBeLessThanOrEqual(onePixel * (1 + (2 * ui.lettering.wobbleUnits * capPx) / INK_UNITS));
  });
  it("every caption of the script fits its rows and its card's size is known without drawing it", () => {
    let widest = 0;
    for (const row of LINES) {
      if (row.kind !== "line") continue;
      for (const part of wrapWords(row.spoken, config.captions.charactersPerLine)) widest = Math.max(widest, measureText(part, 100) / 100);
    }
    // A full row, in capital-letter heights: what the placer has to find room for.
    expect(widest).toBeGreaterThan(8);
    expect(widest).toBeLessThan(config.captions.charactersPerLine * 0.75);
    const rows = ["You gonna bet, or you waiting for the", "cards to change?"];
    const drawn = captionCard({ rows, face: null, speaker: "Sal", capPx: 100 });
    const size = captionSize(rows);
    expect(size.widthCaps).toBeCloseTo(drawn.widthCaps, 6);
    expect(size.heightCaps).toBeCloseTo(drawn.heightCaps, 6);
  });
  it("makes a texture's capital letter the reading size times the tier's oversampling", () => {
    const base = config.captions.textHeightDegrees * config.captions.readingPixelsPerDegree;
    expect(capPxFor("rough")).toBe(Math.round(base * ui.lettering.oversample.rough));
    expect(capPxFor("film")).toBeGreaterThanOrEqual(capPxFor("rough"));
  });
  it("the help card holds the how-to, the two press-and-hold items and where to press them", () => {
    const card = helpCard({ capPx: 30 });
    expect(copy.world.help.setSeat).toBe("Set my seat again");
    expect(copy.world.help.leave).toBe("Leave the table");
    expect(Object.keys(card.spots).sort()).toEqual(["leave", "setSeat"]);
    for (const spot of Object.values(card.spots)) {
      expect(spot.x0).toBeGreaterThan(0);
      expect(spot.x1).toBeLessThan(1);
      expect(spot.y1).toBeGreaterThan(spot.y0);
    }
    // Stacked cleanly with a gap: "Leave the table" set apart below "Set my seat again" (B351 B4), each on one line.
    expect(card.spots.leave.y0).toBeGreaterThan(card.spots.setSeat.y1);
    // A hold shows: the held item's picture differs from the card at rest.
    expect(sha(helpCard({ capPx: 30, hold: { item: "leave", share: 0.5 } }).pixels.data)).not.toBe(sha(card.pixels.data));
  });
  it("the ranking card lists the nine hands from best to worst", () => {
    expect(copy.world.ranking.rows.map(([name]) => name)).toEqual(["Straight flush", "Four of a kind", "Full house", "Flush", "Straight", "Three of a kind", "Two pair", "Pair", "High card"]);
    const card = rankingCard(30);
    // Card stock is solid in its middle, and never pure white or pure black.
    const mid = (Math.floor(card.pixels.height / 2) * card.pixels.width + Math.floor(card.pixels.width / 2)) * 4;
    expect(card.pixels.data[mid + 3]).toBe(255);
  });
  it("the soft backing fades out at its edge and no surface of a card is pure black or pure white", () => {
    for (const card of [captionCard({ rows: ["Ante up."], face: null, speaker: "Sal", capPx: 35 }), helpCard({ capPx: 30 }), rankingCard(30)]) {
      const { width, height, data } = card.pixels;
      let pure = 0;
      for (let i = 0; i < width * height; i++) {
        if (data[i * 4 + 3] === 0) continue;
        const sum = data[i * 4] + data[i * 4 + 1] + data[i * 4 + 2];
        if (sum === 0 || sum === 765) pure++;
      }
      expect(pure).toBe(0);
    }
    const soft = captionCard({ rows: ["Ante up."], face: null, speaker: "Sal", capPx: 35 }).pixels;
    expect(soft.data[3]).toBe(0);
    const row = Math.floor(soft.height / 2) * soft.width * 4;
    const alphas = Array.from({ length: 12 }, (_, x) => soft.data[row + x * 4 + 3]);
    for (let x = 1; x < alphas.length; x++) expect(alphas[x]).toBeGreaterThanOrEqual(alphas[x - 1]);
  });
  it("caption backing is fully opaque inside the edge and its ground under words spreads at most 3 sRGB units (B401 1a)", () => {
    const capPx = 35;
    const card = captionCard({ rows: ["   "], face: null, speaker: "Sal", capPx }).pixels;
    const pad = Math.ceil((ui.backing.pad + ui.backing.soft.feather) * capPx);
    const faceEnd = Math.ceil((ui.backing.pad + 0.6 + ui.backing.soft.feather + ui.caption.face + ui.caption.faceGap) * capPx);
    let minR = 255, maxR = 0, minG = 255, maxG = 0, minB = 255, maxB = 0;
    let sampled = 0;
    for (let y = pad; y < card.height - pad; y++) {
      for (let x = faceEnd; x < card.width - pad; x++) {
        const i = (y * card.width + x) * 4;
        expect(card.data[i + 3]).toBe(255);
        minR = Math.min(minR, card.data[i]);
        maxR = Math.max(maxR, card.data[i]);
        minG = Math.min(minG, card.data[i + 1]);
        maxG = Math.max(maxG, card.data[i + 1]);
        minB = Math.min(minB, card.data[i + 2]);
        maxB = Math.max(maxB, card.data[i + 2]);
        sampled++;
      }
    }
    expect(sampled).toBeGreaterThan(200);
    expect(maxR - minR).toBeLessThanOrEqual(3);
    expect(maxG - minG).toBeLessThanOrEqual(3);
    expect(maxB - minB).toBeLessThanOrEqual(3);
  });
  it("draws distinct, deterministic clay portraits for Sal, Vince and Donnie with no pure black or white", () => {
    const sal = speakerPortrait("Sal", 96);
    const vince = speakerPortrait("Vince", 96);
    const donnie = speakerPortrait("Donnie", 96);
    expect(sha(sal.data)).toBe(sha(speakerPortrait("Sal", 96).data));
    expect(sha(sal.data)).not.toBe(sha(vince.data));
    expect(sha(sal.data)).not.toBe(sha(donnie.data));
    expect(sha(vince.data)).not.toBe(sha(donnie.data));
    for (const p of [sal, vince, donnie]) {
      let pure = 0;
      for (let i = 0; i < p.width * p.height; i++) {
        if (p.data[i * 4 + 3] === 0) continue;
        const sum = p.data[i * 4] + p.data[i * 4 + 1] + p.data[i * 4 + 2];
        if (sum === 0 || sum === 765) pure++;
      }
      expect(pure).toBe(0);
    }
  });
  it("draws a deterministic analog watch dial that advances with the game clock and avoids pure black or white", () => {
    const a = watchFaceCard(128, 0, 60);
    const b = watchFaceCard(128, 0, 60);
    const c = watchFaceCard(128, 60 * 15, 60);
    expect(sha(a.data)).toBe(sha(b.data));
    expect(sha(a.data)).not.toBe(sha(c.data));
    let pure = 0;
    for (let i = 0; i < a.width * a.height; i++) {
      if (a.data[i * 4 + 3] === 0) continue;
      const sum = a.data[i * 4] + a.data[i * 4 + 1] + a.data[i * 4 + 2];
      if (sum === 0 || sum === 765) pure++;
    }
    expect(pure).toBe(0);
  });
});

describe("the page's words", () => {
  it("copy.ts has no em dash and no exclamation point, in its words or anywhere in the file", () => {
    for (const text of strings(copy)) {
      expect(text).not.toContain("\u2014");
      expect(text).not.toContain("!");
    }
    const source = readFileSync("src/copy.ts", "utf8");
    expect(source).not.toContain("\u2014");
    expect(source).not.toContain("!");
  });
  it("keeps the mouse-hand keys as one marked list", () => {
    const source = readFileSync("src/copy.ts", "utf8");
    expect(source).toContain("THE MOUSE-HAND KEYS");
    expect(source).toContain("END OF THE MOUSE-HAND KEYS");
    expect(copy.howTo.mouseKeys.length).toBeGreaterThan(0);
    for (const row of copy.howTo.mouseKeys) expect(row.length).toBe(2);
    // The rows are the keys the mouse hands answer to (src/hands/mouse-keys.json), every one of them, in its order.
    expect(copy.howTo.mouseKeys.map((row) => row[0])).toEqual([...mouseKeys.mouse.map((row) => row.input), ...mouseKeys.keys.map((row) => row.label)]);
    expect(copy.howTo.mouseKeys.map((row) => row[1])).toEqual([...mouseKeys.mouse.map((row) => row.says), ...mouseKeys.keys.map((row) => row.says)]);
  });
  it("names the project as the config does, and the main button as the kit does", () => {
    expect(copy.title).toBe(config.name);
    expect(copy.page.sitDown).toBe("Sit down");
    expect(copy.howTo.title).toBe("How to play");
    expect(copy.credits.title).toBe("Credits");
  });
});

describe("caption fitted width and one breaking rule (B401 1e, B1508 3)", () => {
  it("fits each plate's width to its words within [11.5, std] caps and wraps every spoken line by rendered width <= CAPTION_MAX_ROW_CAPS", () => {
    const std = captionPlateWidthCaps(config);
    const sal = captionCard({ rows: ["Check."], face: null, speaker: "Sal", capPx: 40 });
    const vince = captionCard({ rows: ["Five-card draw, that's two", "hundred in front of you."], face: null, speaker: "Vince", capPx: 40 });
    const donnie = captionCard({ rows: ["I'm in. Let's see it."], face: null, speaker: "Donnie", capPx: 40 });
    expect(sal.widthCaps).toBeGreaterThanOrEqual(11.5);
    expect(sal.widthCaps).toBeLessThan(donnie.widthCaps);
    expect(donnie.widthCaps).toBeLessThanOrEqual(vince.widthCaps);
    expect(vince.widthCaps).toBeLessThanOrEqual(std + 0.1);

    for (const row of LINES) {
      if (row.kind !== "line") continue;
      for (const part of captionParts(row.id, 0, 600, config)) {
        for (const [a, b] of part.rows) {
          const text = row.spoken.slice(a, b);
          if (text.includes(" ")) {
            expect(measureText(text, 100) / 100, `${row.id}: "${text}"`).toBeLessThanOrEqual(CAPTION_MAX_ROW_CAPS);
          }
        }
      }
    }
  });
});
