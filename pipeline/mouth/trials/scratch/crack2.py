import sys; sys.path.insert(0,'.')
import numpy as np, glbio, json
path,fj,tier,face=sys.argv[1:5]
fit=json.load(open(fj)); fit={**fit,**fit.get(tier,{})}
g,b=glbio.load(path); d=glbio.read_draw(g,b,'head'); P0=np.asarray(d['attrs']['POSITION'],float); F=np.asarray(d['idx']).reshape(-1,3).astype(int)
names=d['names']; T=d['targets']; mi=d['mesh']['extras']['mouthInside']; n=len(P0); L=mi['loopPoints']; n_new=mi['points']-L; n_old=n-L-n_new
pz=np.load(f'built/piece.{tier}.npz'); part=np.zeros(n,int); part[n_old:n_old+n_new]=pz['part']; part[n_old+n_new:]=5
P=P0.copy()
for k,w in fit['faces'][face].items():
    if k in names: P=P+w*np.asarray(T[names.index(k)],float)
key={}; grp={}
for i,p in enumerate(np.round(P0,6)): grp.setdefault(tuple(p),[]).append(i)
worst=[]
for p,ids in grp.items():
    if len(ids)>1 and any(part[i]==5 for i in ids):
        s=max(np.linalg.norm(P[i]-P[ids[0]]) for i in ids)*1000
        worst.append((s,ids,[int(part[i]) for i in ids]))
worst.sort(reverse=True); print('points of the hollow sharing a place with another point at rest:',len(worst),'| apart in',face,'by more than 0.001 mm:',sum(1 for x in worst if x[0]>0.001))
for x in worst[:12]: print('  ',round(x[0],4),'mm',x[1],x[2])
