"""A trial on a COPY of a head (B2024 (3), B2042 (5), Donnie: the tile turned over the ear): the flow row `_FLOW` laid anew with its direction turned in one place.
The output is a trial copy; no picture, point or row of three points is changed, only the point rows `_FLOW` and `_FLOWG`. Nothing is bound.

  python3 -B strand_flow_turn_trial.py --head trial_with_FLOW_and_FLOWG.glb --still still.png --box x0,y0,x1,y1 --deg d [--feather 40] [--out trial.glb] --json out.json

WHERE: the all-hair rows that face the still's camera (tools/still_rows.py stand, RECKONED from the still's own record) weigh 1 where their middle falls in --box of
the still and fall straight to 0 at --feather px outside it; every other row weighs 0.
WHAT: on each row c's straight slope (as tools/strand_flow_bend_trial.py reckons it) is turned about the row's own normal by --deg times the row's weight; c is then
sought anew, by least squares over the rows' edges (weighted by area), at the places that touch a weighing row; every other place keeps its c.
`_FLOWG` is then laid anew from the new c by strand_flow_bend_trial.py's own rule. `_FLOWLEAN`, the tile and everything else stay.
TOLD: the way of c's level lines in --box of the still before and after (degrees from level, positive where the lines fall to the right, as tools/hair_line_way.py
says it; by the px of the box that an all-hair row is nearest at, each px its row's straight lines; a RECKONING of the tile's lines alone, not of the still), the
rate of c on the weighing rows before and after (1 = the tile's own spacing), the places moved and how far c moved (mm).
Without --out nothing is written but the json.
"""
import sys, os, json, argparse, hashlib
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.linalg import lsqr
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo'))
import ear_glbio as g
from still_rows import stand, raster

def unit(v): return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-12)

def slopes(P, th, c):
    e1 = P[th[:, 1]] - P[th[:, 0]]; e2 = P[th[:, 2]] - P[th[:, 0]]; nt = np.cross(e1, e2); n2 = np.maximum((nt * nt).sum(1), 1e-30)
    return ((c[th[:, 1]] - c[th[:, 0]])[:, None] * np.cross(e2, nt) + (c[th[:, 2]] - c[th[:, 0]])[:, None] * np.cross(nt, e1)) / n2[:, None], unit(nt), 0.5 * np.sqrt(n2)

def way(S, T, c, ids, hair):
    """the level lines' way over the px of the box that an all-hair row is nearest at"""
    on = (ids >= 0) & hair[np.clip(ids, 0, None)]; t = T[ids[on]]; a = S[t[:, 1], :2] - S[t[:, 0], :2]; b = S[t[:, 2], :2] - S[t[:, 0], :2]; det = a[:, 0] * b[:, 1] - a[:, 1] * b[:, 0]; ok = np.abs(det) > 1e-12
    d1 = c[t[:, 1]] - c[t[:, 0]]; d2 = c[t[:, 2]] - c[t[:, 0]]; gx = (d1 * b[:, 1] - d2 * a[:, 1]) / np.where(ok, det, 1); gy = (a[:, 0] * d2 - b[:, 0] * d1) / np.where(ok, det, 1); gx, gy = gx[ok], gy[ok]
    lx, ly = -gy, gx; th = np.arctan2(ly, lx); s = np.sin(2 * th).mean(); k = np.cos(2 * th).mean(); w = np.degrees(0.5 * np.arctan2(s, k)); return round(float(w), 2), round(float(np.hypot(s, k)), 3), int(ok.sum())

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--still', required=True); ap.add_argument('--box', required=True); ap.add_argument('--deg', type=float, required=True); ap.add_argument('--feather', type=float, default=40)
    ap.add_argument('--out'); ap.add_argument('--json', required=True); ap.add_argument('--hair', type=int, default=6); a = ap.parse_args(); sha = lambda f: hashlib.sha256(open(f, 'rb').read()).hexdigest()
    J, B = g.load(a.head); mi, pr = g.mesh(J, B, 'head'); M = g.read_mesh(J, B, 'head'); P = M['P']; T = M['T']; N = unit(M['N']); part = M['part'].ravel(); n = len(P); rec = json.load(open(a.still + '.record.json'))
    if '_FLOW' not in pr['attributes'] or '_FLOWG' not in pr['attributes']: print('STOP: the head carries no point rows _FLOW and _FLOWG'); sys.exit(2)
    c = g.acc(J, B, pr['attributes']['_FLOW']).astype(np.float64).ravel(); hair = (part[T] == a.hair).all(1); th = T[hair]; hp = np.unique(th)
    key = np.round(P[hp] * 1e6).astype(np.int64); _, first, place = np.unique(key, axis=0, return_index=True, return_inverse=True); place = place.ravel(); m = len(first); pl = np.full(n, -1); pl[hp] = place; cp = np.zeros(m); cp[place] = c[hp]
    box = [int(v) for v in a.box.split(',')]; x0, y0, x1, y1 = box; S = stand(M, rec); s = S[th]; mid = s[:, :, :2].mean(1)
    front = ((s[:, 1, 0] - s[:, 0, 0]) * (s[:, 2, 1] - s[:, 0, 1]) - (s[:, 2, 0] - s[:, 0, 0]) * (s[:, 1, 1] - s[:, 0, 1])) < 0
    dx = np.maximum(np.maximum(x0 - mid[:, 0], mid[:, 0] - x1), 0); dy = np.maximum(np.maximum(y0 - mid[:, 1], mid[:, 1] - y1), 0); w = np.clip(1 - np.hypot(dx, dy) / max(a.feather, 1e-9), 0, 1) * front
    gt, nt, area = slopes(P, th, c); ang = np.radians(a.deg) * w; k = nt; g2 = gt * np.cos(ang)[:, None] + np.cross(k, gt) * np.sin(ang)[:, None] + k * ((k * gt).sum(1) * (1 - np.cos(ang)))[:, None]
    free = np.zeros(m, bool); free[pl[th[w > 0]].ravel()] = True; fi = np.full(m, -1); fi[free] = np.arange(free.sum()); rows = np.nonzero(free[pl[th]].any(1))[0]; I = []; Jc = []; V = []; R = []; q = 0
    for t in rows:
        wt = np.sqrt(area[t])
        for i, j in ((0, 1), (1, 2), (2, 0)):
            pi, pj = pl[th[t, i]], pl[th[t, j]]; r = float(g2[t] @ (P[th[t, j]] - P[th[t, i]])) * wt
            if free[pj]: I.append(q); Jc.append(fi[pj]); V.append(wt)
            else: r -= wt * cp[pj]
            if free[pi]: I.append(q); Jc.append(fi[pi]); V.append(-wt)
            else: r += wt * cp[pi]
            R.append(r); q += 1
    cn = cp.copy()
    if free.sum() and a.deg != 0:
        A = coo_matrix((V, (I, Jc)), shape=(q, int(free.sum()))).tocsr(); x = lsqr(A, np.array(R) - A @ cp[free], atol=1e-12, btol=1e-12, iter_lim=20000)[0]; cn[free] = cp[free] + x
    c2 = c.copy(); c2[hp] = cn[place]; gn, _, _ = slopes(P, th, c2); ids = raster(S, T, box); hall = (part[T] == a.hair).all(1)
    NN = np.zeros((m, 3)); np.add.at(NN, place, N[hp]); NN = unit(NN); G = np.zeros((m, 3)); W = np.zeros(m)
    for kk in range(3): np.add.at(G, pl[th[:, kk]], gn * area[:, None]); np.add.at(W, pl[th[:, kk]], area)
    G /= np.maximum(W, 1e-30)[:, None]; G -= (G * NN).sum(1, keepdims=True) * NN; rowG = np.zeros((n, 3), np.float32); rowG[hp] = G[place].astype(np.float32)
    turned = np.degrees(np.arctan2((np.cross(gt, gn) * nt).sum(1), (gt * gn).sum(1))); ww = w > 0.5
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/strand_flow_turn_trial.py', 'head': os.path.basename(a.head), 'headSha256': sha(a.head), 'still': os.path.basename(a.still), 'stillSha256': sha(a.still), 'forward': rec['asDrawn']['headsForwardInTheRoom'],
           'cameraOfThisStill': rec.get('cameraOfThisStill'), 'box_x0_y0_x1_y1': box, 'featherPx': a.feather, 'degAsked': a.deg, 'allHairRows': int(hair.sum()), 'rowsThatWeigh': int((w > 0).sum()), 'rowsOfWeightOverHalf': int(ww.sum()), 'placesSoughtAnew': int(free.sum()),
           'cMoved_mm_mean_most': [round(float(np.abs(cn - cp)[free].mean() * 1000), 3), round(float(np.abs(cn - cp).max() * 1000), 3)] if free.sum() else [0, 0],
           'slopeTurnedOnRowsOfWeightOverHalf_deg_mean': round(float(turned[ww].mean()), 2) if ww.sum() else None,
           'rateOfC_onRowsOfWeightOverHalf_middle': {'before': round(float(np.median(np.linalg.norm(gt[ww], axis=1))), 3), 'after': round(float(np.median(np.linalg.norm(gn[ww], axis=1))), 3)} if ww.sum() else None,
           'linesWayInBox_reckoned_deg_oneWayness_px': {'before': way(S, T, c, ids, hall), 'after': way(S, T, c2, ids, hall)}}
    if a.out:
        g.put(J, B, pr['attributes']['_FLOW'], c2.astype(np.float32)); g.put(J, B, pr['attributes']['_FLOWG'], rowG); g.save(a.out, J, B); out['out'] = os.path.basename(a.out); out['outSha256'] = sha(a.out); out['outBytes'] = os.path.getsize(a.out)
    json.dump(out, open(a.json, 'w'), indent=1); print(json.dumps(out))

if __name__ == '__main__': main()
