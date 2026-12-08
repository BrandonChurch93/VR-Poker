import sys; sys.path.insert(0,'/home/user/workspace/VR-Poker/pipeline/mouth')
import numpy as np, glbio, json
# neckroom.py <fitted glb> <fit json> <tier> <face>: hollow and tongue triangles any of whose inner sample points stands behind the neck's front
path,fj,tier,face=sys.argv[1:5]
fit=json.load(open(fj)); fit={**fit,**fit.get(tier,{})}; neck=fit['neck']
g,b=glbio.load(path); d=glbio.read_draw(g,b,'head'); P0=np.asarray(d['attrs']['POSITION'],float); F=np.asarray(d['idx']).reshape(-1,3).astype(int)
names=d['names']; T=d['targets']; mi=d['mesh']['extras']['mouthInside']; n=len(P0); L=mi['loopPoints']; n_new=mi['points']-L; n_old=n-L-n_new
pz=np.load(f'built/piece.{tier}.npz'); part=np.zeros(n,int); part[n_old:n_old+n_new]=pz['part']; part[n_old+n_new:]=5
P=P0.copy()
for k,w in fit['faces'][face].items():
    if k in names: P=P+w*np.asarray(T[names.index(k)],float)
rows=sorted(neck['frontByYMm'],key=lambda r:r[0]); ys=np.array([r[0] for r in rows],float); top=neck.get('topMm',ys.max())
def front(x,y):
    tab=np.stack([np.interp(x,[c[0] for c in r[1]],[c[1] for c in r[1]],right=-1e3) for r in rows])
    yy=np.clip(y,ys[0],ys[-1]); j=np.clip(np.searchsorted(ys,yy)-1,0,len(ys)-2); f=(yy-ys[j])/(ys[j+1]-ys[j]); i=np.arange(len(x))
    return np.where(y>top,-1e3,tab[j,i]*(1-f)+tab[j+1,i]*f)
tri=F[np.isin(part[F],(3,5)).all(1)]
bc=np.array([[a,b_,1-a-b_] for a in np.linspace(0,1,9) for b_ in np.linspace(0,1,9) if a+b_<=1])
worst=[]
for t in tri:
    S=bc@P[t]*1000; room=S[:,2]-front(np.abs(S[:,0]),S[:,1]); k=room.argmin()
    if room[k]<0:
        vr=P[t][:,2]*1000-front(np.abs(P[t][:,0])*1000,P[t][:,1]*1000)
        worst.append((round(float(room[k]),1),t.tolist(),part[t].tolist(),[bool(x>=n_old+n_new) for x in t],np.round(P[t]*1000,0).tolist(),np.round(vr,1).tolist(), [bool(np.abs(np.asarray(T[names.index('jawOpen')])[x]).max()>1e-6) for x in t]))
worst.sort(key=lambda w:w[0]); print(len(worst),'triangles of',len(tri))
for w in worst[:25]: print(w)
