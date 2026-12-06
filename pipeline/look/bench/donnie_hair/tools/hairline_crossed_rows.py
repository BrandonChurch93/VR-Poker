"""The rows (triangles) of a head's draw "head" that the hair's dark-to-light line crosses, read by the colour picture (B1804 (5)), with their texels a mm2.

  python3 -B hairline_crossed_rows.py --head head.glb --json out.json [--share 0.03] [--earX 0.88] [--pxPerDeg 25] [--distanceM 1.164] [--zone front|all]
        [--rowsOut crossed.txt] [--underOut crossedUnderTheBar.txt] [--named rows.txt]

THE LINE: a texel is dark if its (r + g + b) / 3 is under the middle between the median under the all-hair rows (all points _PART 6) and the median under
the all-skin rows (all points _PART 0); else light.
A ROW IS CROSSED if under it at least --share of its texels (and at least 1) are dark and at least --share (and at least 1) are light. A row with fewer
than 4 texel middles under it is read instead at 7 places (its corners, the middles of its sides, its middle) by the picture's nearest texel.
THE HAIR'S LINE, not the brows' or the lashes': a crossed row counts only if it belongs to the hair's dark mass: the rows with any dark texel that are
reached from an all-hair row by going from row to row through shared places of points (points at one place within 0.01 mm are one place), through rows
with a dark texel only. A brow is dark but is parted from the hair by rows with no dark texel.
THE ZONE "the front and the temples down to the ear's top" (--zone front): the ear is the skin points with |x| at least --earX of the greatest |x| of the
skin; the ear's top is their greatest y, the ear's middle their middle z. A row is in the zone if its middle's y is over the ear's top and its z over the
ear's middle. --zone all gives every crossed row of the hair's line.
THE BAR (B1804 (5)): one texel a px at --pxPerDeg px a degree from --distanceM: a px is distance x tan(1 / pxPerDeg degree) wide on a row that faces the eye,
so the bar is 1 / that width squared texels a mm2. Told per row: texels a mm2 (texel middles under the row over its area) and whether it holds the bar.
"""
import sys, os, io, json, argparse, hashlib, math
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo'))
import ear_glbio as g
from hairline_island import raster

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--json'); ap.add_argument('--share', type=float, default=0.03); ap.add_argument('--earX', type=float, default=0.88); ap.add_argument('--pxPerDeg', type=float, default=25.0); ap.add_argument('--distanceM', type=float, default=1.3); ap.add_argument('--zone', default='front'); ap.add_argument('--rowsOut'); ap.add_argument('--underOut'); ap.add_argument('--named', help='a file of row numbers r,r,..: these rows are told too (texels a mm2, how many hold the bar), whatever the picture now shows under them'); a = ap.parse_args()
    J, B = g.load(a.head); mi, pr = g.mesh(J, B, 'head'); M = g.read_mesh(J, B, 'head'); P = M['P'] * 1000; T = M['T']; UV = M['UV']; part = M['part'].ravel().round().astype(int)
    mat = J['materials'][pr['material']]; ci = J['textures'][mat['pbrMetallicRoughness']['baseColorTexture']['index']]['source']; v = J['bufferViews'][J['images'][ci]['bufferView']]; o = v.get('byteOffset', 0)
    lum = np.asarray(Image.open(io.BytesIO(bytes(B[o:o + v['byteLength']]))).convert('RGB')).astype(float).mean(-1); S = lum.shape[0]
    h = part[T] == 6; sk = part[T] == 0; kind = np.where(h.all(1), 2, np.where(h.any(1), 1, np.where(sk.all(1), 0, -1))); mid = P[T].mean(1); ar = np.linalg.norm(np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]), axis=1) / 2
    cand = np.where((h | sk).all(1))[0]; tex = {}
    for r in cand:
        xs, ys, w = raster(UV[T[r]] * S); ok = (xs >= 0) & (xs < S) & (ys >= 0) & (ys < S); tex[int(r)] = lum[ys[ok], xs[ok]]
    lh = np.median(np.concatenate([tex[int(r)] for r in cand if kind[r] == 2])); ls = np.median(np.concatenate([tex[int(r)] for r in cand if kind[r] == 0])); t = (lh + ls) / 2
    W7 = np.array([[1, 0, 0], [0, 1, 0], [0, 0, 1], [.5, .5, 0], [0, .5, .5], [.5, 0, .5], [1 / 3, 1 / 3, 1 / 3]])
    nT = len(T); n = np.zeros(nT, int); dk = np.zeros(nT, int); lt = np.zeros(nT, int); by7 = np.zeros(nT, bool)
    for r in cand:
        x = tex[int(r)]; n[r] = len(x)
        if len(x) >= 4: dk[r] = int((x < t).sum()); lt[r] = len(x) - dk[r]
        else:
            q = W7 @ (UV[T[r]] * S); xi = np.clip(np.floor(q[:, 0]).astype(int), 0, S - 1); yi = np.clip(np.floor(q[:, 1]).astype(int), 0, S - 1); s = lum[yi, xi]; dk[r] = int((s < t).sum()); lt[r] = 7 - dk[r]; by7[r] = True
    tot = dk + lt; need = np.maximum(a.share * tot, 1); crossed = (tot > 0) & (dk >= need) & (lt >= need)
    # the hair's dark mass: from the all-hair rows through rows with a dark texel, by shared places
    _, place = np.unique(np.round(P / 0.01).astype(np.int64), axis=0, return_inverse=True); place = place.ravel(); TP = place[T]; has = dk > 0
    seen = np.zeros(nT, bool); seen[(kind == 2) & has] = True; reached = np.zeros(place.max() + 1, bool)
    while True:
        reached[:] = False; reached[TP[seen].ravel()] = True; new = has & ~seen & reached[TP].any(1) & np.isin(np.arange(nT), cand)
        if not new.any(): break
        seen |= new
    line = crossed & seen
    sx = np.abs(P[part == 0][:, 0]); ear = P[part == 0][sx >= a.earX * sx.max()]; earTop = float(ear[:, 1].max()); earMidZ = float(np.median(ear[:, 2]))
    zone = (mid[:, 1] > earTop) & (mid[:, 2] > earMidZ) if a.zone == 'front' else np.ones(nT, bool)
    pxMm = a.distanceM * 1000 * math.tan(math.radians(1 / a.pxPerDeg)); bar = 1 / pxMm ** 2; dens = n / np.maximum(ar, 1e-9); rows = np.where(line & zone)[0]
    def told(rr):
        rr = np.asarray(rr, np.int64)
        if not len(rr): return {'rows': 0}
        return {'rows': int(len(rr)), 'allSkin_hairAndSkin_allHair': [int((kind[rr] == k).sum()) for k in (0, 1, 2)], 'areaMm2': round(float(ar[rr].sum()), 1), 'texels': int(n[rr].sum()), 'texelsAMm2_least_tenth_middle_most': [round(float(x), 3) for x in np.percentile(dens[rr], [0, 10, 50, 100])],
                'rowsHoldingTheBar': int((dens[rr] >= bar).sum()), 'rowsUnderTheBar': int((dens[rr] < bar).sum()), 'areaUnderTheBarMm2': round(float(ar[rr][dens[rr] < bar].sum()), 1), 'texelsWantedForTheRowsUnderTheBarAtTheBar': int(math.ceil(float((ar[rr][dens[rr] < bar] * bar).sum()))),
                'readAtSevenPlaces': int(by7[rr].sum()), 'middlesMm_x_y_z_least_most': [[round(float(mid[rr][:, c].min()), 1), round(float(mid[rr][:, c].max()), 1)] for c in range(3)]}
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/hairline_crossed_rows.py', 'head': os.path.basename(a.head), 'headSha256': hashlib.sha256(open(a.head, 'rb').read()).hexdigest(), 'headBytes': os.path.getsize(a.head), 'draw_points_triangles': [int(len(P)), int(nT)], 'pictureSide': int(S),
           'line': {'medianUnderAllHairRows': round(float(lh), 1), 'medianUnderAllSkinRows': round(float(ls), 1), 'darkUnder': round(float(t), 1)}, 'share': a.share,
           'zone': {'name': a.zone, 'earX': a.earX, 'earsTopYMm': round(earTop, 1), 'earsMiddleZMm': round(earMidZ, 1)},
           'bar': {'pxPerDeg': a.pxPerDeg, 'distanceM': a.distanceM, 'mmAPx': round(pxMm, 4), 'texelsAMm2': round(bar, 3)},
           'rowsWithADarkTexel': int(has.sum()), 'rowsOfTheHairsDarkMass': int(seen.sum()), 'crossedAnywhere_everyDarkToLightLine': int(crossed.sum()), 'crossedByTheHairsLine_all': told(np.where(line)[0]), 'crossedByTheHairsLine_inTheZone': told(rows),
           'crossedButNotOfTheHairsMass': told(np.where(crossed & ~seen)[0]), 'byShare_inTheZone': {str(s): int((line_s & zone).sum()) for s in (0.01, 0.03, 0.05, 0.15) for line_s in [(tot > 0) & (dk >= np.maximum(s * tot, 1)) & (lt >= np.maximum(s * tot, 1)) & seen]},
           'rows': [{'triangle': int(r), 'points': ['allSkin', 'hairAndSkin', 'allHair'][kind[r]], 'middleMm': [round(float(x), 2) for x in mid[r]], 'areaMm2': round(float(ar[r]), 2), 'texels': int(n[r]), 'dark': int(dk[r]), 'light': int(lt[r]), 'texelsAMm2': round(float(dens[r]), 3), 'holdsTheBar': bool(dens[r] >= bar), 'inTheZone': bool(zone[r])} for r in np.where(line)[0]]}
    if a.named:
        nm = np.array([int(x) for x in open(a.named).read().split(',') if x.strip()], np.int64); out['namedRows'] = dict(told(nm), file=os.path.basename(a.named), leastTexelsAMm2Row=int(nm[np.argmin(dens[nm])]))
    if a.underOut: open(a.underOut, 'w').write(','.join(str(int(r)) for r in rows if dens[r] < bar))
    if a.json: open(a.json, 'w').write(json.dumps(out, indent=1))
    if a.rowsOut: open(a.rowsOut, 'w').write(','.join(str(int(r)) for r in rows))
    print(json.dumps({k: out[k] for k in out if k != 'rows'}))

if __name__ == '__main__': main()
