p='/tmp/wt/src/scenes/table/letgo.ts'
s=open(p).read()
a='''    if (hyp2(c[0] - b.c[0], c[1] - b.c[1]) - r - b.r >= Math.min(least, stopAt)) continue;
    SEARCH_TALLY.gaps++;
    const g = gapBetween(poly, b.poly);'''
b='''    if (hyp2(c[0] - b.c[0], c[1] - b.c[1]) - r - b.r >= Math.min(least, stopAt)) continue;
    const g = gapBetween(poly, b.poly);'''
assert s.count(a)==1; s=s.replace(a,b)
a='''/**
 * Counted for the rows: `cells`, the grid's cells'''
b='''/**
 * The widest round about (x, z) that lies wholly in an outline, a hair under it; under nothing when (x, z) is
 * not in the outline (or the outline has no three corners). (x, z) in the outline and no nearer its line than
 * this: the round about it of this reach does not come to the line, so the whole of it is in the outline.
 */
const innerOf = (poly: readonly Flat[], x: number, z: number): number => {
  if (poly.length < 3) return -Infinity;
  let inIt = false;
  let least = Infinity;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i]!;
    const b = poly[j]!;
    if (a[1] > z !== b[1] > z && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0]) inIt = !inIt;
    const dx = b[0] - a[0];
    const dz = b[1] - a[1];
    const len2 = dx * dx + dz * dz;
    const u0 = len2 > 0 ? ((x - a[0]) * dx + (z - a[1]) * dz) / len2 : 0;
    const u = u0 < 0 ? 0 : u0 > 1 ? 1 : u0;
    const ex = x - a[0] - dx * u;
    const ez = z - a[1] - dz * u;
    const d = Math.sqrt(ex * ex + ez * ez);
    if (!(d >= least)) least = d;
  }
  return inIt && least < Infinity ? least * (1 - 1e-9) : -Infinity;
};
/**
 * Counted for the rows: `cells`, the grid's cells'''
assert s.count(a)==1; s=s.replace(a,b)
a=''' * laid out and put in order gave (freeGridPlaceByRows).
 */'''
b=''' * laid out and put in order gave (freeGridPlaceByRows).
 *
 * Whether a cell is taken (the lead's B3211 (5)). It is taken when the gap from the thing's outline there to a
 * blocker's is under the room wanted; leastGapTo worked that gap out corner by corner for every cell. Each
 * outline holds a round about its own middle (innerOf), so the gap between two outlines is no more than the
 * gap between their two rounds: where that is under the room wanted (by a millionth of a millimetre and more,
 * far over what the sums can be out by) the cell is taken and no outline is read. The blocker that took the
 * last cell is asked first: the cell beside a taken cell is mostly taken by the same thing. A cell is taken or
 * not whichever blocker says so first, so the place given is leastGapTo's (the row reads it against
 * freeGridPlaceByRows, which still asks leastGapTo). The thing's outline at a cell is made only where a gap is
 * worked out.
 */'''
assert s.count(a)==1; s=s.replace(a,b)
a='''  const want = LANDING.clearM + 0.0005;
  const g = LET_GO.gridM;
  const n = Math.ceil(TABLE.feltRadius / g);
  const cx = Math.round(near[0] / g);'''
b='''  const want = LANDING.clearM + 0.0005;
  const inA = innerOf(base, 0, 0);
  // Each blocker's round, worked out when it is first asked for (no number before).
  const inner: number[] = [];
  for (let i = 0; i < blockers.length; i++) inner.push(NaN);
  let lastAt = -1;
  const g = LET_GO.gridM;
  const n = Math.ceil(TABLE.feltRadius / g);
  const cx = Math.round(near[0] / g);'''
assert s.count(a)==1, s.count(a); s=s.replace(a,b)
a='''        SEARCH_TALLY.asked++;
        const poly = base.map((p): Flat => [p[0] + x, p[1] + z]);
        if (leastGapTo(poly, [x, z], r, blockers, want) < want) continue;'''
b='''        SEARCH_TALLY.asked++;
        let taken = false;
        let poly: Flat[] | null = null;
        for (let bi = -1; bi < blockers.length; bi++) {
          if (bi < 0 ? lastAt < 0 : bi === lastAt) continue;
          const at = bi < 0 ? lastAt : bi;
          const b = blockers[at]!;
          const far = hyp2(x - b.c[0], z - b.c[1]);
          if (far - r - b.r >= want) continue;
          let inB = inner[at]!;
          if (inB !== inB) inB = inner[at] = innerOf(b.poly, b.c[0], b.c[1]);
          if (!(far - inA - inB < want - 1e-9)) {
            SEARCH_TALLY.gaps++;
            if (poly === null) poly = base.map((p): Flat => [p[0] + x, p[1] + z]);
            if (!(gapBetween(poly, b.poly) < want)) continue;
          }
          taken = true;
          lastAt = at;
          break;
        }
        if (taken) continue;'''
assert s.count(a)==1; s=s.replace(a,b)
open(p,'w').write(s)
