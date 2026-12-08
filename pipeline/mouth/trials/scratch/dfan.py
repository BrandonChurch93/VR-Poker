import sys; sys.path.insert(0,'/home/user/workspace/VR-Poker/pipeline/mouth')
import numpy as np, glbio, flesh, json
# dfan.py <fitted glb> <fit json> <tier> <faces...>: of the piece's points the plain ray reads as in the flesh, how many leave through the opening
# (the ray to the front crosses the fan spanned over the lip loop an odd number of times) and so stand inside the mouth behind a lip that is one sheet thick
path,fj,tier=sys.argv[1:4]
fit=json.load(open(fj)); fit={**fit,**fit.get(tier,{})}
g,bin_=glbio.load(path); d=glbio.read_draw(g,bin_,'head'); P0=np.asarray(d['attrs']['POSITION'],float); F=np.asarray(d['idx']).reshape(-1,3).astype(int)
names=d['names']; T=d['targets']; mi=d['mesh']['extras']['mouthInside']; n=len(P0); L=mi['loopPoints']; n_new=mi['points']-L; n_old=n-L-n_new
pz=np.load(f'built/piece.{tier}.npz'); part=np.zeros(n,int); part[n_old:n_old+n_new]=pz['part']; part[n_old+n_new:]=5
soft=F[np.isin(part[F[:,0]],(0,5))]; hard=np.nonzero(np.isin(part,(1,2,3)))[0]; loop=np.arange(n-L,n)
fan=np.stack([loop,np.roll(loop,-1),np.full(L,n)],1)
for nm in sys.argv[4:]:
    P=P0.copy()
    for k,w in fit['faces'][nm].items():
        if k in names: P=P+w*np.asarray(T[names.index(k)],float)
    flesh.STEEP_RAYS=False; m=flesh.flesh_mask(P,soft,P[hard]); thr=hard[m]
    Pm=np.concatenate([P,P[loop].mean(0)[None]])
    thru=flesh.odd_along(Pm,fan,P[thr],(0,0,1)) if len(thr) else np.zeros(0,bool)
    flesh.STEEP_RAYS=True; steep=int(flesh.flesh_mask(P,soft,P[hard]).sum())
    print(nm,'plain rays',len(thr),'| of them leaving through the opening',int(thru.sum()),'| not',[int(x) for x in thr[~thru]],'| steep rays',steep)
