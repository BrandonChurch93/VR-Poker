import numpy as np, json
from glb import *
C=np.array([0,0,-0.025])
def cyl(P): x=P[:,0]; z=P[:,2]-C[2]; return np.degrees(np.arctan2(x,z)), np.hypot(x,z), P[:,1]
g=Glb('/home/user/workspace/vr/public/assets/men/sal-body.film.glb'); m=g.mesh('sal_shirt')
mesh=[mm for mm in g.j['meshes'] if mm['name']=='sal_shirt'][0]
print('extras keys',list(mesh.get('extras',{}).keys()), {k:(v if k!='points' and k!='under' else '...') for k,v in mesh['extras'].get('shirtFacing',{}).items()})
T=m['idx']; P=m['POSITION']; lab=islands(P,T)
print('tris',len(T),'islands',lab.max()+1)
for l in range(lab.max()+1):
    ids=np.where(lab==l)[0]; v=np.unique(T[ids]); p=P[v]; th,rho,y=cyl(p)
    print(f' isl {l}: tris {len(ids)} ids {ids.min()}..{ids.max()} x {p[:,0].min():.3f}..{p[:,0].max():.3f} y {p[:,1].min():.3f}..{p[:,1].max():.3f} z {p[:,2].min():.3f}..{p[:,2].max():.3f} th {th.min():.0f}..{th.max():.0f} rho {rho.min():.3f}..{rho.max():.3f}')
def per(name,ids,lo,hi,step=5):
    v=np.unique(T[ids]); p=P[v]; th,rho,y=cyl(p)
    print(name,'pts',len(v))
    for t in range(lo,hi,step):
        k=(th>=t)&(th<t+step)
        if k.any():
            o=np.argsort(y[k]); print(f'  th {t:4d}: n {k.sum():4d} y {y[k].min():.4f}..{y[k].max():.4f} rho {rho[k].min():.4f}..{rho[k].max():.4f}; top pt rho {rho[k][o[-1]]:.4f} z {p[k][o[-1]][2]:.4f} x {p[k][o[-1]][0]:.4f}; bottom pt rho {rho[k][o[0]]:.4f}')
per('wingL',np.where(lab==4)[0],0,60)
per('band',np.arange(1116,2916),0,181,10)
per('rim',np.arange(2916,3900),0,181,10)
per('facing',np.arange(11052,11592),20,160,5)
