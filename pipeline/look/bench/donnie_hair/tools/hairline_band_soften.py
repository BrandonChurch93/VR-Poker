"""A trial on a COPY of a head (B2067 (4), Vince): a soft band along the hair's line inside the head's hairline rows, made of the rows' OWN colour texels.
No point, row, unwrapping or normal texel changes; only texels of the colour picture under --rows (and the --pad ring beside them). The output glb is a trial copy.

  python3 -B hairline_band_soften.py --head head.glb --rows 4982,4983,... --out trial.glb [--sigma 1.0] [--reach 2] [--darkMean 70] [--pad 2] [--json out.json]

Under --rows, a texel is hair when the mean of its r, g, b is under --darkMean, else skin. The band is every texel under the rows within --reach texels of a texel of
the other kind. Each band texel takes the mean of the rows' texels about it, weighted by a bell of --sigma texels (only texels under the rows are weighed, so
nothing from outside the island comes in). Texels outside the band keep their values.
--toSkinMm m [--half 0.5]: another band instead of the bell: the rows' texels within m mm (on the head) of a texel of an all-skin row are mixed with that skin texel's
colour, --half of it at the line falling to none at m mm (with --flat, --half of it everywhere inside m mm). Still only texels under --rows are written.
--rimMm m [--half 0.5] (B2091 (4), a rim along more columns): the rows' texels within m mm of the hair's EDGE (a side of a named row that a row not named with a skin point holds too,
points at one place joined; and a side no other row holds whose middle has a texel of an all-skin row within --edgeToSkinMm, 2 mm) are mixed with the colour of the
nearest texel of an all-skin row, --half at the edge falling to none at m mm; with --flat, --half of it everywhere inside m mm.
--lineMm m [--half 0.5] (B2102 (4), the line's rows outside the 48): the LIGHT texels under --rows (mean of r, g, b at --darkMean or over) whose place on the head is within
m mm of the place of a DARK texel under any row of the head are mixed with that dark texel's colour, --half at the line falling to none at m mm (with --flat, --half everywhere
inside m mm). Only texels within m mm of the line under --rows are written.
--outlineOf rows.json --outlineMm m [--half 0.5] (B2129 (1), where the 48 rows' outline falls on the listed rows): THE OUTLINE is every side of the --outlineOf rows that only one of
them holds (points at one place joined). The texels under --rows within m mm on the head of an outline side are mixed with the colour of the nearest texel (by place) under the
--outlineOf rows, --half at the outline falling to none at m mm (with --flat, --half everywhere inside m mm). No texel under the --outlineOf rows is written. Told: the outline's
sides and mm, and of them those a --rows row holds too, those a row on neither list holds, those no other row holds.
"""
import sys, os, io, json, argparse, hashlib
import numpy as np
from PIL import Image, JpegImagePlugin
import scipy.ndimage as nd
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo'))
import ear_glbio as g
from hairline_island import raster

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--rows', required=True); ap.add_argument('--out'); ap.add_argument('--json'); ap.add_argument('--lineMm', type=float, default=0); ap.add_argument('--outlineOf'); ap.add_argument('--outlineMm', type=float, default=0); ap.add_argument('--sigma', type=float, default=1.0); ap.add_argument('--reach', type=int, default=2); ap.add_argument('--darkMean', type=float, default=70); ap.add_argument('--pad', type=int, default=2); ap.add_argument('--toSkinMm', type=float, default=0.0); ap.add_argument('--half', type=float, default=0.5); ap.add_argument('--rimMm', type=float, default=0.0); ap.add_argument('--flat', action='store_true'); ap.add_argument('--edgeToSkinMm', type=float, default=2.0); a = ap.parse_args()
    J, B = g.load(a.head); mi, pr = g.mesh(J, B, 'head'); M = g.read_mesh(J, B, 'head'); T = M['T']; UV = M['UV']; V = J['bufferViews']; Pm = M['P'] * 1000; part = M['part'].ravel()
    raws = [bytes(B[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]) for v in V]
    mat = J['materials'][pr['material']]; ci = J['textures'][mat['pbrMetallicRoughness']['baseColorTexture']['index']]['source']; im0 = Image.open(io.BytesIO(raws[J['images'][ci]['bufferView']])); col = np.asarray(im0.convert('RGB')).copy(); S = col.shape[0]; was = col.copy(); jpg = J['images'][ci]['mimeType'] == 'image/jpeg'
    rows = np.array([int(x) for x in a.rows.split(',')]); own = np.full((S, S), -1, np.int64); place = np.zeros((S, S, 3))
    for r in range(len(T)):
        xs, ys, w = raster(UV[T[r]] * S); ok = (xs >= 0) & (xs < S) & (ys >= 0) & (ys < S)
        if ok.any(): own[ys[ok], xs[ok]] = r; place[ys[ok], xs[ok]] = w[ok] @ Pm[T[r]]
    inrows = np.isin(own, rows); hair = inrows & (was.astype(float).mean(-1) < a.darkMean); skin = inrows & ~hair
    st = np.ones((2 * a.reach + 1, 2 * a.reach + 1), bool); band = inrows & ((hair & nd.binary_dilation(skin, st)) | (skin & nd.binary_dilation(hair, st)))
    wgt = nd.gaussian_filter(inrows.astype(float), a.sigma); new = np.stack([nd.gaussian_filter(was[..., c].astype(float) * inrows, a.sigma) / np.maximum(wgt, 1e-9) for c in range(3)], -1)
    rim = None
    if a.outlineOf and a.outlineMm > 0:
        from scipy.spatial import cKDTree
        try: oof = np.array([int(r) for r in json.load(open(a.outlineOf))['rows']])
        except Exception: oof = np.array([int(x) for x in open(a.outlineOf).read().replace('\n', ',').split(',') if x.strip()])
        grp = cKDTree(Pm).query_ball_point(Pm, 0.01); canon = np.array([min(q) for q in grp]); Tc = canon[T]; sd = lambda t, i: (min(t[i], t[(i + 1) % 3]), max(t[i], t[(i + 1) % 3])); holders = {}
        for r, t in enumerate(Tc):
            for i in range(3): holders.setdefault(sd(t, i), []).append(r)
        oset = set(oof.tolist()); rset = set(rows.tolist()); outline = [k for k, h in holders.items() if sum(1 for r in h if r in oset) == 1 and k[0] != k[1]]
        kind = lambda k: 'none' if len(holders[k]) == 1 else ('rows' if any(r in rset for r in holders[k]) else 'neither'); ln = lambda k: float(np.linalg.norm(Pm[k[0]] - Pm[k[1]]))
        told = {q: [sum(1 for k in outline if kind(k) == q), round(sum(ln(k) for k in outline if kind(k) == q), 1)] for q in ('rows', 'neither', 'none')}
        inrows = inrows & ~np.isin(own, oof); ys_, xs_ = np.where(inrows); q = place[ys_, xs_]; d = np.full(len(q), 1e9)
        for i0, i1 in outline:
            A = Pm[i0]; Bv = Pm[i1] - A; tt = np.clip(((q - A) @ Bv) / max(float(Bv @ Bv), 1e-12), 0, 1); d = np.minimum(d, np.linalg.norm(q - (A + tt[:, None] * Bv), axis=1))
        om = np.isin(own, oof); tr = cKDTree(place[om]); _, nn = tr.query(q); wm = ((d < a.outlineMm).astype(float) if a.flat else np.clip(1 - d / a.outlineMm, 0, 1))[:, None] * a.half
        col[ys_, xs_] = np.round(np.clip(was[ys_, xs_] * (1 - wm) + was[om][nn] * wm, 0, 255)).astype(np.uint8); band = np.zeros_like(inrows); band[ys_, xs_] = wm[:, 0] > 0
        hair = inrows & (was.astype(float).mean(-1) < a.darkMean); skin = inrows & ~hair
        rim = {'outlineOf': os.path.basename(a.outlineOf), 'outlineRows': int(len(oof)), 'outlineMm': a.outlineMm, 'half': a.half, 'flat': bool(a.flat), 'outlineSides_count_mm': [len(outline), round(sum(ln(k) for k in outline), 1)],
               'ofThem_heldByARowOf_rows_count_mm': told['rows'], 'heldOnlyByRowsOnNeitherList_count_mm': told['neither'], 'heldByNoOtherRow_count_mm': told['none'], 'texelsUnderTheRows': int(len(ys_)), 'ofThemWithin_outlineMm': int((d < a.outlineMm).sum()),
               'ofThoseLight': int(((d < a.outlineMm) & (was[ys_, xs_].astype(float).mean(-1) >= a.darkMean)).sum())}
    elif a.lineMm > 0:
        from scipy.spatial import cKDTree
        dk = (own >= 0) & (was.astype(float).mean(-1) < a.darkMean); tr = cKDTree(place[dk]); ys_, xs_ = np.where(skin); d, nn = tr.query(place[ys_, xs_]); wm = ((d < a.lineMm).astype(float) if a.flat else np.clip(1 - d / a.lineMm, 0, 1))[:, None] * a.half
        col[ys_, xs_] = np.round(np.clip(was[ys_, xs_] * (1 - wm) + was[dk][nn] * wm, 0, 255)).astype(np.uint8); band = np.zeros_like(inrows); band[ys_, xs_] = wm[:, 0] > 0
        rim = {'lineMm': a.lineMm, 'half': a.half, 'flat': bool(a.flat), 'lightTexelsUnderTheRows': int(len(ys_)), 'ofThemWithin_lineMm': int((d < a.lineMm).sum()), 'mmToTheLine_least_middle_most': [round(float(x), 2) for x in (d.min(), np.median(d), d.max())]}
    elif a.rimMm > 0:   # --rimMm m: the rows' texels within m mm (on the head) of the hair's OPEN EDGE (a side of a named row that no other row of the head holds, points at one place joined) are mixed with the colour of the nearest texel of an all-skin row: --half of it at the edge, none of it from m on
        from scipy.spatial import cKDTree
        grp = cKDTree(Pm).query_ball_point(Pm, 0.01); canon = np.array([min(q) for q in grp]); Tc = canon[T]; cnt = {}
        for t in Tc:
            for i in range(3): k = (min(t[i], t[(i + 1) % 3]), max(t[i], t[(i + 1) % 3])); cnt[k] = cnt.get(k, 0) + 1
        opens = sorted({(min(t[i], t[(i + 1) % 3]), max(t[i], t[(i + 1) % 3])) for t in Tc[rows] for i in range(3) if cnt[(min(t[i], t[(i + 1) % 3]), max(t[i], t[(i + 1) % 3]))] == 1})
        sk = (own >= 0) & ~inrows; sk[sk] = (part[T[own[sk]]] != 6).all(1); skt = cKDTree(place[sk]); allOpen = len(opens)
        opens = [e for e in opens if skt.query((Pm[e[0]] + Pm[e[1]]) / 2)[0] <= a.edgeToSkinMm]; nOpen = len(opens)
        named = np.zeros(len(T), bool); named[rows] = True; allskin = (part[T] != 6).any(1) & ~named; sd = lambda t, i: (min(t[i], t[(i + 1) % 3]), max(t[i], t[(i + 1) % 3]))
        skinSides = {sd(t, i) for t in Tc[allskin] for i in range(3)}; shared = sorted({sd(t, i) for t in Tc[rows] for i in range(3)} & skinSides); opens = opens + shared
        ys_, xs_ = np.where(inrows); q = place[ys_, xs_]; d = np.full(len(q), 1e9)
        for i0, i1 in opens:
            A = Pm[i0]; Bv = Pm[i1] - A; tt = np.clip(((q - A) @ Bv) / max(float(Bv @ Bv), 1e-12), 0, 1); d = np.minimum(d, np.linalg.norm(q - (A + tt[:, None] * Bv), axis=1))
        _, nn = skt.query(q); wm = ((d < a.rimMm).astype(float) if a.flat else np.clip(1 - d / a.rimMm, 0, 1))[:, None] * a.half
        col[ys_, xs_] = np.round(np.clip(was[ys_, xs_] * (1 - wm) + was[sk][nn] * wm, 0, 255)).astype(np.uint8); band = np.zeros_like(inrows); band[ys_, xs_] = wm[:, 0] > 0
        rim = {'openSidesOfTheNamedRows': allOpen, 'ofThemWithSkinWithin_edgeToSkinMm': nOpen, 'sidesOfTheNamedRowsThatARowWithASkinPointHoldsToo': len(shared), 'edgeToSkinMm': a.edgeToSkinMm, 'flat': bool(a.flat), 'edgeMm': round(float(sum(np.linalg.norm(Pm[i1] - Pm[i0]) for i0, i1 in opens)), 1), 'texelsWithinTheRim': int((wm[:, 0] > 0).sum())}
    elif a.toSkinMm > 0:   # --toSkinMm m: instead of the bell, the rows' texels within m mm (on the head) of a texel of an all-skin row are mixed with that texel's colour: --half of it at the line, none of it from m on
        from scipy.spatial import cKDTree
        sk = (own >= 0) & ~inrows; sk[sk] = (part[T[own[sk]]] != 6).all(1); tr = cKDTree(place[sk]); d, nn = tr.query(place[inrows]); wm = ((d < a.toSkinMm).astype(float) if a.flat else np.clip(1 - d / a.toSkinMm, 0, 1))[:, None] * a.half
        ys_, xs_ = np.where(inrows); col[ys_, xs_] = np.round(np.clip(was[ys_, xs_] * (1 - wm) + was[sk][nn] * wm, 0, 255)).astype(np.uint8); band = np.zeros_like(inrows); band[ys_, xs_] = wm[:, 0] > 0
    else: col[band] = np.round(np.clip(new[band], 0, 255)).astype(np.uint8)
    padded = 0
    if a.pad > 0:
        free = own < 0; ring = nd.binary_dilation(inrows, iterations=a.pad) & free; ix = nd.distance_transform_edt(~inrows, return_distances=False, return_indices=True); col[ring] = col[ix[0][ring], ix[1][ring]]; padded = int(ring.sum())
    ch = (col != was).any(-1); mid = lambda x: int(((x.astype(float).mean(-1) >= a.darkMean) & (x.astype(float).mean(-1) < 130)).sum())
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/hairline_band_soften.py', 'head': os.path.basename(a.head), 'headSha256': hashlib.sha256(open(a.head, 'rb').read()).hexdigest(), 'headBytes': os.path.getsize(a.head), 'rows': rows.tolist(), 'picture': S, 'rimMm': a.rimMm, 'rim': rim, 'toSkinMm': a.toSkinMm, 'flat': bool(a.flat), 'halfAtTheLine': a.half, 'sigmaTexels': a.sigma, 'reachTexels': a.reach, 'hairMeanUnder': a.darkMean,
           'texelsUnderTheRows': int(inrows.sum()), 'hairTexels': int(hair.sum()), 'skinTexels': int(skin.sum()), 'bandTexels': int(band.sum()), 'texelsBetween_mean70to130_was_now': [mid(was[inrows]), mid(col[inrows])], 'paddingTexelsWritten': padded, 'texelsChanged': int(ch.sum()), 'texelsChangedUnderOtherRows': int((ch & (own >= 0) & ~inrows).sum())}
    bio = io.BytesIO()
    if jpg: Image.fromarray(col).save(bio, 'JPEG', qtables=im0.quantization, subsampling=JpegImagePlugin.get_sampling(im0), optimize=True)
    else: Image.fromarray(col).save(bio, 'PNG', optimize=True)
    raws[J['images'][ci]['bufferView']] = bio.getvalue(); out['colourPicture'] = {'format': 'JPEG, the picture\'s own tables' if jpg else 'PNG', 'name': J['images'][ci].get('name')}
    if a.out:
        B2 = bytearray()
        for v, raw in zip(V, raws):
            B2.extend(b'\x00' * ((-len(B2)) % 4)); v['byteOffset'] = len(B2); v['byteLength'] = len(raw); B2.extend(raw)
        g.save(a.out, J, B2); out['out'] = os.path.basename(a.out); out['outSha256'] = hashlib.sha256(open(a.out, 'rb').read()).hexdigest(); out['outBytes'] = os.path.getsize(a.out)
        J2, B2_ = g.load(a.out); M2 = g.read_mesh(J2, B2_, 'head'); out['everyPointRowAndUnwrappingAsBefore'] = bool(np.array_equal(M2['P'], M['P']) and np.array_equal(M2['T'], M['T']) and np.array_equal(M2['UV'], M['UV'])); out['pointsAndRows'] = [int(len(M2['P'])), int(len(M2['T']))]
    if a.json: json.dump(out, open(a.json, 'w'), indent=1)
    print(json.dumps({k: v for k, v in out.items() if k != 'rows'}))

if __name__ == '__main__': main()
