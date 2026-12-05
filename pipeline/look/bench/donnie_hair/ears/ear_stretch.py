# The ear's triangles in the picture: how many texels a mm they have in their thinnest direction (B1158 (3)(a)). python3 ear_stretch.py <film.glb> <rough.glb> <out.json>
import sys, json, numpy as np
import ear_counts as ec
def thin(m):
    """per triangle: texels a mm in its best and in its thinnest direction (the two stretches of the map from the triangle's plane to the picture)"""
    P, T, UV = m['P'], m['T'], m['UV']; S = m['colourPic'].shape[0]; uv = UV * S
    e1 = P[T[:, 1]] - P[T[:, 0]]; e2 = P[T[:, 2]] - P[T[:, 0]]; l1 = np.linalg.norm(e1, axis=1); x = e1 / np.maximum(l1, 1e-12)[:, None]; n = np.cross(e1, e2); y = np.cross(n / np.maximum(np.linalg.norm(n, axis=1), 1e-12)[:, None], x)
    a = np.stack([np.stack([l1, (e2 * x).sum(1)], 1), np.stack([np.zeros(len(T)), (e2 * y).sum(1)], 1)], 1)       # columns: the two edges in the plane
    b = np.stack([uv[T[:, 1]] - uv[T[:, 0]], uv[T[:, 2]] - uv[T[:, 0]]], 2)                                       # columns: the two edges in the picture
    ok = np.abs(np.linalg.det(a)) > 1e-12; Jm = np.zeros((len(T), 2, 2)); Jm[ok] = b[ok] @ np.linalg.inv(a[ok]); sv = np.linalg.svd(Jm, compute_uv=False); return sv[:, 0], sv[:, 1]
if __name__ == '__main__':
    res = {}
    for t, p in (('film', sys.argv[1]), ('rough', sys.argv[2])):
        m = ec.read(p); best, least = thin(m); fn, ar = ec.tri_n(m['P'], m['T']); res[t] = {}
        for nm, sg in (('hisLeft', 1), ('hisRight', -1)):
            e = ec.ear_tris(m, sg); mid = float(np.median(np.sqrt(best[e] * least[e]))); lim = mid / 5; bad = e & (least < lim); z = dict(np.load('marks.%s.%s.npz' % (t, nm))); z['thin'] = np.nonzero(bad)[0]; np.savez('marks.%s.%s.npz' % (t, nm), **z)
            sh = np.isin(np.nonzero(e)[0], np.r_[z['shared'], z['noTexel'], z['thin']])
            res[t][nm] = dict(middleTexelsAMm=round(mid, 2), thinnestDirectionTexelsAMm_5_25_50=[round(float(v), 2) for v in np.percentile(least[e], [5, 25, 50])], trianglesUnderAFifthOfTheMiddle=int(bad.sum()), their_mm2=round(float(ar[bad].sum()), 1), underATenth=int((e & (least < mid / 10)).sum()),
                              inAnyOfThreeLists_sharedNoTexelThin=dict(triangles=int(sh.sum()), mm2=round(float(ar[np.nonzero(e)[0][sh]].sum()), 1), ofTheEars_mm2=round(float(ar[e].sum()), 1)))
            print(t, nm, json.dumps(res[t][nm]))
    json.dump(res, open(sys.argv[3], 'w'), indent=1)
