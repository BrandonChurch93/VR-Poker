import sys, numpy as np
sys.path.insert(0,'.')
import glbio, bake
g,b=glbio.load(sys.argv[1]); d=glbio.read_draw(g,b,'head'); near=float(sys.argv[2]) if len(sys.argv)>2 else 3.0
P=d['attrs']['POSITION'].astype(np.float64); F=d['idx'].astype(np.int64).reshape(-1,3); part=np.round(d['attrs']['_PART'][:,0]).astype(int)
skin=F[(part[F]==0).all(1)]
mi=d['mesh']['extras']['mouthInside']; Lp=mi['loopPoints']; loop=np.zeros(len(P),bool); loop[len(P)-Lp:]=True
pt=part[F].max(1); T=F[pt>0]; tp=pt[pt>0]; lp=loop[T].any(1)
n=24; bary=np.array([[i,j,n-i-j] for i in range(n+1) for j in range(n+1-i)],float)/n
inner=(bary>0.04).all(1)   # places away from the triangle's own corners and edges (a loop corner IS a skin point)
for nm,sel in (('band (touches the lip loop)',lp),('rest of the piece',~lp)):
    pl=np.einsum('bk,tkc->tbc',bary[inner],P[T[sel]]); sd,dist=bake.inner_side(pl.reshape(-1,3),P,skin,nb=8,with_dist=True)
    out=((sd>0)&(dist<near*0.001)).reshape(sel.sum(),-1); dm=np.where(out,dist.reshape(out.shape),0).max(1)*1000
    print(nm,'triangles',int(sel.sum()),'with a place on the skin\'s outer side within',near,'mm:',int(out.any(1).sum()))
    ii=np.nonzero(sel)[0]
    for k in np.argsort(-dm)[:int(min(out.any(1).sum(),12))]:
        q=pl[k][out[k]]*1000; print('   part',tp[ii[k]],'places',int(out[k].sum()),'of',int(inner.sum()),'farthest out mm',round(dm[k],2),'about',np.round(q.mean(0),1).tolist(),'corners',np.round(P[T[ii[k]]]*1000,1).tolist())
