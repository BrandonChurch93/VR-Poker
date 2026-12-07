#!/usr/bin/env python3
"""rimline2.py <trace json> <png> <first piece row> <fitted head glb>: for each green px of the probe's still, the piece's edge nearest to it in the picture:
how many of the piece's triangles hold it (points welded by place), the parts (_PART) of those triangles, and whether each faces the eye; and whether the
px lies within 1 px of the shell's rim."""
import sys, json, numpy as np, collections
from PIL import Image
sys.path.insert(0, '/home/user/workspace/VR-Poker/pipeline/mouth'); import glbio
T = json.load(open(sys.argv[1])); first = int(sys.argv[3])
a = np.array(Image.open(sys.argv[2]).convert('RGB')).astype(int); g = (a[..., 1] >= 70) & (a[..., 1] >= a[..., 0] + 35) & (a[..., 1] >= a[..., 2] + 35)
X = np.array(T['xy']).reshape(-1, 6); H = X[:, :2]; F = np.array(T['index']).reshape(-1, 3)
gl, b = glbio.load(sys.argv[4]); d = glbio.read_draw(gl, b, 'head'); part = np.round(d['attrs']['_PART'][:, 0]).astype(int); assert len(part) == len(H)
key = {}; ids = np.zeros(len(H), int)
for i, p in enumerate(np.round(X[:, 3:6], 5)): ids[i] = key.setdefault(tuple(p), i)
A, B, C = H[F[:, 0]], H[F[:, 1]], H[F[:, 2]]; area = (B[:, 0] - A[:, 0]) * (C[:, 1] - A[:, 1]) - (B[:, 1] - A[:, 1]) * (C[:, 0] - A[:, 0])
sgn = 1 if (area > 0).sum() > (area < 0).sum() else -1; front = area * sgn > 0
E = collections.defaultdict(list)
for r in range(first, len(F)):
    t = F[r]
    for i in range(3):
        u, v = int(t[i]), int(t[(i + 1) % 3]); k = tuple(sorted((int(ids[u]), int(ids[v]))))
        if k[0] != k[1]: E[k].append((r, u, v))
ks = list(E); EA = H[[E[k][0][1] for k in ks]]; EB = H[[E[k][0][2] for k in ks]]
pr = T['other']['probe']; w = len(pr['xy']) // (max(pr['index']) + 1); Qa = np.array(pr['xy']).reshape(-1, w); Q = Qa[:, :2]; Fq = np.array(pr['index']).reshape(-1, 3)
kq = {}; iq = np.zeros(len(Q), int)
for i, p in enumerate(np.round(Qa[:, :3], 4)): iq[i] = kq.setdefault(tuple(p), i)
cq = collections.Counter(); kp = {}
for t in Fq:
    for i in range(3):
        u, v = int(t[i]), int(t[(i + 1) % 3]); k = tuple(sorted((int(iq[u]), int(iq[v]))))
        if k[0] != k[1]: cq[k] += 1; kp[k] = (u, v)
R = [kp[k] for k, n in cq.items() if n == 1]; RA = Q[[e[0] for e in R]]; RB = Q[[e[1] for e in R]]
def near(p, A_, B_):
    ab = B_ - A_; t = np.clip(((p - A_) * ab).sum(1) / np.maximum((ab * ab).sum(1), 1e-12), 0, 1); dd = np.linalg.norm(A_ + ab * t[:, None] - p, axis=1); i = int(dd.argmin()); return i, float(dd[i])
ys, xs = np.nonzero(g); kinds = collections.Counter(); onrim = collections.Counter(); edgeset = collections.Counter()
for x, y in zip(xs, ys):
    p = np.array([x + 0.5, y + 0.5]); i, dd = near(p, EA, EB); k = ks[i]; rows = E[k]; _, dr = near(p, RA, RB)
    parts = tuple(sorted(set(int(part[F[r][0]]) for r, _, _ in rows))); faces = tuple(sorted('front' if front[r] else 'back' for r, _, _ in rows))
    kind = f"held by {len(rows)}, parts {parts}, facing {faces}"; kinds[kind] += 1; onrim[kind] += dr <= 1; edgeset[k] += 1
print(f"RIMLINE2 green px {len(xs)} on {len(edgeset)} edges of the piece (most px on one edge: {max(edgeset.values())})")
for k, n in kinds.most_common(): print(f"  {n} px: nearest piece edge {k}; of them within 1 px of the shell's rim {onrim[k]}")
L = np.array([np.linalg.norm(H[E[k][0][1]] - H[E[k][0][2]]) for k in edgeset]); print(f"  those edges' length in the picture: least {L.min():.1f} px, median {np.median(L):.1f}, greatest {L.max():.1f}")
# the edges under the px: are their ends the same points in both triangles (by number), or two points at one place; and how far apart those stand in the trace
print("  the edges under the px, each: its two rows, whether the rows share the edge's points by number, the greatest distance between the two rows' ends at the edge (mm in the room, px in the picture), px on it")
for k, n in edgeset.most_common():
    rows = E[k]
    if len(rows) != 2: print('   edge held by', len(rows)); continue
    (r1, u1, v1), (r2, u2, v2) = rows; same = {u1, v1} == {u2, v2}
    pa = {int(ids[u1]): u1, int(ids[v1]): v1}; pb = {int(ids[u2]): u2, int(ids[v2]): v2}
    dm = max(np.linalg.norm(X[pa[q], 3:6] - X[pb[q], 3:6]) for q in pa) * 1000; dp = max(np.linalg.norm(X[pa[q], :2] - X[pb[q], :2]) for q in pa)
    print(f"   rows {r1} and {r2}: points {sorted((u1, v1))} and {sorted((u2, v2))}, shared by number {same}; apart {dm:.5f} mm, {dp:.5f} px; {n} px; row areas in the picture {abs(area[r1]) / 2:.1f} and {abs(area[r2]) / 2:.1f} px2")
