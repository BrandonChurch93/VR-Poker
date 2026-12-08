import sys; sys.path.insert(0,'.')
import numpy as np, glbio, json
from collections import Counter
# crack.py <fitted glb> <tier>: edges of the hollow (part 5, the band with it) and of skin+hollow that belong to one triangle only,
# and points of the piece lying on another triangle's edge without being one of its ends (a T-joint: a hairline may open there)
path,tier=sys.argv[1:3]
g,b=glbio.load(path); d=glbio.read_draw(g,b,'head'); P=np.asarray(d['attrs']['POSITION'],float); F=np.asarray(d['idx']).reshape(-1,3).astype(int)
mi=d['mesh']['extras']['mouthInside']; n=len(P); L=mi['loopPoints']; n_new=mi['points']-L; n_old=n-L-n_new
pz=np.load(f'built/piece.{tier}.npz'); part=np.zeros(n,int); part[n_old:n_old+n_new]=pz['part']; part[n_old+n_new:]=5
# weld by position
key={}; w=np.zeros(n,int)
for i,p in enumerate(np.round(P,6)): w[i]=key.setdefault(tuple(p),i)
Fw=w[F]
soft=np.isin(part[F[:,0]],(0,5)) & np.isin(part[F[:,1]],(0,5)) & np.isin(part[F[:,2]],(0,5))
hol=(part[F]==5).any(1)
ec=Counter()
for t in Fw[soft]:
    for a,c in ((t[0],t[1]),(t[1],t[2]),(t[2],t[0])): ec[(min(a,c),max(a,c))]+=1
open_e=[e for e,c in ec.items() if c==1 and (part[e[0]]==5 or part[e[1]]==5)]
print('triangles with a hollow point',int(hol.sum()),'| edges of skin+hollow on one triangle only that touch the hollow',len(open_e))
for e in open_e[:40]:
    print('  ',e,'parts',part[e[0]],part[e[1]],'len mm',round(float(np.linalg.norm(P[e[0]]-P[e[1]])*1000),1),'at mm',np.round(P[e[0]]*1000,1),np.round(P[e[1]]*1000,1))
