# bag (part 5) points lying outside the skin (part 0): nearest skin triangle within 6 mm, the point on its outward side by over 0.1 mm
import sys, json, numpy as np
sys.path.insert(0, '/tmp/vh/eye'); sys.path.insert(0, '/tmp/vh/teeth'); import lab
from scipy.spatial import cKDTree
PRE = json.load(open('/home/user/workspace/VR-Poker/pipeline/heads/vince/presets.json')); FACES = {'bare': {}, **PRE['faces'], **PRE.get('more', {})}
def closest(p, a, b, c):
    ab = b - a; ac = c - a; ap = p - a; d1 = (ab * ap).sum(1); d2 = (ac * ap).sum(1); bp = p - b; d3 = (ab * bp).sum(1); d4 = (ac * bp).sum(1); cp = p - c; d5 = (ab * cp).sum(1); d6 = (ac * cp).sum(1)
    va = d3 * d6 - d5 * d4; vb = d5 * d2 - d1 * d6; vc = d1 * d4 - d3 * d2; den = va + vb + vc; den = np.where(np.abs(den) > 1e-300, den, 1.0)
    w = np.stack([va / den, vb / den, vc / den], 1); z = np.zeros(len(a)); nz = lambda x: np.where(x != 0, x, 1.0)
    mm = (vc <= 0) & (d1 >= 0) & (d3 <= 0); t = d1 / nz(d1 - d3); w[mm] = np.stack([1 - t, t, z], 1)[mm]
    mm = (vb <= 0) & (d2 >= 0) & (d6 <= 0); t = d2 / nz(d2 - d6); w[mm] = np.stack([1 - t, z, t], 1)[mm]
    mm = (va <= 0) & (d4 - d3 >= 0) & (d5 - d6 >= 0); t = (d4 - d3) / nz((d4 - d3) + (d5 - d6)); w[mm] = np.stack([z, 1 - t, t], 1)[mm]
    w[(d1 <= 0) & (d2 <= 0)] = (1, 0, 0); w[(d3 >= 0) & (d4 <= d3)] = (0, 1, 0); w[(d6 >= 0) & (d5 <= d6)] = (0, 0, 1)
    return a * w[:, :1] + b * w[:, 1:2] + c * w[:, 2:], w
for f in sys.argv[1:]:
    p, balls = lab.load(f); tri = p['idx'].astype(np.int64).reshape(-1, 3); part = np.round(p['_PART'].reshape(-1)).astype(int)
    skin = tri[(part[tri] == 0).all(1)]; bag = np.where(part == 5)[0]
    for nm, face in FACES.items():
        P = lab.posed(p, face); A, B, C = P[skin[:, 0]], P[skin[:, 1]], P[skin[:, 2]]; N = np.cross(B - A, C - A); N /= np.maximum(np.linalg.norm(N, axis=1), 1e-12)[:, None]
        cen = (A + B + C) / 3; tr = cKDTree(cen); out = 0; most = 0.0; where = []
        for i in bag:
            nb = tr.query_ball_point(P[i], 0.008)
            if not nb:
                continue
            nb = np.array(nb); q, w = closest(P[i], A[nb], B[nb], C[nb]); d = np.linalg.norm(P[i] - q, axis=1); k = int(d.argmin())
            inside = (w[k] > 1e-3).all()                                    # the nearest place inside a triangle, not on its rim
            s = float(((P[i] - q[k]) * N[nb[k]]).sum())
            if inside and s > 1e-4 and d[k] < 0.006:
                out += 1; most = max(most, s); where.append(P[i] * 1e3)
        print(f.split('/')[-2] + '/' + f.split('/')[-1], nm, 'bag points outside the skin by over 0.1 mm:', out, 'most %.2f mm' % (most * 1e3), np.round(np.mean(where, 0), 1) if where else '')
