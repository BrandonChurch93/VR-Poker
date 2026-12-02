// The order of a sound's pieces from soft to hard (src/sound/manifest.ts, bookFromManifest) is by
// the listed peak and by nothing else. The piece a night chooses is written into its log, so the
// order must not move when the list gains `lufs` on its pieces (the manager's call M31).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { bookFromManifest, readManifest, type Manifest } from "../src/sound/manifest";
import { stepNight } from "../src/sound/testing/night";
import { useBook } from "../src/sound/log";

const shipped = (): Manifest => readManifest(JSON.parse(readFileSync("public/audio/manifest.json", "utf8"))).manifest;
const copy = (m: Manifest): Manifest => JSON.parse(JSON.stringify(m)) as Manifest;
const several = (m: Manifest) => Object.entries(m.items).filter(([, item]) => (item.kind === "sound" || item.kind === "loop") && item.pieces.length > 1);

/** The same list with a `lufs` on every piece that would turn the order round if it were read:
 *  the piece with the highest peak gets the lowest loudness. */
const withLufs = (m: Manifest, how: "against the peak" | "by the cut"): Manifest => {
  const out = copy(m);
  for (const item of Object.values(out.items)) item.pieces.forEach((p, i) => (p.lufs = how === "against the peak" ? -60 - (p.peakDb ?? -i) : -60 + i));
  return out;
};
const without = (m: Manifest): Manifest => {
  const out = copy(m);
  for (const item of Object.values(out.items)) for (const p of item.pieces) delete p.lufs;
  return out;
};

describe("the order of a sound's pieces", () => {
  it("is the same with and without lufs on the pieces, for every item of the list with more than one piece", () => {
    const list = shipped();
    const items = several(list);
    // The list ships sounds of several pieces: this test does not pass on an empty set.
    expect(items.length).toBeGreaterThanOrEqual(20);
    const plain = bookFromManifest(without(list));
    const books = [bookFromManifest(list), bookFromManifest(withLufs(list, "against the peak")), bookFromManifest(withLufs(list, "by the cut"))];
    let moved = 0;
    for (const [id, item] of items) {
      const order = plain.ranked(id);
      expect(order.length, id).toBe(item.pieces.length);
      for (const book of books) {
        if (JSON.stringify(book.ranked(id)) !== JSON.stringify(order)) moved++;
        expect(book.ranked(id), id).toEqual(order);
      }
    }
    expect(moved).toBe(0);
  });
  it("runs from the lowest listed peak to the highest, and keeps the order of the cut where two are level", () => {
    const list = shipped();
    for (const [id, item] of several(list)) {
      const order = bookFromManifest(list).ranked(id);
      if (!item.pieces.every((p) => p.peakDb !== undefined)) {
        expect(order, id).toEqual(item.pieces.map((_, i) => i));
        continue;
      }
      for (let n = 1; n < order.length; n++) {
        const [a, b] = [item.pieces[order[n - 1]].peakDb as number, item.pieces[order[n]].peakDb as number];
        expect(a < b || (a === b && order[n - 1] < order[n]), `${id}: place ${n}`).toBe(true);
      }
    }
  });
  it("would have moved had lufs been read: the made-up lufs runs against the peak", () => {
    // The check of the check: on this list, ordering by the made-up lufs gives another order for some item.
    const turned = withLufs(shipped(), "against the peak");
    const differs = several(turned).filter(([, item]) => {
      const byPeak = item.pieces.map((_, i) => i).sort((a, b) => (item.pieces[a].peakDb as number) - (item.pieces[b].peakDb as number) || a - b);
      const byLufs = item.pieces.map((_, i) => i).sort((a, b) => (item.pieces[a].lufs as number) - (item.pieces[b].lufs as number) || a - b);
      return JSON.stringify(byPeak) !== JSON.stringify(byLufs);
    });
    expect(differs.length).toBeGreaterThan(10);
  });
  it("gives a made-up night the same log with and without lufs on the list", () => {
    const list = shipped();
    const night = (m: Manifest) => {
      useBook(bookFromManifest(m));
      try {
        return JSON.stringify(stepNight(1987, "live", 600).sound.events);
      } finally {
        useBook(null);
      }
    };
    const plain = night(without(list));
    expect(night(withLufs(list, "against the peak"))).toBe(plain);
    expect(night(withLufs(list, "by the cut"))).toBe(plain);
    expect(plain.length).toBeGreaterThan(1000);
  });
});
