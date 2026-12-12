import numpy as np
from glb import *
C=np.array([0,0,-0.025])
def cyl(P): x=P[:,0]; z=P[:,2]-C[2]; return np.degrees(np.arctan2(x,z)), np.hypot(x,z), P[:,1]
def jw(m,sel):
    J=m['JOINTS_0'][sel]; Wt=m['WEIGHTS_0'][sel]; d={}
    for j,w in zip(J.ravel(),Wt.ravel()):
        if w>0: d[int(j)]=d.get(int(j),0)+float(w)
    return {k:round(v/len(sel),3) for k,v in sorted(d.items())}
g=Glb('/tmp/k/vest/g_fc/sal-body.film.glb'); m=g.mesh('sal_shirt'); lab=islands(m['POSITION'],m['idx'])
print('film joints',[ (i,n.get('name')) for i,n in enumerate([g.j['nodes'][k] for k in g.j['skins'][0]['joints']])][:9])
for name,(a,b) in {'panel':(0,1116),'band':(1116,2916),'rim':(2916,3900),'slab':(3900,4536)}.items():
    v=np.unique(m['idx'][a:b]); th,rho,y=cyl(m['POSITION'][v])
    print(name,'pts',len(v),'weights',jw(m,v),'colour mean',m['COLOR_0'][v].mean(0).round(3),'min',m['COLOR_0'][v].min(0).round(3),'uv',m['TEXCOORD_0'][v].min(0).round(3),m['TEXCOORD_0'][v].max(0).round(3))
v=np.unique(m['idx'][1116:2916]); P=m['POSITION'][v]; th,rho,y=cyl(P)
for t in range(0,181,15):
    k=(np.abs(th-t)<2.5)
    if k.any():
        o=np.argsort(y[k]); print(f' band th {t}: n {k.sum()} y {y[k].min():.4f}..{y[k].max():.4f} rho at top {rho[k][o[-1]]:.4f} at bottom {rho[k][o[0]]:.4f}; distinct y rows {len(np.unique(np.round(y[k],3)))}')
# top row: for each 2-degree bin the highest vertex
print(' band top by theta (x>0):',' '.join(f'{t}:{y[(th>=t)&(th<t+6)].max():.3f}' for t in range(0,180,6) if ((th>=t)&(th<t+6)).any()))
v=np.unique(m['idx'][3900:4536]); P=m['POSITION'][v]; th,rho,y=cyl(P); N=m['NORMAL'][v]
print('slab normals mean',N.mean(0).round(3),'theta',th.min().round(1),th.max().round(1),'|th| min',np.abs(th).min().round(1))
for t in range(40,180,10):
    k=(th>=t)&(th<t+10)
    if k.any(): print(f' slab th {t}: rho {rho[k].min():.3f}..{rho[k].max():.3f} y {y[k].min():.3f}..{y[k].max():.3f}')
g=Glb('/tmp/k/vest/g_fc/sal-body.rough.glb'); m=g.mesh('sal_body'); 
for name,ids in {'ring32':range(1326,1358),'p90':range(1358,1448),'strips':range(1212,1326),'slab':[*range(2252,2281)]}.items():
    v=np.unique(m['idx'][list(ids)]); th,rho,y=cyl(m['POSITION'][v])
    print('rough',name,'pts',len(v),'weights',jw(m,v),'colour',m['COLOR_0'][v].mean(0).round(3),'uv',m['TEXCOORD_0'][v].min(0),m['TEXCOORD_0'][v].max(0),'y',y.min().round(4),y.max().round(4),'rho',rho.min().round(3),rho.max().round(3))
v=np.unique(m['idx'][1326:1358]); P=m['POSITION'][v]; th,rho,y=cyl(P); o=np.argsort(th)
print(' rough ring pts (theta,rho,y):',' '.join(f'({th[i]:.0f},{rho[i]:.3f},{y[i]:.3f})' for i in o if th[i]>=-5))
