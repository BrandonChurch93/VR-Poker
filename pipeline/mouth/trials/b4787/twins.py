import sys, numpy as np
from collections import defaultdict, Counter
sys.argv=[sys.argv[0]]+sys.argv[1:]
import importlib.util, io, contextlib
src=open('/home/user/workspace/VR-Poker/pipeline/mouth/trials/b4787/pairdiff.py').read().split("a, b = head(sys.argv[1]), head(sys.argv[2])")[0]
exec(src)
a,b=head(sys.argv[1]),head(sys.argv[2])
kp=lambda d,i: tuple(np.round(d['P'][i]*1e6).astype(int))
full=lambda d,i: (tuple(np.round(d['UV'][i]*1e6).astype(int)), tuple(np.round(d['N'][i]*1e4).astype(int)), tuple(np.round(d['C'][i]*1e4).astype(int)))
ia=np.nonzero(a['part']==0)[0]; ib=np.nonzero(b['part']==0)[0]
pa=defaultdict(list); [pa[kp(a,i)].append(i) for i in ia]; pb=defaultdict(list); [pb[kp(b,i)].append(i) for i in ib]
used=np.zeros(len(a['P']),bool); used[a['F'].ravel()]=True
out=lambda P: not ((abs(P[0])<0.045) and (-0.105<P[1]<-0.015) and (P[2]>-0.060))
c=Counter(); boxes=[]
for k in pa:
    if k in pb and len(pa[k])>len(pb[k]) and out(a['P'][pa[k][0]]):
        fa=Counter(full(a,i) for i in pa[k]); fb=Counter(full(b,j) for j in pb[k]); ua=Counter(full(a,i) for i in pa[k] if used[i])
        same_set = set(fa)==set(fb); c[('the same set of (uv, normal, colour)' if same_set else 'another set', 'the unfitted twins left out are in no triangle' if set(ua)==set(fb) and sum(ua.values())==sum(fb.values()) else ('doubles folded (two unfitted points with one uv, normal and colour)' if same_set else 'other'))]+=1
        # deltas equal among folded doubles?
        boxes.append(a['P'][pa[k][0]]*1000)
print(sys.argv[1], 'places outside the mouth\'s box where the fitted holds fewer twins:', sum(c.values())); [print('   ',k,v) for k,v in c.items()]
if boxes: B=np.array(boxes); print('    box', [(round(B[:,j].min(),1), round(B[:,j].max(),1)) for j in range(3)])
# doubles folded: do their shapes' deltas agree?
bad=0;n=0
for k in pa:
    if k in pb and len(pa[k])>len(pb[k]) and out(a['P'][pa[k][0]]):
        g=defaultdict(list); [g[full(a,i)].append(i) for i in pa[k] if used[i]]
        for f,v in g.items():
            if len(v)>1:
                n+=1
                if any(np.abs(t[v[0]]-t[w]).max()>1e-7 for t in a['T'] for w in v[1:]): bad+=1
print('    groups of doubles in triangles', n, '; of them with shapes\' deltas that differ between the doubles', bad)
