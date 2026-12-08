import sys
root=sys.argv[1]
p=root+'/src/scenes/table/letgo.ts'
s=open(p).read()
a='''  const nearNow = new Map<string, number>();
  for (const g of gapsAt(from[0], from[1])) if (g.gap < LET_GO.standClearM) nearNow.set(g.id, g.gap);
  /** The standing thing it would be too near, laid at (x, z); "" when none. */
  const tooNearAt = (x: number, z: number): string => {
    const nearStart = nearNow.size > 0 && Math.hypot(x - from[0], z - from[1]) <= LET_GO.nearM;
    for (const g of gapsAt(x, z)) {
      const least = nearStart ? (nearNow.get(g.id) ?? LET_GO.standClearM) : LET_GO.standClearM;
      if (g.gap < least - 1e-9) return g.id;
    }
    return "";
  };
'''
assert s.count(a)==1
b='''  const nearNow = new Map<string, number>();
  for (const g of gapsAt(from[0], from[1])) if (g.gap < LET_GO.standClearM) nearNow.set(g.id, g.gap);
  // Where its outline lies OVER a thing's as it lies now (a card on the felt with its edge over a pile's: a gap
  // of 0, which says nothing of how far over), "no nearer" is read at its middle: its middle comes no nearer
  // that thing's outline than it is now.
  const middle = (x: number, z: number): Flat[] => [[x, z], [x + 1e-7, z], [x, z + 1e-7]];
  const overNow = new Map<string, { poly: Flat[]; gap: number }>();
  for (const g of st) if ((nearNow.get(g.id) ?? 1) <= 1e-9) overNow.set(g.id, { poly: g.poly, gap: gapBetween(middle(from[0], from[1]), g.poly) });
  /** The standing thing it would be too near, laid at (x, z); "" when none. */
  const tooNearAt = (x: number, z: number): string => {
    const nearStart = nearNow.size > 0 && Math.hypot(x - from[0], z - from[1]) <= LET_GO.nearM;
    for (const g of gapsAt(x, z)) {
      const least = nearStart ? (nearNow.get(g.id) ?? LET_GO.standClearM) : LET_GO.standClearM;
      if (g.gap < least - 1e-9) return g.id;
      const over = nearStart ? overNow.get(g.id) : undefined;
      if (over && gapBetween(middle(x, z), over.poly) < over.gap - 1e-9) return g.id;
    }
    return "";
  };
  // A way over the felt climbs no pile: a place where it would rest LET_GO.pileM or more over the ground, and
  // higher than it rests now, stops it (its middle under a pile's top thing; the thing is named).
  const restsNow = supportY(list, t, from[0], from[1]);
  const climbsAt = (x: number, z: number): string => {
    const y = supportY(list, t, x, z);
    if (y <= restsNow + 1e-6 || y - groundAt(x, z).y < LET_GO.pileM - 1e-9) return "";
    let id = "a pile";
    let top = -Infinity;
    for (const g of st) if (g.top > top && g.top <= y + 1e-6 && gapBetween(middle(x, z), g.poly) <= 1e-9) { top = g.top; id = g.id; }
    return id;
  };
'''
s=s.replace(a,b)
a2='''    const near = tooNearAt(x, z);
    if (near) { by = near; break; }
    ok = i;
'''
assert s.count(a2)==1
s=s.replace(a2,'''    const near = tooNearAt(x, z) || climbsAt(x, z);
    if (near) { by = near; break; }
    ok = i;
''')
open(p,'w').write(s)
