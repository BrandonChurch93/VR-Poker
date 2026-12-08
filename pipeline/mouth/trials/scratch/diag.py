import sys, json, numpy as np
sys.path.insert(0,'pipeline/mouth'); import glbio, look as L
tier=sys.argv[1]; glb=sys.argv[2]; faces=sys.argv[3].split(',')
fit=json.load(open('pipeline/mouth/fit/sal.json'))
g,b=glbio.load(glb); draw=glbio.read_draw(g,b,'head')
part=np.round(draw['attrs']['_PART'][:,0]).astype(int); F=draw['idx'].astype(np.int64)
mi=draw['mesh']['extras']['mouthInside']; n_add=mi['points']; Lp=mi['loopPoints']
loop_rows=np.arange(len(part)-Lp,len(part)); first=len(part)-n_add
from matplotlib.path import Path
for nm in faces:
  for view in ('front','seat','left34','right34'):
    P=L.posed(draw,fit['faces'][nm]); loop=P[loop_rows]
    ids,depth,front,(sx,sy,zc,mm)=L.raster(P,F,loop.mean(0),view)
    H,W=ids.shape; poly=np.stack([sx[loop_rows],sy[loop_rows]],-1)
    ys,xs=np.mgrid[0:H,0:W]
    inside=Path(poly).contains_points(np.stack([xs.ravel()+.5,ys.ravel()+.5],-1)).reshape(H,W)
    tp=part[F].max(1); seen=np.where(ids>=0,tp[np.clip(ids,0,None)],-1)
    out=~inside&(seen>=1)&front
    tris,c=np.unique(ids[out],return_counts=True)
    print(nm,view,int(out.sum()),[(int(t),int(n),int(tp[t]),[int(v-first) if v>=first else -1 for v in F[t]],[int(part[v]) for v in F[t]]) for t,n in zip(tris,c)][:8])
