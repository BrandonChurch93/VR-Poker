import numpy as np
from glb import *
from geo import roughkind
C=np.array([0,0,-0.025])
g=Glb('/tmp/k/vest/g_fc/sal-body.rough.glb'); m=g.mesh('sal_body'); P=m['POSITION']; I=m['idx']
k=roughkind(m['COLOR_0'][I].mean(1)); sh=np.nonzero(k==3)[0]
lab=islands(P,I[sh],weld=1e-4)
print('rough shirt tris',len(sh),'welded islands',lab.max()+1)
for l in range(lab.max()+1):
    t=sh[lab==l]; v=np.unique(I[t]); Q=P[v]
    print(f' isl {l}: {len(t)} tris ids {t.min()}..{t.max()} x {Q[:,0].min():.3f}..{Q[:,0].max():.3f} y {Q[:,1].min():.3f}..{Q[:,1].max():.3f} z {Q[:,2].min():.3f}..{Q[:,2].max():.3f} col {m["COLOR_0"][v].mean(0).round(3)}')
back=np.argmin([P[np.unique(I[sh[lab==l]])][:,2].min() for l in range(lab.max()+1)]); print('furthest back island',back)
t=sh[lab==back]; v=np.unique(I[t]); Q=np.unique(np.round(P[v],5),axis=0)
th=np.degrees(np.arctan2(Q[:,0],Q[:,2]-C[2])); rho=np.hypot(Q[:,0],Q[:,2]-C[2])
o=np.argsort(th)
print('band island distinct pts',len(Q))
print(' '.join(f'({th[i]:.0f},{rho[i]*1000:.0f},{(Q[i,1]-1)*1000:.0f})' for i in o if th[i]>=0))
for l in (5,19,7):
    t=sh[lab==l]; v=np.unique(I[t]); Q=np.unique(np.round(P[v],5),axis=0)
    th=np.degrees(np.arctan2(Q[:,0],Q[:,2]-C[2])); rho=np.hypot(Q[:,0],Q[:,2]-C[2]); o=np.argsort(th)
    print('isl',l,'distinct pts',len(Q),'(theta, rho mm, y-1 mm):')
    print(' '.join(f'({th[i]:.0f},{rho[i]*1000:.0f},{(Q[i,1]-1)*1000:.0f})' for i in o if th[i]>=-1))
