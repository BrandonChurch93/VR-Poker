"""prototype (not in the tree): the lower lip's fold's stand over the lower lip's rim in a pose, and the by-parts picture with the fold brought under it"""
import sys, json, runpy, numpy as np
sys.dont_write_bytecode = True
T = '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo'; sys.path.insert(0, T)
import mouth_read as mr, fold_px as fp
glb, laid, faces, face, dump, png, under, rise = sys.argv[1:9]; under = float(under); rise = float(rise)
h, k = fp.kinds(glb, laid); g = mr.load(glb); W = json.load(open(faces))[face]['shapes']; Q = mr.posed(g, W); Tr = h['T']
fl = k == 5; sh = k == 2; f = np.where(fl)[0]
tf = Tr[fl[Tr].any(1)]; E = np.unique(np.sort(np.vstack([tf[:, [0, 1]], tf[:, [1, 2]], tf[:, [2, 0]]]), axis=1), axis=0); E = E[E[:, 0] != E[:, 1]]
edge = np.zeros(len(Q), bool); edge[tf[sh[tf]]] = True
Er = E[edge[E].all(1)]; xa, xb = Q[Er[:, 0], 0], Q[Er[:, 1], 0]; ya, yb = Q[Er[:, 0], 1], Q[Er[:, 1], 1]; xq = Q[f, 0]
t_ = np.clip((xq[:, None] - xa[None]) / np.where(np.abs(xb - xa) < 1e-12, 1e-12, xb - xa)[None], 0, 1); on = (xq[:, None] >= np.minimum(xa, xb)[None] - 5e-5) & (xq[:, None] <= np.maximum(xa, xb)[None] + 5e-5)
yy = np.where(on, ya[None] + t_ * (yb - ya)[None], -np.inf); pick = yy.argmax(1); ye = yy.max(1); rp = np.unique(Er); rp = rp[np.argsort(Q[rp, 0])]
za, zb = Q[Er[:, 0], 2], Q[Er[:, 1], 2]; ze = (za[None] + t_ * (zb - za)[None])[np.arange(len(xq)), pick]
off = ~on.any(1); near_ = rp[np.abs(Q[rp, 0][None] - xq[off][:, None]).argmin(1)]; ye[off] = Q[near_, 1]; ze[off] = Q[near_, 2]
need = np.maximum(Q[f, 1] - (ye + under - rise * np.clip(ze - Q[f, 2], 0, 0.008)), 0)
jo = g['acc'](h['targets'][h['names'].index('jawOpen')]['POSITION']).astype(float); jn = np.linalg.norm(jo, axis=1)
print(json.dumps({'lowerFoldPoints': int(len(f)), 'rimEdges': int(len(Er)), 'pointsOverTheRim': int((need > 0).sum()), 'over0.5Mm': int((need > 5e-4).sum()), 'highestOverMm': round(float(need.max() * 1e3), 2),
                  'middleOfThoseOver0.5Mm': round(float(np.median(need[need > 5e-4]) * 1e3), 2) if (need > 5e-4).any() else 0,
                  'byColumnMm': {str(x): round(float(need[np.abs(Q[f, 0] * 1e3 - x) < 4].max() * 1e3), 2) if (np.abs(Q[f, 0] * 1e3 - x) < 4).any() else None for x in range(-32, 33, 8)},
                  'jawOpensLargestMoveMm': round(float(jn.max() * 1e3), 2), 'ofTheFoldPointsOverTheRimTheLargestJawMoveMm': round(float(jn[f][need > 0].max() * 1e3), 2) if (need > 0).any() else None}))
if png != '-':
    full = np.zeros(len(Q)); full[f] = need; old = mr.posed
    def posed(g_, w_):
        P = old(g_, w_)
        if w_ == W and len(P) == len(full):
            P = P.copy(); P[:, 1] -= full
        return P
    mr.posed = posed; sys.argv = ['upper_gap.py', glb, laid, faces, face, dump, png]; runpy.run_path(T + '/upper_gap.py', run_name='__main__')
