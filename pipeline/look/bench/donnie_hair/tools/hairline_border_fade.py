#!/usr/bin/env python3
"""A fade at the hairline island's border toward all-hair rows (row GL, B1878 (5), Vince). It changes a PATCH of tools/hairline_island.py, not a head.

  python3 -B hairline_border_fade.py --head head.rough.glb --patch patch.npz --out patch2.npz [--fadeMm 4] [--json out.json] [--hair 6] [--noColour] [--noNormal] [--normalTo flat|outside]

THE BORDER: every side of an island row (the patch's rows) that it shares, on the head as it stands before the patch is bound, with a row outside the island
whose three points are all hair (_PART --hair). Sides are matched by the places of their two ends (0.001 mm), so a seam in the unwrapping does not hide one.
THE FADE: every texel of the patch whose middle lies under an island row at its NEW place has a place on the head; d = its distance (mm, straight) to the
nearest border side; weight f = s * s * (3 - 2 s), s = 1 - d / fadeMm (0 beyond). In the colour picture the texel becomes (1 - f) own + f target, where target is
the head's own colour picture, read between texels, at the nearest place of that side by the OUTSIDE row's unwrapping (the look that lies outside the island).
A target that is skin by the reader's rule (lum over 105 and red over 150, lum = 0.2126 r + 0.7152 g + 0.0722 b) is not taken: that texel keeps its own colour.
A mix that itself comes out skin colour (within 3 levels of that rule) is not taken either: that texel keeps its own colour (row HS2 asks 0 skin texels under the rows).
In the normal picture the texel becomes the unit of (1 - f) own + f flat, flat = (128, 128, 255) (--normalTo flat, as hs3 was made).
--normalTo outside: the target is not flat but the facing that lies outside: the head's own normal picture read between texels at the nearest place of the side
by the outside row's unwrapping, decoded by the outside points' NORMAL and TANGENT there (hairline_island.py's decode), and the texel becomes the unit of
(1 - f) own facing + f that facing, written in the island row's own frame (the split points' tangents made anew, hairline_island.py's row_frame and encode).
Where the look outside is already his, the target is near the texel's own and little changes; where it is not, the island ends in the outside's facing.
The patch's texels that lie under no row (its margin) and within 3 texels of one that does take the nearest such texel's new value, as the island tool fills them.
Nothing else of the patch is touched: rows, places, unwrapping, the vacated normal texels.
"""
import sys, os, json, argparse, hashlib
import numpy as np
import scipy.ndimage as nd
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo')); sys.path.insert(0, HERE)
import ear_glbio as g
from hairline_island import raster, image, unit, row_frame, encode, decode, split_tangents

def between(pic, uv):
    """the picture read between texels at uv (texels, middles at .5)"""
    S = pic.shape[0]; x = np.clip(uv[:, 0] - 0.5, 0, S - 1.001); y = np.clip(uv[:, 1] - 0.5, 0, S - 1.001); x0 = x.astype(int); y0 = y.astype(int); fx = (x - x0)[:, None]; fy = (y - y0)[:, None]
    return (pic[y0, x0] * (1 - fx) + pic[y0, x0 + 1] * fx) * (1 - fy) + (pic[y0 + 1, x0] * (1 - fx) + pic[y0 + 1, x0 + 1] * fx) * fy

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--patch', required=True); ap.add_argument('--out', required=True); ap.add_argument('--fadeMm', type=float, default=4); ap.add_argument('--json'); ap.add_argument('--mesh', default='head')
    ap.add_argument('--hair', type=int, default=6); ap.add_argument('--skinLum', type=float, default=105); ap.add_argument('--skinRed', type=float, default=150); ap.add_argument('--noColour', action='store_true'); ap.add_argument('--noNormal', action='store_true'); ap.add_argument('--normalTo', default='flat', choices=('flat', 'outside')); a = ap.parse_args()
    J, B = g.load(a.head); mi, pr = g.mesh(J, B, a.mesh); M = g.read_mesh(J, B, a.mesh); P = M['P'].astype(float) * 1000; T = M['T']; UV = M['UV'].astype(float); part = M['part'].ravel()
    p = dict(np.load(a.patch)); rows = p['rows'].astype(np.int64); assert (T[rows] == p['row_points']).all() and np.abs(P[T[rows]] - p['row_places']).max() < 1e-2, 'the patch is not of this file'
    isl = np.zeros(len(T), bool); isl[rows] = True; allh = (part[T] == a.hair).all(1)
    key = lambda q: tuple(np.round(q * 1000).astype(np.int64))                                                     # a place to 0.001 mm
    K = [key(q) for q in P]; sides = {}
    for t in np.where(~isl & allh)[0]:
        for i in range(3):
            u, v = T[t][i], T[t][(i + 1) % 3]; sides.setdefault(frozenset((K[u], K[v])), []).append((t, u, v))
    seg = []                                                                                                       # (A mm, B mm, outside uv at A, outside uv at B)
    for r in rows:
        for i in range(3):
            u, v = T[r][i], T[r][(i + 1) % 3]
            for t, uo, vo in sides.get(frozenset((K[u], K[v])), []):
                if K[uo] != K[u]: uo, vo = vo, uo
                seg.append((P[u], P[v], UV[uo], UV[vo], uo, vo))
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/hairline_border_fade.py', 'head': os.path.basename(a.head), 'headSha256': hashlib.sha256(open(a.head, 'rb').read()).hexdigest(), 'patch': os.path.basename(a.patch), 'patchSha256': hashlib.sha256(open(a.patch, 'rb').read()).hexdigest(),
           'fadeMm': a.fadeMm, 'rows': int(len(rows)), 'borderSidesTowardAllHairRows': len(seg)}
    assert seg, 'no side of the island meets an all-hair row outside it'
    A = np.array([s[0] for s in seg]); Bq = np.array([s[1] for s in seg]); UA = np.array([s[2] for s in seg]); UB = np.array([s[3] for s in seg]); AB = Bq - A; L2 = (AB ** 2).sum(1)
    out['borderLengthMm'] = round(float(np.sqrt(L2).sum()), 2); out['normalTo'] = a.normalTo; SU = np.array([s[4] for s in seg]); SV = np.array([s[5] for s in seg])
    if a.normalTo == 'outside' and not a.noNormal:
        at = pr['attributes']; assert 'TANGENT' in at, '--normalTo outside wants a head with TANGENT'
        Nv = unit(M['N'].astype(float)); tan0 = g.acc(J, B, at['TANGENT'])[:, :3].astype(float); bit0 = np.cross(Nv, tan0); tanpair = split_tangents(P, Nv, T, rows, p['row_uv'].astype(float), p['row_piece'].astype(np.int64))
    def nearest(q):                                                                                                # q [n,3] mm -> d, side, t
        t = np.clip(((q[:, None, :] - A[None]) * AB[None]).sum(2) / L2[None], 0, 1); d = np.linalg.norm(q[:, None, :] - (A[None] + t[:, :, None] * AB[None]), axis=2); e = d.argmin(1); i = np.arange(len(q)); return d[i, e], e, t[i, e]
    mat = J['materials'][pr['material']]; tex = lambda t: J['textures'][t['index']]['source']
    for kind, ti, off in (('colour', mat['pbrMetallicRoughness']['baseColorTexture'], a.noColour), ('normal', mat['normalTexture'], a.noNormal)):
        if off: out[kind] = 'left as it was'; continue
        pic = np.asarray(image(J, B, tex(ti))).astype(float); S = pic.shape[0]; rr = p[kind + '_row'].astype(np.int64); cc = p[kind + '_col'].astype(np.int64); val = p[kind + '_rgb'].astype(float)
        where = -np.ones((S, S), np.int64); where[rr, cc] = np.arange(len(rr)); new = val.copy(); under = np.zeros(len(rr), bool); nf = 0; ns = 0; nb = 0; wsum = 0.0
        for k, r in enumerate(rows):
            xs, ys, w = raster(p['row_uv'][k].astype(float) * S); ok = (xs >= 0) & (xs < S) & (ys >= 0) & (ys < S); xs, ys, w = xs[ok], ys[ok], w[ok]; j = where[ys, xs]; ok = j >= 0; xs, ys, w, j = xs[ok], ys[ok], w[ok], j[ok]
            if not len(j): continue
            under[j] = True; d, e, t = nearest(w @ P[T[r]]); s = np.clip(1 - d / a.fadeMm, 0, 1); f = (s * s * (3 - 2 * s))[:, None]
            if kind == 'colour':
                tg = between(pic, (UA[e] + t[:, None] * (UB[e] - UA[e])) * S); lum = tg @ [0.2126, 0.7152, 0.0722]; skin = (lum > a.skinLum) & (tg[:, 0] > a.skinRed); f = np.where(skin[:, None], 0, f); ns += int((skin & (s > 0)).sum()); mix = (1 - f) * val[j] + f * tg
                mr = np.rint(mix); bad = ((mr @ [0.2126, 0.7152, 0.0722]) > a.skinLum - 3) & (mr[:, 0] > a.skinRed - 3) & (f[:, 0] > 0); nb += int(bad.sum()); new[j] = np.where(bad[:, None], val[j], mix)   # a mix that comes out skin colour (within 3 levels of the rule, for the picture's own storing) is not taken
            elif a.normalTo == 'outside':
                Tt, Bt, No, turned = row_frame(w, P[T[r]], Nv[T[r]], p['row_uv'][k].astype(float), np.array([tanpair[(int(p['row_piece'][k]), int(q))] for q in T[r]])); own = decode(val[j], Tt, Bt, No, turned); tt = t[:, None]
                lerp = lambda X: unit(X[SU[e]] * (1 - tt) + X[SV[e]] * tt); tg = decode(between(pic, (UA[e] + tt * (UB[e] - UA[e])) * S), lerp(tan0), lerp(bit0), lerp(Nv), False)
                px, low = encode(unit((1 - f) * own + f * tg), Tt, Bt, No, turned); new[j] = np.where(f > 0, px, val[j]); wsum += 0; ns += int(low.sum())
            else:
                v = (1 - f) * (val[j] / 127.5 - 1) + f * np.array([128, 128, 255]) / 127.5 - f; v /= np.linalg.norm(v, axis=1, keepdims=True); new[j] = (v + 1) * 127.5
            nf += int((f[:, 0] > 0).sum()); wsum += float(f.sum())
        full = np.zeros((S, S), bool); full[rr[under], cc[under]] = True; dist, (iy, ix) = nd.distance_transform_edt(~full, return_indices=True); m = ~under & (dist[rr, cc] <= 3); new[m] = new[where[iy[rr[m], cc[m]], ix[rr[m], cc[m]]]]
        newb = np.clip(np.rint(new), 0, 255).astype(np.uint8); ch = (newb != p[kind + '_rgb']).any(1); p[kind + '_rgb'] = newb
        out[kind] = {'pictureSide': int(S), 'patchTexels': int(len(rr)), 'underTheRows': int(under.sum()), 'faded': nf, 'meanWeightOfThose': round(wsum / max(nf, 1), 3), 'targetsRefusedAsSkin_orNormalsLiftedTo01': ns, 'mixesRefusedAsSkin': nb, 'marginTexelsFilledAnew': int(m.sum()), 'texelsChanged': int(ch.sum())}
    np.savez(a.out, **p); out['out'] = os.path.basename(a.out); out['outSha256'] = hashlib.sha256(open(a.out, 'rb').read()).hexdigest()
    if a.json: json.dump(out, open(a.json, 'w'), indent=1)
    print(json.dumps(out, indent=1))

if __name__ == '__main__': main()
