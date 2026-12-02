// How a long line's caption is parted (src/talk/captions.ts). kit/11-TALK.md, section 6, does not say how;
// the lead's word of Dec 2, 2026: no part of one word where the line has more than one row of words, the
// rows and captions.charactersPerLine unchanged, the time still shared by character count.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { captionParts } from "../src/talk/captions";
import { LINES } from "../src/talk/data";

const spoken = LINES.filter((row) => row.kind === "line");
const words = (text: string) => text.split(" ").filter(Boolean).length;

describe("the parts of a caption", () => {
  it("the ten lines whose last part was one word: none is now, and their rows are the rows they had", () => {
    for (const id of ["D1.154", "D2.29", "D2.59", "E1.14", "E1.22", "E2.03", "E4.09", "E8.07", "G5.11", "H2.02"]) {
      const row = spoken.find((line) => line.id === id)!;
      expect(row, id).toBeDefined();
      const parts = captionParts(id, 0, 6000);
      expect(parts.length, id).toBe(2);
      // Three rows as before: the first alone, then the second with the one word under it.
      expect(parts.map((p) => p.rows.length), id).toEqual([1, 2]);
      expect(words(row.spoken.slice(parts[1].rows[1][0], parts[1].rows[1][1])), id).toBe(1);
      for (const part of parts) expect(words(row.spoken.slice(part.from, part.to)), id).toBeGreaterThan(1);
      // The time is shared by character count: the second part starts where its first character falls.
      expect(parts[0].startTick).toBe(0);
      expect(parts[1].startTick, id).toBe(Math.round((parts[1].from / row.spoken.length) * 6000));
      expect(parts[0].endTick, id).toBe(parts[1].startTick);
      expect(parts[1].endTick).toBe(6000);
    }
  });

  it(`over all ${spoken.length} spoken lines: no part longer than its rows allow, every word in one row, no part of one word beside another part`, () => {
    let parted = 0;
    for (const row of spoken) {
      const parts = captionParts(row.id, 100, 100 + 60 * 8);
      expect(parts.length, row.id).toBeGreaterThan(0);
      if (parts.length > 1) parted++;
      const rows = parts.flatMap((p) => p.rows);
      // The rows cover the line from its first character to its last, a space between two rows, nothing twice.
      expect(rows[0][0], row.id).toBe(0);
      expect(rows[rows.length - 1][1], row.id).toBe(row.spoken.length);
      rows.forEach(([from, to], i) => {
        const text = row.spoken.slice(from, to);
        // A row is at most captions.charactersPerLine long, but for a single word longer than a row.
        if (text.includes(" ")) expect(text.length, `${row.id} row ${i}`).toBeLessThanOrEqual(config.captions.charactersPerLine);
        expect(text.startsWith(" ") || text.endsWith(" "), `${row.id} row ${i}`).toBe(false);
        if (i > 0) expect(row.spoken.slice(rows[i - 1][1], from), `${row.id} row ${i}`).toBe(" ");
      });
      parts.forEach((part, i) => {
        expect(part.rows.length, `${row.id} part ${i}`).toBeGreaterThan(0);
        expect(part.rows.length, `${row.id} part ${i}`).toBeLessThanOrEqual(config.captions.maxLines);
        expect([part.from, part.to], `${row.id} part ${i}`).toEqual([part.rows[0][0], part.rows[part.rows.length - 1][1]]);
        if (parts.length > 1) expect(words(row.spoken.slice(part.from, part.to)), `${row.id} part ${i}`).toBeGreaterThan(1);
        // The parts follow one another in time with no gap, from the line's start to its end.
        expect(part.startTick, `${row.id} part ${i}`).toBe(i === 0 ? 100 : parts[i - 1].endTick);
        expect(part.endTick, `${row.id} part ${i}`).toBeGreaterThan(part.startTick);
      });
      expect(parts[parts.length - 1].endTick, row.id).toBe(100 + 60 * 8);
    }
    expect(spoken.length).toBeGreaterThan(500);
    expect(parted).toBeGreaterThan(5);
  });
});
