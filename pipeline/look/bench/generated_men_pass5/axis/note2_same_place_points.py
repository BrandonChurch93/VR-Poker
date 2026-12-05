import sys, json, numpy as np
sys.path.insert(0,'pipeline/generated')
from glbio import Glb
D=sys.argv[1] if len(sys.argv)>1 else '/tmp/gen/pass4'; t=sys.argv[2] if len(sys.argv)>2 else 'film'
def load(u):
    g=Glb(f'{D}/b_test_{u}/sal-body.gen.{t}.glb'); i=next(i for i,n in g.mesh_nodes() if n['name'] in ('sal_gen_suit','sal_gen_cloth')); a=g.mesh_arrays(i)
    d=np.load(f'{D}/b_test_{u}/sal-body.gen.{t}.glb.from.npz'); came=d['came_from']; v=d['v']; n=len(came)
    names=[g.j['nodes'][j].get('name') for j in g.j['skins'][0]['joints']]
    return np.asarray(a[0],float)[:n], np.asarray(a[3])[:n], np.asarray(a[4],float)[:n], v[came].astype(float), names
Py,Jy,Wy,Vy,names=load('y'); Pz,Jz,Wz,Vz,_=load(sys.argv[3] if len(sys.argv)>3 else 'z')
ky={tuple(r):i for i,r in enumerate(np.round(Vy,6))}; pairs=[(ky[tuple(r)],i) for i,r in enumerate(np.round(Vz,6)) if tuple(r) in ky]
a=np.array([p[0] for p in pairs]); b=np.array([p[1] for p in pairs])
d=np.linalg.norm(Py[a]-Pz[b],axis=1)*1000
print(t,'points at the same place in both thinned meshes:',len(a),'| their built places differ: median %.4f mm p99 %.3f worst %.2f; over 1 mm %d, over 5 mm %d'%(np.median(d),np.percentile(d,99),d.max(),(d>1).sum(),(d>5).sum()))
def dense(J,W):
    o=np.zeros((len(J),len(names))); np.add.at(o,(np.repeat(np.arange(len(J)),4),J.ravel()),W.ravel()); return o/o.sum(1,keepdims=True)
dy=dense(Jy[a],Wy[a]); dz=dense(Jz[b],Wz[b]); dw=np.abs(dy-dz).sum(1)/2
print('weights of those points differ (half the sum of differences): median %.5f p99 %.4f worst %.3f; over 0.01: %d, over 0.1: %d'%(np.median(dw),np.percentile(dw,99),dw.max(),(dw>0.01).sum(),(dw>0.1).sum()))
for k in np.argsort(-d)[:8]:
    top=lambda x: ', '.join(f'{names[i]} {x[i]:.2f}' for i in np.argsort(-x)[:3] if x[i]>0.005)
    print('  thinned place',np.round(Vy[a[k]],3).tolist(),'built y',np.round(Py[a[k]],3).tolist(),'built other',np.round(Pz[b[k]],3).tolist(),'%.1f mm'%d[k],'| y:',top(dy[k]),'| other:',top(dz[k]))
big=d>1; print('where the >1 mm points lie in the thinned mesh (fit frame): y from %.3f to %.3f, |x| up to %.3f'%(Vy[a[big]][:,1].min(),Vy[a[big]][:,1].max(),np.abs(Vy[a[big]][:,0]).max()) if big.any() else 'none over 1 mm')
print('corr of place difference with weight difference: over-1mm points with weight diff > 0.01: %d of %d'%((dw[big]>0.01).sum(), big.sum()))
