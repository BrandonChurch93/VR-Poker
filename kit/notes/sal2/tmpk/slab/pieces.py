import sys,numpy as np
from glb import *
from geo import roughkind
C=np.array([0,0,-0.025])
d=sys.argv[1]
for tier,mn in (('film','sal_shirt'),('rough','sal_body')):
    g=Glb(f'{d}/sal-body.{tier}.glb'); m=g.mesh(mn); P=m['POSITION']; I=m['idx']
    if tier=='rough':
        k=roughkind(m['COLOR_0'][I].mean(1)); sh=np.nonzero(k==3)[0]
    else: sh=np.arange(len(I))
    lab=islands(P,I[sh],weld=1e-5)
    print(tier,'tris',len(sh),'pieces',lab.max()+1)
    for l in range(lab.max()+1):
        t=sh[lab==l]; v=np.unique(I[t]); Q=P[v]; rho=np.hypot(Q[:,0],Q[:,2]-C[2])
        if Q[:,1].min()<1.0 and tier=='film' and rho.max()>0.3: continue
        print(f' {l}: {len(t)} tris {t.min()}..{t.max()} rho {rho.min():.3f}..{rho.max():.3f} y {Q[:,1].min():.3f}..{Q[:,1].max():.3f} z {Q[:,2].min():.3f}..{Q[:,2].max():.3f} x {Q[:,0].min():.3f}..{Q[:,0].max():.3f}')
