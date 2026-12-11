# Builds the paper with sections 51 and 52 from the paper at its section 50 and s51.md, x51.md, s52.md, added51.md. Arguments: stamp, then B5's words, then six cells.
import sys
D='/dev/shm/b6429/p'; stamp=sys.argv[1]; b5=sys.argv[2]; cells=sys.argv[3:9]
src=open('/tmp/k/b6052/PAPER.b6042.reach-carry-home.md').read(); assert '## 51.' not in src
x=open(D+'/x51.md').read()
for k,v in zip(['G0','G1','H0','H1','L0','L1'],cells): x=x.replace('@@'+k+'@@',v)
s=open(D+'/s51.md').read().replace('@@X@@',x.strip()).replace('@@B5@@',b5).replace('@@STAMP@@',stamp)
t=open(D+'/s52.md').read().replace('@@STAMP@@',stamp)
ad=open(D+'/added51.md').read().replace('@@B5@@',b5)
assert '@@' not in s+t+ad
mark='## 10. Lists by name'; assert src.count(mark)==1
out=src.replace(mark,s.rstrip()+'\n\n'+t.rstrip()+'\n\n'+mark).rstrip()+'\n\n'+ad.strip()+'\n'
open(D+'/PAPER.b6042.reach-carry-home.md','w').write(out); print(len(src.split('\n')),'->',len(out.split('\n')),'lines')
