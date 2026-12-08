import sys; sys.path.insert(0,'.')
import numpy as np, glbio
# backwall.py <baked glb>: wall triangles (hollow and band) whose BACK is seen from places in the lips' opening with
# nothing of the piece or the skin facing the eye in front: the game does not draw a back, so the eye sees past the wall there
g,b=glbio.load(sys.argv[1]); d=glbio.read_draw(g,b,'head')
P=d['attrs']['POSITION'].astype(np.float64); F=d['idx'].astype(np.int64).reshape(-1,3)
part=np.round(d['attrs']['_PART'][:,0]).astype(int)
mat=g['materials'][d['prim']['material']]; print('head material doubleSided:',mat.get('doubleSided',False))
mi=d['mesh']['extras']['mouthInside']; Lp=mi['loopPoints']; n=len(P); is_loop=np.zeros(n,bool); is_loop[n-Lp:]=True; loop=np.arange(n-Lp,n)
hp=(part==5)|is_loop; tw=np.nonzero(hp[F].all(1)&(part[F]==5).any(1))[0]
c=P[loop].mean(0); near=np.nonzero(np.linalg.norm(P[F].mean(1)-c,axis=1)<0.11)[0]; Fn=F[near]
A,B,C=P[Fn[:,0]],P[Fn[:,1]],P[Fn[:,2]]; e1=B-A; e2=C-A; nn=np.cross(e1,e2)
# origins: places on the fan over the loop, pulled 1 mm to the front of it is not known; take the fan itself and its inner 80 percent
org=[]
for i in range(Lp):
    a,bb=P[loop[i]],P[loop[(i+1)%Lp]]
    for u,v in ((0.15,0.15),(0.4,0.1),(0.1,0.4),(0.3,0.3),(0.45,0.45),(0.2,0.6),(0.6,0.2)):
        org.append(c+(a-c)*u*1.6+(bb-c)*v*1.6 if u+v<0.62 else c+(a-c)*u+(bb-c)*v)
org=np.array(org); print('eyes in the opening',len(org),'| wall triangles',len(tw),'| triangles near',len(near))
nb=5; bary=np.array([[i,j,nb-i-j] for i in range(nb+1) for j in range(nb+1-i)],float)/nb; bary=bary*0.96+0.04/3
res={}
for t in tw:
    pl=bary@P[F[t]]; nt=np.cross(P[F[t,1]]-P[F[t,0]],P[F[t,2]]-P[F[t,0]])
    D=pl[None]-org[:,None]                       # eye, place
    back=(D@nt)>0
    if not back.any(): continue
    oi,pi=np.nonzero(back); o=org[oi]; dd=D[oi,pi]
    seen=np.zeros(len(oi),bool)
    for s in range(0,len(oi),400):
        oo=o[s:s+400,None]; dv=dd[s:s+400,None]
        h=np.cross(dv,e2[None]); det=(e1[None]*h).sum(2)
        with np.errstate(all='ignore'):
            f=1/det; sv=oo-A[None]; u=f*(sv*h).sum(2); q=np.cross(sv,e1[None]); v=f*(q*dv).sum(2); tt=f*(e2[None]*q).sum(2)
        hit=(np.abs(det)>1e-16)&(u>=0)&(v>=0)&(u+v<=1)&(tt>1e-4)&(tt<0.999)&((dv*nn[None]).sum(2)<0)   # a triangle facing the eye before the place
        seen[s:s+400]=~hit.any(1)
    if seen.any(): res[int(t)]=(int(seen.sum()),len(oi),int(back.sum()))
print('wall triangles whose back is seen with nothing facing the eye in front:',len(res))
for t,(s,k,bk) in sorted(res.items(),key=lambda x:-x[1][0])[:25]:
    e=[round(float(np.linalg.norm(P[F[t,i]]-P[F[t,(i+1)%3]])*1000),1) for i in range(3)]
    print('  row',t,'points',F[t].tolist(),'loop' if is_loop[F[t]].any() else 'hollow','sides mm',e,'| eye-place pairs with the back bare',s,'of',len(org)*len(bary),'| at mm',np.round(P[F[t]].mean(0)*1000,1))
