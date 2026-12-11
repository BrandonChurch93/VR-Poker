# Builds the paper with section 50 from PAPER.before-b6408.md (the paper at its section 49) and s50.md, the tables of prints/, added50.md.
D='/tmp/k/b6408'; P='/tmp/k/b6052/PAPER.b6042.reach-carry-home.md'
src=open('/tmp/k/b6052/PAPER.before-b6408.md').read(); s=open(D+'/s50.md').read()
tail=lambda f: '\n'.join(l for l in open(D+'/'+f).read().split('\n') if l.startswith('|'))
assert '@@' not in s
mark='## 10. Lists by name'; assert src.count(mark)==1
out=src.replace(mark,s.rstrip()+'\n\n'+mark).rstrip()+'\n\n'+open(D+'/added50.md').read().strip()+'\n'
open(P,'w').write(out); print(len(src.split('\n')),'->',len(out.split('\n')),'lines')
