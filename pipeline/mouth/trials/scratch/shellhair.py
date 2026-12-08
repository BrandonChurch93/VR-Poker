import sys; sys.path.insert(0,'.')
import numpy as np, glbio, bake
# shellhair.py <baked probe glb>: places of the probe's shell on the hollow's inner side by any amount (the bake keeps up to 0.05 mm)
g,b=glbio.load(sys.argv[1]); d=glbio.read_draw(g,b,'head')
P=d['attrs']['POSITION'].astype(np.float64); F=d['idx'].astype(np.int64).reshape(-1,3)
part=np.round(d['attrs']['_PART'][:,0]).astype(int)
mi=d['mesh']['extras']['mouthInside']; Lp=mi['loopPoints']; is_loop=np.zeros(len(P),bool); is_loop[len(P)-Lp:]=True
hp=(part==5)|is_loop; Fw=F[hp[F].all(1)&(part[F]==5).any(1)]
pm=next(m for m in g['meshes'] if m['name']=='mouth_probe')['primitives'][0]
S=glbio.acc(g,b,pm['attributes']['POSITION']).astype(np.float64); Fs=glbio.acc(g,b,pm['indices']).astype(np.int64).reshape(-1,3)
n=6; bary=np.array([[i,j,n-i-j] for i in range(n+1) for j in range(n+1-i)],float)/n
pl=np.einsum('bk,tkc->tbc',bary,S[Fs]); sd=bake.inner_side(pl.reshape(-1,3),P,Fw).reshape(len(Fs),-1)
m=sd.max(1); print('shell small triangles',len(Fs),'| with a place on the inner side by over 0.001 mm:',int((m>1e-6).sum()),'| over 0.01:',int((m>1e-5).sum()),'| deepest mm',round(float(m.max()*1000),4))
idx=np.nonzero(m>1e-6)[0]; c=S[Fs[idx]].mean(1)*1000
if len(idx):
    print('their box mm',np.round(c.min(0),1),np.round(c.max(0),1))
    # fit a line
    u,s,vt=np.linalg.svd(c-c.mean(0)); print('along',np.round(vt[0],3),'spread mm',np.round(s/np.sqrt(len(c)),2))
    for i in idx[np.argsort(-m[idx])][:10]: print('  ',int(i),round(float(m[i]*1000),4),'mm at',np.round(S[Fs[i]].mean(0)*1000,1))
