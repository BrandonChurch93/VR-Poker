# numpy copy of tests/faces.head.vince.test.ts `through`: hard points (teeth 1/2, tongue 3) through the soft surface (skin 0, mouth interior 5)
import sys, json, numpy as np
sys.path.insert(0, '/tmp/vh/eye'); import lab
SOFT = (0, 5); HARD = (1, 2, 3)

def odd(P, tris, hard, dirs):
    """dirs: fn(side)->(dx,dy); returns bool per hard point: odd crossings along (dx,dy,1)"""
    out = np.zeros(len(hard), dtype=bool)
    for side in (1, -1):
        dx, dy = dirs(side); hs = np.where((P[hard, 0] >= 0) == (side == 1))[0]
        if not len(hs):
            continue
        S = P.copy(); S[:, 0] -= dx * P[:, 2]; S[:, 1] -= dy * P[:, 2]
        h = S[hard[hs]]; lo = h[:, :2].min(0) - 1e-4; hi = h[:, :2].max(0) + 1e-4
        A, B, C = S[tris[:, 0]], S[tris[:, 1]], S[tris[:, 2]]
        keep = (np.maximum(np.maximum(A[:, :2], B[:, :2]), C[:, :2]) >= lo).all(1) & (np.minimum(np.minimum(A[:, :2], B[:, :2]), C[:, :2]) <= hi).all(1)
        A, B, C = A[keep], B[keep], C[keep]
        area = (B[:, 0] - A[:, 0]) * (C[:, 1] - A[:, 1]) - (C[:, 0] - A[:, 0]) * (B[:, 1] - A[:, 1]); ok = area != 0; A, B, C, area = A[ok], B[ok], C[ok], area[ok]
        cnt = np.zeros(len(hs), dtype=np.int64)
        for a0 in range(0, len(hs), 256):
            p = h[a0:a0 + 256]; px = p[:, 0][:, None]; py = p[:, 1][:, None]
            w0 = ((B[:, 0] - px) * (C[:, 1] - py) - (C[:, 0] - px) * (B[:, 1] - py)) / area
            w1 = ((C[:, 0] - px) * (A[:, 1] - py) - (A[:, 0] - px) * (C[:, 1] - py)) / area
            w2 = 1 - w0 - w1; ins = (w0 >= 0) & (w1 >= 0) & (w2 >= 0)
            z = w0 * A[:, 2] + w1 * B[:, 2] + w2 * C[:, 2]
            cnt[a0:a0 + 256] = (ins & (z > p[:, 2][:, None])).sum(1)
        out[hs] = cnt % 2 == 1
    return out

def soft_hard(tri, part, P0):
    tris = tri[np.isin(part[tri[:, 0]], SOFT)]
    hi = np.where(np.isin(part, HARD))[0]
    _, first = np.unique(np.c_[part[hi], np.round(P0[hi], 9)], axis=0, return_index=True)
    return tris, hi[np.sort(first)]

def through(P, tris, hard):
    s = odd(P, tris, hard, lambda s: (0.0, 0.0)); one = odd(P, tris, hard, lambda s: (0.05 * s, 0.07)); two = odd(P, tris, hard, lambda s: (-0.05 * s, -0.07))
    return s & (one | two)

def depth(P, tris, pts):
    import importlib
    A, B, C = P[tris[:, 0]], P[tris[:, 1]], P[tris[:, 2]]; out = []; which = []
    for i in pts:
        p = P[i]; m = (np.abs(A - p).max(1) < 0.03); a, b, c = A[m], B[m], C[m]
        ab = b - a; ac = c - a; ap = p - a; d1 = (ab * ap).sum(1); d2 = (ac * ap).sum(1); bp = p - b; d3 = (ab * bp).sum(1); d4 = (ac * bp).sum(1); cp = p - c; d5 = (ab * cp).sum(1); d6 = (ac * cp).sum(1)
        va = d3 * d6 - d5 * d4; vb = d5 * d2 - d1 * d6; vc = d1 * d4 - d3 * d2; den = va + vb + vc; den = np.where(np.abs(den) > 1e-300, den, 1.0)
        w = np.stack([va / den, vb / den, vc / den], 1); z = np.zeros(len(a)); nz = lambda x: np.where(x != 0, x, 1.0)
        mm = (vc <= 0) & (d1 >= 0) & (d3 <= 0); t = d1 / nz(d1 - d3); w[mm] = np.stack([1 - t, t, z], 1)[mm]
        mm = (vb <= 0) & (d2 >= 0) & (d6 <= 0); t = d2 / nz(d2 - d6); w[mm] = np.stack([1 - t, z, t], 1)[mm]
        mm = (va <= 0) & (d4 - d3 >= 0) & (d5 - d6 >= 0); t = (d4 - d3) / nz((d4 - d3) + (d5 - d6)); w[mm] = np.stack([z, 1 - t, t], 1)[mm]
        w[(d1 <= 0) & (d2 <= 0)] = (1, 0, 0); w[(d3 >= 0) & (d4 <= d3)] = (0, 1, 0); w[(d6 >= 0) & (d5 <= d6)] = (0, 0, 1)
        q = a * w[:, :1] + b * w[:, 1:2] + c * w[:, 2:]; dd = np.linalg.norm(p - q, axis=1); k = int(np.argmin(dd)); out.append(dd[k]); which.append(np.where(m)[0][k])
    return np.array(out), np.array(which, dtype=np.int64)

if __name__ == '__main__':
    PRE = json.load(open('/home/user/workspace/VR-Poker/pipeline/heads/vince/presets.json')); FACES = {**PRE['faces'], **PRE.get('more', {})}
    np.set_printoptions(precision=1, suppress=True, linewidth=200)
    for f in sys.argv[1:]:
        p, balls = lab.load(f); tri = p['idx'].astype(np.int64).reshape(-1, 3); part = np.round(p['_PART'].reshape(-1)).astype(int)
        P0 = lab.posed(p, {}); tris, hard = soft_hard(tri, part, P0)
        for nm, face in FACES.items():
            P = lab.posed(p, face); t = through(P, tris, hard); pts = hard[t]; d, wh = depth(P, tris, pts)
            print(f.split('/')[-1], nm, len(pts), 'through', int((d > 2e-4).sum()), 'over 0.2 mm; deepest %.2f' % (d.max() * 1e3 if len(d) else 0))
            if '-v' in sys.argv[0:0] or nm == 'smile':
                for prt in HARD:
                    m = part[pts] == prt
                    if m.any():
                        q = P[pts[m]] * 1e3; sp = part[tris[wh[m], 0]]
                        print('   part', prt, int(m.sum()), 'pts; x %.1f..%.1f y %.1f..%.1f z %.1f..%.1f' % (q[:, 0].min(), q[:, 0].max(), q[:, 1].min(), q[:, 1].max(), q[:, 2].min(), q[:, 2].max()), 'nearest soft part counts', {int(k): int((sp == k).sum()) for k in np.unique(sp)}, 'depth mm', np.round(np.sort(d[m])[-5:] * 1e3, 2))
