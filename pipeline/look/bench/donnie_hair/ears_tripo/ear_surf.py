"""his surface in the head file's frame (mm), with a nearest-triangle distance (12 nearest points, the triangles at them) as the head builder's to_his_surface.py"""
import json, numpy as np
from scipy.spatial import cKDTree
def tri_closest(q, A, Bq, C):
    ab = Bq - A; ac = C - A; ap_ = q - A; d1 = (ab * ap_).sum(1); d2 = (ac * ap_).sum(1); bp = q - Bq; d3 = (ab * bp).sum(1); d4 = (ac * bp).sum(1); cp = q - C; d5 = (ab * cp).sum(1); d6 = (ac * cp).sum(1)
    vc = d1 * d4 - d3 * d2; vb = d5 * d2 - d1 * d6; va = d3 * d6 - d5 * d4; den = np.where(np.abs(va + vb + vc) > 1e-30, va + vb + vc, 1.0); v = vb / den; w = vc / den
    out = A + ab * v[:, None] + ac * w[:, None]
    def put(m, val): out[m] = val[m]
    e = lambda x, y: np.clip(x / np.where(np.abs(y) > 1e-30, y, 1.0), 0, 1)
    put((va <= 0) & ((d4 - d3) >= 0) & ((d5 - d6) >= 0), Bq + (C - Bq) * e(d4 - d3, (d4 - d3) + (d5 - d6))[:, None])
    put((vb <= 0) & (d2 >= 0) & (d6 <= 0), A + ac * e(d2, d2 - d6)[:, None]); put((vc <= 0) & (d1 >= 0) & (d3 <= 0), A + ab * e(d1, d1 - d3)[:, None])
    put((d6 >= 0) & (d5 <= d6), C); put((d3 >= 0) & (d4 <= d3), Bq); put((d1 <= 0) & (d2 <= 0), A)
    return out
class Surf:
    def __init__(self, P, T, k=12):
        self.P = P; self.T = T; self.k = k; self.tree = cKDTree(P); o = np.argsort(T.ravel(), kind='stable'); self.start = np.searchsorted(T.ravel()[o], np.arange(len(P) + 1)); self.tri_of = o // 3; self.n = len(o)
    def closest(self, Q):
        """for each Q: distance, the closest point, the triangle"""
        _, nn = self.tree.query(Q, k=self.k); d = np.full(len(Q), np.inf); cp = np.zeros((len(Q), 3)); tr = np.zeros(len(Q), np.int64); P, T = self.P, self.T
        for col in range(self.k):
            v = nn[:, col]; cnt = self.start[v + 1] - self.start[v]
            for s in range(int(cnt.max())):
                ok = s < cnt; ti = self.tri_of[np.minimum(self.start[v] + s, self.n - 1)]; c = tri_closest(Q, P[T[ti, 0]], P[T[ti, 1]], P[T[ti, 2]]); dd = np.linalg.norm(Q - c, axis=1)
                m = ok & (dd < d); d[m] = dd[m]; cp[m] = c[m]; tr[m] = ti[m]
        return d, cp, tr
def frame(key='donnie.film', path='/tmp/tripo/hair/b1111/frames.json'):
    f = json.load(open(path))[key]; return f['s'], np.array(f['R']), np.array(f['t'])
def to_head_mm(co, fr):
    s, R, t = fr; return (s * (co @ R.T) + t) * 1000.0
