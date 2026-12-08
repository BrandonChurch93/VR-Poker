import sys, json, numpy as np
sys.path.insert(0,'pipeline/mouth'); import glbio, look as L
from matplotlib.path import Path
from scipy.spatial import cKDTree
g,b=glbio.load('public/assets/men/sal-head.film.glb'); d=glbio.read_draw(g,b,'head')
P=d['attrs']['POSITION'].astype(float); F=d['idx'].astype(np.int64)
part=np.round(d['attrs']['_PART'][:,0]).astype(int)
mi=d['mesh']['extras']['mouthInside']; n_loop=mi['loopPoints']
loop=np.arange(len(P)-n_loop,len(P)); is_loop=np.zeros(len(P),bool); is_loop[loop]=True
tri_part=part[F].max(1)
by_loop=cKDTree(P[loop]).query(P)[0]<0.012
rim=(tri_part==5)&by_loop[F].any(1)
print('rim tris',rim.sum())
for view in ("front","seat","left34","right34"):
    _,_,_,(sx,sy,zc,mm)=L.raster(P,F[:0],P[loop].mean(0),view)
    path=Path(np.stack([sx[loop],sy[loop]],-1))
    pin=path.contains_points(np.stack([sx,sy],-1))
    cand=rim&(~pin[F]).any(1)
    cx,cy=sx[F[cand]],sy[F[cand]]
    x0,x1,y0,y1=cx.min()-1,cx.max()+1,cy.min()-1,cy.max()+1
    fx,fy=sx[F],sy[F]
    sel=(fx.max(1)>=x0)&(fx.min(1)<=x1)&(fy.max(1)>=y0)&(fy.min(1)<=y1)
    Fs=F[sel]; tp=tri_part[sel]
    ids,depth,front,_=L.raster(P,Fs,P[loop].mean(0),view)
    ids2,depth2,front2,_=L.raster(P,F,P[loop].mean(0),view)
    seenA=np.where(ids>=0,tp[np.clip(ids,0,None)],-1); seenB=np.where(ids2>=0,tri_part[np.clip(ids2,0,None)],-1)
    H,W=ids.shape; ys,xs=np.mgrid[0:H,0:W]
    inside=path.contains_points(np.stack([xs.ravel()+.5,ys.ravel()+.5],-1)).reshape(H,W)
    print(view,'cand',cand.sum(),'sel',sel.sum(),'box',[round(float(v)) for v in (x0,x1,y0,y1)],'A',int((~inside&(seenA==5)&front).sum()),'B',int((~inside&(seenB==5)&front2).sum()),'B any piece',int((~inside&(seenB>=1)&front2).sum()))
    dif=(~inside&(seenA==5)&front)&~(~inside&(seenB==5)&front2)
    yy,xx=np.nonzero(dif); k=len(yy)//2
    y,x=yy[k],xx[k]; tB=ids2[y,x]; tA=ids[y,x]
    print(' at',x,y,'A tri',F[sel][tA],'depth',depth[y,x],'B tri',F[tB],'part',tri_part[tB],'depth',depth2[y,x],'front2',front2[y,x], 'B tri in sel', bool(sel[tB]), 'bbox', fx[tB].min(),fx[tB].max(),fy[tB].min(),fy[tB].max())
    break
