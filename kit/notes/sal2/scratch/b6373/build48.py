# Builds the paper with section 48 from PAPER.before-b6373.md (the paper at its section 47) and s48.md, the tables of prints/, added48.md.
D='/tmp/k/b6373'; P='/tmp/k/b6052/PAPER.b6042.reach-carry-home.md'
src=open('/tmp/k/b6052/PAPER.before-b6373.md').read(); s=open(D+'/s48.md').read()
tail=lambda f: '\n'.join(l for l in open(D+'/'+f).read().split('\n') if l.startswith('|'))
assert '@@' not in s
mark='## 10. Lists by name'; assert src.count(mark)==1
out=src.replace(mark,s.rstrip()+'\n\n'+mark).rstrip()+'\n\n'+open(D+'/added48.md').read().strip()+'\n'
open(P,'w').write(out); print(len(src.split('\n')),'->',len(out.split('\n')),'lines')
