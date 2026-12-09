import numpy as np, sys
d=np.load('out/work/vince_head/head.npz',allow_pickle=True)
V=d['verts']; part=d['part']; polys=d['polys']
ii=np.where(part=='teeth_upper')[0]; at={int(v):k for k,v in enumerate(ii)}; par=list(range(len(ii)))
def find(a):
    while par[a]!=a: par[a]=par[par[a]]; a=par[a]
    return a
for p in polys:
    if int(p[0]) in at:
        q=[at[int(v)] for v in p if int(v) in at]
        for a in q[1:]: par[find(a)]=find(q[0])
root=np.array([find(a) for a in range(len(ii))]); T=[ii[root==r] for r in sorted(set(root))]
cen=np.array([V[t][:,:2].mean(0) for t in T]); my=cen[:,1].max(); o=np.argsort(np.arctan2(cen[:,0],-(cen[:,1]-my))); T=[T[k] for k in o]; cen=cen[o]
print('teeth',len(T),'points each',[len(t) for t in T])
for k in range(len(T)-1):
    A=V[T[k]]; B=V[T[k+1]]; dirn=cen[k+1]-cen[k]; dirn/=np.linalg.norm(dirn)
    ze=min(A[:,2].min(),B[:,2].min()); row=[]
    for h in (1,3,5,7,9,11):
        ma=np.abs(A[:,2]-ze-h/1000)<0.001; mb=np.abs(B[:,2]-ze-h/1000)<0.001
        if ma.sum()<2 or mb.sum()<2: row.append('  -  '); continue
        g=((B[mb,:2]-cen[k])@dirn).min()-((A[ma,:2]-cen[k])@dirn).max(); row.append('%+5.1f'%(g*1000))
    print(k,k+1,'centres %.1f mm apart; gap mm at 1,3,5,7,9,11 mm above the ends:'%(np.linalg.norm(cen[k+1]-cen[k])*1000),' '.join(row), ' ends z %.1f %.1f'%(A[:,2].min()*1000,B[:,2].min()*1000))
