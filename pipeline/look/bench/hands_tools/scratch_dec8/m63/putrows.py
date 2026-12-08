import sys,re
src, rowsfile = sys.argv[1], sys.argv[2]
rows=[l for l in open(rowsfile).read().split('\n') if l.strip().startswith('{ p:')]
assert len(rows)==5
s=open(src).read()
a=s.index('export const FAN_HOLD_WIDE:'); b=s.index('  right: [', a)
blk=s[a:b]; lines=blk.split('\n'); k=0
for i,l in enumerate(lines):
    if l.strip().startswith('{ p:'):
        lines[i]=rows[k]; k+=1
assert k==5
open(src,'w').write(s[:a]+'\n'.join(lines)+s[b:])
