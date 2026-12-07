import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { captionParts } from "../src/talk/captions";
import { LINE } from "../src/talk/data";
import { readTheList } from "../src/sound/testing/listread";

const LISTED_WORDS = new Set([
  "and", "but", "because", "when", "where", "that",
  "with", "at", "on", "for", "of", "to", "in",
  "a", "an", "the",
]);

const trailingWord = (slice: string): { clean: string; hasPunct: boolean } => {
  const trimmed = slice.trim();
  const m = trimmed.match(/([^\s]+)$/);
  if (!m) return { clean: "", hasPunct: false };
  const raw = m[1];
  const hasPunct = /[.?!,;:\u2014]["'\u2019\u201d)]*$/.test(raw);
  const clean = raw.replace(/^["'\u2018\u201c(]+|["'\u2019\u201d).?!,;:\u2014-]+$/g, "").toLowerCase();
  return { clean, hasPunct };
};

describe("caption phrase-break rule across the script (B1601 3)", () => {
  it("0 parts and 0 rows end in a listed joining word, preposition, or article across every spoken line", async () => {
    await readTheList();
    const badParts: string[] = [];
    const badRows: string[] = [];
    let checked = 0;

    for (const row of LINE.values()) {
      if (row.kind !== "line") continue;
      checked++;
      const parts = captionParts(row.id, 0, 1000, config);
      expect(parts.length).toBeGreaterThan(0);
      for (let pi = 0; pi < parts.length; pi++) {
        const p = parts[pi];
        if (pi > 0) {
          expect(p.startTick).toBeGreaterThanOrEqual(parts[pi - 1].startTick);
        }
        if (pi < parts.length - 1) {
          const tw = trailingWord(row.spoken.slice(p.from, p.to));
          if (!tw.hasPunct && LISTED_WORDS.has(tw.clean)) {
            badParts.push(`${row.id}[${pi}]: ${row.spoken.slice(p.from, p.to)}`);
          }
        }
        for (let ri = 0; ri < p.rows.length; ri++) {
          const isLastRowOfLine = pi === parts.length - 1 && ri === p.rows.length - 1;
          if (isLastRowOfLine) continue;
          const [a, b] = p.rows[ri];
          const tw = trailingWord(row.spoken.slice(a, b));
          if (!tw.hasPunct && LISTED_WORDS.has(tw.clean)) {
            badRows.push(`${row.id}[${pi}.${ri}]: ${row.spoken.slice(a, b)}`);
          }
        }
      }
    }

    expect(checked).toBeGreaterThan(500);
    expect(badParts).toEqual([]);
    expect(badRows).toEqual([]);
  });
});
