"""A trial (B1781 (4)): a chart of its own for the fringe sheet of a rim trial (fringe_rim_trial.py --seen, whose fringe rows all read ONE place of the pictures), laid in a
square of the pictures that no row uses. The output is a trial copy, not a bound file; the pictures stay their size (no texel is added).

  python3 -B rim_chart.py --head rimZ.glb --probe                                  the largest square no row comes nearer than --clear texels to, and whether --square is free
  python3 -B rim_chart.py --head rimZ.glb --square 422,800,224 --out charted.glb   lay the chart (rows and points' places in the pictures only; no picture is touched)
  python3 -B rim_chart.py --head baked.glb --square 422,800,224 --fill --out f.glb after the bakes: the square's texels under no row take the nearest value under the rim's rows

The rim's rows: all-hair rows whose three points read the same place of the pictures. The chart: each point at (u, v) = (R x angle about the upright axis through x 0,
z --axisZ; y), R the middle distance of the rim's points from that axis. --halves 2 (default): the roll's arc is cut into that many equal parts and each row goes by its middle to its part's
strip, the strips one under another; a point used by rows of both gets a second point at the same place (all its other values copied). Each strip is stretched to the strip's box (so a texel is not
square on the head: the json says mm a texel across and along). Rows longer than --longMm along the roll stay at the one place, on points of their own. --inset texels are left free inside the square's sides and between the strips.
"""
import sys, io, os, json, argparse, hashlib
import numpy as np
from PIL import Image
import scipy.ndimage as nd
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo'))
import ear_glbio as g
from hair_normal_bake import cover

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--out'); ap.add_argument('--json'); ap.add_argument('--probe', action='store_true'); ap.add_argument('--fill', action='store_true')
    ap.add_argument('--square', help='first column, first row, side (texels)'); ap.add_argument('--clear', type=int, default=2); ap.add_argument('--inset', type=int, default=3); ap.add_argument('--halves', type=int, default=2); ap.add_argument('--axisZ', type=float, default=-80.0); ap.add_argument('--longMm', type=float, default=10.0)
    a = ap.parse_args(); J, B = g.load(a.head); mi, pr = g.mesh(J, B, 'head'); at = pr['attributes']; A = {k: g.acc(J, B, at[k]).copy() for k in at}; n0 = len(A['POSITION']); A['_PART'] = A['_PART'].reshape(n0, -1)
    T = g.acc(J, B, pr['indices']).reshape(-1, 3).astype(np.int64); P = A['POSITION'].astype(np.float64) * 1000; UV = A['TEXCOORD_0'].astype(np.float64); part = A['_PART'].ravel(); mat = J['materials'][pr['material']]
    srcs = {'colour': J['textures'][mat['pbrMetallicRoughness']['baseColorTexture']['index']]['source'], 'normal': J['textures'][mat['normalTexture']['index']]['source']}
    def pic(i): v = J['bufferViews'][J['images'][i]['bufferView']]; o = v.get('byteOffset', 0); return np.asarray(Image.open(io.BytesIO(bytes(B[o:o + v['byteLength']]))).convert('RGB')).copy()
    S = pic(srcs['colour']).shape[0]; hair = (part[T] == 6).all(1)
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/rim_chart.py', 'head': os.path.basename(a.head), 'headSha256': hashlib.sha256(open(a.head, 'rb').read()).hexdigest(), 'headBytes': os.path.getsize(a.head), 'picture': S, 'points': n0, 'rows': int(len(T))}
    sq = [int(x) for x in a.square.split(',')] if a.square else None
    if a.fill:
        whoR, _ = cover(UV, T, np.arange(len(T)), S); c0, r0, sd = sq; box = np.zeros((S, S), bool); box[r0:r0 + sd, c0:c0 + sd] = True; under = (whoR >= 0) & box; assert under.any(); free = box & (whoR < 0)
        ix = nd.distance_transform_edt(~under, return_distances=False, return_indices=True); B2 = bytearray(B); told = {}
        for nm, i in srcs.items():
            p = pic(i); was = p.copy(); p[free] = p[ix[0][free], ix[1][free]]; bio = io.BytesIO(); Image.fromarray(p).save(bio, 'PNG', optimize=True); raw = bio.getvalue(); assert J['images'][i]['mimeType'] == 'image/png'
            told[nm] = {'texelsFilled': int(free.sum()), 'texelsChanged': int((p != was).any(-1).sum()), 'texelsChangedOutsideTheSquare': int(((p != was).any(-1) & ~box).sum()), 'pngBytesWas': J['bufferViews'][J['images'][i]['bufferView']]['byteLength'], 'pngBytesNow': len(raw)}
            B2.extend(b'\x00' * ((-len(B2)) % 4)); J['bufferViews'].append({'buffer': 0, 'byteOffset': len(B2), 'byteLength': len(raw)}); B2.extend(raw); J['images'][i]['bufferView'] = len(J['bufferViews']) - 1
        B2.extend(b'\x00' * ((-len(B2)) % 4)); g.save(a.out, J, B2); out.update({'filled': told, 'square_col_row_side': sq, 'texelsOfTheSquareUnderARow': int(under.sum()), 'out': os.path.basename(a.out), 'outSha256': hashlib.sha256(open(a.out, 'rb').read()).hexdigest(), 'outBytes': os.path.getsize(a.out), 'note': 'the trial copy still carries the old pictures\' bytes unused'})
        if a.json: json.dump(out, open(a.json, 'w'), indent=1)
        print(json.dumps(out)); return
    duv = np.abs(UV[T] - UV[T][:, :1]).max((1, 2)); rim = hair & (duv < 1e-9); rr = np.where(rim)[0]; rp = np.unique(T[rr]); assert len(rr), 'no row reads one place of the pictures'
    shared = np.intersect1d(rp, np.unique(T[~rim])); out['rim'] = {'rows': int(len(rr)), 'points': int(len(rp)), 'pointsAlsoUsedByOtherRows': int(len(shared)), 'theOnePlace_uv': [round(float(x), 5) for x in UV[rp[0]]], 'placesAmongItsPoints': int(len(np.unique(UV[rp].round(7), axis=0)))}
    assert len(shared) == 0
    who, _ = cover(UV, T, np.where(~rim)[0], S); near = nd.binary_dilation(who >= 0, iterations=a.clear) if a.clear > 0 else who >= 0
    fr = (~near).astype(np.int32); dp = fr.copy()
    for y in range(1, S):
        row = dp[y]; up = dp[y - 1]; cur = fr[y].copy()
        for x in range(1, S):
            if cur[x]: cur[x] = 1 + min(up[x], up[x - 1], cur[x - 1])
        dp[y] = cur
    sd = int(dp.max()); yy, xx = np.where(dp == sd); out['largestSquareNoRowComesNearerThanTexels'] = {'texels': a.clear, 'side': sd, 'columns': [int(xx[0] - sd + 1), int(xx[0])], 'rows': [int(yy[0] - sd + 1), int(yy[0])]}
    if sq: c0, r0, s_ = sq; out['square_col_row_side'] = sq; out['square'] = {'texelsUnderARow': int((who[r0:r0 + s_, c0:c0 + s_] >= 0).sum()), 'texelsNearerThanThatToARow': int(near[r0:r0 + s_, c0:c0 + s_].sum())}
    if a.probe or not a.out:
        if a.json: json.dump(out, open(a.json, 'w'), indent=1)
        print(json.dumps(out)); return
    assert out['square']['texelsNearerThanThatToARow'] == 0, 'the square is not free on this file'
    zc = a.axisZ; rad = np.hypot(P[rp, 0], P[rp, 2] - zc); R0 = float(np.median(rad)); u = np.zeros(n0); u[rp] = R0 * np.arctan2(P[rp, 0], P[rp, 2] - zc); v = P[:, 1]
    mid = u[T[rr]].mean(1); nh = a.halves; edges = np.linspace(u[rp].min(), u[rp].max(), nh + 1); half = np.clip(np.searchsorted(edges, mid, side='right') - 1, 0, nh - 1)
    T2 = T.copy(); src = list(range(n0)); newuv = UV.copy(); strips = []; seen = {}
    ext = np.ptp(u[T[rr]], axis=1); lng = ext > a.longMm; ar_ = np.linalg.norm(np.cross(P[T[rr, 1]] - P[T[rr, 0]], P[T[rr, 2]] - P[T[rr, 0]]), axis=1) / 2   # rows longer than --longMm along the roll (slivers along the sheet's upper border) stay at the one place, on points of their own
    for r in rr[lng]:
        for k in range(3): src.append(int(T[r, k])); T2[r, k] = len(src) - 1
    newuv = np.vstack([newuv, UV[src[n0:]]]) if lng.any() else newuv; half[lng] = -1
    out['rowsLongerThanMmAlongTheRoll_leftAtTheOnePlace'] = {'mm': a.longMm, 'rows': int(lng.sum()), 'areaMm2': round(float(ar_[lng].sum()), 1), 'pointsOfTheirOwn': int(3 * lng.sum())}
    stripH = (s_ - a.inset * (nh + 1)) / nh; stripW = s_ - 2 * a.inset
    for h in range(nh):
        rows_h = rr[half == h]; pts = np.unique(T[rows_h]); idx = {}
        for p in pts:
            if p in seen: src.append(int(p)); idx[int(p)] = len(src) - 1     # a second point at the same place
            else: seen[int(p)] = h; idx[int(p)] = int(p)
        T2[rows_h] = np.vectorize(idx.get)(T[rows_h])
        ua, ub = u[pts].min(), u[pts].max(); va, vb = v[pts].min(), v[pts].max(); x_ = c0 + a.inset + (u[pts] - ua) / (ub - ua) * stripW; y_ = r0 + a.inset + h * (stripH + a.inset) + (vb - v[pts]) / (vb - va) * stripH
        while len(newuv) < len(src): newuv = np.vstack([newuv, [[0, 0]]])
        for p, xx_, yy_ in zip(pts, x_, y_): newuv[idx[int(p)]] = [xx_ / S, yy_ / S]
        strips.append({'rows': int(len(rows_h)), 'points': int(len(pts)), 'u_mm': [round(float(ua), 1), round(float(ub), 1)], 'y_mm': [round(float(va), 1), round(float(vb), 1)], 'columns': [round(float(x_.min()), 1), round(float(x_.max()), 1)], 'pictureRows': [round(float(y_.min()), 1), round(float(y_.max()), 1)], 'mmATexel_across_along': [round(float((ub - ua) / stripW), 3), round(float((vb - va) / stripH), 3)]})
    src = np.array(src, np.int64); nAll = len(src); assert nAll < 65536
    A2 = {k: arr[src] for k, arr in A.items()}; A2['TEXCOORD_0'] = newuv.astype(np.float32)
    who2, _ = cover(newuv, T2, rr[~lng], S); out.update({'rollsAxisZMm': zc, 'rollsRadiusMm': round(R0, 1), 'strips': strips, 'pointsAddedAtTheStripsJoin': int(nAll - n0), 'pointsNow': int(nAll), 'rowsNow': int(len(T2)), 'texelsUnderTheRimsRows': int((who2 >= 0).sum()), 'texelsUnderTheRimsRowsOutsideTheSquare': int(((who2 >= 0).sum()) - (who2[r0:r0 + s_, c0:c0 + s_] >= 0).sum()), 'texelsUnderTheRimsRowsAndAnotherRow': int(((who2 >= 0) & (who >= 0)).sum()),
                'areaMm2': round(float(np.linalg.norm(np.cross(P[T[rr, 1]] - P[T[rr, 0]], P[T[rr, 2]] - P[T[rr, 0]]), axis=1).sum() / 2), 0), 'picturesTouched': 'none', 'MBOnTheCard_pictures': 'none added: the pictures stay %d' % S})
    B2 = bytearray(B)
    def addview(raw): B2.extend(b'\x00' * ((-len(B2)) % 4)); J['bufferViews'].append({'buffer': 0, 'byteOffset': len(B2), 'byteLength': len(raw)}); B2.extend(raw); return len(J['bufferViews']) - 1
    for k, arr in A2.items():
        ac = J['accessors'][at[k]]; assert 'sparse' not in ac; ac['bufferView'] = addview(np.ascontiguousarray(arr).tobytes()); ac['byteOffset'] = 0; ac['count'] = int(nAll)
        if k == 'POSITION': ac['min'] = [float(x) for x in arr.min(0)]; ac['max'] = [float(x) for x in arr.max(0)]
    for t in pr.get('targets', []):
        for k in t: ac = J['accessors'][t[k]]; assert 'bufferView' not in ac, 'a shape that is not sparse'; ac['count'] = int(nAll)
    ia = J['accessors'][pr['indices']]; dt = {5123: np.uint16, 5125: np.uint32}[ia['componentType']]; ia['bufferView'] = addview(T2.astype(dt).tobytes()); ia['byteOffset'] = 0; ia['count'] = int(T2.size)
    B2.extend(b'\x00' * ((-len(B2)) % 4)); g.save(a.out, J, B2); out.update({'out': os.path.basename(a.out), 'outSha256': hashlib.sha256(open(a.out, 'rb').read()).hexdigest(), 'outBytes': os.path.getsize(a.out)})
    J3, B3 = g.load(a.out); M3 = g.read_mesh(J3, B3, 'head'); out['readBack'] = {'placesOfTheOldPointsAsBefore': bool(np.array_equal(M3['P'][:n0], A['POSITION'])), 'rowsPlacesOnTheHeadAsBefore': bool(np.array_equal(M3['P'][M3['T']], A['POSITION'][T])), 'otherRowsPlacesInThePicturesAsBefore': bool(np.array_equal(M3['UV'][M3['T'][~rim]], A['TEXCOORD_0'][T[~rim]]))}
    if a.json: json.dump(out, open(a.json, 'w'), indent=1)
    print(json.dumps(out))

if __name__ == '__main__': main()
