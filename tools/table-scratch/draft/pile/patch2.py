import sys
root=sys.argv[1]
p=root+'/src/scenes/table/letgo.ts'
s=open(p).read()
a='''  // A way over the felt climbs no pile: a place where it would rest LET_GO.pileM or more over the ground, and
  // higher than it rests now, stops it (its middle under a pile's top thing; the thing is named).
  const restsNow = supportY(list, t, from[0], from[1]);
'''
assert s.count(a)==1
s=s.replace(a,'''  // A way over the felt climbs no pile: a place where it would rest LET_GO.pileM or more over the ground, and
  // higher than it rests now, stops it (its middle under a pile's top thing; the thing is named). So a card
  // that lies on the felt under a stack's overhang stays where it lies.
  const restsNow = t.p[1] - halfOf(t);
''')
open(p,'w').write(s)
p=root+'/tests/table.slideback.test.ts'
s=open(p).read()
a='''    console.log(`MEASURED a card with its edge over the pot's pile ('''
assert s.count(a)==1
new='''    // The same card on the felt where the old way ended, its middle under the top stack's overhang (12 mm of
    // air between): it stays on the felt there.
    card.p = [0.043920079801939335, feltTop, -0.05146921016098753];
    card.asleep = true;
    for (let i = 0; i < 20; i++) made.step();
    expect((card.p[1] - feltTop) * 1000, "under the overhang it lies on the felt, mm over it").toBeLessThan(0.01);
    const under = slideBack(things, card, [0.015548917345687197, 0.08167679939099748])!;
    expect(under.arrives).toBe(false);
    expect(under.stoppedBy, "stopped by the stack it lies under").toBe("stack.Sal.14");
    let underHighMm = 0;
    for (let i = 0; i < 120; i++) { made.step(); underHighMm = Math.max(underHighMm, (card.p[1] - feltTop) * 1000); }
    expect(underHighMm, "under the overhang: its highest over the felt on any tick, mm").toBeLessThan(0.01);
    expect(card.asleep, "under the overhang: at rest").toBe(true);
'''
s=s.replace(a,new+a)
s=s.replace('''highest over the felt ${highMm.toFixed(2)} mm; its middle nearer a stack it lay over by ${nearerMm.toFixed(3)} mm; the pile moved ${movedMm.toFixed(3)} mm`);''','''highest over the felt ${highMm.toFixed(2)} mm; its middle nearer a stack it lay over by ${nearerMm.toFixed(3)} mm; the pile moved ${movedMm.toFixed(3)} mm; laid under the top stack's overhang: stopped by ${under.stoppedBy}, highest over the felt ${underHighMm.toFixed(2)} mm`);''')
open(p,'w').write(s)
