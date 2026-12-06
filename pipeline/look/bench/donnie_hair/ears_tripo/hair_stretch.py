"""How the head's hair triangles hold their picture (B1278 (3): the cause of the rough hair's smeared streaks and the ticks at the hair's edge).

    python3 -B hair_stretch.py <this folder> <head>.glb <his arrays: P.npy I.npy kinds.npy> <frames.json> <key, e.g. vince.rough>

A head triangle is the hair's if all three of its points have a hair point of Brandon's file nearest (kinds 2), mixed if one or two have. For each such triangle the
picture's texels a mm are read the two ways across it (the most and the least: the two singular values of the unwrapping), and along its longest edge. Says, by
area: the medians, the share with under 1 and under 0.5 texel a mm the least way, the share stretched more than 3 to 1 and 10 to 1, the triangles' lengths, and
how many triangles have a corner on a pale texel (over 150 of 255).
"""
import sys, json, io, numpy as np
sys.path.insert(0, sys.argv[1]); import ear_glbio as G, ear_surf
from scipy.spatial import cKDTree
from PIL import Image
J, B = G.load(sys.argv[2]); m = G.read_mesh(J, B, 'head'); P = m['P'] * 1000.0; T = m['T']; UV = m['UV']
mi, pr = G.mesh(J, B, 'head'); mat = J['materials'][pr['material']]; ti = mat['pbrMetallicRoughness']['baseColorTexture']['index']; im = J['images'][J['textures'][ti]['source']]
v = J['bufferViews'][im['bufferView']]; img = Image.open(io.BytesIO(bytes(B[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]))); W, H = img.size; A = np.asarray(img.convert('RGB')).astype(float)
fr = ear_surf.frame(sys.argv[5], sys.argv[4]); HP = ear_surf.to_head_mm(np.load(sys.argv[3] + '/P.npy').astype(np.float64), fr); K = np.load(sys.argv[3] + '/kinds.npy')
HI = np.load(sys.argv[3] + '/I.npy').astype(np.int64).reshape(-1, 3)
# P of the glb is in the node's frame; ear tools read head mesh mm the same way (x his left, y up, z forward)
d, i = cKDTree(HP).query(P); kind = K[i] if len(K) == len(HP) else None
if kind is None:                                   # kinds per triangle: give each his point the kind of a triangle it is in
    kp = np.zeros(len(HP), int); kp[HI.ravel()] = np.repeat(K, 3); kind = kp[i]
hair = (kind[T] == 2).all(1); mixed = (kind[T] == 2).any(1) & ~hair
def stretch(tr):
    p = P[tr]; u = UV[tr] * [W, H]; e1 = p[:, 1] - p[:, 0]; e2 = p[:, 2] - p[:, 0]; n = np.cross(e1, e2); ar = np.linalg.norm(n, axis=1) / 2
    x = e1 / np.maximum(np.linalg.norm(e1, axis=1), 1e-12)[:, None]; y = np.cross(n / np.maximum(2 * ar, 1e-12)[:, None], x)
    a = np.stack([np.stack([(e1 * x).sum(1), (e1 * y).sum(1)], 1), np.stack([(e2 * x).sum(1), (e2 * y).sum(1)], 1)], 1)       # rows: edges in the triangle's plane (mm)
    b = np.stack([u[:, 1] - u[:, 0], u[:, 2] - u[:, 0]], 1)                                                              # rows: edges in texels
    ok = ar > 1e-6; Jm = np.zeros((len(tr), 2, 2)); Jm[ok] = np.linalg.solve(a[ok], b[ok]); s = np.linalg.svd(Jm, compute_uv=False)   # texels a mm, most and least
    E3 = np.stack([e1, e2, p[:, 2] - p[:, 1]], 1); Ln = np.linalg.norm(E3, axis=2); k = Ln.argmax(1); le = E3[np.arange(len(tr)), k]; L = np.sort(Ln, 1)
    lu = np.stack([b[:, 0], b[:, 1], b[:, 1] - b[:, 0]], 1)[np.arange(len(tr)), k]; along = np.linalg.norm(lu, axis=1) / np.maximum(L[:, 2], 1e-9)        # texels a mm along the longest edge
    return ar, s[:, 0], s[:, 1], L[:, 2], 2 * ar / np.maximum(L[:, 2], 1e-9), along
out = dict(tool='hair_stretch.py', hisNearestPointMm_median_most=[round(float(np.median(d)), 2), round(float(d.max()), 2)], head=sys.argv[2].split('/')[-1], picture=[W, H], headTriangles=int(len(T)), hairTriangles=int(hair.sum()), mixedHairSkinTriangles=int(mixed.sum()))
for nm, sel in (('hair', hair), ('mixed', mixed)):
    ar, smax, smin, lon, wid, along = stretch(T[sel]); tot = ar.sum()
    def sh(c): return round(float(ar[c].sum() / tot * 100), 1)
    out[nm] = dict(areaMm2=round(float(tot), 1), meanTriangleMm2=round(float(ar.mean()), 2), longestEdgeMm_median_p95_most=[round(float(np.median(lon)), 1), round(float(np.percentile(lon, 95)), 1), round(float(lon.max()), 1)],
        texelsAMm_least_median_byArea=round(float(np.sort(smin)[np.searchsorted(np.cumsum(ar[np.argsort(smin)]), tot / 2)]), 2),
        texelsAMm_most_median_byArea=round(float(np.sort(smax)[np.searchsorted(np.cumsum(ar[np.argsort(smax)]), tot / 2)]), 2),
        texelsAMm_alongTheLongestEdge_median_byArea=round(float(np.sort(along)[np.searchsorted(np.cumsum(ar[np.argsort(along)]), tot / 2)]), 2), ofStretchedArea_leastRunsAlongTheLongestEdgePct=round(float(ar[(smax > 3 * smin) & (along < 1.5 * smin)].sum() / max(ar[smax > 3 * smin].sum(), 1e-9) * 100), 1),
        shareOfAreaPct=dict(leastUnder1TexelAMm=sh(smin < 1.0), leastUnderHalfATexelAMm=sh(smin < 0.5), mostOverLeastAbove3=sh(smax > 3 * np.maximum(smin, 1e-9)), mostOverLeastAbove10=sh(smax > 10 * np.maximum(smin, 1e-9)), triangleLongerThan10Mm=sh(lon > 10), sliverLongOverWideAbove6=sh(lon > 6 * np.maximum(wid, 1e-9))))
    # the picture under each triangle: how far its colour runs from end to end against across
    tr = T[sel]; u = UV[tr] * [W, H]; c = np.clip(np.round(u).astype(int), 0, [W - 1, H - 1]); col = A[c[..., 1], c[..., 0]]; lum = col.mean(-1)
    out[nm]['cornersOnPaleTexels_lumOver150'] = int((lum > 150).any(1).sum())
print(json.dumps(out))
