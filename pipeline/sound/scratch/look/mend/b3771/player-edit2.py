p='src/sound/player.ts'; s=open(p).read()
def rep(s,a,b,n=1):
    assert s.count(a)==n,(a[:70],s.count(a)); return s.replace(a,b)
s=rep(s,'''    if (row.key !== null) notBefore.delete(row.key);
    if (begin(row, late ? lateTicks : 0)) return;
''','''    if (begin(row, late ? lateTicks : 0)) return;
''')
s=rep(s,'''    if (row.kind === "line" && row.key !== null && !row.loop) {
      const before = keyed.get(row.key);
''','''    if (row.key !== null && notBefore.has(row.key)) {
      waiting.delete(row.key);
      notBefore.delete(row.key);
    }
    if (row.kind === "line" && row.key !== null && !row.loop) {
      const before = keyed.get(row.key);
''')
open(p,'w').write(s)
