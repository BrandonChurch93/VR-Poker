import sys
root=sys.argv[1]
p=root+'/src/scenes/table/letgo.ts'
s=open(p).read()
a='''  let tall = 0;
  const clear = (atRest = false): string | null => {
    AHEAD_TALLY.reaches++;
    const r = flat ? Math.max(reachOf(copy), reachOf(laid())) : reachOf(copy);
    // How tall it is as it is turned: halfTallOf reads its kind, its turn and whether it lies on its side, and
    // nothing else. Worked out when one of those is new; else the number of the tick before, which is the same.
    const cq = copy.q;'''
assert s.count(a)==1
s=s.replace(a,'''  let tall = 0;
  let reach = 0;
  const clear = (atRest = false): string | null => {
    // How tall it is as it is turned: halfTallOf reads its kind, its turn and whether it lies on its side, and
    // nothing else. Worked out when one of those is new; else the number of the tick before, which is the same.
    // Its reach with it (the lead's B3282 (1)): the farthest of its outline's corners from its middle, and for
    // a flat thing the wider of that and the same as it will lie. The outline of a thing that has not turned
    // is the same outline at another place, so the reach kept is the reach worked out again but for the last
    // bit of the sum (each corner is the middle and a part added, and the middle is taken off again). MEASURED
    // on the 24 let-goes of the keys of tests/table.letgo.test.ts's row, read twice: of 3,806 askings 468 differ
    // from the reach worked out again, by 3.5e-17 m at the most; the 24 ends are the same.
    const cq = copy.q;''')
a='''      AHEAD_TALLY.talls++;
      tall = halfTallOf(copy);
    }'''
assert s.count(a)==1
s=s.replace(a,'''      AHEAD_TALLY.talls++;
      tall = halfTallOf(copy);
      AHEAD_TALLY.reaches++;
      reach = flat ? Math.max(reachOf(copy), reachOf(laid())) : reachOf(copy);
    }
    const r = reach;''')
open(p,'w').write(s)
