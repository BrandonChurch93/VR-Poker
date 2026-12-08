import sys, numpy as np
sys.path.insert(0,'.')
import glbio, bake
g,b=glbio.load(sys.argv[1]); d=glbio.read_draw(g,b,'head')
P=d['attrs']['POSITION'].astype(np.float64); F=d['idx'].astype(np.int64).reshape(-1,3)
part=np.round(d['attrs']['_PART'][:,0]).astype(int)
mi=d['mesh']['extras']['mouthInside']; Lp=mi['loopPoints']; loop=np.arange(len(P)-Lp,len(P))
pm=next(m for m in g['meshes'] if m['name']=='mouth_probe')['primitives'][0]
S=glbio.acc(g,b,pm['attributes']['POSITION']).astype(np.float64); Fs=glbio.acc(g,b,pm['indices']).astype(np.int64).reshape(-1,3)
skin=F[(part[F]==0).all(1)]; skin=skin[np.linalg.norm(P[skin].mean(1)-P[loop].mean(0),axis=1)<0.09]
b3=np.array([[i,j,4-i-j] for i in range(5) for j in range(5-i)],float)/4
pl=np.einsum('bk,tkc->tbc',b3,S[Fs]).reshape(-1,3)
sd=bake.inner_side(pl,P,skin)            # positive: on the side the skin's normals look to, which is outside the head
out=sd>0
print('shell places',len(pl),'outside the skin:',int(out.sum()),'farthest out mm',round(float(sd.max()*1000),2),'nearest under the skin mm',round(float(-sd[~out].max()*1000),3) if (~out).any() else None)
if out.any():
    q=pl[out]*1000; print(' box mm x',q[:,0].min().round(1),q[:,0].max().round(1),'y',q[:,1].min().round(1),q[:,1].max().round(1),'z',q[:,2].min().round(1),q[:,2].max().round(1))
from scipy.spatial import cKDTree
b9=np.array([[i,j,12-i-j] for i in range(13) for j in range(13-i)],float)/12
tree=cKDTree(np.einsum('bk,tkc->tbc',b9,P[skin]).reshape(-1,3)); dn=tree.query(pl)[0]
nearm=dn<0.004
o2=out&nearm
print('shell places within 4 mm of the skin:',int(nearm.sum()),'of them on the skin\'s outer side:',int(o2.sum()))
if o2.any():
    q=pl[o2]*1000; print(' box mm x',q[:,0].min().round(1),q[:,0].max().round(1),'y',q[:,1].min().round(1),q[:,1].max().round(1),'z',q[:,2].min().round(1),q[:,2].max().round(1),'farthest out mm',round(float(sd[o2].max()*1000),2))
    t=np.unique(np.repeat(np.arange(len(Fs)),len(b3))[o2]); print(' small triangles',len(t))
    for x in q[np.argsort(-sd[o2])[:8]]: print('  ',np.round(x,1))
