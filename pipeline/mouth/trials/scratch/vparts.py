import sys,json,struct,numpy as np
sys.path.insert(0,'/home/user/workspace/VR-Poker/pipeline/mouth'); from folds import load
exec(open('/tmp/mi/salgeo.py').read().split("p=sys.argv[1]")[0].split("from folds import load",1)[1])
p=sys.argv[1]; W=json.loads(sys.argv[2])
g,acc=load(p); head=[n for n in g['nodes'] if n.get('name')=='head'][0]; m=g['meshes'][head['mesh']]; pr=m['primitives'][0]
P=acc(pr['attributes']['POSITION']).astype(float); part=np.round(acc(pr['attributes']['_PART'])[:,0]).astype(int); F=acc(pr['indices']).reshape(-1,3).astype(int)
names=m['extras']['targetNames']; Q=P.copy()
for k,w in W.items(): Q+=w*tgt(p,g,pr['targets'][names.index(k)]['POSITION'])
Q*=1000 if abs(Q).max()<5 else 1
C=acc(pr['attributes']['COLOR_0']) if 'COLOR_0' in pr['attributes'] else None
for n in (1,2,3,4,5):
    f=F[(part[F]==n).all(1)]; q=Q[np.unique(f)]
    a,b,c=Q[f[:,0]],Q[f[:,1]],Q[f[:,2]]; nn=np.cross(b-a,c-a); ar=np.linalg.norm(nn,axis=1)/2; nn/=np.linalg.norm(nn,axis=1)[:,None]+1e-12; cen=(a+b+c)/3
    up=(nn[:,1]>0.5)|(nn[:,1]<-0.5)   # winding unknown: flat-lying faces
    print(f'part {n}: tris {len(f)} points {len(q)} x {q[:,0].min():.1f}..{q[:,0].max():.1f} y {q[:,1].min():.1f}..{q[:,1].max():.1f} z {q[:,2].min():.1f}..{q[:,2].max():.1f}; flat-lying area {ar[up].sum():.0f} of {ar.sum():.0f} mm2')
    if n in (3,4):
        # flat-lying faces: heights by z band
        for z0,z1 in ((-40,-20),(-20,0),(0,15),(15,30),(30,50)):
            s=up&(cen[:,2]>=z0)&(cen[:,2]<z1)&(abs(cen[:,0])<20)
            if s.any(): print(f'    flat-lying, |x|<20, z {z0}..{z1}: area {ar[s].sum():.0f} mm2, y {cen[s,1].min():.1f}..{cen[s,1].max():.1f}, area-weighted y {np.average(cen[s,1],weights=ar[s]):.1f}')
    if C is not None:
        cc=C[np.unique(f)][:,:3].astype(float); cc=cc/ (65535 if cc.max()>255 else 255 if cc.max()>1 else 1); print('    COLOR_0 mean',cc.mean(0).round(3),'min',cc.min(0).round(3),'max',cc.max(0).round(3))
pf=part[F]; from collections import Counter
c=Counter(tuple(sorted(set(r))) for r in pf.tolist()); print({str(k):v for k,v in sorted(c.items()) if len(k)>1 or k[0] in (3,4)})
# part 4 islands and the island(s) under the tongue zone
f4=F[(pf==4).any(1)&np.isin(pf,(3,4)).all(1)]
key={}
def w(i): return key.setdefault(tuple(np.round(Q[i],3)),len(key))
par={}
def find(a):
    par.setdefault(a,a)
    while par[a]!=a: par[a]=par[par[a]]; a=par[a]
    return a
for t in f4:
    a,b,c2=[w(i) for i in t]; par[find(a)]=find(b); par[find(b)]=find(c2)
isl={}
for t in f4: isl.setdefault(find(w(t[0])),[]).append(t)
print('gum islands (with triangles shared with the tongue)',len(isl))
for k,ts in sorted(isl.items(),key=lambda kv:-len(kv[1]))[:6]:
    ts=np.array(ts); q=Q[np.unique(ts)]; print('  tris',len(ts),'x %.1f..%.1f y %.1f..%.1f z %.1f..%.1f'%(q[:,0].min(),q[:,0].max(),q[:,1].min(),q[:,1].max(),q[:,2].min(),q[:,2].max()))
