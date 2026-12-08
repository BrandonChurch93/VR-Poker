import sys; sys.path.insert(0,'/home/user/workspace/VR-Poker/pipeline/mouth')
import numpy as np, glbio, json
# seethru.py <fitted glb> <fit json> <tier> <yaw degrees list> <faces...>: rays into the mouth; a ray that meets no triangle facing it is a view through the head
path,fj,tier,yaws=sys.argv[1:5]
fit=json.load(open(fj)); fit={**fit,**fit.get(tier,{})}
g,bin_=glbio.load(path); d=glbio.read_draw(g,bin_,'head'); P0=np.asarray(d['attrs']['POSITION'],float); F=np.asarray(d['idx']).reshape(-1,3).astype(int)
names=d['names']; T=d['targets']; mi=d['mesh']['extras']['mouthInside']; n=len(P0); L=mi['loopPoints']; n_new=mi['points']-L; n_old=n-L-n_new
pz=np.load(f'/home/user/workspace/VR-Poker/pipeline/mouth/built/piece.{tier}.npz'); part=np.zeros(n,int); part[n_old:n_old+n_new]=pz['part']; part[n_old+n_new:]=5
tp=part[F].max(1)
def cast(P,o,dd):
    a,b,c=P[F[:,0]],P[F[:,1]],P[F[:,2]]; e1=b-a; e2=c-a; nrm=np.cross(e1,e2)
    res=[]
    for oo in o:
        h=np.cross(dd,e2); det=(e1*h).sum(1); ok=np.abs(det)>1e-14
        with np.errstate(all='ignore'):
            f=1/det; s=oo-a; u=f*(s*h).sum(1); q=np.cross(s,e1); v=f*(q@dd); t=f*(e2*q).sum(1)
        hit=ok&(u>=0)&(v>=0)&(u+v<=1)&(t>0)
        idx=np.nonzero(hit)[0]; idx=idx[np.argsort(t[idx])]
        res.append([(int(i),bool(nrm[i]@dd<0),int(tp[i]),float(t[i])) for i in idx])
    return res
import os
PITCH=float(os.environ.get('PITCH','0'))
for nm in sys.argv[5:]:
    P=P0.copy()
    for k,w in fit['faces'][nm].items():
        if k in names: P=P+w*np.asarray(T[names.index(k)],float)
    loop=P[n-L:]; c=loop.mean(0); lo=loop.min(0); hi=loop.max(0)
    for yaw in [float(x) for x in yaws.split(',')]:
        r=np.radians(yaw); pp=np.radians(PITCH); dd=np.array([-np.sin(r)*np.cos(pp),np.sin(pp),-np.cos(r)*np.cos(pp)])
        xs=np.linspace(lo[0],hi[0],41); ys=np.linspace(lo[1],hi[1],41)
        o=np.array([[x,y,c[2]] for y in ys for x in xs])-dd*0.3
        res=cast(P,o,dd); cnt={'skin':0,'piece':0,'through':0,'culledPieceFirst':0}; thru=[]
        for oo,rr in zip(o,res):
            front=[h for h in rr if h[1]]
            if not front: 
                # ray never enters the head at all? count only if it crosses something
                if rr: cnt['through']+=1; thru.append((oo+dd*0.3,rr))
                continue
            f0=front[0]
            if f0[2]==0:
                # skin first: but is a culled triangle of the piece before a far skin?
                cnt['skin']+=1
            else: cnt['piece']+=1
        print(nm,'yaw',yaw,cnt, 'loop box mm',np.round(lo*1000,1),np.round(hi*1000,1))
        from collections import Counter
        cc=Counter(); 
        for oo,rr in thru: cc[tuple(sorted(set((h[2],h[1]) for h in rr)))]+=1
        print('   through rays cross (part, facing):',dict(cc))
        if thru:
            pts=np.array([t[0] for t in thru]); print('   through box mm x',np.round(pts[:,0].min()*1000,1),np.round(pts[:,0].max()*1000,1),'y',np.round(pts[:,1].min()*1000,1),np.round(pts[:,1].max()*1000,1))
            print('   one:',[(h[0],h[1],h[2],round(h[3]*1000-300,1)) for h in thru[len(thru)//2][1]][:8])
