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
    ap.add_argument('--his', default='/tmp/tripo/donnie'); ap.add_argument('--hisNormal', default='/tmp/tripo/donnie/image2.png'); ap.add_argument('--frames', default=os.path.join(HERE, '..', 'tripo', 'hair.on_head.frames.json')); ap.add_argument('--key', default='donnie.rough'); ap.add_argument('--kept', default=os.path.join(HERE, '..', 'tripo', 'donnie.hair.kept.npz'))
    a = ap.parse_args(); J, B = g.load(a.head); mi, pr = g.mesh(J, B, 'head'); M = g.read_mesh(J, B, 'head'); P = M['P']; T = M['T']; N = unit(M['N']); part = M['part'].ravel(); n = len(P)
    hair = (part[T] == a.hair).all(1); hp = np.unique(T[hair]); key = np.round(P[hp] * 1e6).astype(np.int64); _, first, place = np.unique(key, axis=0, return_index=True, return_inverse=True); place = place.ravel(); m = len(first)
    pl = np.full(n, -1); pl[hp] = place; PP = P[hp][first]; NN = np.zeros((m, 3)); np.add.at(NN, place, N[hp]); NN = unit(NN)
    HP, HS, HN, hinfo = hb.his_normals(a); tree = cKDTree(HP); near = tree.query_ball_point(PP, a.radiusMm / 1000, workers=-1)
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
    rng = np.random.RandomState(a.seed); widths = []
    while sum(widths) < a.tileMm - a.wmin: widths.append(float(rng.uniform(a.wmin, a.wmax)))
    widths = np.array(widths) * a.tileMm / sum(widths); edges = np.concatenate([[0], np.cumsum(widths)]); x = (np.arange(a.texels) + 0.5) * a.tileMm / a.texels; si = np.clip(np.searchsorted(edges, x, side='right') - 1, 0, len(widths) - 1); slopes = 1 - 2 * (x - edges[si]) / widths[si]
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/strand_flow_trial.py', 'head': os.path.basename(a.head), 'headSha256': hashlib.sha256(open(a.head, 'rb').read()).hexdigest(), 'headBytes': os.path.getsize(a.head), 'points': n, 'hairPoints': int(len(hp)), 'hairPlaces': int(m), 'hairRows': int(hair.sum()), 'joinedPiecesOfHair': int(pieces),
           'his': hinfo, 'radiusMm': a.radiusMm, 'hisPointsReadAtAPlace_least_middle_most': [int(cnt.min()), int(np.median(cnt)), int(cnt.max())], 'placesWithNoDirectionOfTheirOwn': int((cnt < 12).sum()), 'sureness_p10_middle_p90': [round(float(v), 3) for v in np.percentile(sure, [10, 50, 90])],
           'edgesBetweenPlaces': int(k), 'edgesWhoseDirectionsDisagreeAfterTheSetting': against, 'c_mm_least_most': [0.0, round(float(c.max() * 1000), 1)],
           'gradC_onTheHairRows_byArea': {'p5_p25_middle_p75_p95': [round(float(v), 3) for v in np.percentile(gl, [5, 25, 50, 75, 95])], 'shareWithin_0.8_1.25': share(0.8, 1.25), 'shareWithin_0.5_2': share(0.5, 2), 'shareUnder_0.5_theLinesSpread': round(float(wt[gl < 0.5].sum()), 3), 'shareOver_2_theLinesCrowd': round(float(wt[gl > 2].sum()), 3)},
           'pointsWrittenTwice': 0, 'rowBytes_asWritten_float32OnAllPoints': int(n * 4), 'rowBytes_reckoned_sparseOnTheHairAlone_uint16IndexAndFloat32': int(len(hp) * 6),
           'tile': {'widthMm': a.tileMm, 'texels': a.texels, 'texelsAMmAcross': a.texels / a.tileMm, 'strands': int(len(widths)), 'strandWidthsMm': [round(float(w), 2) for w in widths], 'seed': a.seed, 'maxSlope': a.maxSlope, 'bytes_asOneRowOf8BitSlopes': a.texels}}
    if a.tile: json.dump({'tileM': a.tileMm / 1000, 'maxSlope': a.maxSlope, 'slopes': [round(float(s), 4) for s in slopes]}, open(a.tile, 'w'))
    if a.out:
        B2 = bytearray(B); B2 += b'\x00' * ((-len(B2)) % 4); J['bufferViews'].append({'buffer': 0, 'byteOffset': len(B2), 'byteLength': flow.nbytes, 'target': 34962}); B2.extend(flow.tobytes())
        J['accessors'].append({'bufferView': len(J['bufferViews']) - 1, 'componentType': 5126, 'count': n, 'type': 'SCALAR', 'min': [float(flow.min())], 'max': [float(flow.max())]}); pr['attributes']['_FLOW'] = len(J['accessors']) - 1; g.save(a.out, J, B2)
        out['out'] = os.path.basename(a.out); out['outSha256'] = hashlib.sha256(open(a.out, 'rb').read()).hexdigest(); out['outBytes'] = os.path.getsize(a.out); out['bytesMore'] = out['outBytes'] - out['headBytes']
    json.dump(out, open(a.json, 'w'), indent=1); print(json.dumps({k_: v for k_, v in out.items() if k_ not in ('tile',)}))

if __name__ == '__main__': main()
