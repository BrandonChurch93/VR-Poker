p='/tmp/wt2/src/scenes/table/letgo.ts'
s=open(p).read()
a='''export const freeGridPlaceNear = (list: readonly Thing[], t: Thing, q: Quat, near: Flat, mostM = Infinity, may?: (x: number, z: number) => boolean): Flat | null => {
  const blockers = blockersOf(list, false, new Set([t.id]));'''
b='''export const freeGridPlaceNear = (list: readonly Thing[], t: Thing, q: Quat, near: Flat, mostM = Infinity, may?: (x: number, z: number) => boolean): Flat | null => {
  const G = ((globalThis as any).__fg ??= { calls: 0, build: 0, walk: 0, cells: 0, onfelt: 0, gaps: 0, free: 0, mays: 0, mayMs: 0, blockers: 0, rings: 0, who: {} });
  G.calls++;
  const T0 = performance.now();
  try { return fgInner(list, t, q, near, mostM, may, G, T0); } finally { G.walk += performance.now() - T0; }
};
const fgInner = (list: readonly Thing[], t: Thing, q: Quat, near: Flat, mostM: number, may: ((x: number, z: number) => boolean) | undefined, G: any, T0: number): Flat | null => {
  const blockers = blockersOf(list, false, new Set([t.id]));
  G.blockers += blockers.length;'''
assert s.count(a)==1; s=s.replace(a,b)
a='''  const first = Math.max(0, Math.abs(cx) - n, Math.abs(cz) - n);
  const last = n + Math.max(Math.abs(cx), Math.abs(cz));
  for (let k = first; k <= last && (k - 1) * g <= least && (k - 1) * g <= mostM; k++) {
    const x0 = Math.max(cx - k, -n);'''
b='''  const first = Math.max(0, Math.abs(cx) - n, Math.abs(cz) - n);
  const last = n + Math.max(Math.abs(cx), Math.abs(cz));
  G.build += performance.now() - T0;
  for (let k = first; k <= last && (k - 1) * g <= least && (k - 1) * g <= mostM; k++) {
    G.rings++;
    const x0 = Math.max(cx - k, -n);'''
assert s.count(a)==1; s=s.replace(a,b)
a='''        SEARCH_TALLY.cells++;
        if (d > mostM || d > least || (d === least && (ix > bx || (ix === bx && iz >= bz)))) continue;
        if (!onFelt(x, z, r)) continue;
        const poly = base.map((p): Flat => [p[0] + x, p[1] + z]);
        if (leastGapTo(poly, [x, z], r, blockers, want) < want) continue;
        // The caller's rule last, of free cells alone: it can be dear (a man's head read down a whole leg).
        if (may && !may(x, z)) continue;'''
b='''        SEARCH_TALLY.cells++;
        G.cells++;
        if (d > mostM || d > least || (d === least && (ix > bx || (ix === bx && iz >= bz)))) continue;
        if (!onFelt(x, z, r)) continue;
        G.onfelt++;
        const poly = base.map((p): Flat => [p[0] + x, p[1] + z]);
        G.gaps++;
        if (leastGapTo(poly, [x, z], r, blockers, want) < want) continue;
        G.free++;
        // The caller's rule last, of free cells alone: it can be dear (a man's head read down a whole leg).
        if (may) { G.mays++; const M0 = performance.now(); const ok = may(x, z); G.mayMs += performance.now() - M0; if (!ok) continue; }'''
assert s.count(a)==1; s=s.replace(a,b)
open(p,'w').write(s)
