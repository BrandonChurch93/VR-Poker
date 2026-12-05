import json, struct, sys, os, numpy as np
from scipy.spatial import cKDTree
D='/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo'; sys.path.insert(0,D); import glbio
src=open(D+'/to_his_surface.py').read(); pre=src[:src.index("res = dict(tool=")]; sys.argv=['x','--his','/tmp/tripo/donnie_head_tripo_5b6fceb5.glb','--place','/tmp/fit/hs/cut.json','--tiers','x=y']; exec(pre)
def dist(Q):
    _, nn = tree.query(Q, k=a.k); d = np.full(len(Q), np.inf)
    for col in range(a.k):
        v = nn[:, col]; cnt = start[v + 1] - start[v]
        for s in range(int(cnt.max())):
            ok = s < cnt; ti = tri_of[np.minimum(start[v] + s, len(order) - 1)]; dd = tri_dist(Q, Pm[T[ti, 0]], Pm[T[ti, 1]], Pm[T[ti, 2]]); d = np.where(ok, np.minimum(d, dd), d)
    return d
out={}
for t in ('film','rough'):
    z=np.load(f'/tmp/fit/o13/donnie-head.{t}.glb.fit.npz'); X=z['X']; ext=z['ext']; uh=z['under_hair']; of=z['on_face']; d=dist(X)
    neck=ext&~uh&~of
    kinds=dict(seenSkinOfHisFace=of, seenSkinUnderHisHair=uh, seenSkinElse_neckAndEars=neck, liningNotSeenAtRest=~ext)
    r={}
    for k,m in kinds.items():
        if m.any():
            i=np.nonzero(m)[0][d[m].argmax()]; r[k]=dict(points=int(m.sum()), meanMm=round(float(d[m].mean()),3), p95Mm=round(float(np.percentile(d[m],95)),3), mostMm=round(float(d[m].max()),3), theMostLiesAtMm=[round(float(v),1) for v in X[i]], fartherThan1Mm=int((d[m]>1).sum()), fartherThan0_1Mm=int((d[m]>0.1).sum()))
    # the seen skin not under hair, by height
    m=ext&~uh
    for lab,mm_ in (('seenSkinNotUnderHairAboveMinus100Mm', m&(X[:,1]>-100)), ('seenSkinNotUnderHairBelowMinus100Mm', m&(X[:,1]<=-100))):
        if mm_.any():
            i=np.nonzero(mm_)[0][d[mm_].argmax()]; r[lab]=dict(points=int(mm_.sum()), meanMm=round(float(d[mm_].mean()),3), p95Mm=round(float(np.percentile(d[mm_],95)),3), mostMm=round(float(d[mm_].max()),3), theMostLiesAtMm=[round(float(v),1) for v in X[i]], fartherThan1Mm=int((d[mm_]>1).sum()))
    np.save(f'/tmp/fit/hs/{t}.d.npy', d); out[t]=r
json.dump(dict(tool='by_kind (the welded points of the head\'s draw as fit.py left them, each kind apart)', tiers=out), open('/tmp/fit/hs/by_kind.json','w'), indent=1)
for t,r in out.items():
    for k,v in r.items(): print(t,k,v)
