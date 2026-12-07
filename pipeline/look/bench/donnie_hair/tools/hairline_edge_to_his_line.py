"""Trial hs6 (B1934 (2), Vince): the points of the hair's own lower edge (the open side of the named all-hair rows) are laid onto his file's hairline.
No point is added, no row is added or taken; points are moved. A TRIAL: the output is a trial copy, bound nowhere.

  python3 -B hairline_edge_to_his_line.py --head head.glb --out moved.glb --rows rows.json --rowsOut rows.moved.json --his ARRAYS --frames frames.json --key vince.rough
        --kinds kinds.tri.npz --still still.png --box x0,y0,x1,y1 [--liftMm 0.6] [--mesh head] --json out.json

THE EDGE: the head's points are joined where they lie at one place (0.001 mm); a side of a named row that no other row holds is an open side; its ends are the edge's points.
THE POINTS MOVED: the edge's points whose place in --still (a game still of this head, stood by its record as tools/still_rows.py stands it) lies in --box.
HIS HAIRLINE: the sides of Brandon's file that a hair triangle (kind 2) and a skin triangle (kind 1) share, taken into the head's frame (frames[key]: place x s + t), mm.
A POINT'S NEW PLACE (the rule of the second make; the first rule, his hairline's nearest place set on the nearest all-skin row, was dropped before any step or
drawing: his hairline's places lie 4 to 7 mm BEHIND the head's skin along the camera's line, so "nearest" set the edge 3 to 6 px above his line in the still):
his hairline's sides are stood by the still's record; in the point's own column of the still, his hairline's y nearest the point's y (of his sides whose depth is
within 30 mm of the nearest of his sides in the box; a point with no such side in its column is left where it is and told); at that px, the foremost of the head's
rows that are all skin or hair and skin, and the place on it that the px shows; from that place --liftMm outward along that row's own facing (so that the hair's
edge, not a crossing of hair rows and skin rows, is what the camera sees). The still is the seat's own view at rest: the rule is of that view, and says nothing of
another. Every point of the head that lay at the old place goes to the new one; nothing else of the file is changed (unwrapping, normals, shapes, pictures stay).
--rowsOut: the rows of --rows with their places as moved, for tools/hairline_step.py to run on --out.
Told: each moved point (its numbers, old and new place, how far, his hairline's y in its column, the skin row, its px before and after), the spacing of the moved points along the edge before and after, every row that holds a moved point (kind, area before and after, how far its
facing turned), and the rows that turned over 90 degrees (none may).
"""
import sys, os, json, argparse, hashlib
import numpy as np
from collections import defaultdict
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo'))
import ear_glbio as g
import still_rows as sr

def his_line(his, frames, key, kinds):
    F = json.load(open(frames))[key]; H = (np.load(his + '/P.npy') * F['s'] + np.array(F['t'])) * 1000; I = np.load(his + '/I.npy').astype(np.int64); K = np.load(kinds)['kind']
    keep = (K == 1) | (K == 2); I = I[keep]; K = K[keep]; _, rep = np.unique(np.round(H, 4), axis=0, return_inverse=True); rep = rep.ravel(); first = np.zeros(rep.max() + 1, np.int64); first[rep] = np.arange(len(H)); W = rep[I]
    e = np.concatenate([W[:, [0, 1]], W[:, [1, 2]], W[:, [2, 0]]]); e.sort(1); k = np.concatenate([K, K, K]); code = e[:, 0] * (rep.max() + 1) + e[:, 1]; o = np.argsort(code, kind='stable'); code = code[o]; k = k[o]; e = e[o]
    same = code[1:] == code[:-1]; m = same & (k[1:] != k[:-1]); return H[first[e[:-1][m][:, 0]]], H[first[e[:-1][m][:, 1]]]

def main():
    ap = argparse.ArgumentParser()
    for k in ('head', 'out', 'rows', 'rowsOut', 'his', 'frames', 'key', 'kinds', 'still', 'box', 'json'): ap.add_argument('--' + k, required=True)
    ap.add_argument('--liftMm', type=float, default=0.6); ap.add_argument('--mesh', default='head'); a = ap.parse_args(); box = [int(v) for v in a.box.split(',')]
    J, B = g.load(a.head); M = g.read_mesh(J, B, a.mesh); T = M['T']; P = M['P'].astype(float) * 1000; part = M['part'].ravel(); R = json.load(open(a.rows)); rows = np.array(R['rows'], np.int64)
    off = float(np.abs(P[T[rows]] - np.array(R['rowPlacesMm'], float).reshape(-1, 3, 3)).max())
    if off > 1e-2: print('STOP: the rows do not lie on this head (largest gap %.3f mm)' % off); sys.exit(2)
    _, rep = np.unique(np.round(P, 3), axis=0, return_inverse=True); rep = rep.ravel(); Tw = rep[T]; first = np.zeros(rep.max() + 1, np.int64); first[rep] = np.arange(len(P)); isl = np.zeros(len(T), bool); isl[rows] = True
    ed = defaultdict(list)
    for t, (p, q, r) in enumerate(Tw):
        for u, v in ((p, q), (q, r), (r, p)): ed[(min(u, v), max(u, v))].append(t)
    openE = [e for e, ts in ed.items() if len(ts) == 1 and isl[ts[0]]]; rec = json.load(open(a.still + '.record.json')); S = sr.stand(M, rec)
    inbox = lambda w: box[0] <= S[first[w], 0] < box[2] and box[1] <= S[first[w], 1] < box[3]; pts = sorted({int(w) for e in openE for w in e if inbox(w)})
    A, Bq = his_line(a.his, a.frames, a.key, a.kinds); SA = sr.stand({'P': A / 1000}, rec); SB = sr.stand({'P': Bq / 1000}, rec)
    inb = (SA[:, 0] >= box[0]) & (SA[:, 0] < box[2]) & (SA[:, 1] >= box[1]) & (SA[:, 1] < box[3]); zmin = float(SA[inb, 2].min()); near = SA[:, 2] < zmin + 0.03; dx = SB[:, 0] - SA[:, 0]
    kindSkin = ((part[T] == 0) | (part[T] == 6)).all(1) & ~(part[T] == 6).all(1)
    def his_y(x, y):
        m = near & (np.minimum(SA[:, 0], SB[:, 0]) <= x) & (np.maximum(SA[:, 0], SB[:, 0]) >= x) & (np.abs(dx) > 1e-9)
        if not m.any(): return None
        ys = SA[m, 1] + (SB[m, 1] - SA[m, 1]) * (x - SA[m, 0]) / dx[m]; return float(ys[np.abs(ys - y).argmin()])
    def skin_at(x, y):
        best = None
        for t in np.where(kindSkin)[0]:
            p = S[T[t]]
            if x < p[:, 0].min() or x > p[:, 0].max() or y < p[:, 1].min() or y > p[:, 1].max() or (p[:, 2] <= 0).any(): continue
            d = (p[1, 0] - p[0, 0]) * (p[2, 1] - p[0, 1]) - (p[2, 0] - p[0, 0]) * (p[1, 1] - p[0, 1])
            if d >= 0: continue
            w1 = ((x - p[0, 0]) * (p[2, 1] - p[0, 1]) - (p[2, 0] - p[0, 0]) * (y - p[0, 1])) / d; w2 = ((p[1, 0] - p[0, 0]) * (y - p[0, 1]) - (x - p[0, 0]) * (p[1, 1] - p[0, 1])) / d; w0 = 1 - w1 - w2
            if min(w0, w1, w2) < 0: continue
            z = w0 * p[0, 2] + w1 * p[1, 2] + w2 * p[2, 2]
            if best is None or z < best[0]: iz = np.array([w0 / p[0, 2], w1 / p[1, 2], w2 / p[2, 2]]); q = P[T[t]]; n = np.cross(q[1] - q[0], q[2] - q[0]); best = (z, (iz / iz.sum()) @ q, n / np.linalg.norm(n), int(t))
        return best
    Pn = P.copy(); moved = []; left = []
    for w in list(pts):
        i = first[w]; old = P[i].copy(); x, y = S[i, :2]; yq = his_y(x, y); b = skin_at(x, yq) if yq is not None else None
        if b is None: left.append({'point': int(i), 'px': [round(float(x), 1), round(float(y), 1)], 'why': 'his hairline has no side in this column' if yq is None else 'no skin row at his hairline\'s px'}); pts.remove(w); continue
        new = b[1] + b[2] * a.liftMm; cop = np.where(rep == w)[0]; Pn[cop] = new
        moved.append({'points': [int(v) for v in cop], 'oldMm': [round(float(v), 3) for v in old], 'newMm': [round(float(v), 3) for v in new], 'movedMm': round(float(np.linalg.norm(new - old)), 2), 'hisHairlinesYInThisColumn': round(yq, 1), 'skinRow': b[3], 'pxBefore': [round(float(x), 1), round(float(y), 1)]})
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
           'moved': moved, 'leftWhereTheyAre': left, 'spacingAlongTheEdge': spacing, 'rowsHoldingAMovedPoint': rowsTold, 'rowsTurnedOver90Deg': [r['row'] for r in rowsTold if r['facingTurnedDeg'] > 90], 'largestMoveMm': max(m['movedMm'] for m in moved) if moved else 0}
    json.dump(out, open(a.json, 'w'), indent=1)
    for m in moved: print(m['points'], 'moved %.2f mm' % m['movedMm'], '| px', m['pxBefore'], '->', m['pxAfter'], '| his line y', m['hisHairlinesYInThisColumn'], '| skin row', m['skinRow'])
    print('left where they are', left)
    print('spacing', [(s['beforeMm'], s['afterMm']) for s in spacing]); print('rows touched', len(rowsTold), 'named', sum(r['named'] for r in rowsTold), '| turned over 90:', out['rowsTurnedOver90Deg'], '| most turn', max(r['facingTurnedDeg'] for r in rowsTold) if rowsTold else 0)
    print('out', out['outSha256'][:8], out['outBytes'], 'B (%+d)' % out['bytesMore'])

if __name__ == '__main__': main()
