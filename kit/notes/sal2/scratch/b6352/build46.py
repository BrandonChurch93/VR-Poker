# Builds the paper with section 46 from PAPER.before-b6352.md (the paper at its section 45) and s46.md, the tables of prints/, added46.md.
D='/tmp/k/b6352'; P='/tmp/k/b6052/PAPER.b6042.reach-carry-home.md'
src=open('/tmp/k/b6052/PAPER.before-b6352.md').read(); s=open(D+'/s46.md').read()
tail=lambda f: '\n'.join(l for l in open(D+'/prints/'+f).read().split('\n') if l.startswith('|'))
for k,f in (('@@TURNS@@','TABLE.turns.md'),('@@DIR@@','TABLE.direction.md')): s=s.replace(k,tail(f))
assert '@@' not in s
mark='## 10. Lists by name'; assert src.count(mark)==1
out=src.replace(mark,s.rstrip()+'\n\n'+mark).rstrip()+'\n\n'+open(D+'/added46.md').read().strip()+'\n'
open(P,'w').write(out); print(len(src.split('\n')),'->',len(out.split('\n')),'lines')
