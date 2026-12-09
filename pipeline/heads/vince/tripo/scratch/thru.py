import numpy as np, json, sys
H=np.load('out/work/vince_head/head.npz'); V=H['verts']; part=H['part']; polys=[tuple(int(i) for i in p if i>=0) for p in H['polys']]
soft=np.isin(part,('skin','mouth_interior'))
tr=[]
for p in polys:
    if soft[p[0]]:
        for k in range(1,len(p)-1): tr.append((p[0],p[k],p[k+1]))
tr=np.array(tr)
def crossings(P, V, tr):
    A,B,C=V[tr[:,0]],V[tr[:,1]],V[tr[:,2]]
    lo=np.minimum(np.minimum(A,B),C); hi=np.maximum(np.maximum(A,B),C)
    box=(hi[:,0]>=P[:,0].min())&(lo[:,0]<=P[:,0].max())&(hi[:,2]>=P[:,2].min())&(lo[:,2]<=P[:,2].max())&(lo[:,1]<=P[:,1].max())
    A,B,C=A[box],B[box],C[box]
    n=np.zeros(len(P),int)
    for s in range(0,len(P),400):
        Q=P[s:s+400]; x=Q[:,0][:,None]; z=Q[:,2][:,None]
        d=(B[:,2]-C[:,2])*(A[:,0]-C[:,0])+(C[:,0]-B[:,0])*(A[:,2]-C[:,2])
        ok=np.abs(d)>1e-16; dd=np.where(ok,d,1)
        w0=((B[:,2]-C[:,2])*(x-C[:,0])+(C[:,0]-B[:,0])*(z-C[:,2]))/dd
        w1=((C[:,2]-A[:,2])*(x-C[:,0])+(A[:,0]-C[:,0])*(z-C[:,2]))/dd
        w2=1-w0-w1
        y=w0*A[:,1]+w1*B[:,1]+w2*C[:,1]
        hit=ok&(w0>=0)&(w1>=0)&(w2>=0)&(y<Q[:,1][:,None])
        n[s:s+400]=hit.sum(1)
    return n
for nm in ('teeth_upper','teeth_lower','tongue','gums'):
    ii=np.where(part==nm)[0]; n=crossings(V[ii],V,tr); t=ii[n%2==1]
    print(nm,len(ii),len(t))
    if len(t): print('  x',np.round(V[t,0].min(),4),np.round(V[t,0].max(),4),'y',np.round(V[t,1].min(),4),np.round(V[t,1].max(),4),'z',np.round(V[t,2].min(),4),np.round(V[t,2].max(),4), 'absx hist',np.histogram(np.abs(V[t,0]),bins=[0,.01,.02,.03,.04,.05,.06])[0])
    print('  part bbox',np.round(V[ii].min(0),4),np.round(V[ii].max(0),4))
sk=part=='skin'
lipz=V[sk][(np.abs(V[sk,0])<0.004)&(V[sk,2]<-0.09)&(V[sk,2]>-0.14)]
print('skin front at mid near mouth: y min', lipz[:,1].min(), 'z', lipz[np.argmin(lipz[:,1]),2])
