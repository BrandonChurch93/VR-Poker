import sys, json, numpy as np
sys.path.insert(0,'pipeline/generated')
from glbio import Glb
from scipy.spatial import cKDTree
def samp(v,f,step=0.0015):
    t=v[f]; S=[v]; e=np.stack([np.linalg.norm(t[:,i]-t[:,(i+1)%3],axis=1) for i in range(3)],1).max(1); n=np.maximum(np.ceil(e/step).astype(int),1)
    for k in np.unique(n):
        if k<2: continue
        tk=t[n==k]; ij=np.array([(i,j) for i in range(k+1) for j in range(k+1-i)],float)/k
        S.append((tk[:,None,0]*(1-ij[:,0]-ij[:,1])[None,:,None]+tk[:,None,1]*ij[None,:,0,None]+tk[:,None,2]*ij[None,:,1,None]).reshape(-1,3))
    return np.concatenate(S)
def built(p):
    g=Glb(p); V=[]; S=[]
    for i,n in g.mesh_nodes():
        a=g.mesh_arrays(i); v=np.asarray(a[0],float); V.append(v); S.append(samp(v,np.asarray(a[2])))
    return np.concatenate(V), np.concatenate(S)
D=sys.argv[1] if len(sys.argv)>1 else '/tmp/gen/pass4'
P={u:np.load(f'{D}/b_test_{u}/prep.film.npz') for u in 'yzx'}
R={u:np.load(f'{D}/b_test_{u}/prep.rough.npz') for u in 'yzx'}
for nm,X in (('film',P),('rough',R)):
    for u in 'zx':
        a=X['y']['v'].astype(float); b=X[u]['v'].astype(float)
        dab=cKDTree(samp(b,X[u]['f'])).query(a)[0]*1000; same=len(set(map(tuple,np.round(a,6)))&set(map(tuple,np.round(b,6))))
        print(nm,'prep y vs',u,': points',len(a),len(b),'shared places',same,'| y points to',u,'surface mm median %.3f p99 %.3f worst %.3f'%(np.median(dab),np.percentile(dab,99),dab.max()))
for t in ('film','rough'):
    for u in 'zx':
        va,sa=built(f'{D}/b_test_y/sal-body.gen.{t}.glb'); vb,sb=built(f'{D}/b_test_{u}/sal-body.gen.{t}.glb')
        d=cKDTree(sb).query(va)[0]*1000; i=np.argsort(-d)[:6]
        print(t,'built y vs',u,'worst %.1f mm; over 1 mm %d, over 5 mm %d of %d; places of the 6 worst:'%(d.max(),(d>1).sum(),(d>5).sum(),len(d)), np.round(va[i],3).tolist(), np.round(d[i],1).tolist())
