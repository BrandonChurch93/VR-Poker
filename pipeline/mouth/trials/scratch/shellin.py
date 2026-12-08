import sys, numpy as np
sys.path.insert(0,'.')
import glbio
from scipy.spatial import cKDTree
g,b=glbio.load(sys.argv[1]); d=glbio.read_draw(g,b,'head')
P=d['attrs']['POSITION'].astype(np.float64); F=d['idx'].astype(np.int64).reshape(-1,3)
part=np.round(d['attrs']['_PART'][:,0]).astype(int)
mi=d['mesh']['extras']['mouthInside']; Lp=mi['loopPoints']; is_loop=np.zeros(len(P),bool); is_loop[len(P)-Lp:]=True
hp=(part==5)|is_loop; Fh=F[hp[F].all(1)&(part[F]==5).any(1)]
pm=next(m for m in g['meshes'] if m['name']=='mouth_probe')['primitives'][0]
S=glbio.acc(g,b,pm['attributes']['POSITION']).astype(np.float64); Fs=glbio.acc(g,b,pm['indices']).astype(np.int64).reshape(-1,3)
n=13; bary=np.array([[i,j,n-i-j] for i in range(n+1) for j in range(n+1-i)],float)/n
hpl=np.einsum('bk,tkc->tbc',bary,P[Fh]); nh=np.cross(P[Fh[:,1]]-P[Fh[:,0]],P[Fh[:,2]]-P[Fh[:,0]]); nh/=np.linalg.norm(nh,axis=1,keepdims=True)
tree=cKDTree(hpl.reshape(-1,3)); own=np.repeat(np.arange(len(Fh)),len(bary))
mid=P[part==5].mean(0); print('hollow normals looking at the middle (share):',round(float((np.einsum('ij,ij->i',nh,mid-P[Fh].mean(1))>0).mean()),3))
spl=np.einsum('bk,tkc->tbc',bary,S[Fs]).reshape(-1,3); st=np.repeat(np.arange(len(Fs)),len(bary))
dd,ii=tree.query(spl); sd=np.einsum('ij,ij->i',spl-hpl.reshape(-1,3)[ii],nh[own[ii]])
ins=sd>0.00005
print('shell places',len(spl),'inside the hollow (over 0.05 mm on its inner side):',int(ins.sum()),'deepest mm',round(float(sd.max()*1000),2))
for t in np.unique(st[ins]):
    m=ins&(st==t); print(' shell tri',int(t),'points',Fs[t],'places in',int(m.sum()),'deepest',round(float(sd[m].max()*1000),2),'at mm',np.round(spl[m][np.argmax(sd[m])]*1000,1))
