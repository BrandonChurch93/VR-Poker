import sys; sys.path.insert(0,"/home/user/workspace/VR-Poker/pipeline/mouth"); import numpy as np, glbio, flesh
from scipy.spatial import cKDTree
flesh.ONE_SHEET=False
# bandout.py <baked glb> ... : places of the hollow's triangles hung on the lip loop that lie outside the skin
for path in sys.argv[1:]:
    g,bin_=glbio.load(path)
    d=glbio.read_draw(g,bin_,'head'); P=np.asarray(d['attrs']['POSITION'],float); F=np.asarray(d['idx']).reshape(-1,3).astype(int)
    mi=d['mesh']['extras']['mouthInside']; n=len(P); L=mi['loopPoints']; n_new=mi['points']-L; n_old=n-L-n_new
    part=np.asarray(d['attrs']['_PART']).astype(int).reshape(-1) if '_PART' in d['attrs'] else None
    skin=F[(F<n_old).all(1)]
    if part is not None: skin=skin[~np.isin(part[skin],(1,2,3,4,5)).any(1)]
    loop=np.arange(n-L,n); isloop=np.zeros(n,bool); isloop[loop]=True
    new=F[(F>=n_old).all(1)]
    band=new[isloop[new].any(1)]
    fan=np.stack([loop,np.roll(loop,-1),np.full(L,n)],1); Pm=np.concatenate([P,P[loop].mean(0)[None]])
    S=np.einsum('bk,tkc->tbc',flesh._PLACES,P[band]).reshape(-1,3)
    inn=flesh.in_head(Pm,np.concatenate([skin,fan]),S)
    dl=cKDTree(P[loop]).query(S)[0]
    out=(~inn)&(dl>0.0005)
    per=out.reshape(len(band),-1).sum(1)
    print(path.split('/')[-1],'band triangles',len(band),'with a place outside the skin',int((per>0).sum()),'places',int(out.sum()), [ (band[i].tolist(),int(per[i])) for i in np.nonzero(per>0)[0]])
