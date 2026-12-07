"""Trial hs6 (B1934 (2), Vince): the points of the hair's own lower edge (the open side of the named all-hair rows) are laid onto his file's hairline.
No point is added, no row is added or taken; points are moved. A TRIAL: the output is a trial copy, bound nowhere.

  python3 -B hairline_edge_to_his_line.py --head head.glb --out moved.glb --rows rows.json --rowsOut rows.moved.json --his ARRAYS --frames frames.json --key vince.rough
        --kinds kinds.tri.npz --still still.png --box x0,y0,x1,y1 [--liftMm 0.3] [--mesh head] --json out.json

THE EDGE: the head's points are joined where they lie at one place (0.001 mm); a side of a named row that no other row holds is an open side; its ends are the edge's points.
THE POINTS MOVED: the edge's points whose place in --still (a game still of this head, stood by its record as tools/still_rows.py stands it) lies in --box.
HIS HAIRLINE: the sides of Brandon's file that a hair triangle (kind 2) and a skin triangle (kind 1) share, taken into the head's frame (frames[key]: place x s + t), mm.
A POINT'S NEW PLACE: the place of his hairline nearest the point; from it the nearest place on the head's own all-skin rows (_PART 0); from that, --liftMm outward
along that row's own facing (so that the hair's edge, not a crossing of hair rows and skin rows, is what a camera sees). Every point of the head that lay at the
old place goes to the new one; nothing else of the file is changed (unwrapping, normals, shapes, pictures stay).
--rowsOut: the rows of --rows with their places as moved, for tools/hairline_step.py to run on --out.
Told: each moved point (its numbers, old and new place, how far, its distance to his hairline before, how far his hairline's place lies from the head's skin, its px
before and after), the spacing of the moved points along the edge before and after, every row that holds a moved point (kind, area before and after, how far its
facing turned), and the rows that turned over 90 degrees (none may).
"""
import sys, os, json, argparse, hashlib
import numpy as np
from collections import defaultdict
from scipy.spatial import cKDTree
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo'))
import ear_glbio as g
import still_rows as sr

def closest_on_tri(p, a, b, c):
    """closest point of triangle abc to p (Ericson)"""
    ab = b - a; ac = c - a; ap = p - a; d1 = ab @ ap; d2 = ac @ ap
    if d1 <= 0 and d2 <= 0: return a
    bp = p - b; d3 = ab @ bp; d4 = ac @ bp
    if d3 >= 0 and d4 <= d3: return b
    vc = d1 * d4 - d3 * d2
    if vc <= 0 and d1 >= 0 and d3 <= 0: return a + ab * (d1 / (d1 - d3))
    cp = p - c; d5 = ab @ cp; d6 = ac @ cp
    if d6 >= 0 and d5 <= d6: return c
    vb = d5 * d2 - d1 * d6
    if vb <= 0 and d2 >= 0 and d6 <= 0: return a + ac * (d2 / (d2 - d6))
    va = d3 * d6 - d5 * d4
    if va <= 0 and (d4 - d3) >= 0 and (d5 - d6) >= 0: return b + (c - b) * ((d4 - d3) / ((d4 - d3) + (d5 - d6)))
    den = 1.0 / (va + vb + vc); return a + ab * (vb * den) + ac * (vc * den)

def his_line(his, frames, key, kinds):
    F = json.load(open(frames))[key]; H = (np.load(his + '/P.npy') * F['s'] + np.array(F['t'])) * 1000; I = np.load(his + '/I.npy').astype(np.int64); K = np.load(kinds)['kind']
    keep = (K == 1) | (K == 2); I = I[keep]; K = K[keep]; _, rep = np.unique(np.round(H, 4), axis=0, return_inverse=True); rep = rep.ravel(); first = np.zeros(rep.max() + 1, np.int64); first[rep] = np.arange(len(H)); W = rep[I]
    e = np.concatenate([W[:, [0, 1]], W[:, [1, 2]], W[:, [2, 0]]]); e.sort(1); k = np.concatenate([K, K, K]); code = e[:, 0] * (rep.max() + 1) + e[:, 1]; o = np.argsort(code, kind='stable'); code = code[o]; k = k[o]; e = e[o]
    same = code[1:] == code[:-1]; m = same & (k[1:] != k[:-1]); return H[first[e[:-1][m][:, 0]]], H[first[e[:-1][m][:, 1]]]

def main():
    ap = argparse.ArgumentParser()
    for k in ('head', 'out', 'rows', 'rowsOut', 'his', 'frames', 'key', 'kinds', 'still', 'box', 'json'): ap.add_argument('--' + k, required=True)
    ap.add_argument('--liftMm', type=float, default=0.3); ap.add_argument('--mesh', default='head'); a = ap.parse_args(); box = [int(v) for v in a.box.split(',')]
    J, B = g.load(a.head); M = g.read_mesh(J, B, a.mesh); T = M['T']; P = M['P'].astype(float) * 1000; part = M['part'].ravel(); R = json.load(open(a.rows)); rows = np.array(R['rows'], np.int64)
    off = float(np.abs(P[T[rows]] - np.array(R['rowPlacesMm'], float).reshape(-1, 3, 3)).max())
    if off > 1e-2: print('STOP: the rows do not lie on this head (largest gap %.3f mm)' % off); sys.exit(2)
    _, rep = np.unique(np.round(P, 3), axis=0, return_inverse=True); rep = rep.ravel(); Tw = rep[T]; first = np.zeros(rep.max() + 1, np.int64); first[rep] = np.arange(len(P)); isl = np.zeros(len(T), bool); isl[rows] = True
    ed = defaultdict(list)
    for t, (p, q, r) in enumerate(Tw):
        for u, v in ((p, q), (q, r), (r, p)): ed[(min(u, v), max(u, v))].append(t)
    openE = [e for e, ts in ed.items() if len(ts) == 1 and isl[ts[0]]]; rec = json.load(open(a.still + '.record.json')); S = sr.stand(M, rec)
    inbox = lambda w: box[0] <= S[first[w], 0] < box[2] and box[1] <= S[first[w], 1] < box[3]; pts = sorted({int(w) for e in openE for w in e if inbox(w)})
    A, Bq = his_line(a.his, a.frames, a.key, a.kinds); ab = Bq - A; ab2 = np.maximum((ab * ab).sum(1), 1e-12)
    def on_line(p): t = np.clip(((p - A) * ab).sum(1) / ab2, 0, 1); q = A + ab * t[:, None]; d = np.linalg.norm(q - p, axis=1); i = int(d.argmin()); return q[i], float(d[i])
    skinRows = np.where((part[T] == 0).all(1))[0]; cen = P[T[skinRows]].mean(1); tree = cKDTree(cen)
    def on_skin(q):
        best = None
        for i in tree.query(q, k=40)[1]:
            r = skinRows[i]; c = closest_on_tri(q, *P[T[r]]); d = np.linalg.norm(c - q)
            if best is None or d < best[0]: best = (d, c, r)
        d, c, r = best; p3 = P[T[r]]; n = np.cross(p3[1] - p3[0], p3[2] - p3[0]); return c, n / np.linalg.norm(n), float(d), int(r)
    Pn = P.copy(); moved = []
    for w in pts:
        old = P[first[w]].copy(); q, dl = on_line(old); c, n, ds, r = on_skin(q); new = c + n * a.liftMm; cop = np.where(rep == w)[0]; Pn[cop] = new
        moved.append({'points': [int(v) for v in cop], 'oldMm': [round(float(v), 3) for v in old], 'newMm': [round(float(v), 3) for v in new], 'movedMm': round(float(np.linalg.norm(new - old)), 2), 'toHisHairlineBeforeMm': round(dl, 2), 'hisHairlinesPlaceToTheHeadsSkinMm': round(ds, 3), 'skinRow': r, 'pxBefore': [round(float(v), 1) for v in S[first[w], :2]]})
    M2 = dict(M); M2['P'] = Pn / 1000; S2 = sr.stand(M2, rec)
    for m in moved: m['pxAfter'] = [round(float(v), 1) for v in S2[m['points'][0], :2]]
    chain = [e for e in openE if e[0] in pts and e[1] in pts]; spacing = [{'points': [int(first[e[0]]), int(first[e[1]])], 'beforeMm': round(float(np.linalg.norm(P[first[e[0]]] - P[first[e[1]]])), 2), 'afterMm': round(float(np.linalg.norm(Pn[first[e[0]]] - Pn[first[e[1]]])), 2)} for e in chain]
    allmoved = np.isin(rep, pts); touched = np.where(allmoved[T].any(1))[0]; names = lambda t: 'allHair' if (part[T[t]] == 6).all() else ('allSkin' if (part[T[t]] == 0).all() else ('hairAndSkin' if ((part[T[t]] == 6) | (part[T[t]] == 0)).all() else 'other')); rowsTold = []
    for t in touched:
        n0 = np.cross(P[T[t, 1]] - P[T[t, 0]], P[T[t, 2]] - P[T[t, 0]]); n1 = np.cross(Pn[T[t, 1]] - Pn[T[t, 0]], Pn[T[t, 2]] - Pn[T[t, 0]]); a0 = np.linalg.norm(n0) / 2; a1 = np.linalg.norm(n1) / 2
        turn = float(np.degrees(np.arccos(np.clip(n0 @ n1 / max(4 * a0 * a1, 1e-12), -1, 1)))) if a0 > 1e-9 and a1 > 1e-9 else 180.0
        rowsTold.append({'row': int(t), 'named': bool(isl[t]), 'kind': names(t), 'areaBeforeMm2': round(float(a0), 2), 'areaAfterMm2': round(float(a1), 2), 'facingTurnedDeg': round(turn, 1)})
    at = g.mesh(J, B, a.mesh)[1]['attributes']['POSITION']; g.put(J, B, at, Pn / 1000); g.save(a.out, J, B); sha = lambda f: hashlib.sha256(open(f, 'rb').read()).hexdigest()
    R2 = dict(R); R2['rowPlacesMm'] = [[[round(float(v), 4) for v in p] for p in tri] for tri in (g.read_mesh(*g.load(a.out), a.mesh)['P'].astype(float) * 1000)[T[rows]]]; R2['movedBy'] = 'pipeline/look/bench/donnie_hair/tools/hairline_edge_to_his_line.py'; R2['movedFrom'] = os.path.basename(a.rows); json.dump(R2, open(a.rowsOut, 'w'))
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/hairline_edge_to_his_line.py', 'head': os.path.basename(a.head), 'headSha256': sha(a.head), 'out': os.path.basename(a.out), 'outSha256': sha(a.out), 'outBytes': os.path.getsize(a.out), 'bytesMore': os.path.getsize(a.out) - os.path.getsize(a.head),
           'points': int(len(P)), 'pointsMore': 0, 'rows': int(len(T)), 'still': os.path.basename(a.still), 'box': box, 'liftMm': a.liftMm, 'hisHairlinesSides': int(len(A)), 'openSidesOfTheNamedRows': len(openE), 'placesMoved': len(moved), 'pointsMoved': int(allmoved.sum()),
           'moved': moved, 'spacingAlongTheEdge': spacing, 'rowsHoldingAMovedPoint': rowsTold, 'rowsTurnedOver90Deg': [r['row'] for r in rowsTold if r['facingTurnedDeg'] > 90], 'largestMoveMm': max(m['movedMm'] for m in moved) if moved else 0}
    json.dump(out, open(a.json, 'w'), indent=1)
    for m in moved: print(m['points'], 'moved %.2f mm' % m['movedMm'], '| to his line before %.2f' % m['toHisHairlineBeforeMm'], '| px', m['pxBefore'], '->', m['pxAfter'], '| his line to skin %.3f' % m['hisHairlinesPlaceToTheHeadsSkinMm'])
    print('spacing', [(s['beforeMm'], s['afterMm']) for s in spacing]); print('rows touched', len(rowsTold), 'named', sum(r['named'] for r in rowsTold), '| turned over 90:', out['rowsTurnedOver90Deg'], '| most turn', max(r['facingTurnedDeg'] for r in rowsTold) if rowsTold else 0)
    print('out', out['outSha256'][:8], out['outBytes'], 'B (%+d)' % out['bytesMore'])

if __name__ == '__main__': main()
