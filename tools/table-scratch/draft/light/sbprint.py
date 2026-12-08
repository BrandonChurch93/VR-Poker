p='/tmp/wt/src/scenes/table/letgo.ts'
s=open(p).read()
a='''  const ends = at(ok);
  forget(t);
  const ticks = startGoWay(things, t, [[ends[0], supportY(list, t, ends[0], ends[1]) + halfOf(t), ends[1], 1]], qUnit(t.q));'''
assert s.count(a)==1
s=s.replace(a,'''  const ends = at(ok);
  if (t.id === "card.11") console.log("ZZEND " + JSON.stringify({ ok, steps, by, ends, supportY: supportY(list, t, ends[0], ends[1]), st: st.map((g) => g.id), gapsTo: gapsAt(to[0], to[1]), outTo: outAt(to[0], to[1]), overCardTo: overCardAt(to[0], to[1]), gapsNext: gapsAt(...at(ok + 1)) }));
  forget(t);
  const ticks = startGoWay(things, t, [[ends[0], supportY(list, t, ends[0], ends[1]) + halfOf(t), ends[1], 1]], qUnit(t.q));''')
open(p,'w').write(s)
