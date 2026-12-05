import sys, numpy as np
sys.path.insert(0,'pipeline/generated')
from glbio import Glb
def load(p):
    g=Glb(p); i=next(i for i,n in g.mesh_nodes() if n['name'] in ('sal_gen_suit','sal_gen_cloth')); a=g.mesh_arrays(i); d=np.load(p+'.from.npz'); n=len(d['came_from'])
    return np.asarray(a[0],float)[:n], d['v'][d['came_from']].astype(float), np.asarray(a[3])[:n], np.asarray(a[4],float)[:n]
A=load(sys.argv[1]); B=load(sys.argv[2])
if len(A[0])==len(B[0]) and np.abs(A[1]-B[1]).max()<1e-5:
    d=np.linalg.norm(A[0]-B[0],axis=1)*1000; print('same thinned points, same order:',len(d),'| built places differ: median %.5f mm, p99 %.4f, worst %.3f; over 1 mm %d; thinned places differ by at most %.2e m; joints same %s, weights differ at most %.4f'%(np.median(d),np.percentile(d,99),d.max(),(d>1).sum(),np.abs(A[1]-B[1]).max(),bool((A[2]==B[2]).all()),np.abs(A[3]-B[3]).max()))
    k=np.argsort(-d)[:4]; print(' worst at thinned places',np.round(A[1][k],3).tolist(),np.round(d[k],2).tolist())
else: print('not the same points in the same order',len(A[0]),len(B[0]))
