import sys, json, numpy as np
sys.dont_write_bytecode = True
src = open('/tmp/vh/hair/read40.py').read().split("F = load(sys.argv[1])")[0]; exec(src)
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
R = load(sys.argv[1]); T = R['T'][TR]; P = R['P']
_, inv = np.unique(np.round(P, 3), axis=0, return_inverse=True); W = inv.reshape(-1)[T]
ek = np.sort(np.r_[W[:, [0, 1]], W[:, [1, 2]], W[:, [2, 0]]], axis=1); et = np.tile(np.arange(len(W)), 3); o = np.lexsort((ek[:, 1], ek[:, 0])); ek, et = ek[o], et[o]; same = (ek[1:] == ek[:-1]).all(1); a, b = et[:-1][same], et[1:][same]
fn = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); ar = np.linalg.norm(fn, axis=1) / 2; un = fn / (2 * ar[:, None])
for lim in (180, 60, 40):
    m = (un[a] * un[b]).sum(1) > np.cos(np.radians(lim)); comp = connected_components(coo_matrix((np.ones(m.sum()), (a[m], b[m])), shape=(len(W), len(W))), directed=False)[1]
    kept = np.zeros(len(W)); pts = 0
    for c in np.unique(comp):
        k = comp == c; n = (fn[k]).sum(0); n /= np.linalg.norm(n); kept[k] = np.abs(un[k] @ n); pts += len(np.unique(W[k]))
    print('joined where the turn is under', lim, 'deg: charts', comp.max() + 1, 'sizes', np.bincount(comp).tolist(), 'chart points', pts, 'kept share of area min/median', kept.min().round(2), np.median(kept).round(2), 'under 0.7:', int((kept < 0.7).sum()), 'welded places', len(np.unique(W)), 'part', np.bincount(R['part'][T[:, 0]].round().astype(int)).tolist())
print(json.dumps({'placesMm': np.round(P[T].mean(1), 2).tolist()})[:300])
