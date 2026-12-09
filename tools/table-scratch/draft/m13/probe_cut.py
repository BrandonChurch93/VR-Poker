import sys
root=sys.argv[1]; hunk=len(sys.argv)>2
p=root+'/src/scenes/table/handsteps.ts'
s=open(p).read()
a='''export const landingTickOf = (move: Readonly<HandMove>, steps: HandSteps, tickHz: number): number => {
  const cut = move.cutAt !== null && move.cutAt <= steps.letGo ? move.cutAt : null;
  const leaves = cut === null ? steps.letGo : cut;
'''
assert s.count(a)==1
i=s.index(a)+len(a)
j=s.index('\n};',i)
body=s[i:j]
# body: "  const at ...;\n  return leaves + goTicksBy(...);"
k=body.index('  return ')
ret=body[k+len('  return '):].rstrip().rstrip(';')
new=body[:k]+'''  const zz = '''+ret+''';
  if (move.cutAt !== null && move.cutAt === steps.letGo) {
    const key = `${move.thing} first ${move.first} cut ${move.cutAt} letGo ${steps.letGo} far ${far(at, move.to).toFixed(4)} own ${goTicks(at, move.to, 1, firstStepOf(move, steps, leaves))} arriveBy ${steps.arriveBy} lands ${zz} (${zz - leaves} ticks)`;
    if (!ZZ.has(key)) { ZZ.add(key); console.log("ZZ " + key); }
  }
  return zz;'''
s=s[:i]+new+s[j:]
s=s.replace('export const landingTickOf','const ZZ = new Set<string>();\nexport const landingTickOf')
if hunk:
    n=s.count('move.cutAt <= steps.letGo')
    s=s.replace('move.cutAt <= steps.letGo','move.cutAt < steps.letGo')
    q=root+'/src/scenes/table/onmove.ts'
    o=open(q).read()
    m=o.count('move.cutAt <= steps.letGo')
    o=o.replace('move.cutAt <= steps.letGo','move.cutAt < steps.letGo')
    open(q,'w').write(o)
    print('hunk places',n,m)
open(p,'w').write(s)
