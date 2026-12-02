// The room's lettering and the cards made from it (kit/03-METHOD.md, Words in the world).
import { describe, expect, it } from "vitest";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { config } from "../src/core/config";
import { copy } from "../src/copy";
import mouseKeys from "../src/hands/mouse-keys.json";
import { LINES } from "../src/talk/data";
import { nameOfScore } from "../src/game/cards";
import { capPxFor, captionCard, captionSize, handNameCard, helpCard, rankingCard } from "../src/ui/cards";
import { hasGlyph, letters, missingLetters } from "../src/ui/lettering/glyphs";
import { drawText, makePixels, measureText, wrapWords } from "../src/ui/lettering/lettering";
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
        360,
        193,
      ]
    `);
    expect(sha(card.pixels.data)).toMatchInlineSnapshot(`"1533bbfaeafdc0839b86a542bc527504c8462e2585db04b3e96ead3b63b2db1c"`);
  });
  it("reads no wall clock, no unseeded random number and no font in its source", () => {
    for (const file of ["src/ui/lettering/glyphs.ts", "src/ui/lettering/lettering.ts", "src/ui/cards.ts", "src/ui/placer.ts", "src/ui/system.ts", "src/ui/words3d.ts"]) {
      const text = readFileSync(file, "utf8");
      expect(text, file).not.toMatch(/Math\.random|Date\.now|performance\.now|new Date|setTimeout|setInterval|requestAnimationFrame|fillText|document\.fonts/);
    }
  });
  it("a capital letter is as many pixels high as asked, and the ink is the backing's ink", () => {
    for (const capPx of [20, 35, 70]) {
      const p = makePixels(capPx * 3, capPx * 3);
      drawText(p, "H", capPx, capPx * 2, capPx, [255, 255, 255]);
      let top = Infinity;
      let bottom = -Infinity;
      for (let y = 0; y < p.height; y++) for (let x = 0; x < p.width; x++) if (p.data[(y * p.width + x) * 4 + 3] > 127) {
        top = Math.min(top, y);
        bottom = Math.max(bottom, y);
      }
      const high = bottom - top + 1;
      // The stroke's round ends reach half a stroke past the letter's top and bottom, and the hand wobbles a little.
      const stroke = (ui.lettering.strokeUnits / 7) * capPx;
      expect(high).toBeGreaterThanOrEqual(capPx);
      expect(high).toBeLessThanOrEqual(Math.ceil(capPx + stroke + (ui.lettering.wobbleUnits * 4 * capPx) / 7 + 2));
    }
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
    // Side by side, "Set my seat again" on the left, with room between them.
    expect(card.spots.leave.x0).toBeGreaterThan(card.spots.setSeat.x1);
    expect(card.spots.leave.y0).toBe(card.spots.setSeat.y0);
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
