import sys, json, numpy as np
sys.path.insert(0,'.')
import glbio, flesh
from scipy.spatial import cKDTree
glb, fj = sys.argv[1], sys.argv[2]
fit=json.load(open(fj)); g,b=glbio.load(glb); d=glbio.read_draw(g,b,'head')
part=np.round(d['attrs']['_PART'][:,0]).astype(int); F=d['idx'].astype(np.int64).reshape(-1,3)
mi=d['mesh']['extras']['mouthInside']; L=mi['loopPoints']; n=len(part)
loop=np.arange(n-L,n)
skin=F[(part[F]==0).all(1)]
fan=np.stack([loop,np.roll(loop,-1),np.full(L,n)],1); skin2=np.concatenate([skin,fan])
for nm in sys.argv[3:]:
    P=d['attrs']['POSITION'].astype(np.float64).copy()
    for k,w in (fit['faces'].get(nm,{})).items():
        if k in d['names']: P+=w*d['targets'][d['names'].index(k)]
    Pm=np.concatenate([P,P[loop].mean(0)[None]])
    for prt in (1,2,3,4):
        ids=np.nonzero(part==prt)[0]
        out=~flesh.in_head(Pm,skin2,P[ids])
        s=f'{nm} part {prt}: {len(ids)} points, outside the head {int(out.sum())}'
        if out.any():
            q=P[ids[out]]*1000; s+=f' box x {q[:,0].min():.1f}..{q[:,0].max():.1f} y {q[:,1].min():.1f}..{q[:,1].max():.1f} z {q[:,2].min():.1f}..{q[:,2].max():.1f}'
        print(s)
    # nearest skin distance of the lower gum's points and whether nearer than 1 mm
    ids=np.nonzero(part==4)[0]
    bary=np.array([[i,j,6-i-j] for i in range(7) for j in range(7-i)],float)/6
    Fs=skin[np.linalg.norm(P[skin].mean(1)-P[loop].mean(0),axis=1)<0.09]
    tree=cKDTree(np.einsum('bk,tkc->tbc',bary,P[Fs]).reshape(-1,3))
    tri=F[(part[F]==4).all(1)]
    pl=np.einsum('bk,tkc->tbc',bary,P[tri]).reshape(-1,3)
    dd=tree.query(pl)[0]*1000
    print(nm,'gum places nearer the skin than 1.0 mm:',int((dd<1.0).sum()),'of',len(dd),'least',round(float(dd.min()),2),'y of those',np.round(pl[dd<1.0][:,1]*1000,1).min() if (dd<1).any() else None, np.round(pl[dd<1.0][:,1]*1000,1).max() if (dd<1).any() else None)
    print(nm,'lower gum y range mm',round(float(P[ids,1].min()*1000),1),round(float(P[ids,1].max()*1000),1),'loop y',round(float(P[loop,1].min()*1000),1),round(float(P[loop,1].max()*1000),1))
