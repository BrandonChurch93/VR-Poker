p='/tmp/wt2/src/scenes/table/things.ts'
s=open(p).read()
i=s.index('const movePiece = (things: ThingsSlice')
j=s.index('/** The rule for how a thing lies once it is on something')
m=s[i:j]
def ins(m, marker, key, after=False):
    assert m.count(marker)==1, (marker, m.count(marker))
    lap=f'  MP.{key} += performance.now() - MT; MT = performance.now();\n'
    if after:
        return m.replace(marker, marker+'\n'+lap.rstrip('\n'))
    return m.replace(marker, lap+marker)
m=m.replace("  const half = halfOf(t);\n", "  const MP = ((globalThis as any).__mp ??= { n: 0, men1: 0, table: 0, spots: 0, men2: 0, pile: 0, mid: 0, edge: 0, end: 0 }); MP.n++; let MT = performance.now();\n  const half = halfOf(t);\n",1)
m=ins(m,"  // The table: its side from outside, and the rail's inner face from the felt.","men1")
m=ins(m,"  // The two side spots: boxes.","table")
m=ins(m,"  // Pushed out of one solid it may not land in another","spots")
m=ins(m,"  // Up and down: never lower than the top under its middle.","men2")
m=ins(m,"  top += pileUnder(things.list, t);","pile",after=True)
m=ins(m,"  const stood = typeof t.data.edge === \"string\" ? t.data.edge : \"\";","mid")
m=ins(m,"  if (edge !== stood) t.data.edge = edge;","edge")
k=m.rindex("  return touched;")
m=m[:k]+"  MP.end += performance.now() - MT;\n"+m[k:]
s=s[:i]+m+s[j:]
a='''  const top = restOf(things.list, t);
  const onSomething = t.p[1] - half <= top + SIM.eps && t.v[1] <= 0;'''
b='''  const SO = ((globalThis as any).__so ??= { n: 0, rest: 0, body: 0, move: 0, tail: 0 }); SO.n++; let ST = performance.now();
  const top = restOf(things.list, t);
  SO.rest += performance.now() - ST; ST = performance.now();
  const onSomething = t.p[1] - half <= top + SIM.eps && t.v[1] <= 0;'''
assert s.count(a)==1; s=s.replace(a,b)
a='''  t.v = clampVelocity(t.v, t.data.letGo === true ? SIM.letGoSpeed : SIM.maxSpeed);
  const dx = t.v[0] * h;'''
b='''  t.v = clampVelocity(t.v, t.data.letGo === true ? SIM.letGoSpeed : SIM.maxSpeed);
  SO.body += performance.now() - ST; ST = performance.now();
  const dx = t.v[0] * h;'''
assert s.count(a)==1; s=s.replace(a,b)
a='''  for (let i = 0; i < pieces; i++) movePiece(things, t, t.v[0] * h / pieces, t.v[1] * h / pieces, t.v[2] * h / pieces, kind, tick, heads);
};'''
b='''  for (let i = 0; i < pieces; i++) movePiece(things, t, t.v[0] * h / pieces, t.v[1] * h / pieces, t.v[2] * h / pieces, kind, tick, heads);
  SO.move += performance.now() - ST;
};'''
assert s.count(a)==1; s=s.replace(a,b)
a='''  const ground = groundAt(copy.p[0], copy.p[2]);
  const on = undersideOf(copy) <= supportOf(list, copy) + SIM.eps;'''
b='''  const T9 = performance.now();
  const ground = groundAt(copy.p[0], copy.p[2]);
  const on = undersideOf(copy) <= supportOf(list, copy) + SIM.eps;
  ((globalThis as any).__so ??= { n: 0, rest: 0, body: 0, move: 0, tail: 0 }).tail += performance.now() - T9;'''
assert s.count(a)==1; s=s.replace(a,b)
open(p,'w').write(s)
