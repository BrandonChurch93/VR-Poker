import sys; sys.path.insert(0,'.')
import numpy as np, glbio
# shellcut.py <baked probe glb> [rows...]: where the probe's shell stands on the hollow's inner side of a wall triangle, exactly:
# every shell edge is cut against every wall triangle, and every shell corner whose foot lies in a wall triangle is read
g,b=glbio.load(sys.argv[1]); d=glbio.read_draw(g,b,'head'); P=d['attrs']['POSITION'].astype(np.float64); F=d['idx'].astype(np.int64).reshape(-1,3)
part=np.round(d['attrs']['_PART'][:,0]).astype(int); mi=d['mesh']['extras']['mouthInside']; Lp=mi['loopPoints']; n=len(P); is_loop=np.zeros(n,bool); is_loop[n-Lp:]=True
hp=(part==5)|is_loop; tw=np.nonzero(hp[F].all(1)&(part[F]==5).any(1))[0]
s=glbio.read_draw(g,b,'mouth_probe'); Q=s['attrs']['POSITION'].astype(np.float64); G=s['idx'].astype(np.int64).reshape(-1,3)
print('wall triangles',len(tw),'shell triangles',len(G),'shell points',len(Q))
E_=np.concatenate([G[:,[0,1]],G[:,[1,2]],G[:,[2,0]]]); E_=np.unique(np.sort(E_,1),axis=0); o=Q[E_[:,0]]; dd=Q[E_[:,1]]-o
tot={}
for t in tw:
    a,bb,c=P[F[t]]; e1=bb-a; e2=c-a; nn=np.cross(e1,e2); nn/=np.linalg.norm(nn)
    h=np.cross(dd,e2); det=h@e1
    with np.errstate(all='ignore'):
        f=1/det; sv=o-a; u=f*(sv*h).sum(1); q=np.cross(sv,e1); v=f*(dd*q).sum(1); tt=f*(q@e2)
    ok=(np.abs(det)>1e-18)&(u>1e-6)&(v>1e-6)&(u+v<1-1e-6)&(tt>1e-6)&(tt<1-1e-6)
    if ok.any():
        # how far the crossing edges' ends stand on the inner side (the side the wall's front faces)
        k=np.nonzero(ok)[0]; ends=np.concatenate([Q[E_[k,0]],Q[E_[k,1]]]); sd=(ends-a)@nn
        tot[int(t)]=(int(ok.sum()),float(sd.max())*1000)
print('wall rows crossed by a shell edge:',len(tot))
for t,(k,m) in sorted(tot.items(),key=lambda x:-x[1][1]): print('  row',t,F[t].tolist(),'shell edges through it',k,'farthest end on the inner side mm',round(m,4))
