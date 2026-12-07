import sys, numpy as np
sys.path.insert(0,'pipeline/mouth'); import glbio
from scipy.spatial import cKDTree
tname=sys.argv[1]
for path in sys.argv[2:]:
    g,b=glbio.load(path)
    for mi,m in enumerate(g['meshes']):
        for p in m['primitives']:
            if '_PART' not in p['attributes']: continue
            names=m.get('extras',{}).get('targetNames',[])
            if tname not in names: print(path,'no target',tname); continue
            P=glbio.acc(g,b,p['attributes']['POSITION']).astype(float); part=glbio.acc(g,b,p['attributes']['_PART']).ravel().astype(int)
            D=glbio.acc(g,b,p['targets'][names.index(tname)]['POSITION']).astype(float)
            mv=np.linalg.norm(D,axis=1)
            print(path.split('/')[-1], 'points',len(P),'target',tname,'index',names.index(tname),'of',len(names))
            for q in sorted(set(part)):
                s=part==q; print('  part',q,'points',int(s.sum()),'moved >0.01 mm',int((mv[s]>1e-5).sum()),'max mm',round(mv[s].max()*1000,3))
            skin=np.nonzero(part==0)[0]; pc=np.nonzero(part>0)[0]
            tr=cKDTree(P[skin]); d,i=tr.query(P[pc])
            on=d<5e-5
            dd=np.linalg.norm(D[pc[on]]-D[skin[i[on]]],axis=1)
            print('  piece points standing on a skin point at rest (<0.05 mm):',int(on.sum()),'| of them the skin point moves >0.01 mm:',int((mv[skin[i[on]]]>1e-5).sum()),'| farthest apart under the target, mm:',round(dd.max()*1000,4) if on.any() else None)
            # nearest skin within 3 mm that moves: piece points near moving skin
            near=d<3e-3; ms=mv[skin[i[near]]]>1e-5
            print('  piece points within 3 mm of a skin point that moves:',int(ms.sum()),'| of them moving themselves:',int((mv[pc[near]][ms]>1e-5).sum()))
