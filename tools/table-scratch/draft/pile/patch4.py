import sys
root=sys.argv[1]
p=root+'/src/scenes/table/letgo.ts'
s=open(p).read()
a='''  if (round && ok < steps && by !== "the felt's edge" && outAt(to[0], to[1]) <= TABLE.feltRadius - LET_GO.edgeM && !overCardAt(to[0], to[1])) {'''
assert s.count(a)==1
s=s.replace(a,'''  // (Not where its outline lies over a standing thing's now: neither the way round nor the lifted way starts there.)
  if (round && overNow.size === 0 && ok < steps && by !== "the felt's edge" && outAt(to[0], to[1]) <= TABLE.feltRadius - LET_GO.edgeM && !overCardAt(to[0], to[1])) {''')
a='''  if (ok < steps && by !== "" && by !== "the felt's edge" && outAt(to[0], to[1]) <= TABLE.feltRadius - LET_GO.edgeM && !overCardAt(to[0], to[1])
    && gapsAt(to[0], to[1]).every((g) => g.gap >= LET_GO.standClearM - 1e-9)) {'''
assert s.count(a)==1
s=s.replace(a,'''  // Where its outline lies over a standing thing's now it is not lifted (it would go up through that thing).
  if (ok < steps && overNow.size === 0 && by !== "" && by !== "the felt's edge" && outAt(to[0], to[1]) <= TABLE.feltRadius - LET_GO.edgeM && !overCardAt(to[0], to[1])
    && gapsAt(to[0], to[1]).every((g) => g.gap >= LET_GO.standClearM - 1e-9)) {''')
open(p,'w').write(s)
p=root+'/tests/table.slideback.test.ts'
s=open(p).read()
a='''    expect(under.arrives).toBe(false);
    expect(under.stoppedBy, "stopped by the stack it lies under").toBe("stack.Sal.14");'''
assert s.count(a)==1
s=s.replace(a,'''    expect(under.arrives).toBe(false);
    expect(under.lifted, "not lifted up through the stack over it").toBe(false);
    expect(under.stoppedBy, "stopped by the stack it lies under").toBe("stack.Sal.14");''')
open(p,'w').write(s)
