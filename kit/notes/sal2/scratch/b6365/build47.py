# Builds the paper with section 47 from PAPER.before-b6365.md (the paper at its section 46) and s47.md, the tables of prints/, added47.md.
D='/tmp/k/b6365'; P='/tmp/k/b6052/PAPER.b6042.reach-carry-home.md'
src=open('/tmp/k/b6052/PAPER.before-b6365.md').read(); s=open(D+'/s47.md').read()
tail=lambda f: '\n'.join(l for l in open(D+'/'+f).read().split('\n') if l.startswith('|'))
for k,f in (('@@KHO@@','TABLE.end-drawn.md'),('@@LIFT@@','TABLE.lift-today-floor.md')): s=s.replace(k,tail(f))
assert '@@' not in s
mark='## 10. Lists by name'; assert src.count(mark)==1
out=src.replace(mark,s.rstrip()+'\n\n'+mark).rstrip()+'\n\n'+open(D+'/added47.md').read().strip()+'\n'
open(P,'w').write(out); print(len(src.split('\n')),'->',len(out.split('\n')),'lines')
