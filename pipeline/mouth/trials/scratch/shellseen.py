import sys, json, numpy as np
sys.path.insert(0,'.')
import glbio, look as L
glb=sys.argv[1]; views=sys.argv[2:] or ['front']
g,b=glbio.load(glb); d=glbio.read_draw(g,b,'head')
P=d['attrs']['POSITION'].astype(np.float64); F=d['idx'].astype(np.int64).reshape(-1,3)
part=np.round(d['attrs']['_PART'][:,0]).astype(int)
mi=d['mesh']['extras']['mouthInside']; Lp=mi['loopPoints']; loop=np.arange(len(P)-Lp,len(P))
pm=next(m for m in g['meshes'] if m['name']=='mouth_probe')['primitives'][0]
S=glbio.acc(g,b,pm['attributes']['POSITION']).astype(np.float64); Fs=glbio.acc(g,b,pm['indices']).astype(np.int64).reshape(-1,3)
near=np.linalg.norm(P-P[loop].mean(0),axis=1)<0.075
Fh=F[near[F].any(1)]
allP=np.concatenate([P,S]); nH=len(Fh)
# the shell both ways round (it is double sided), the head as wound
allF=np.concatenate([Fh, Fs+len(P), Fs[:,::-1]+len(P)])
for v in views:
    ids,depth,front,(sx,sy,zc,mm)=L.raster(allP,allF,P[loop].mean(0),v)
    sh=ids>=nH
    print(v,'px a mm',round(mm,2),'shell px seen',int(sh.sum()))
    if sh.any():
        t=(ids[sh]-nH)%len(Fs); u,c=np.unique(t,return_counts=True)
        for ti,ci in zip(u,c):
            q=S[Fs[ti]]*1000
            e=[np.linalg.norm(q[i]-q[(i+1)%3]) for i in range(3)]
            area=np.linalg.norm(np.cross(q[1]-q[0],q[2]-q[0]))/2
            print('  shell tri',int(ti),'px',int(ci),'at mm',np.round(q.mean(0),1),'edges',np.round(e,1),'area',round(area,2),'height',round(2*area/max(e),2))
