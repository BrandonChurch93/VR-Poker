import sys,json,numpy as np
from glb import *
C=np.array([0,0,-0.025])
d=sys.argv[1]
for tier,mn,rows in (('film','sal_shirt',5),('rough','sal_body',3)):
    g=Glb(f'{d}/sal-body.{tier}.glb'); m=g.mesh(mn); P=m['POSITION']; I=m['idx']
    mk=[x for x in g.j['meshes'] if x['name']==mn][0]['extras']['shirtFacing']
    p0,pn=mk['points']; t0,tn=mk['triangles']
    Q=P[p0:p0+pn]; th=np.degrees(np.arctan2(Q[:,0],Q[:,2]-C[2])); rho=np.hypot(Q[:,0],Q[:,2]-C[2])
    print(tier,mk)
    if tier=='film':
        n=pn//2//(rows+1)
        for s in (0,1):
            print(' side',s)
            for i in range(n):
                a=s*(pn//2)+i*(rows+1)
                print('  th %6.1f'%th[a],' '.join(f'({rho[a+r]*1000:.0f},{(Q[a+r,1]-1)*1000:.0f})' for r in range(rows+1)))
    else:
        T=I[t0:t0+tn]; 
        for s,sg in ((0,1),(1,-1)):
            v=np.unique(T[P[T][:,:,0].mean(1)*sg>0]); R=np.unique(np.round(np.c_[np.abs(th[v-p0]),rho[v-p0]*1000,(P[v,1]-1)*1000],0),axis=0)
            print(' side',sg); 
            for a in np.unique(R[:,0]): print('  th %5.0f'%a,' '.join(f'({r[1]:.0f},{r[2]:.0f})' for r in R[R[:,0]==a]))
