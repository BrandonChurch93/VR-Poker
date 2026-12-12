import sys,numpy as np
from geo import *
for tier in ['film','rough']:
    g,B=body(tier)
    if tier=='film': m=B['sal_shirt']; T=m['idx']; tid=np.arange(len(T))
    else:
        m=B['sal_body']; k=roughkind(m['COLOR_0'][m['idx']].mean(1)); tid=np.where(k==3)[0]; T=m['idx'][tid]
    P=m['POSITION']; lab=islands(P,T,1e-5)
    print(tier,'shirt tris',len(T),'islands',lab.max()+1)
    for l in range(lab.max()+1):
        t=T[lab==l]; v=np.unique(t); p=P[v]
        if p[:,1].max()<0.95: continue
        ang=np.degrees(np.arctan2(p[:,0],p[:,2]+0.025)); bins=np.unique((ang//45).astype(int))
        w=m['WEIGHTS_0'][v]; j=m['JOINTS_0'][v]
        chest=(w*(j==4)).sum(1)
        print(f'  isl {l}: tris {len(t)} (ids {tid[lab==l].min()}..{tid[lab==l].max()}) pts {len(v)} x {p[:,0].min():.3f}..{p[:,0].max():.3f} y {p[:,1].min():.3f}..{p[:,1].max():.3f} z {p[:,2].min():.3f}..{p[:,2].max():.3f} angbins {len(bins)} chestw min {chest.min():.2f} col {m["COLOR_0"][v].mean(0).round(3)} uv {m["TEXCOORD_0"][v].min(0).round(3)} {m["TEXCOORD_0"][v].max(0).round(3)}')
