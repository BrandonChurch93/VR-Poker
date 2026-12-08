import sys; sys.path.insert(0,'.')
import numpy as np, glbio
# thin.py <baked glb> [mm]: wall triangles (hollow, band) and all piece triangles whose least height is under <mm>
g,b=glbio.load(sys.argv[1]); d=glbio.read_draw(g,b,'head'); lim=float(sys.argv[2]) if len(sys.argv)>2 else 0.3
P=d['attrs']['POSITION'].astype(np.float64)*1000; F=d['idx'].astype(np.int64).reshape(-1,3); part=np.round(d['attrs']['_PART'][:,0]).astype(int)
mi=d['mesh']['extras']['mouthInside']; Lp=mi['loopPoints']; n=len(part); 
A,B,C=P[F[:,0]],P[F[:,1]],P[F[:,2]]; ar=np.linalg.norm(np.cross(B-A,C-A),axis=1)/2
L=np.stack([np.linalg.norm(B-A,axis=1),np.linalg.norm(C-B,axis=1),np.linalg.norm(A-C,axis=1)],1); h=2*ar/np.maximum(L.max(1),1e-12)
pm=part[F]
for t in np.nonzero((h<lim)&(L.max(1)>3)&((pm>0).any(1)))[0]:
    print('row',t,'points',F[t].tolist(),'parts',pm[t].tolist(),'sides mm',L[t].round(2).tolist(),'least height mm',round(float(h[t]),4),'at',P[F[t]].mean(0).round(1).tolist())
print('piece triangles',int((pm>0).any(1).sum()),'head rows',len(F))
