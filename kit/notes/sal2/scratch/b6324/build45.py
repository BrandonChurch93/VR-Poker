# Builds the paper with section 45 from PAPER.before-b6324.md (the paper at its section 44) and s45.md, the tables of prints/, added45.md.
D='/tmp/k/b6324'; P='/tmp/k/b6052/PAPER.b6042.reach-carry-home.md'
src=open('/tmp/k/b6052/PAPER.before-b6324.md').read(); s=open(D+'/s45.md').read()
tail=lambda f: '\n'.join(l for l in open(D+'/prints/'+f).read().split('\n') if l.startswith('|'))
for k,f in (('@@ROUGH@@','TABLE.rough.md'),('@@WH@@','TABLE.hold-wrist-joint.md'),('@@EVERY@@','TABLE.every-age.md'),('@@RAIL@@','TABLE.rail-night13-today.md')): s=s.replace(k,tail(f))
assert '@@' not in s
mark='## 10. Lists by name'; assert src.count(mark)==1
out=src.replace(mark,s.rstrip()+'\n\n'+mark).rstrip()+'\n\n'+open(D+'/added45.md').read().strip()+'\n'
open(P,'w').write(out); print(len(src.split('\n')),'->',len(out.split('\n')),'lines')
