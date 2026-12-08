import sys; sys.path.insert(0,'.')
import numpy as np, glbio, json
# turned.py <fitted glb> <fit json> <tier>: wall triangles (hollow, band) whose normal in a fit face stands over 90 degrees from its rest normal
path,fj,tier=sys.argv[1:4]
fit=json.load(open(fj)); fit={**fit,**fit.get(tier,{})}
g,b=glbio.load(path); d=glbio.read_draw(g,b,'head'); P0=np.asarray(d['attrs']['POSITION'],float); F=np.asarray(d['idx']).reshape(-1,3).astype(int)
names=d['names']; T=d['targets']; mi=d['mesh']['extras']['mouthInside']; n=len(P0); L=mi['loopPoints']; n_new=mi['points']-L; n_old=n-L-n_new
pz=np.load(f'built/piece.{tier}.npz'); part=np.zeros(n,int); part[n_old:n_old+n_new]=pz['part']; part[n_old+n_new:]=5
is_loop=np.zeros(n,bool); is_loop[n-L:]=True
tw=np.nonzero((part[F]==5).all(1))[0]
def nr(P): 
    v=np.cross(P[F[tw,1]]-P[F[tw,0]],P[F[tw,2]]-P[F[tw,0]]); a=np.linalg.norm(v,axis=1); return v/np.maximum(a,1e-18)[:,None], a/2
n0,a0=nr(P0); print('wall triangles',len(tw),'of them on the loop',int(is_loop[F[tw]].any(1).sum()))
allr=set()
for nm,mix in fit['faces'].items():
    P=P0.copy()
    for k,w in mix.items():
        if k in names: P=P+w*np.asarray(T[names.index(k)],float)
    n1,a1=nr(P); c=(n0*n1).sum(1); bad=np.nonzero(c<0)[0]
    print(nm,'turned over 90 degrees:',len(bad),[(int(tw[i]),F[tw[i]].tolist(),'loop' if is_loop[F[tw[i]]].any() else 'hollow',round(float(np.degrees(np.arccos(np.clip(c[i],-1,1)))),0),'area mm2',round(float(a1[i]*1e6),1)) for i in bad[:8]])
    allr|={int(tw[i]) for i in bad}
print('rows in any face',sorted(allr))
