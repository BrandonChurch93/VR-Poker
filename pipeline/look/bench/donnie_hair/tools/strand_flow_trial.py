"""Kind tl1 (Donnie, B1866 (2), B1874 (4)): one number c on every hair point, the distance ACROSS the strands in metres, and a tile of slopes across a bundle of
strands. A TRIAL: the output is a trial copy with a point row `_FLOW`; no picture is changed, nothing is bound. The lines are drawn only by
tools/game_three_views.mjs --strandTile, which leans the hair's normal by the tile's slope along c's own direction on the surface.

  python3 -B strand_flow_trial.py --head rough.glb --out trial.glb --tile tile.json --json out.json [--radiusMm 5] [--smooth 3]
        [--tileMm 32] [--texels 256] [--wmin 2] [--wmax 4.5] [--seed 1] [--maxSlope 0.7] [--his /tmp/tripo/donnie --hisNormal ... --frames ... --key donnie.rough --kept ...]

THE STRANDS' DIRECTION at a hair place (points standing at one place are one place): Brandon's kept hair points within --radiusMm of it, their normals as his own
picture turns them (tools/hair_normal_bake.py's reading), those facing the head's normal there. Their parts along the head's surface, less the straight-line trend
across the patch (the round of the head and of the roll), swing most ACROSS the strands: the chief direction of those parts is a, the across direction. Its
SURENESS: (l1 - l2) / (l1 + l2) of the two spreads. a has no sign of its own: the signs are set place by place outward from the surest place, each place
agreeing with the neighbour it was reached from; then a is evened --smooth times over neighbours (weighted by sureness).
THE NUMBER c: for every edge between two places c's step is asked to be the edge's length along the mean of its two a's; solved by least squares, 0 at the first
place of each joined piece of hair. One c for a place, so no point is written twice. Non-hair points take 0.
TOLD: |grad c| on every hair row (1 = the lines stand at the tile's own spacing; under 1 they spread, over 1 they crowd), the rows where the signs of a disagree
across an edge after the setting (a whorl or a parting cuts the lines there), the bytes of the row.
THE TILE: --tileMm wide, --texels slopes; strands of widths drawn by lot between --wmin and --wmax mm (--seed), each a round back: the slope falls straight
from +1 at one side to -1 at the other; the drawing tool multiplies by --maxSlope.
"""
import sys, os, json, argparse, hashlib, heapq
import numpy as np
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix
from scipy.sparse.linalg import lsqr
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo')); sys.path.insert(0, HERE)
import ear_glbio as g
import hair_normal_bake as hb

def unit(v): return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-12)

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--out'); ap.add_argument('--tile'); ap.add_argument('--json', required=True); ap.add_argument('--radiusMm', type=float, default=5); ap.add_argument('--smooth', type=int, default=3)
    ap.add_argument('--tileMm', type=float, default=32); ap.add_argument('--texels', type=int, default=256); ap.add_argument('--wmin', type=float, default=2); ap.add_argument('--wmax', type=float, default=4.5); ap.add_argument('--seed', type=int, default=1); ap.add_argument('--maxSlope', type=float, default=0.7); ap.add_argument('--hair', type=int, default=6)
    ap.add_argument('--directionFrom', default='his', choices=['his', 'picture']); ap.add_argument('--widthsFromHis', action='store_true'); ap.add_argument('--leanRow', action='store_true'); ap.add_argument('--leanLeast', type=float, default=0.15); ap.add_argument('--leanLoPct', type=float, default=40); ap.add_argument('--leanHiPct', type=float, default=80)
    ap.add_argument('--his', default='/tmp/tripo/donnie'); ap.add_argument('--hisNormal', default='/tmp/tripo/donnie/image2.png'); ap.add_argument('--frames', default=os.path.join(HERE, '..', 'tripo', 'hair.on_head.frames.json')); ap.add_argument('--key', default='donnie.rough'); ap.add_argument('--kept', default=os.path.join(HERE, '..', 'tripo', 'donnie.hair.kept.npz'))
    a = ap.parse_args(); J, B = g.load(a.head); mi, pr = g.mesh(J, B, 'head'); M = g.read_mesh(J, B, 'head'); P = M['P']; T = M['T']; N = unit(M['N']); part = M['part'].ravel(); n = len(P)
    hair = (part[T] == a.hair).all(1); hp = np.unique(T[hair]); key = np.round(P[hp] * 1e6).astype(np.int64); _, first, place = np.unique(key, axis=0, return_index=True, return_inverse=True); place = place.ravel(); m = len(first)
    pl = np.full(n, -1); pl[hp] = place; PP = P[hp][first]; NN = np.zeros((m, 3)); np.add.at(NN, place, N[hp]); NN = unit(NN)
    if a.directionFrom == 'his': HP, HS, HN, hinfo = hb.his_normals(a)
    else:
        # THE DIRECTION FROM THE HEAD'S OWN 1024 NORMAL PICTURE: 15 places on every hair row, each with the normal the picture gives there (turned into the head's
        # frame by the row's own u and v directions); the rest of the tool reads them as it reads his points.
        import io
        from PIL import Image
        if a.widthsFromHis: raise SystemExit('--widthsFromHis reads his file; do not ask it with --directionFrom picture')
        mat0 = J['materials'][pr['material']]; im0 = J['images'][J['textures'][mat0['normalTexture']['index']]['source']]; bv0 = J['bufferViews'][im0['bufferView']]; o0 = bv0.get('byteOffset', 0)
        pic0 = np.asarray(Image.open(io.BytesIO(bytes(B[o0:o0 + bv0['byteLength']]))).convert('RGB')).astype(np.float64) / 127.5 - 1; S0 = pic0.shape[0]; UV0 = np.asarray(M['UV'], float); th0 = T[hair]
        Pu0, Pv0, d0, ok0 = hb.row_frames(P, UV0, th0); th0 = th0[ok0]; Pu0 = Pu0[ok0]; Pv0 = Pv0[ok0]; d0 = d0[ok0]
        bc0 = np.array([(i_ + 0.5, j_ + 0.5, 5 - i_ - j_ - 1 + 0.0) for i_ in range(5) for j_ in range(5 - i_)]); bc0 = bc0 / bc0.sum(1, keepdims=True); K0 = len(bc0)
        sp = np.einsum('kc,rcd->rkd', bc0, P[th0]).reshape(-1, 3); sn = unit(np.einsum('kc,rcd->rkd', bc0, N[th0]).reshape(-1, 3)); su = np.einsum('kc,rcd->rkd', bc0, UV0[th0]).reshape(-1, 2)
        fx = su[:, 0] * S0 - 0.5; fy = su[:, 1] * S0 - 0.5; x0_ = np.clip(np.floor(fx).astype(int), 0, S0 - 2); y0_ = np.clip(np.floor(fy).astype(int), 0, S0 - 2); ax_ = (fx - x0_)[:, None]; ay_ = (fy - y0_)[:, None]
        mm_ = (pic0[y0_, x0_] * (1 - ax_) + pic0[y0_, x0_ + 1] * ax_) * (1 - ay_) + (pic0[y0_ + 1, x0_] * (1 - ax_) + pic0[y0_ + 1, x0_ + 1] * ax_) * ay_
        Tn0, Bn0 = hb.frame(np.repeat(Pu0, K0, 0), np.repeat(Pv0, K0, 0), np.repeat(d0, K0), sn); HS = unit(Tn0 * mm_[:, 0:1] - Bn0 * mm_[:, 1:2] + sn * mm_[:, 2:3]); HP = sp; HN = sn
        tilt0 = np.degrees(np.arccos(np.clip((HS * sn).sum(1), -1, 1))); hinfo = {'points': int(len(HP)), 'from': "the head's own 1024 normal picture, 15 places on each of %d hair rows" % len(th0), 'thePictureTurnsTheNormalDeg_mean_p95': [round(float(tilt0.mean()), 2), round(float(np.percentile(tilt0, 95)), 2)]}
    tree = cKDTree(HP); near = tree.query_ball_point(PP, a.radiusMm / 1000, workers=-1)
    A = np.zeros((m, 3)); sure = np.zeros(m); cnt = np.zeros(m, int)
    for i in range(m):
        ix = np.array(near[i], int)
        if len(ix) < 12: continue
        nn = NN[i]; s = HS[ix]; ix = ix[(s @ nn) > 0.1]
        if len(ix) < 12: continue
        e1 = unit(np.cross(nn, [0.0, 1.0, 0.0]) if abs(nn[1]) < 0.9 else np.cross(nn, [1.0, 0.0, 0.0])); e2 = np.cross(nn, e1); q = HP[ix] - PP[i]; X = np.stack([q @ e1, q @ e2, np.ones(len(ix))], 1); Y = np.stack([HS[ix] @ e1, HS[ix] @ e2], 1)
        coef, *_ = np.linalg.lstsq(X, Y, rcond=None); R = Y - X @ coef; C = R.T @ R / len(ix); w, v = np.linalg.eigh(C); A[i] = v[0, 1] * e1 + v[1, 1] * e2; sure[i] = (w[1] - w[0]) / max(w[1] + w[0], 1e-12); cnt[i] = len(ix)
    # the places' neighbours along the hair's rows
    E = np.unique(np.sort(np.concatenate([pl[T[hair]][:, [0, 1]], pl[T[hair]][:, [1, 2]], pl[T[hair]][:, [2, 0]]]), 1), axis=0); E = E[E[:, 0] != E[:, 1]]; nb = [[] for _ in range(m)]
    for i, j in E: nb[i].append(j); nb[j].append(i)
    none = np.linalg.norm(A, axis=1) < 0.5
    for _ in range(50):                     # a place with no direction of its own takes its neighbours'
        if not none.any(): break
        for i in np.where(none)[0]:
            k = [j for j in nb[i] if not none[j]]
            if k: A[i] = unit(A[k[0]] - (A[k[0]] @ NN[i]) * NN[i]); none[i] = False
    done = np.zeros(m, bool); piece = np.full(m, -1); pieces = 0
    for seed in np.argsort(-sure):
        if done[seed]: continue
        done[seed] = True; piece[seed] = pieces; h = [(-sure[seed], int(seed))]
        while h:
            _, i = heapq.heappop(h)
            for j in nb[i]:
                if done[j]: continue
                if A[j] @ A[i] < 0: A[j] = -A[j]
                done[j] = True; piece[j] = pieces; heapq.heappush(h, (-sure[j], int(j)))
        pieces += 1
    for _ in range(a.smooth):
        A2 = A * (sure[:, None] + 0.05)
        for i, j in E: A2[i] += A[j] * (sure[j] + 0.05) * (1 if A[i] @ A[j] >= 0 else -1); A2[j] += A[i] * (sure[i] + 0.05) * (1 if A[i] @ A[j] >= 0 else -1)
        A = unit(A2 - (A2 * NN).sum(1, keepdims=True) * NN)
    against = int(((A[E[:, 0]] * A[E[:, 1]]).sum(1) < 0).sum())
    d = ((A[E[:, 0]] + A[E[:, 1]]) / 2 * (PP[E[:, 1]] - PP[E[:, 0]])).sum(1); k = len(E); rows = np.concatenate([np.arange(k), np.arange(k)]); cols = np.concatenate([E[:, 1], E[:, 0]]); vals = np.concatenate([np.ones(k), -np.ones(k)])
    c = lsqr(coo_matrix((vals, (rows, cols)), shape=(k, m)).tocsr(), d, atol=1e-12, btol=1e-12, iter_lim=20000)[0]
    for p_ in range(pieces): c[piece == p_] -= c[piece == p_][0]
    c -= c.min()
    # |grad c| on every hair row
    t = pl[T[hair]]; p0, p1, p2 = PP[t[:, 0]], PP[t[:, 1]], PP[t[:, 2]]; e1 = p1 - p0; e2 = p2 - p0; nn = np.cross(e1, e2); ar = np.linalg.norm(nn, axis=1); ok = ar > 1e-12; nn = unit(nn)
    grad = ((c[t[:, 1]] - c[t[:, 0]])[:, None] * np.cross(e2, nn) + (c[t[:, 2]] - c[t[:, 0]])[:, None] * np.cross(nn, e1)) / np.maximum(ar, 1e-12)[:, None]; gl = np.linalg.norm(grad, axis=1)[ok]; wt = ar[ok] / ar[ok].sum()
    def share(lo, hi): return round(float(wt[(gl >= lo) & (gl <= hi)].sum()), 3)
    flow = np.zeros(n, np.float32); flow[hp] = c[place]
    rng = np.random.RandomState(a.seed); widths = []; hisW = None
    if a.widthsFromHis:
        # THE STRAND WIDTHS READ FROM HIS FILE: at a place whose direction is sure, his points within 1.5 mm along the strand are laid out across it in bins of
        # 0.25 mm; his normal's lean across the strands (its straight trend, the head's own curve, taken off) falls through zero at a valley between two strands;
        # a width is the distance between two valleys next to each other, counted only if the lean between them reaches 0.05 either way.
        got = []; read = 0; r = a.radiusMm / 1000; bw = 0.00025; nb_ = int(2 * r / bw)
        for i in np.where((sure >= 0.8) & (cnt >= 200))[0]:
            ix = np.array(near[i], int); nn = NN[i]; ix = ix[(HS[ix] @ nn) > 0.1]; ac = A[i]; al = np.cross(nn, ac); q = HP[ix] - PP[i]; k_ = np.abs(q @ al) <= 0.0015; x_ = (q @ ac)[k_]; s_ = (HS[ix] @ ac)[k_]
            if len(x_) < 60: continue
            b_ = np.clip(((x_ + r) / bw).astype(int), 0, nb_ - 1); cn = np.bincount(b_, minlength=nb_); sm = np.bincount(b_, s_, nb_); okb = cn >= 3
            if okb.sum() < nb_ * 0.7: continue
            xs = (np.arange(nb_) + 0.5) * bw - r; pr_ = np.interp(xs, xs[okb], sm[okb] / cn[okb]); pr_ = pr_ - np.polyval(np.polyfit(xs, pr_, 1), xs); pr_ = np.convolve(pr_, np.ones(3) / 3, mode='same'); read += 1
            z = np.where((pr_[:-1] > 0) & (pr_[1:] <= 0))[0]; zx = xs[z] + bw * pr_[z] / np.maximum(pr_[z] - pr_[z + 1], 1e-12)
            for j in range(len(z) - 1):
                seg = pr_[z[j] + 1:z[j + 1] + 1]
                if len(seg) and seg.max() >= 0.05 and seg.min() <= -0.05: got.append((zx[j + 1] - zx[j]) * 1000)
        got = np.array(got); hisW = {'placesRead': int(read), 'widthsRead': int(len(got)), 'mm_p10_p25_middle_p75_p90': [round(float(v), 2) for v in np.percentile(got, [10, 25, 50, 75, 90])] if len(got) else None, 'mm_mean': round(float(got.mean()), 2) if len(got) else None,
                'window': 'his points within %g mm of the place, so no width over about %g mm can be read' % (a.radiusMm, 2 * a.radiusMm - 2), 'binMm': 0.25}
        if len(got) < 50: raise SystemExit('too few strand widths read from his file: %d' % len(got))
        while sum(widths) < a.tileMm - float(np.percentile(got, 10)): widths.append(float(got[rng.randint(len(got))]))
    while not a.widthsFromHis and sum(widths) < a.tileMm - a.wmin: widths.append(float(rng.uniform(a.wmin, a.wmax)))
    leanInfo = None; lean = None
    if a.leanRow:
        # LEAN LESS WHERE THE HEAD'S OWN NORMAL PICTURE ALREADY HOLDS STRONG LINES: on every hair row 15 places are read from the normal picture; the row's
        # strength is the spread of the picture's lean (x, y) over them; a place takes the mean of its rows' strengths (by area), smoothed once over its neighbours.
        import io
        from PIL import Image
        mat_ = J['materials'][pr['material']]; im_ = J['images'][J['textures'][mat_['normalTexture']['index']]['source']]; bv_ = J['bufferViews'][im_['bufferView']]; o_ = bv_.get('byteOffset', 0)
        npic = np.asarray(Image.open(io.BytesIO(bytes(B[o_:o_ + bv_['byteLength']]))).convert('RGB')).astype(np.float64) / 127.5 - 1; S_ = npic.shape[0]; UV = np.asarray(M['UV'], float); th = T[hair]
        bc = np.array([(i_ + 0.5, j_ + 0.5, 5 - i_ - j_ - 1 + 0.0) for i_ in range(5) for j_ in range(5 - i_)]) ; bc = bc / bc.sum(1, keepdims=True)
        uvs = np.einsum('kc,rcd->rkd', bc, UV[th]); fx = uvs[..., 0] * S_ - 0.5; fy = uvs[..., 1] * S_ - 0.5; x0_ = np.clip(np.floor(fx).astype(int), 0, S_ - 2); y0_ = np.clip(np.floor(fy).astype(int), 0, S_ - 2); ax_ = (fx - x0_)[..., None]; ay_ = (fy - y0_)[..., None]
        smp = (npic[y0_, x0_] * (1 - ax_) + npic[y0_, x0_ + 1] * ax_) * (1 - ay_) + (npic[y0_ + 1, x0_] * (1 - ax_) + npic[y0_ + 1, x0_ + 1] * ax_) * ay_
        rs = np.sqrt(smp[..., 0].var(1) + smp[..., 1].var(1)); ar_ = np.linalg.norm(np.cross(P[th[:, 1]] - P[th[:, 0]], P[th[:, 2]] - P[th[:, 0]]), axis=1)
        num = np.zeros(m); den = np.zeros(m)
        for k_ in range(3): np.add.at(num, pl[th[:, k_]], rs * ar_); np.add.at(den, pl[th[:, k_]], ar_)
        st = num / np.maximum(den, 1e-18); st2 = st.copy(); c2 = np.ones(m)
        for i_, j_ in E: st2[i_] += st[j_]; st2[j_] += st[i_]; c2[i_] += 1; c2[j_] += 1
        st = st2 / c2; lo_, hi_ = np.percentile(st, [a.leanLoPct, a.leanHiPct]); wl = np.clip((hi_ - st) / max(hi_ - lo_, 1e-9), a.leanLeast, 1.0); lean = np.zeros(n, np.float32); lean[hp] = wl[place]
        leanInfo = {'strengthOfThePicturesOwnLines_p10_p40_middle_p80_p90': [round(float(v), 4) for v in np.percentile(st, [10, 40, 50, 80, 90])], 'fullLeanAtOrUnder': round(float(lo_), 4), 'leastLeanAtOrOver': round(float(hi_), 4), 'leastLean': a.leanLeast,
                    'placesAtFullLean': int((wl >= 1).sum()), 'placesAtLeastLean': int((wl <= a.leanLeast).sum()), 'meanLeanOverPlaces': round(float(wl.mean()), 3), 'rowBytes_asWritten_float32OnAllPoints': int(n * 4), 'rowBytes_reckoned_sparseOnTheHairAlone_uint16IndexAndUint8': int(len(hp) * 3)}
    widths = np.array(widths) * a.tileMm / sum(widths); edges = np.concatenate([[0], np.cumsum(widths)]); x = (np.arange(a.texels) + 0.5) * a.tileMm / a.texels; si = np.clip(np.searchsorted(edges, x, side='right') - 1, 0, len(widths) - 1); slopes = 1 - 2 * (x - edges[si]) / widths[si]
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/strand_flow_trial.py', 'head': os.path.basename(a.head), 'headSha256': hashlib.sha256(open(a.head, 'rb').read()).hexdigest(), 'headBytes': os.path.getsize(a.head), 'points': n, 'hairPoints': int(len(hp)), 'hairPlaces': int(m), 'hairRows': int(hair.sum()), 'joinedPiecesOfHair': int(pieces),
           'directionFrom': a.directionFrom, 'his': hinfo, 'radiusMm': a.radiusMm, 'hisPointsReadAtAPlace_least_middle_most': [int(cnt.min()), int(np.median(cnt)), int(cnt.max())], 'placesWithNoDirectionOfTheirOwn': int((cnt < 12).sum()), 'sureness_p10_middle_p90': [round(float(v), 3) for v in np.percentile(sure, [10, 50, 90])],
           'edgesBetweenPlaces': int(k), 'edgesWhoseDirectionsDisagreeAfterTheSetting': against, 'c_mm_least_most': [0.0, round(float(c.max() * 1000), 1)],
           'gradC_onTheHairRows_byArea': {'p5_p25_middle_p75_p95': [round(float(v), 3) for v in np.percentile(gl, [5, 25, 50, 75, 95])], 'shareWithin_0.8_1.25': share(0.8, 1.25), 'shareWithin_0.5_2': share(0.5, 2), 'shareUnder_0.5_theLinesSpread': round(float(wt[gl < 0.5].sum()), 3), 'shareOver_2_theLinesCrowd': round(float(wt[gl > 2].sum()), 3)},
           'pointsWrittenTwice': 0, 'rowBytes_asWritten_float32OnAllPoints': int(n * 4), 'rowBytes_reckoned_sparseOnTheHairAlone_uint16IndexAndFloat32': int(len(hp) * 6),
           'tile': {'widthMm': a.tileMm, 'texels': a.texels, 'texelsAMmAcross': a.texels / a.tileMm, 'strands': int(len(widths)), 'strandWidthsMm': [round(float(w), 2) for w in widths], 'seed': a.seed, 'maxSlope': a.maxSlope, 'bytes_asOneRowOf8BitSlopes': a.texels, 'widthsReadFromHisFile': hisW}, 'leanRow': leanInfo}
    if a.tile: json.dump({'tileM': a.tileMm / 1000, 'maxSlope': a.maxSlope, 'slopes': [round(float(s), 4) for s in slopes]}, open(a.tile, 'w'))
    if a.out:
        B2 = bytearray(B); B2 += b'\x00' * ((-len(B2)) % 4); J['bufferViews'].append({'buffer': 0, 'byteOffset': len(B2), 'byteLength': flow.nbytes, 'target': 34962}); B2.extend(flow.tobytes())
        J['accessors'].append({'bufferView': len(J['bufferViews']) - 1, 'componentType': 5126, 'count': n, 'type': 'SCALAR', 'min': [float(flow.min())], 'max': [float(flow.max())]}); pr['attributes']['_FLOW'] = len(J['accessors']) - 1
        if lean is not None:
            B2 += b'\x00' * ((-len(B2)) % 4); J['bufferViews'].append({'buffer': 0, 'byteOffset': len(B2), 'byteLength': lean.nbytes, 'target': 34962}); B2.extend(lean.tobytes())
            J['accessors'].append({'bufferView': len(J['bufferViews']) - 1, 'componentType': 5126, 'count': n, 'type': 'SCALAR', 'min': [float(lean.min())], 'max': [float(lean.max())]}); pr['attributes']['_FLOWLEAN'] = len(J['accessors']) - 1
        g.save(a.out, J, B2)
        out['out'] = os.path.basename(a.out); out['outSha256'] = hashlib.sha256(open(a.out, 'rb').read()).hexdigest(); out['outBytes'] = os.path.getsize(a.out); out['bytesMore'] = out['outBytes'] - out['headBytes']
    json.dump(out, open(a.json, 'w'), indent=1); print(json.dumps({k_: v for k_, v in out.items() if k_ not in ('tile',)}))

if __name__ == '__main__': main()
