# Builds the paper with section 44 from PAPER.before-b6314.md (the paper at its section 43, second print) and the parts s44a/b/c.md, t.*.md, added44.md.
import os,re
D='/tmp/k/b6314'; P='/tmp/k/b6052/PAPER.b6042.reach-carry-home.md'
src=open('/tmp/k/b6052/PAPER.before-b6314.md').read()
s=open(D+'/s44a.md').read()
for f in ('s44b.md','s44c.md'):
    if os.path.exists(D+'/'+f): s+='\n'+open(D+'/'+f).read()
KS=(('@@ROUGH@@','t.rough.md'),('@@WH@@','t.wh.md'),('@@EDGE@@','t.edge.md'),('@@FILM@@','t.film.md'))
for k,f in KS: s=s.replace(k,open(D+'/'+f).read().strip())
assert '@@' not in s
mark='## 10. Lists by name'; assert src.count(mark)==1
out=src.replace(mark,s.rstrip()+'\n\n'+mark).rstrip()+'\n\n'+open(D+'/added44.md').read().strip()+'\n'
open(P,'w').write(out); print(len(src.split('\n')),'->',len(out.split('\n')),'lines')
