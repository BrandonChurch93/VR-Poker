#!/usr/bin/env python3
"""Row BL (Donnie, the lines at the back of the head): a TRIAL copy of a head whose large all-hair rows in a zone are SPLIT into smaller ones. Bound nowhere.

  python3 -B hair_rows_split_trial.py --head in.glb --out trial.glb --zone x0,x1,y0,y1,z0,z1 --minLen 12 --json out.json [--passes 4] [--mesh head] [--hair 6]

WHY: the page's strand count at a px is the mix of each point's own straight forecast (src/faces/strand-tile.ts, read only); where the strands' way turns across a
row the level lines break at the row's edges by about the turn across the row (px_flow_way.py). Smaller rows carry the same turn in smaller breaks.
WHAT: in each pass every EDGE of the mesh whose two ends lie in --zone (mm, the file's frame), whose length is over --minLen mm, and ALL of whose rows (also the
rows of its twin at a seam: points at one place are one place) are all-hair rows, is given a MIDDLE POINT; a row with one such edge becomes two rows, with two
three (the four-sided part cut by its shorter diagonal), with three four. Passes repeat until no edge is over --minLen or --passes are done.
A middle point takes, from its edge's two ends: the place (the middle: the SHAPE DOES NOT CHANGE, no row leaves its plane), the texel place (the middle: the
pictures are read where they were), the normal (the sum, made one long), the colour and part (the mean; the part is hair), each shape's move (the mean), the
strand count c = the mean of the two ends' forecasts AT the middle (what the page draws there today) and the slope G = the mean of the two ends' slopes.
Nothing else of the file changes: the old points keep their numbers and every value; the new points stand after them. The old bytes of the head's draw stay in
the file unread (a trial copy; a build would not carry them).
TOLD: points and rows before and after, points added, rows added, edges split per pass, the longest edge left in the zone, the points' and rows' room under --barPoints.
"""
import sys, os, json, argparse, hashlib
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo'))
import ear_glbio as g

def add_view(J, B, raw, target=None):
    B.extend(b'\x00' * ((-len(B)) % 4)); v = {'buffer': 0, 'byteOffset': len(B), 'byteLength': len(raw)}
    if target: v['target'] = target
    B.extend(raw); J['bufferViews'].append(v); return len(J['bufferViews']) - 1

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--out', required=True); ap.add_argument('--zone', required=True); ap.add_argument('--minLen', type=float, required=True); ap.add_argument('--json', required=True)
    ap.add_argument('--passes', type=int, default=4); ap.add_argument('--mesh', default='head'); ap.add_argument('--hair', type=int, default=6); ap.add_argument('--barPoints', type=int, default=8000); a = ap.parse_args()
    J, B = g.load(a.head); mi, pr = g.mesh(J, B, a.mesh); at = pr['attributes']; z = [float(v) / 1000 for v in a.zone.split(',')]
    A = {k: g.acc(J, B, i) for k, i in at.items()}; T = g.acc(J, B, pr['indices']).reshape(-1, 3).astype(np.int64); n0, r0 = len(A['POSITION']), len(T)
    S = [g.acc(J, B, t['POSITION']).astype(np.float64) for t in pr.get('targets', [])]
    V = {k: v.astype(np.float64) for k, v in A.items()}; part = V['_PART'].ravel(); passes = []
    for ps in range(a.passes):
        P = V['POSITION']; part = V['_PART'].ravel(); place = {}; pid = np.zeros(len(P), np.int64)
        for i in range(len(P)): pid[i] = place.setdefault(tuple(np.round(P[i], 6)), len(place))
        inz = (P[:, 0] >= z[0]) & (P[:, 0] <= z[1]) & (P[:, 1] >= z[2]) & (P[:, 1] <= z[3]) & (P[:, 2] >= z[4]) & (P[:, 2] <= z[5]); allhair = (np.round(part[T]) == a.hair).all(1)
        ok = {}; ve = {}                                             # by place-edge: are all its rows all-hair; its point-edges
        for r, t in enumerate(T):
            for u, v in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])):
                k = (min(pid[u], pid[v]), max(pid[u], pid[v])); ok[k] = ok.get(k, True) and bool(allhair[r]); ve.setdefault(k, set()).add((min(u, v), max(u, v)))
        mid = {}; new = {k: [] for k in V}; newS = [[] for _ in S]; nn = len(P)
        for k in sorted(ve):
            if not ok[k]: continue
            for u, v in sorted(ve[k]):
                if not (inz[u] and inz[v]) or np.linalg.norm(P[u] - P[v]) * 1000 <= a.minLen: continue
                M = (P[u] + P[v]) / 2; Nn = V['NORMAL'][u] + V['NORMAL'][v]; Nn = Nn / max(np.linalg.norm(Nn), 1e-12)
                for q in V:
                    if q == 'POSITION': new[q].append(M)
                    elif q == 'NORMAL': new[q].append(Nn)
                    elif q == '_FLOW': new[q].append(np.atleast_1d((V['_FLOW'][u] + V['_FLOWG'][u] @ (M - P[u]) + V['_FLOW'][v] + V['_FLOWG'][v] @ (M - P[v])) / 2).ravel())
                    else: new[q].append((V[q][u] + V[q][v]) / 2)
                for i, s in enumerate(S): newS[i].append((s[u] + s[v]) / 2)
                mid[(u, v)] = nn; nn += 1
        if not mid: break
        m = lambda u, v: mid.get((min(u, v), max(u, v))); T2 = []
        for t in T:
            x, y, w = (int(q) for q in t); e = [m(x, y), m(y, w), m(w, x)]; k = sum(q is not None for q in e)
            if k == 0: T2.append((x, y, w)); continue
            if k == 3: T2 += [(x, e[0], e[2]), (y, e[1], e[0]), (w, e[2], e[1]), (e[0], e[1], e[2])]; continue
            while not ((k == 1 and e[0] is not None) or (k == 2 and e[2] is None)): x, y, w = y, w, x; e = [e[1], e[2], e[0]]      # turn the row until its split edges stand first
            if k == 1: T2 += [(x, e[0], w), (e[0], y, w)]; continue
            T2.append((e[0], y, e[1]))                                # two: the corner at y, then the four-sided part x, e0, e1, w by its shorter diagonal
            Pn = np.vstack([P, np.array(new['POSITION'])])
            if np.linalg.norm(Pn[x] - Pn[e[1]]) <= np.linalg.norm(Pn[e[0]] - Pn[w]): T2 += [(x, e[0], e[1]), (x, e[1], w)]
            else: T2 += [(x, e[0], w), (e[0], e[1], w)]
        for q in V: V[q] = np.vstack([V[q], np.array(new[q]).reshape(len(new[q]), -1)])
        S = [np.vstack([s, np.array(ns)]) for s, ns in zip(S, newS)]; T = np.array(T2, np.int64); passes.append({'pass': ps + 1, 'edgesSplit_pointsAdded': len(mid), 'rowsAfter': int(len(T))})
    P = V['POSITION']; n1 = len(P); assert n1 < 65536
    for q, i in at.items():                                           # the head's draw written anew behind the old bytes: each row as long as the points, its own kind of number kept
        ac = dict(J['accessors'][i]); dt = np.dtype(g.CT[ac['componentType']]); arr = V[q]
        if dt.kind in 'ui': arr = np.clip(np.round(arr), 0, np.iinfo(dt).max)
        arr = np.ascontiguousarray(arr.astype(dt)); arr[:n0] = A[q]   # the old points keep every value to the bit
        ac.pop('byteOffset', None); ac.pop('sparse', None); ac['bufferView'] = add_view(J, B, arr.tobytes(), 34962); ac['count'] = n1
        if 'min' in ac: ac['min'] = arr.reshape(n1, -1).min(0).tolist(); ac['max'] = arr.reshape(n1, -1).max(0).tolist()
        J['accessors'].append(ac); at[q] = len(J['accessors']) - 1
    ic = dict(J['accessors'][pr['indices']]); dt = np.dtype(g.CT[ic['componentType']]); assert n1 <= np.iinfo(dt).max + 1; ic.pop('byteOffset', None)
    ic['bufferView'] = add_view(J, B, np.ascontiguousarray(T.reshape(-1).astype(dt)).tobytes(), 34963); ic['count'] = int(T.size); J['accessors'].append(ic); pr['indices'] = len(J['accessors']) - 1
    moved = 0
    for t, s in zip(pr.get('targets', []), S):
        d = s.astype(np.float32); idx = np.nonzero(np.abs(d).max(1) > 0)[0]; moved += int((idx >= n0).sum()); ac = dict(componentType=5126, count=n1, type='VEC3', min=d.min(0).tolist(), max=d.max(0).tolist())
        if len(idx) == 0: idx = np.zeros(1, np.int64)
        ac['sparse'] = dict(count=int(len(idx)), indices=dict(bufferView=add_view(J, B, idx.astype('<u2').tobytes()), componentType=5123), values=dict(bufferView=add_view(J, B, d[idx].astype('<f4').tobytes())))
        J['accessors'].append(ac); t['POSITION'] = len(J['accessors']) - 1
    g.save(a.out, J, B); part = V['_PART'].ravel(); allhair = (np.round(part[T]) == a.hair).all(1)
    inz = (P[:, 0] >= z[0]) & (P[:, 0] <= z[1]) & (P[:, 1] >= z[2]) & (P[:, 1] <= z[3]) & (P[:, 2] >= z[4]) & (P[:, 2] <= z[5]); Th = T[allhair]; E = np.vstack([Th[:, [0, 1]], Th[:, [1, 2]], Th[:, [2, 0]]]); E = E[inz[E].all(1)]
    area = lambda TT: np.linalg.norm(np.cross(P[TT[:, 1]] - P[TT[:, 0]], P[TT[:, 2]] - P[TT[:, 0]]), axis=1) / 2 * 1e6; zr = Th[inz[Th].all(1)]
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/hair_rows_split_trial.py', 'head': a.head, 'headSha256': hashlib.sha256(open(a.head, 'rb').read()).hexdigest(), 'zoneMm': a.zone, 'minLenMm': a.minLen,
           'trial': a.out, 'trialSha256': hashlib.sha256(open(a.out, 'rb').read()).hexdigest(), 'trialBytes': os.path.getsize(a.out), 'headBytes': os.path.getsize(a.head), 'passes': passes,
           'pointsBefore': n0, 'pointsAfter': n1, 'pointsAdded': n1 - n0, 'roomUnderTheBarOfPoints': a.barPoints - n1, 'rowsBefore': r0, 'rowsAfter': int(len(T)), 'rowsAdded': int(len(T)) - r0,
           'newPointsMovedByAShape_summedOverShapes': moved, 'allHairRowsWhollyInTheZone': int(len(zr)), 'theirAreaMm2_leastMeanMost': [round(float(v), 1) for v in (area(zr).min(), area(zr).mean(), area(zr).max())] if len(zr) else None,
           'longestAllHairEdgeLeftInTheZoneMm': round(float(np.linalg.norm(P[E[:, 0]] - P[E[:, 1]], axis=1).max() * 1000), 2) if len(E) else None, 'theOldPointsKeepEveryValue': True, 'aTrialCopy_boundNowhere': True}
    json.dump(out, open(a.json, 'w'), indent=1); print(out)

if __name__ == '__main__': main()
