"""A trial on a COPY of a head (B1718 (4), B1762 (5), Vince, rough): the hairline painted as strand ends of unequal length INSIDE the head's hairline rows (the rows with
hair points and skin points), on the charts those rows have of their own. No point, row or unwrapping changes; only texels of the colour picture under --rows (and
--pad texels beside them that lie under no row). The output glb is a trial copy, not a bound file.

  python3 -B hairline_paint.py --head head.glb --rows 1682,1704,... --out trial.glb [--json out.json] [--seed 11] [--lenMm 3.5] [--varyMm 2.0] [--waveMm 1.0]
      [--widthMm 0.7,1.8] [--taperMm 1.6] [--skinGapMm 0.6] [--pad 2] [--mark]

For every texel under --rows: its place on the head (mm), dH = its distance to the rows' hair border (the rows' sides and corners made of hair points) and dS = its
distance to their skin border. The rows are cut into strands across the hairline: each connected group of rows gets the line of its texels' greatest spread, and along
that line strands of a width drawn by lot from --widthMm. A strand reaches from the hair border L mm towards the skin: L = --lenMm + a slow wave of --waveMm + the
strand's own lot within +-varyMm, and falls by up to --taperMm towards the strand's two sides (so each strand ends in a rounded point and no two neighbours end alike);
it stops --skinGapMm short of the skin border. A texel inside a strand is hair: it keeps the picture's value if that is dark (mean under 70), else it takes a dark value
drawn for its strand from the texels of the all-hair rows that touch. A texel outside is skin: the mean of the 8 nearest texels (on the head) of the all-skin rows that
touch. The border is drawn over one texel's width (no step, no added shade).
--lenFrac f: in place of --lenMm a strand's length is f of the rows' width there (dH + dS), so the hair covers the rows' upper part whatever their width.
--softMm m: the border between hair and skin is drawn over m mm in place of one texel (a strand thins out towards its end).
--lotUnder v: the dark values drawn by lot for the strands are those of the touching all-hair rows whose mean is under v (default 70).
--stripes: a hair texel takes, in place of the above, the picture's value at the nearest place of the all-hair rows that touch (so those rows' stripes run on across the hairline rows and the rows' upper sides do not stand as a straight border between black and stripes).
--mark: no painting; the rows' texels are written pure magenta (to see in a still where the rows lie). Not a look.
"""
import sys, os, io, json, argparse, hashlib
import numpy as np
from PIL import Image, JpegImagePlugin
from scipy.spatial import cKDTree
import scipy.ndimage as nd
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo'))
import ear_glbio as g
from hairline_island import raster

def seg_dist(X, A, Bq):
    """least distance from each of X [n,3] to the segments A[k]..Bq[k]"""
    best = np.full(len(X), 1e9)
    for a_, b_ in zip(A, Bq):
        ab = b_ - a_; L2 = float(ab @ ab); t = np.clip(((X - a_) @ ab) / L2, 0, 1) if L2 > 1e-12 else np.zeros(len(X)); best = np.minimum(best, np.linalg.norm(X - (a_ + t[:, None] * ab), axis=1))
    return best

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--rows', required=True); ap.add_argument('--out'); ap.add_argument('--json'); ap.add_argument('--seed', type=int, default=11); ap.add_argument('--pad', type=int, default=2); ap.add_argument('--mark', action='store_true')
    ap.add_argument('--lenMm', type=float, default=3.5); ap.add_argument('--varyMm', type=float, default=2.0); ap.add_argument('--waveMm', type=float, default=1.0); ap.add_argument('--widthMm', default='0.7,1.8'); ap.add_argument('--taperMm', type=float, default=1.6); ap.add_argument('--skinGapMm', type=float, default=0.6); ap.add_argument('--lenFrac', type=float, default=0.0); ap.add_argument('--softMm', type=float, default=0.0); ap.add_argument('--stripes', action='store_true'); ap.add_argument('--lotUnder', type=float, default=70.0)
    a = ap.parse_args(); rng = np.random.default_rng(a.seed); w0, w1 = [float(x) for x in a.widthMm.split(',')]
    J, B = g.load(a.head); mi, pr = g.mesh(J, B, 'head'); M = g.read_mesh(J, B, 'head'); P = M['P'] * 1000; T = M['T']; UV = M['UV']; part = M['part'].ravel(); V = J['bufferViews']
    raws = [bytes(B[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]) for v in V]
    mat = J['materials'][pr['material']]; ci = J['textures'][mat['pbrMetallicRoughness']['baseColorTexture']['index']]['source']; im0 = Image.open(io.BytesIO(raws[J['images'][ci]['bufferView']])); col = np.asarray(im0.convert('RGB')).copy(); S = col.shape[0]; was = col.copy(); jpg = J['images'][ci]['mimeType'] == 'image/jpeg'
    rows = np.array([int(x) for x in a.rows.split(',')]); hairp = part == 6; kind = np.where(hairp[T].all(1), 2, np.where(hairp[T].any(1), 1, 0))
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/hairline_paint.py', 'head': os.path.basename(a.head), 'headSha256': hashlib.sha256(open(a.head, 'rb').read()).hexdigest(), 'headBytes': os.path.getsize(a.head), 'rows': rows.tolist(), 'picture': S, 'seed': a.seed,
           'set': {'lenMm': a.lenMm, 'varyMm': a.varyMm, 'waveMm': a.waveMm, 'widthMm': [w0, w1], 'taperMm': a.taperMm, 'skinGapMm': a.skinGapMm, 'lenFrac': a.lenFrac, 'softMm': a.softMm, 'stripes': bool(a.stripes), 'lotUnder': a.lotUnder, 'pad': a.pad}}
    own = np.full((S, S), -1, np.int64); place = np.zeros((S, S, 3))
    for r in range(len(T)):
        xs, ys, w = raster(UV[T[r]] * S); ok = (xs >= 0) & (xs < S) & (ys >= 0) & (ys < S)
        if ok.any(): own[ys[ok], xs[ok]] = r; place[ys[ok], xs[ok]] = w[ok] @ P[T[r]]
    inrows = np.isin(own, rows); ys, xs = np.where(inrows); X = place[ys, xs]; n = len(X); out['texelsUnderTheRows'] = int(n)
    p0 = np.unique(T[rows]); same = cKDTree(P).query_ball_point(P[p0], 0.01); pts = np.zeros(len(P), bool); pts[np.unique(np.concatenate([np.array(x, np.int64) for x in same]))] = True
    tm = pts[T].any(1); tm[rows] = False; touch = np.where(tm)[0]; tskin = np.isin(own, touch[kind[touch] == 0]); thair = np.isin(own, touch[kind[touch] == 2])
    out['rowsThatTouch'] = {'allSkin': int((kind[touch] == 0).sum()), 'allHair': int((kind[touch] == 2).sum()), 'hairAndSkin': int((kind[touch] == 1).sum()), 'allSkinTexels': int(tskin.sum()), 'allHairTexels': int(thair.sum())}
    if a.mark: col[ys, xs] = (255, 0, 255)
    else:
        # the two borders of the rows
        HA, HB, SA, SB = [], [], [], []
        for r in rows:
            t = T[r]; h = t[hairp[t]]; s = t[~hairp[t]]
            (HA.append(P[h[0]]), HB.append(P[h[-1]])); (SA.append(P[s[0]]), SB.append(P[s[-1]]))
        dH = seg_dist(X, HA, HB); dS = seg_dist(X, SA, SB); out['bandWidthMm_least_middle_most'] = [round(float(v), 2) for v in np.percentile(dH + dS, [0, 50, 100])]
        # connected groups of the rows (by place), each with the line of its greatest spread
        key = {tuple(np.round(P[i], 2)): k for k, i in enumerate(p0)}; par = list(range(len(rows)))
        def find(i):
            while par[i] != i: par[i] = par[par[i]]; i = par[i]
            return i
        seen = {}
        for k, r in enumerate(rows):
            for i in T[r]:
                q = tuple(np.round(P[i], 2))
                if q in seen: par[find(k)] = find(seen[q])
                else: seen[q] = k
        grp = np.array([find(k) for k in range(len(rows))]); rowgrp = dict(zip(rows.tolist(), grp.tolist())); tg = np.array([rowgrp[r] for r in own[ys, xs]])
        L = np.zeros(n); sid = np.zeros(n, np.int64); groups = []; nst = 0
        for gi in np.unique(grp):
            m = tg == gi; Xg = X[m]; c = Xg.mean(0); u, sv, vt = np.linalg.svd(Xg - c, full_matrices=False); ax = vt[0]; s = (Xg - c) @ ax; lo, hi = s.min(), s.max()
            edges = [lo]
            while edges[-1] < hi: edges.append(edges[-1] + rng.uniform(w0, w1))
            edges = np.array(edges); k = np.clip(np.searchsorted(edges, s, side='right') - 1, 0, len(edges) - 2); x = (s - edges[k]) / (edges[k + 1] - edges[k]); own_len = rng.uniform(-a.varyMm, a.varyMm, len(edges)); ph = rng.uniform(0, 6.283, 3); wl = rng.uniform(9, 30, 3)
            wave = a.waveMm * (np.sin(s / wl[0] * 6.283 + ph[0]) + 0.6 * np.sin(s / wl[1] * 6.283 + ph[1]) + 0.4 * np.sin(s / wl[2] * 6.283 + ph[2])) / 2.0
            Lg = np.maximum((a.lenFrac * (dH[m] + dS[m]) if a.lenFrac > 0 else a.lenMm) + wave + own_len[k], 0.8); tp = np.minimum(a.taperMm, 0.6 * Lg) * rng.uniform(0.5, 1.0, len(edges))[k]; L[m] = Lg - tp * np.abs(2 * x - 1) ** 2; sid[m] = nst + k; nst += len(edges)
            groups.append({'rows': int((grp == gi).sum()), 'texels': int(m.sum()), 'lengthAlongMm': round(float(hi - lo), 1), 'strands': int(len(edges) - 1), 'spreadAcrossMm': round(float(sv[1] / np.sqrt(len(Xg)) * 3.46), 1)})
        out['groups'] = groups; out['strands'] = int(sum(q['strands'] for q in groups))
        L = np.minimum(L, np.maximum(dH + dS - a.skinGapMm, 0.3 * (dH + dS)))
        # texel size on the head (mm) for the border's width
        tex = float(np.median([np.sqrt(0.5 * np.linalg.norm(np.cross(P[T[r][1]] - P[T[r][0]], P[T[r][2]] - P[T[r][0]])) / max(1, (own == r).sum())) for r in rows])); out['texelMm_middle'] = round(tex, 3)
        alpha = np.clip(0.5 + (L - dH) / max(tex, a.softMm), 0, 1)[:, None]
        # hair value: the picture's own where dark, else the strand's lot from the all-hair rows that touch; skin value: the 8 nearest all-skin texels
        hp = was[thair].astype(float); hp = hp[hp.mean(1) < a.lotUnder]; out['darkValuesToDrawFrom'] = int(len(hp)); lot = hp[rng.integers(0, len(hp), nst + 1)]; old = was[ys, xs].astype(float); darkold = old.mean(1) < 70; hairv = np.where(darkold[:, None], old, lot[sid])
        if a.stripes:   # every hair texel takes the picture's value at the nearest place of the all-hair rows that touch (their stripes run on across the rows)
            QP, QU = [], []; gq = np.linspace(0, 1, 160); bu, bv = np.meshgrid(gq, gq); okb = bu + bv <= 1; W3 = np.stack([1 - bu[okb] - bv[okb], bu[okb], bv[okb]], 1)
            for r in touch[kind[touch] == 2]: QP.append(W3 @ P[T[r]]); QU.append(W3 @ UV[T[r]])
            QP = np.concatenate(QP); QU = np.concatenate(QU); dq, qi = cKDTree(QP).query(X); fx = QU[qi, 0] * S - 0.5; fy = QU[qi, 1] * S - 0.5; x0_ = np.clip(np.floor(fx).astype(int), 0, S - 2); y0_ = np.clip(np.floor(fy).astype(int), 0, S - 2); tx = np.clip(fx - x0_, 0, 1)[:, None]; ty = np.clip(fy - y0_, 0, 1)[:, None]; wf = was.astype(float)
            hairv = wf[y0_, x0_] * (1 - tx) * (1 - ty) + wf[y0_, x0_ + 1] * tx * (1 - ty) + wf[y0_ + 1, x0_] * (1 - tx) * ty + wf[y0_ + 1, x0_ + 1] * tx * ty; out['stripes'] = {'placesOfTheTouchingAllHairRows': int(len(QP)), 'distanceToThemMm_middle_most': [round(float(v), 2) for v in np.percentile(dq, [50, 100])], 'hairValuesMeanRgb': [round(float(v), 1) for v in hairv[alpha[:, 0] > 0.5].mean(0)]}
        sk = cKDTree(place[tskin]); dsk, nn = sk.query(X, k=8); skinv = was[tskin].astype(float)[nn].mean(1)
        col[ys, xs] = np.round(np.clip(hairv * alpha + skinv * (1 - alpha), 0, 255)).astype(np.uint8)
        out['texels'] = {'hair_overHalf': int((alpha > 0.5).sum()), 'skin': int((alpha <= 0.5).sum()), 'onTheBorder_between': int(((alpha > 0) & (alpha < 1)).sum()), 'hairThatKeptThePicturesOwnDarkValue': int((darkold & (alpha[:, 0] > 0.5)).sum()), 'darkBefore_meanUnder70': int(darkold.sum())}
        out['strandLengthMm_least_middle_most'] = [round(float(v), 2) for v in np.percentile(L, [0, 50, 100])]
    padded = 0
    if a.pad > 0:
        free = own < 0; ring = nd.binary_dilation(inrows, iterations=a.pad) & free; ix = nd.distance_transform_edt(~inrows, return_distances=False, return_indices=True); col[ring] = col[ix[0][ring], ix[1][ring]]; padded = int(ring.sum())
    ch = (col != was).any(-1); out['paddingTexelsWritten'] = padded; out['texelsChanged'] = int(ch.sum()); out['texelsChangedUnderOtherRows'] = int((ch & (own >= 0) & ~inrows).sum())
    bio = io.BytesIO()
    if jpg: Image.fromarray(col).save(bio, 'JPEG', qtables=im0.quantization, subsampling=JpegImagePlugin.get_sampling(im0), optimize=True)
    else: Image.fromarray(col).save(bio, 'PNG', optimize=True)
    back = np.asarray(Image.open(io.BytesIO(bio.getvalue())).convert('RGB')).astype(float); bi = J['images'][ci]['bufferView']
    out['colourPicture'] = {'format': 'JPEG, the picture\'s own tables, sampling %s' % JpegImagePlugin.get_sampling(im0) if jpg else 'PNG', 'theRowsTexels_readBack_offWhatWasWritten_rootMeanSquare': round(float(np.sqrt(((back[inrows] - col[inrows]) ** 2).mean())), 2), 'otherRowsTexels_readBack_offWhatStood_rootMeanSquare': round(float(np.sqrt(((back[(own >= 0) & ~inrows] - was[(own >= 0) & ~inrows]) ** 2).mean())), 2), 'bytesWas': len(raws[bi]), 'bytesNow': len(bio.getvalue())}; raws[bi] = bio.getvalue()
    if a.out:
        B2 = bytearray()
        for v, raw in zip(V, raws):
            B2.extend(b'\x00' * ((-len(B2)) % 4)); v['byteOffset'] = len(B2); v['byteLength'] = len(raw); B2.extend(raw)
        g.save(a.out, J, B2); out['out'] = os.path.basename(a.out); out['outSha256'] = hashlib.sha256(open(a.out, 'rb').read()).hexdigest(); out['outBytes'] = os.path.getsize(a.out)
        J2, B2_ = g.load(a.out); M2 = g.read_mesh(J2, B2_, 'head'); out['everyPointRowAndUnwrappingAsBefore'] = bool(np.array_equal(M2['P'], M['P']) and np.array_equal(M2['T'], M['T']) and np.array_equal(M2['UV'], M['UV'])); out['pointsAndRows'] = [int(len(M2['P'])), int(len(M2['T']))]
    if a.json: json.dump(out, open(a.json, 'w'), indent=1)
    print(json.dumps({k: v for k, v in out.items() if k != 'rows'})[:2400])

if __name__ == '__main__': main()
