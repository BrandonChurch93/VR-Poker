p='/tmp/wt/src/scenes/table/letgo.ts'
s=open(p).read()
a='''    if (hyp2(c[0] - b.c[0], c[1] - b.c[1]) - r - b.r >= Math.min(least, stopAt)) continue;
    const g = gapBetween(poly, b.poly);
    if (g < least) least = g;
    if (least < stopAt) return least;'''
b='''    if (hyp2(c[0] - b.c[0], c[1] - b.c[1]) - r - b.r >= Math.min(least, stopAt)) continue;
    SEARCH_TALLY.gaps++;
    const g = gapBetween(poly, b.poly);
    if (g < least) least = g;
    if (least < stopAt) return least;'''
assert s.count(a)==1; s=s.replace(a,b)
a='''/** Counted for the rows: the grid's cells whose distance from the asked place a search for a free place worked out. */
export const SEARCH_TALLY = { cells: 0 };'''
b='''/**
 * Counted for the rows: `cells`, the grid's cells whose distance from the asked place a search for a free place
 * worked out; `asked`, those of them whose gap to the things was asked; `gaps`, the times the gap between two
 * outlines was worked out corner by corner (landing.ts, gapBetween).
 */
export const SEARCH_TALLY = { cells: 0, asked: 0, gaps: 0 };'''
assert s.count(a)==1; s=s.replace(a,b)
a='''        if (!onFelt(x, z, r)) continue;
        const poly = base.map((p): Flat => [p[0] + x, p[1] + z]);
        if (leastGapTo(poly, [x, z], r, blockers, want) < want) continue;'''
b='''        if (!onFelt(x, z, r)) continue;
        SEARCH_TALLY.asked++;
        const poly = base.map((p): Flat => [p[0] + x, p[1] + z]);
        if (leastGapTo(poly, [x, z], r, blockers, want) < want) continue;'''
assert s.count(a)==1; s=s.replace(a,b)
open(p,'w').write(s)
p='/tmp/wt/tests/table.letgo.test.ts'
s=open(p).read()
a='''    const out: { what: string; near: [number, number]; got: [number, number] | null; cells: number }[] = [];'''
b='''    const out: { what: string; near: [number, number]; got: [number, number] | null; cells: number; asked: number; gaps: number }[] = [];'''
assert s.count(a)==1; s=s.replace(a,b)
a='''        const before = SEARCH_TALLY.cells;
        const got = freeGridPlaceNear(list, t, t.q, near, way.most, way.may);
        out.push({ what: `${kind}, ${way.name}, asked (${near[0].toFixed(3)}, ${near[1].toFixed(3)})`, near, got: got ? [got[0], got[1]] : null, cells: SEARCH_TALLY.cells - before });'''
b='''        const before = SEARCH_TALLY.cells;
        const asked0 = SEARCH_TALLY.asked;
        const gaps0 = SEARCH_TALLY.gaps;
        const got = freeGridPlaceNear(list, t, t.q, near, way.most, way.may);
        out.push({ what: `${kind}, ${way.name}, asked (${near[0].toFixed(3)}, ${near[1].toFixed(3)})`, near, got: got ? [got[0], got[1]] : null, cells: SEARCH_TALLY.cells - before, asked: SEARCH_TALLY.asked - asked0, gaps: SEARCH_TALLY.gaps - gaps0 });'''
assert s.count(a)==1; s=s.replace(a,b)
a='''  it("every one of those searches gives the place the whole grid laid out and put in order gives, to the last bit, or none where it gives none", () => {'''
b='''  // THE SEARCH'S WALK (the lead's B3211 (5), Dec 7, 2026: "Then the search's walk (1.56 ms a search for the
  // glass), its row first."). A cell is taken when a thing is nearer it than the room wanted. The search worked
  // out the gap between the two outlines corner by corner for every cell it asked (and for some, of two things):
  // a count, which does not move with the load. A cell that lies well in a thing is known taken by less.
  it("a cell that lies well in a thing is found taken with no gap between two outlines worked out: over those searches, by kind, the gaps worked out are fewer than half the cells asked", () => {
    const got = asked();
    const lines: string[] = [];
    const bars: (() => void)[] = [];
    for (const kind of ["glass", "keys", "roll", "house_card"]) {
      const mine = got.filter((r) => r.what.startsWith(`${kind},`));
      const cells = mine.reduce((n, r) => n + r.asked, 0);
      const gaps = mine.reduce((n, r) => n + r.gaps, 0);
      lines.push(`${kind}: ${mine.length} searches, ${cells} cells asked (${(cells / Math.max(1, mine.length)).toFixed(1)} a search), ${gaps} gaps worked out (${(gaps / Math.max(1, mine.length)).toFixed(1)} a search, ${((100 * gaps) / Math.max(1, cells)).toFixed(0)} to 100 cells)`);
      bars.push(() => {
        expect(cells, `${kind}: cells asked`).toBeGreaterThan(1000);
        expect(gaps, `${kind}: gaps worked out, against half the cells asked`).toBeLessThan(cells / 2);
      });
    }
    console.log(`MEASURED the search's walk, the gaps between two outlines worked out:\\n  ${lines.join("\\n  ")}`);
    for (const bar of bars) bar();
  });
  it("every one of those searches gives the place the whole grid laid out and put in order gives, to the last bit, or none where it gives none", () => {'''
assert s.count(a)==1; s=s.replace(a,b)
open(p,'w').write(s)
