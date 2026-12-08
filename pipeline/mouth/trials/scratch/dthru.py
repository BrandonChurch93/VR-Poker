import sys; sys.path.insert(0,'/home/user/workspace/VR-Poker/pipeline/mouth')
import numpy as np, glbio, flesh, json
# dthru.py <fitted glb> <fit json> <tier> <faces...>: for each point of the piece read as in the flesh, what its ray to the front crosses
path,fj,tier=sys.argv[1:4]
fit=json.load(open(fj)); fit={**fit,**fit.get(tier,{})}
flesh.ONE_SHEET=bool(fit.get('oneSheet')); flesh.STEEP_RAYS=bool(fit.get('steepRays')) and not __import__('os').environ.get('NOSTEEP')
g,bin_=glbio.load(path); d=glbio.read_draw(g,bin_,'head'); P0=np.asarray(d['attrs']['POSITION'],float); F=np.asarray(d['idx']).reshape(-1,3).astype(int)
names=d['names']; T=d['targets']
mi=d['mesh']['extras']['mouthInside']; n=len(P0); L=mi['loopPoints']; n_new=mi['points']-L; n_old=n-L-n_new
pz=np.load(f'built/piece.{tier}.npz'); part=np.zeros(n,int); part[n_old:n_old+n_new]=pz['part']; part[n_old+n_new:]=5
if '_PART' in d['attrs']: part[:n_old]=np.asarray(d['attrs']['_PART']).astype(int).reshape(-1)[:n_old]
soft=F[np.isin(part[F[:,0]],(0,5))]; hard=np.nonzero(np.isin(part,(1,2,3)))[0]
isloop=np.zeros(n,bool); isloop[n-L:]=True
kind=np.where((part[soft]==5).all(1) & isloop[soft].any(1),'band',np.where((part[soft]==5).any(1),'hollow','skin'))
for nm in sys.argv[4:]:
    P=P0.copy()
    for k,w in fit['faces'][nm].items():
        if k in names: P=P+w*np.asarray(T[names.index(k)],float)
    m=flesh.flesh_mask(P,soft,P[hard]); thr=hard[m]
    print(nm,'points',len(thr))
    for i in thr[:10]:
        p=P[i]; a,b,c=P[soft[:,0]],P[soft[:,1]],P[soft[:,2]]
        # ray +z
        ax,ay,bx,by,cx,cy=a[:,0],a[:,1],b[:,0],b[:,1],c[:,0],c[:,1]
        ar=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay)
        with np.errstate(all='ignore'):
            w0=((bx-p[0])*(cy-p[1])-(cx-p[0])*(by-p[1]))/ar; w1=((cx-p[0])*(ay-p[1])-(ax-p[0])*(cy-p[1]))/ar; w2=1-w0-w1
        z=w0*a[:,2]+w1*b[:,2]+w2*c[:,2]; hit=(np.abs(ar)>1e-18)&(w0>=0)&(w1>=0)&(w2>=0)&(z>p[2])
        o=np.argsort(z[hit]); print('  point',int(i),'part',int(part[i]),'piece mm',np.round(pz['v'][i-n_old],1).tolist(),'head mm',np.round(p*1000,1).tolist(),'crosses',[(kind[j],round(float((z[j]-p[2])*1000),1)) for j in np.nonzero(hit)[0][o]])
