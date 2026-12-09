import numpy as np, sys
d=np.load('out/work/vince_head/head.npz',allow_pickle=True)
V=d['verts']; part=d['part']; polys=d['polys']
sh=d['shape_'+sys.argv[1]] if len(sys.argv)>1 else 0
P=V+sh
soft=np.isin(part,['skin','mouth_interior'])
tr=[]
for q in polys:
    q=list(q)
    if not soft[q[0]]: continue
    for i in range(1,len(q)-1): tr.append((q[0],q[i],q[i+1]))
tr=np.array(tr); A=P[tr[:,0]]; B=P[tr[:,1]]; C=P[tr[:,2]]
ii=np.where(part=='teeth_upper')[0]
def cross(Q):
    n=np.zeros(len(Q),int)
    # ray toward -y: project to xz
    ax,az=A[:,0],A[:,2]; bx,bz=B[:,0],B[:,2]; cx,cz=C[:,0],C[:,2]
    den=(bz-cz)*(ax-cx)+(cx-bx)*(az-cz)
    for k,(x,y,z) in enumerate(Q):
        m=(np.minimum(np.minimum(ax,bx),cx)<=x)&(np.maximum(np.maximum(ax,bx),cx)>=x)&(np.minimum(np.minimum(az,bz),cz)<=z)&(np.maximum(np.maximum(az,bz),cz)>=z)&(np.abs(den)>1e-14)
        j=np.where(m)[0]
        l1=((bz[j]-cz[j])*(x-cx[j])+(cx[j]-bx[j])*(z-cz[j]))/den[j]; l2=((cz[j]-az[j])*(x-cx[j])+(ax[j]-cx[j])*(z-cz[j]))/den[j]; l3=1-l1-l2
        ok=(l1>=0)&(l2>=0)&(l3>=0)
        yy=l1[ok]*A[j[ok],1]+l2[ok]*B[j[ok],1]+l3[ok]*C[j[ok],1]
        n[k]=(yy<y).sum()
    return n
odd=cross(P[ii])%2==1
print('through',odd.sum(),'of',len(ii))
T=P[ii[odd]]
for lo in np.arange(-0.04,0.04,0.008):
    m=(T[:,0]>=lo)&(T[:,0]<lo+0.008)
    if m.any(): print('x %+.0f..%+.0f mm: %d points, y %.1f..%.1f z %.1f..%.1f'%(lo*1e3,lo*1e3+8,m.sum(),T[m,1].min()*1e3,T[m,1].max()*1e3,T[m,2].min()*1e3,T[m,2].max()*1e3))
