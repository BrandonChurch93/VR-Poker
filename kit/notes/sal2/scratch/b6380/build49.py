# Builds the paper with section 49 from PAPER.before-b6380.md (the paper at its section 48) and s49.md, the tables of prints/, added49.md.
D='/tmp/k/b6380'; P='/tmp/k/b6052/PAPER.b6042.reach-carry-home.md'
src=open('/tmp/k/b6052/PAPER.before-b6380.md').read(); s=open(D+'/s49.md').read()
tail=lambda f: '\n'.join(l for l in open(D+'/'+f).read().split('\n') if l.startswith('|'))
assert '@@' not in s
mark='## 10. Lists by name'; assert src.count(mark)==1
out=src.replace(mark,s.rstrip()+'\n\n'+mark).rstrip()+'\n\n'+open(D+'/added49.md').read().strip()+'\n'
open(P,'w').write(out); print(len(src.split('\n')),'->',len(out.split('\n')),'lines')
