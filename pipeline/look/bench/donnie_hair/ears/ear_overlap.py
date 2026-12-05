# The ear's triangles in the picture: texels that two triangles standing apart in space both cover (B1158 (3)(a)). python3 ear_overlap.py <film.glb> <rough.glb> <out.json>
import sys, json, numpy as np
import ear_counts as ec
APART = 1.0   # mm: two triangles "stand apart" at a texel when their places there are further apart than this
def cover(uv, P, T, rows, S, want=None):
    """yields per triangle row: texel ids (y * S + x) its inside covers, and the place in space at each"""
    for t in rows:
        A, B, C = uv[T[t]]; x0, x1 = int(np.floor(min(A[0], B[0], C[0]))), int(np.ceil(max(A[0], B[0], C[0]))); y0, y1 = int(np.floor(min(A[1], B[1], C[1]))), int(np.ceil(max(A[1], B[1], C[1])))
        if x1 - x0 > 400 or y1 - y0 > 400: continue          # a triangle across the seam of the round unwrapping
        xs, ys = np.meshgrid(np.arange(max(x0, 0), min(x1, S - 1) + 1) + 0.5, np.arange(max(y0, 0), min(y1, S - 1) + 1) + 0.5); xs = xs.ravel(); ys = ys.ravel()
        den = (B[1] - C[1]) * (A[0] - C[0]) + (C[0] - B[0]) * (A[1] - C[1])
        if abs(den) < 1e-9: continue
        w0 = ((B[1] - C[1]) * (xs - C[0]) + (C[0] - B[0]) * (ys - C[1])) / den; w1 = ((C[1] - A[1]) * (xs - C[0]) + (A[0] - C[0]) * (ys - C[1])) / den; w2 = 1 - w0 - w1; ins = (w0 >= 0) & (w1 >= 0) & (w2 >= 0)
        if not ins.any(): continue
        ids = (ys[ins].astype(np.int64)) * S + xs[ins].astype(np.int64); pl = w0[ins, None] * P[T[t, 0]] + w1[ins, None] * P[T[t, 1]] + w2[ins, None] * P[T[t, 2]]
        yield t, ids, pl
def overlap(m, sg):
    P, T, UV = m['P'], m['T'], m['UV']; S = m['colourPic'].shape[0]; uv = UV * S; e = ec.ear_tris(m, sg); rows = np.nonzero(e)[0]
    first = {}; shared = set(); per = {}
    for t, ids, pl in cover(uv, P, T, rows, S):
        per[t] = ids
        for i, p in zip(ids.tolist(), pl): first.setdefault(i, []).append((t, p))
    earTex = set(first.keys())
    # every other triangle of the head that covers one of the ear's texels
    lo = uv[T].min(1); hi = uv[T].max(1); eb = np.array([[i % S, i // S] for i in earTex]); bx0, by0, bx1, by1 = eb[:, 0].min(), eb[:, 1].min(), eb[:, 0].max(), eb[:, 1].max()
    others = np.nonzero(~e & (hi[:, 0] >= bx0) & (lo[:, 0] <= bx1 + 1) & (hi[:, 1] >= by0) & (lo[:, 1] <= by1 + 1))[0]; fromOther = set()
    for t, ids, pl in cover(uv, P, T, others, S):
        for i, p in zip(ids.tolist(), pl):
            if i in first: first[i].append((t, p))
    for i, l in first.items():
        if len(l) < 2: continue
        pp = np.array([p for _, p in l]); d = np.linalg.norm(pp[:, None] - pp[None], axis=2)
        if d.max() > APART:
            shared.add(i)
            if any(not e[t] for t, _ in l): fromOther.add(i)
    fn, ar = ec.tri_n(P, T); bad = [t for t in rows if t in per and len(per[t]) and np.mean([i in shared for i in per[t].tolist()]) > 0.5]
    col = m['colourPic'].reshape(-1, 3).astype(float); et = np.array(sorted(earTex)); dark = col[et].mean(1) < 100
    notex = [t for t in rows if t not in per]
    return dict(earTexels=int(len(earTex)), texelsTwoTrianglesOver1mmApartBothCover=int(len(shared)), share=round(len(shared) / max(len(earTex), 1), 3), ofThemWithATriangleFromOutsideTheBox=int(len(fromOther)),
                earTrianglesWithOverHalfTheirTexelsSo=int(len(bad)), their_mm2=round(float(ar[bad].sum()), 1), ofTheEars_mm2=round(float(ar[rows].sum()), 1), earTrianglesThatCoverNoTexelMiddle=int(len(notex)), their2_mm2=round(float(ar[notex].sum()), 1),
                earTexelsDarkUnder100=int(dark.sum()), darkShare=round(float(dark.mean()), 3)), np.array(bad, int), np.array(notex, int)
if __name__ == '__main__':
    res = {}
    for t, p in (('film', sys.argv[1]), ('rough', sys.argv[2])):
        m = ec.read(p); res[t] = {}
        for nm, sg in (('hisLeft', 1), ('hisRight', -1)):
            o, bad, notex = overlap(m, sg); res[t][nm] = o; z = dict(np.load('marks.%s.%s.npz' % (t, nm))); z['shared'] = bad; z['noTexel'] = notex; np.savez('marks.%s.%s.npz' % (t, nm), **z); print(t, nm, json.dumps(o))
    json.dump(res, open(sys.argv[3], 'w'), indent=1)
