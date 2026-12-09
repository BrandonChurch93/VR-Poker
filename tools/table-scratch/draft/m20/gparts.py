p='/tmp/wt2/src/scenes/table/letgo.ts'
s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1, a
    s=s.replace(a,b)
rep('''  t.data.tip = false;
  const up = qLying(yawOf(t.q));
  t.q = up;
  const list = things.list;
  const st = standingOf(list, t);''','''  const GD = ((globalThis as any).__gd = { st: 0, ring: 0, lifted: 0, lies: 0, free: 0, slide: 0, lifted2: 0, start: 0, rings: 0, cells: 0 }); let GT = performance.now();
  t.data.tip = false;
  const up = qLying(yawOf(t.q));
  t.q = up;
  const list = things.list;
  const st = standingOf(list, t);''')
rep('''  // Not onto a standing thing, and not under a man's head: the nearest place beside it.
  if (clearanceAt(st, down[0], down[1], r) < LET_GO.standClearM || underAHead(down[0], down[1])) {''','''  GD.st += performance.now() - GT; GT = performance.now();
  // Not onto a standing thing, and not under a man's head: the nearest place beside it.
  if (clearanceAt(st, down[0], down[1], r) < LET_GO.standClearM || underAHead(down[0], down[1])) {
    GD.rings++;''')
rep('''          if (!onFelt(x, z, r) || clearanceAt(st, x, z, r) < LET_GO.routeClearM || underAHead(x, z)) continue;''','''          GD.cells++;
          if (!onFelt(x, z, r) || clearanceAt(st, x, z, r) < LET_GO.routeClearM || underAHead(x, z)) continue;''')
rep('''  const pts: Pt[] = liftedWay(list, t, st, down, up, heads).pts;
  const there = ghostAt(t, down, up);
  there.p[1] = supportY(list, t, down[0], down[1]) + halfOf(there);
  if (!liesFree(list, there)) {
    const free = freeGridPlaceNear(list, t, up, down, Infinity, heads ? (x, z) => !underAHead(x, z) : undefined);
    if (free) {
      const way = slideWay(standingOf(list, there, true), down, free, r);''','''  GD.ring += performance.now() - GT; GT = performance.now();
  const pts: Pt[] = liftedWay(list, t, st, down, up, heads).pts;
  GD.lifted += performance.now() - GT; GT = performance.now();
  const there = ghostAt(t, down, up);
  there.p[1] = supportY(list, t, down[0], down[1]) + halfOf(there);
  const LF = liesFree(list, there);
  GD.lies += performance.now() - GT; GT = performance.now();
  if (!LF) {
    const free = freeGridPlaceNear(list, t, up, down, Infinity, heads ? (x, z) => !underAHead(x, z) : undefined);
    GD.free += performance.now() - GT; GT = performance.now();
    if (free) {
      const way = slideWay(standingOf(list, there, true), down, free, r);
      GD.slide += performance.now() - GT; GT = performance.now();''')
rep('''        pts.push(...liftedWay(list, t, st, free, up, heads).pts);
      }
    }
  }
  startGoWay(things, t, pts, up);''','''        pts.push(...liftedWay(list, t, st, free, up, heads).pts);
        GD.lifted2 += performance.now() - GT;
      }
    }
  }
  GT = performance.now();
  startGoWay(things, t, pts, up);
  GD.start += performance.now() - GT;''')
open(p,'w').write(s)
