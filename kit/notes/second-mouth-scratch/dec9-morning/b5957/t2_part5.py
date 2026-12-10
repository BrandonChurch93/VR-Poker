"""SCRATCH t2_part5.py (the second mouth's builder, B5929 (6) line 4, a read by files at rest, no draw, no bar): the head draw's triangles whose 3 points carry _PART 5
(the piece's hollow) in fitted rough or film files: how many, how many are thin (the height over the longest edge under 0.10 mm and under 0.05 mm), and whether two files hold the same ones.
  python3 -B t2_part5.py <glbio dir> <label=glb> <label=glb> ...
Judges no look."""
import sys, numpy as np
sys.path.insert(0, sys.argv[1]); import glbio
NAMED = [11810, 11811, 11812]   # the triangles my report 101 of Dec 8 named on an older rough head
def read(p):
    D = glbio.read_draw(*glbio.load(p), 'head'); attrs, idx = D['attrs'], D['idx']
    P = np.asarray(attrs['POSITION'], float) * 1000.0; part = np.rint(np.asarray(attrs['_PART']).reshape(-1)).astype(int)
    T = np.asarray(idx).reshape(-1, 3); T5 = T[(part[T] == 5).all(1)]
    A, B, C = P[T5[:, 0]], P[T5[:, 1]], P[T5[:, 2]]
    area2 = np.linalg.norm(np.cross(B - A, C - A), axis=1); longest = np.maximum.reduce([np.linalg.norm(B - A, axis=1), np.linalg.norm(C - B, axis=1), np.linalg.norm(A - C, axis=1)])
    h = area2 / np.maximum(longest, 1e-12)
    for t in NAMED:
        if t < len(T):
            q = P[T[t]]; a2 = np.linalg.norm(np.cross(q[1] - q[0], q[2] - q[0])); lo = max(np.linalg.norm(q[1] - q[0]), np.linalg.norm(q[2] - q[1]), np.linalg.norm(q[0] - q[2]))
            print('   triangle %d: parts %s; middle %s mm; longest edge %.3f mm, height over it %.4f mm' % (t, ' '.join(str(v) for v in part[T[t]]), np.round(q.mean(0), 2).tolist(), lo, a2 / max(lo, 1e-12)))
    ratio = h / np.maximum(longest, 1e-12); sl = (ratio < 0.08) & (longest > 10.0); skin = P[part == 0]
    print('   slivers of part 5 (height under 0.08 of the longest edge, that edge over 10 mm): %d of %d' % (int(sl.sum()), len(T5)))
    for k in np.nonzero(sl)[0]:
        t = int(np.nonzero((T == T5[k]).all(1))[0][0]); c = (A[k] + B[k] + C[k]) / 3; d = np.linalg.norm(skin - c, axis=1); j = int(d.argmin())
        dv = min(float(np.linalg.norm(skin - q, axis=1).min()) for q in (A[k], B[k], C[k]))
        print('      triangle %d: middle %s mm, longest edge %.2f mm, height %.3f mm; the nearest skin point to its middle %.2f mm off (it stands %.2f mm further back in z than that point); its nearest corner to any skin point %.3f mm' % (t, np.round(c, 1).tolist(), longest[k], h[k], d[j], skin[j][2] - c[2], dv))
    return P, part, T5, h, (A + B + C) / 3
R = {}
for kv in sys.argv[2:]:
    n, p = kv.split('=', 1); print(n + ':'); P, part, T5, h, cen = read(p); R[n] = (P, T5, h, cen)
    thin = h < 0.10
    print('%s: points %d (part 5: %d); triangles of part 5: %d; height over the longest edge under 0.10 mm: %d, under 0.05 mm: %d, the least %.4f mm, median %.3f mm' % (n, len(P), int((part == 5).sum()), len(T5), int(thin.sum()), int((h < 0.05).sum()), h.min(), np.median(h)))
    if thin.any():
        c = cen[thin]; print('   the thin ones stand, head-file mm: x %.1f to %.1f, y %.1f to %.1f, z %.1f to %.1f; on his left (x > 0) %d, on his right %d' % (c[:, 0].min(), c[:, 0].max(), c[:, 1].min(), c[:, 1].max(), c[:, 2].min(), c[:, 2].max(), int((c[:, 0] > 0).sum()), int((c[:, 0] <= 0).sum())))
ks = list(R)
for i in range(len(ks)):
    for j in range(i + 1, len(ks)):
        a, b = R[ks[i]], R[ks[j]]
        if len(a[1]) == len(b[1]):
            d = np.linalg.norm(a[3] - b[3], axis=1); print('%s against %s: the same count of part-5 triangles; their middles differ at %d of %d, the most %.3f mm, mean %.3f mm' % (ks[i], ks[j], int((d > 1e-4).sum()), len(d), d.max(), d.mean()))
        else: print('%s against %s: part-5 triangles %d against %d' % (ks[i], ks[j], len(a[1]), len(b[1])))
