#!/usr/bin/env python3
"""A TRIAL COPY, bound nowhere: the hair sheet's hem wall laid flatter at named far points (Donnie, B2553 (a): the hem at SB2, the 5 points within 1.5 mm).

  python3 -B hem_wall_lay_trial.py --head in.glb --out out.glb --points 4973,4974,4975,4976,4977 --foldTo 12 --json out.json [--maxMoveMm 1.5]

WHAT THE HEM IS (RECORD, 6:46 AM): the hair sheet ends in a wall some 1.6 mm wide whose rows stand near 90 degrees off the stored normals of their own points;
a far point of the wall lies under an upper point of the sheet's edge (its MATE) and carries the mate's stored normal. Seen from the side the wall is a sliver
of px whose drawn way breaks against the sheet's by the wall's fold.
WHAT IS DONE, per far point F with mate U:
  t = the way of the hem's edge at U (from U's two neighbours along the edge, i.e. along edges shared by a hem row and a sheet row; one neighbour if only one);
  n = the sheet's normal at U (the area-weighed mean of the faces of U's sheet rows, turned to the stored normal's side);
  b = the sheet carried on beyond its edge: across t and n, pointing away from the sheet's rows at U;
  the wall's arm w = F - U keeps its part along t; its part across t (length r) stands at an angle a from b toward -n (0 = the sheet carried on flat, 90 = straight
  down into the head). It is turned about t to the angle --foldTo; if that moves F more than --maxMoveMm the turn is cut so that the move is that much.
  Every point at F's own place (the under copy, opposite normal) moves with it. NOTHING else is touched: stored normals, counts, colours, texel places, rows,
  shapes and the three pictures stay (a moved point keeps its stored normal, which is its mate's: the wall goes on being lit by the sheet's normals).
STOPS (nothing written) if: a named point has a sheet row (it is no far point of the hem); it has no mate; a shape moves a point that is to move; a point
is not a hair point.
TOLD in the json: per far point the mate, r, the angle before and after, the move, the points moved with it; per hem edge of the mates (an edge shared by one
sheet row and one hem row) the fold between the two faces before and after; the largest move; the counts of points and rows (unchanged).
"""
import sys, json, argparse, hashlib
import numpy as np
sys.path.insert(0, __file__.rsplit('/tools/', 1)[0] + '/ears_tripo')
import ear_glbio as g

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--out', required=True); ap.add_argument('--points', required=True); ap.add_argument('--foldTo', type=float, required=True)
    ap.add_argument('--json', required=True); ap.add_argument('--maxMoveMm', type=float, default=1.5); ap.add_argument('--mesh', default='head'); ap.add_argument('--hair', type=int, default=6); a = ap.parse_args()
    sha = lambda f: hashlib.sha256(open(f, 'rb').read()).hexdigest(); J, B = g.load(a.head); mi, pr = g.mesh(J, B, a.mesh); at = pr['attributes']
    L = g.read_mesh(J, B, a.mesh); P = L['P'].copy(); T = L['T']; part = np.round(L['part'].ravel()).astype(int); N = L['N'] / np.maximum(np.linalg.norm(L['N'], axis=1, keepdims=True), 1e-12)
    far = [int(v) for v in a.points.split(',')]; cap = a.maxMoveMm / 1000
    def face(P_, r):
        p, q, s = P_[T[r]]; c = np.cross(q - p, s - p); return c / max(np.linalg.norm(c), 1e-15), float(np.linalg.norm(c)) / 2
    F0 = np.array([face(P, r)[0] for r in range(len(T))]); A0 = np.array([face(P, r)[1] for r in range(len(T))])
    hairRow = (part[T] == a.hair).all(1); off = np.degrees(np.arccos(np.clip(np.einsum('ij,ikj->ik', F0, N[T]), -1, 1))); hem = hairRow & (off.min(1) > 60)
    rowsOf = {}
    for r in np.where(hairRow)[0]:
        for i in T[r]: rowsOf.setdefault(int(i), []).append(int(r))
    place = {}
    for i in np.where(part == a.hair)[0]: place.setdefault(tuple(np.round(P[i] * 1e6).astype(np.int64)), []).append(int(i))
    def hem_neighbours(u):   # points joined to u by an edge that one sheet row and one hem row share
        out = set()
        for r in rowsOf.get(u, []):
            for v in T[r]:
                v = int(v)
                if v == u: continue
                sh = [q for q in rowsOf[u] if v in T[q]]
                if any(hem[q] for q in sh) and any(not hem[q] for q in sh): out.add(v)
        return sorted(out)
    told = []; moves = {}
    for f in far:
        if part[f] != a.hair: print('STOP: point %d is no hair point' % f); sys.exit(2)
        if any(not hem[r] for r in rowsOf.get(f, [])): print('STOP: point %d has a sheet row; it is no far point of the hem' % f); sys.exit(2)
        nb = sorted({int(v) for r in rowsOf[f] for v in T[r] if int(v) != f}); mates = [v for v in nb if float(N[v] @ N[f]) > 0.9998 and any(not hem[r] for r in rowsOf[v])]
        if not mates: print('STOP: point %d has no mate' % f); sys.exit(2)
        u = min(mates, key=lambda v: float(np.linalg.norm(P[v] - P[f]))); hn = hem_neighbours(u)
        if not hn: print('STOP: mate %d of point %d has no neighbour along the hem' % (u, f)); sys.exit(2)
        t = (P[hn[-1]] - P[hn[0]]) if len(hn) > 1 else (P[hn[0]] - P[u]); t = t / np.linalg.norm(t)
        sr = [r for r in rowsOf[u] if not hem[r]]; n = sum(F0[r] * A0[r] * (1 if F0[r] @ N[u] > 0 else -1) for r in sr); n = n - (n @ t) * t; n = n / np.linalg.norm(n)
        b = np.cross(t, n); inner = np.mean([P[int(v)] for r in sr for v in T[r] if int(v) != u], axis=0)
        if b @ (P[u] - inner) < 0: b = -b
        w = P[f] - P[u]; wt = float(w @ t); wp = w - wt * t; r_ = float(np.linalg.norm(wp)); al = float(np.degrees(np.arctan2(-(wp @ n), wp @ b))); to = a.foldTo
        mv = 2 * r_ * np.sin(np.radians(abs(al - to)) / 2); cut = False
        if mv > cap: to = al - np.sign(al - to) * np.degrees(2 * np.arcsin(cap * 0.999 / (2 * r_))); cut = True
        new = P[u] + wt * t + r_ * (np.cos(np.radians(to)) * b - np.sin(np.radians(to)) * n); same = place[tuple(np.round(P[f] * 1e6).astype(np.int64))]
        for i in same: moves[i] = new
        told.append({'farPoint': f, 'mate': u, 'matesNeighboursAlongTheHem': hn, 'armAcrossTheEdgeMm': round(r_ * 1000, 3), 'armAlongTheEdgeMm': round(wt * 1000, 3), 'angleFromTheSheetCarriedOnDeg_before': round(al, 1), 'after': round(float(to), 1),
                     'cutByTheMostMove': cut, 'moveMm': round(float(np.linalg.norm(new - P[f])) * 1000, 3), 'pointsAtItsPlaceMovedWithIt': [i for i in same if i != f]})
    S = L['S']; ids = sorted(moves)
    if len(S) and float(np.abs(S[:, ids]).max()) > 0: print('STOP: a shape moves a point that is to move'); sys.exit(2)
    P1 = P.copy()
    for i, p in moves.items(): P1[i] = p
    F1 = np.array([face(P1, r)[0] for r in range(len(T))]); edges = []; seen = set()
    for d in told:
        u = d['mate']
        for v in hem_neighbours(u):
            k = (min(u, v), max(u, v))
            if k in seen: continue
            seen.add(k); sh = [q for q in rowsOf[u] if v in T[q]]; s = [q for q in sh if not hem[q]]; h = [q for q in sh if hem[q]]
            def fold(Fa, x, y):   # between two rows across their shared edge: 0 when one carries the other on flat
                tx = [int(i) for i in T[x]]; ty = [int(i) for i in T[y]]; i0 = tx.index(u); fwd = tx[(i0 + 1) % 3] == v; j0 = ty.index(u); fwdy = ty[(j0 + 1) % 3] == v
                ny = Fa[y] if fwd != fwdy else -Fa[y]; return float(np.degrees(np.arccos(np.clip(Fa[x] @ ny, -1, 1))))
            edges.append({'edge': list(k), 'sheetRow': s[0], 'hemRow': h[0], 'foldDeg_before': round(fold(F0, s[0], h[0]), 1), 'after': round(fold(F1, s[0], h[0]), 1)})
    g.put(J, B, at['POSITION'], P1.astype(np.float32)); g.save(a.out, J, B)
    L2 = g.read_mesh(*g.load(a.out), a.mesh); mvd = np.linalg.norm(L2['P'] - L['P'], axis=1) * 1000
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/hem_wall_lay_trial.py', 'head': a.head, 'headSha256': sha(a.head), 'out': a.out, 'outSha256': sha(a.out), 'foldToDeg': a.foldTo, 'maxMoveMm': a.maxMoveMm,
           'points': int(len(P)), 'rows': int(len(T)), 'hemRowsOfTheHair': int(hem.sum()), 'farPoints': told, 'pointsMoved_readBackFromTheWrittenFile': int((mvd > 1e-6).sum()), 'largestMoveMm_readBack': round(float(mvd.max()), 3),
           'movedPoints': [int(i) for i in np.where(mvd > 1e-6)[0]], 'hemEdgesOfTheMates': edges, 'untouched': 'stored normals, counts, colours, texel places, rows, shapes, the three pictures'}
    json.dump(out, open(a.json, 'w'), indent=1)
    print('out', out['outSha256'][:8], 'points moved', out['pointsMoved_readBackFromTheWrittenFile'], 'largest move mm', out['largestMoveMm_readBack'])
    for d in told: print('  far', d['farPoint'], 'mate', d['mate'], 'arm mm', d['armAcrossTheEdgeMm'], 'angle', d['angleFromTheSheetCarriedOnDeg_before'], '->', d['after'], 'cut' if d['cutByTheMostMove'] else '', 'move mm', d['moveMm'], 'with', d['pointsAtItsPlaceMovedWithIt'])
    for e in edges: print('  hem edge', e['edge'], 'fold', e['foldDeg_before'], '->', e['after'])

if __name__ == '__main__': main()
