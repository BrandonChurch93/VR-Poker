import sys
root=sys.argv[1]
p=root+'/tests/table.slideback.test.ts'
s=open(p).read()
a='''    // The same card on the felt where the old way ended, its middle under the top stack's overhang (12 mm of'''
assert s.count(a)==1
s=s.replace(a,'''    const wentMm = Math.hypot(card.p[0] - from[0], card.p[2] - from[1]) * 1000;
    expect(wentMm, "it went no farther than LET_GO.nearM, mm").toBeLessThanOrEqual(LET_GO.nearM * 1000 + 1e-6);
'''+a)
b='''stopped by ${back.stoppedBy}, ${mm(Math.hypot(card.p[0] - from[0], card.p[2] - from[1]))} mm from where it lay, ${back.ticks} ticks;'''
assert s.count(b)==1
s=s.replace(b,'''stopped by ${back.stoppedBy}, ${wentMm.toFixed(1)} mm from where it lay, ${back.ticks} ticks;''')
open(p,'w').write(s)
