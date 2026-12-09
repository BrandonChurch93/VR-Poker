import sys
root=sys.argv[1]
p=root+'/tests/table.slideback.test.ts'
s=open(p).read()
a='''    const under = slideBack(things, card, [0.015548917345687197, 0.08167679939099748])!;'''
assert s.count(a)==1
s=s.replace(a,'''    // Asked out along the stack's length, away from the two stacks under it: only the stack over it is in the way.
    const under = slideBack(things, card, [0.1276, -0.1063])!;''')
a='''    // The same card on the felt where the old way ended, its middle under the top stack's overhang (12 mm of
    // air between): it stays on the felt there.'''
assert s.count(a)==1
s=s.replace(a,'''    // The same card on the felt where the old way ended, its middle under the top stack's overhang (12 mm of
    // air between): it stays on the felt there (a way over the felt climbs no pile).''')
open(p,'w').write(s)
