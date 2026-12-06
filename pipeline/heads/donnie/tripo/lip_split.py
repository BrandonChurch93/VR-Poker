#!/usr/bin/env python3
"""lip_split.py: the rough head's lips get the points the open mouth's line needs, and those points move as the film head's lips do (numpy, scipy).

    python3 lip_split.py --glb IN.rough.glb --film FILM.glb --out OUT.glb --marks own:0,lining0:N,laid:N,lining:N,bag:N,hair:N
                         --faces open_faces.json [--zone 3,10] [--cut-within 5] [--longest 5] [--most-points 180] [--field] [--report r.json]

WHY (MEASURED on the rough head of 900b8e93 from the seat at 3x, the laugh, seat_probe.mjs): the lower lip's inner edge between the middle
and his left corner is drawn by two edges of the head's triangles (points 609, 555 and 438: 11.3 mm and 14 to 18 mm at rest), so the eye sees
one straight line of about 30 mm that ends in a pointed corner; on the film head the same line bends through many points. The triangles
there are long slivers of the closed mouth's inside.

WHAT. The zone is the points within R1 mm of where the two lips touch at rest (open_normals.py's rule: points of the skin with another
within --touch mm whose normal opposes theirs). Inside the zone:
  1. an edge of the skin (--cut-kinds) with both ends within --cut-within mm of the touching line (R1 when not given) that is longer than --longest mm in any face of --faces (or at rest) is cut in the middle, the
     longest first, until none is left or --most-points new points are made. Every triangle of the draw that holds the edge (the bag's and
     the doubles too, and the edge's twins across a seam of the picture) is cut with it, so no gap can open. A new point stands in the
     middle of its edge at rest and takes the middle of its two ends' normal, place in the picture, colour and moves: the rest surface
     is the same triangles' planes as before, the picture on it is the same.
  2. --field: every point of the zone (old and new) then takes the film head's move for each shape, read at the nearest place of the film
     head's rest surface (the film file's own triangles, its dark bag left out). Where the two lips lie on each other at rest the place
     is taken on the lip whose moves agree with the point's own: the cost of a place is its distance at rest plus --film-agree times the
     greatest disagreement of the two moves over the read faces. Whole within R0 mm of the touching line, fading to the rough head's own move at R1 mm. Points that stand at one
     place and move alike keep doing so (one reading for all of them).
Nothing else changes: no rest point moves, no picture, no colour, no triangle outside the zone. The shapes' normals are not made here
(open_normals.py --do shape-normals runs after this, on the new moves). Triangles keep their kind's rows; the report gives the new marks.
"""
import argparse, json, hashlib, sys, os
import numpy as np
from scipy.spatial import cKDTree
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbedit

def closest_on_tris(p, A, Bv, Cv):
    ab = Bv - A; ac = Cv - A; ap = p - A
    d1 = (ab * ap).sum(1); d2 = (ac * ap).sum(1); d00 = (ab * ab).sum(1); d01 = (ab * ac).sum(1); d11 = (ac * ac).sum(1)
    den = d00 * d11 - d01 * d01; den[den == 0] = 1e-30
    v = (d11 * d1 - d01 * d2) / den; w = (d00 * d2 - d01 * d1) / den; u = 1 - v - w; inside = (u >= 0) & (v >= 0) & (w >= 0)
    out = np.stack([u, v, w], 1); q = A * u[:, None] + Bv * v[:, None] + Cv * w[:, None]; best = np.where(inside, np.linalg.norm(q - p, axis=1), np.inf)
    for i0, i1, P0, P1 in ((0, 1, A, Bv), (1, 2, Bv, Cv), (2, 0, Cv, A)):
        e = P1 - P0; t = np.clip(((p - P0) * e).sum(1) / np.maximum((e * e).sum(1), 1e-30), 0, 1); dd = np.linalg.norm(P0 + e * t[:, None] - p, axis=1); mm = dd < best
        b = np.zeros((len(A), 3)); b[:, i0] = 1 - t; b[:, i1] = t; out[mm] = b[mm]; best[mm] = dd[mm]
    return best, out

class Film:
    def __init__(s, path):
        J, B = glbedit.load(path); f = glbedit.read(J, B, 'head'); s.P = f['P'] * 1000; T = f['T']; s.S = f['S'] * 1000; s.names = f['names']
        dark = (f['C'][:, :3].max(1)[T] < 0.05).all(1) if 'C' in f else np.zeros(len(T), bool); s.T = T[~dark]; s.dark = int(dark.sum())
        a, b, c = s.P[s.T[:, 0]], s.P[s.T[:, 1]], s.P[s.T[:, 2]]; fn = np.cross(b - a, c - a); s.fn = fn / np.maximum(np.linalg.norm(fn, axis=1, keepdims=True), 1e-12)
        s.tree = cKDTree((a + b + c) / 3); s.sha = hashlib.sha256(open(path, 'rb').read()).hexdigest()
    def at(s, p, near, far, Wf=None, Dr=None, lam=0.25):
        """the film triangle whose rest surface is nearest to p (within far mm); where the two lips lie on each other at rest the one
        whose moves in the read faces (Wf: faces by film shapes) agree with the rough point's own (Dr: faces by 3, mm) is taken:
        the cost is the rest distance plus lam times the greatest disagreement over the faces"""
        idx = np.array(s.tree.query_ball_point(p, near), int)
        if not len(idx): return None
        t = s.T[idx]; d, b = closest_on_tris(p, s.P[t[:, 0]], s.P[t[:, 1]], s.P[t[:, 2]]); ok = d <= far
        if not ok.any(): return None
        idx, t, d, b = idx[ok], t[ok], d[ok], b[ok]; cost = d.copy()
        if Wf is not None:
            mv = np.einsum('kcij,ci->ckj', s.S[:, t, :], b); Df = np.einsum('fk,ckj->cfj', Wf, mv); cost = d + lam * np.linalg.norm(Df - Dr[None], axis=2).max(1)
        k = int(np.argmin(cost)); return (int(idx[k]), b[k], float(d[k]))
    def moves(s, hit):  # [film shapes, 3] mm
        t = s.T[hit[0]]; return np.einsum('kij,i->kj', s.S[:, t, :], hit[1])

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--film', required=True); ap.add_argument('--out', required=True); ap.add_argument('--marks', required=True)
    ap.add_argument('--faces', required=True); ap.add_argument('--zone', default='3,10'); ap.add_argument('--touch', type=float, default=2.5); ap.add_argument('--lips-box', default='-45,-100,5,45,-80,45')
    ap.add_argument('--longest', type=float, default=5.0); ap.add_argument('--most-points', type=int, default=180); ap.add_argument('--cut-within', type=float, default=0.0); ap.add_argument('--field', action='store_true')
    ap.add_argument('--film-near', type=float, default=14.0); ap.add_argument('--film-far', type=float, default=1.5); ap.add_argument('--film-agree', type=float, default=0.25); ap.add_argument('--cut-kinds', default='own,laid'); ap.add_argument('--report', default='')
    a = ap.parse_args()
    J, B = glbedit.load(a.glb); sha0 = hashlib.sha256(open(a.glb, 'rb').read()).hexdigest(); m = glbedit.read(J, B, 'head')
    marks = [(k, int(v)) for k, v in (x.split(':') for x in a.marks.split(','))]; nT0 = len(m['T'])
    kind = np.empty(nT0, object)
    for i, (k, v) in enumerate(marks): kind[v:(marks[i + 1][1] if i + 1 < len(marks) else nT0)] = k
    P = m['P'] * 1000; N = m['N'].copy(); S = m['S'] * 1000; names = m['names']; n0 = len(P)
    per = {k: m[k].copy() for k in ('UV', 'C', 'part') if k in m}; SN = m.get('SN'); SN = None if SN is None else SN.copy()
    T = [tuple(int(x) for x in t) for t in m['T']]; K = list(kind)
    faces = json.load(open(a.faces)); faces = faces.get('faces', faces); W = [np.zeros(len(names))]; fnames = ['(rest)']
    for fname, sh in faces.items():
        sh = sh.get('shapes', sh) if isinstance(sh, dict) else {}; w = np.array([float(sh.get(nm, 0)) for nm in names])
        if w.any(): W.append(w); fnames.append(fname)
    W = np.array(W)
    # points that stand at one place and move alike are one place
    jo = S[names.index('jawOpen')] if 'jawOpen' in names else np.zeros_like(P); sm = S[names.index('mouthSmileLeft')] if 'mouthSmileLeft' in names else np.zeros_like(P)
    def keys(idx): return [tuple(np.round(np.r_[P[i], jo[i], sm[i]] * 100).astype(int)) for i in idx]
    wid = {}; weld = []
    for kkey in keys(range(n0)): weld.append(wid.setdefault(kkey, len(wid)))
    # the zone
    skinK = ('own', 'laid'); cutK = ('own', 'laid', 'lining0', 'lining'); selK = tuple(a.cut_kinds.split(','))
    Ta = np.array(T); skin = np.zeros(n0, bool); skin[Ta[np.isin(kind, skinK)].ravel()] = True
    lb = np.array(a.lips_box.split(','), float); cand = np.nonzero(skin & ((P >= lb[:3]) & (P <= lb[3:])).all(1))[0]; tr = cKDTree(P[cand]); touch = np.zeros(n0, bool)
    for i, js in zip(cand, tr.query_ball_point(P[cand], a.touch)):
        for j in cand[js]:
            if N[i] @ N[j] < -0.3: touch[i] = True; touch[j] = True
    touchP = P[touch]; ttree = cKDTree(touchP); r0, r1 = [float(x) for x in a.zone.split(',')]
    def weight(p): x = np.clip((r1 - ttree.query(p)[0]) / (r1 - r0), 0, 1); return x * x * (3 - 2 * x)
    cutR = a.cut_within if a.cut_within > 0 else r1; near = list(ttree.query(P)[0] < cutR)
    wt = list(weight(P)); P = list(P); N = list(N); weld = list(weld)
    for k in per: per[k] = list(per[k])
    S = [S[:, i, :].copy() for i in range(n0)]; SNl = None if SN is None else [SN[:, i, :].copy() for i in range(n0)]
    # 1. cut
    made = {}; cuts = []; nweld = len(wid)
    def length(i, j): d = (np.array(P[i]) - np.array(P[j]))[None, :] + W @ (S[i] - S[j]); return float(np.linalg.norm(d, axis=1).max())
    while len(P) - n0 < a.most_points:
        best = None; seen = set()
        for ti, t in enumerate(T):
            if K[ti] not in selK: continue
            for e in range(3):
                i, j = t[e], t[(e + 1) % 3]
                if not (near[i] and near[j]): continue
                ek = (min(weld[i], weld[j]), max(weld[i], weld[j]))
                if ek in seen: continue
                seen.add(ek); L = length(i, j)
                if L > a.longest and (best is None or L > best[0]): best = (L, ek, i, j)
        if best is None: break
        L, ek, _, _ = best; newT = []; newK = []; wnew = nweld; nweld += 1; here = 0
        for ti, t in enumerate(T):
            hit = [e for e in range(3) if (min(weld[t[e]], weld[t[(e + 1) % 3]]), max(weld[t[e]], weld[t[(e + 1) % 3]])) == ek]
            if not hit: newT.append(t); newK.append(K[ti]); continue
            e = hit[0]; i, j, o = t[e], t[(e + 1) % 3], t[(e + 2) % 3]; pk = (min(i, j), max(i, j))
            if pk not in made:
                made[pk] = len(P); P.append((np.array(P[i]) + np.array(P[j])) / 2); nn = np.array(N[i]) + np.array(N[j]); ln = np.linalg.norm(nn); N.append(nn / ln if ln > 1e-6 else np.array(N[i]))
                for k in per: per[k].append((np.array(per[k][i]) + np.array(per[k][j])) / 2)
                S.append((S[i] + S[j]) / 2); wt.append(float(weight(P[-1][None, :])[0])); near.append(bool(ttree.query(P[-1])[0] < cutR)); weld.append(wnew)
                if SNl is not None: SNl.append((SNl[i] + SNl[j]) / 2)
            c = made[pk]; newT += [(i, c, o), (c, j, o)]; newK += [K[ti], K[ti]]; here += 1
        T, K = newT, newK; cuts.append(dict(mm=round(L, 2), triangles=here))
    P = np.array(P); N = np.array(N); S = np.array(S).transpose(1, 0, 2); wt = np.array(wt); near = np.array(near); weld = np.array(weld); Ta = np.array(T); Ka = np.array(K, object); n1 = len(P)
    def most_edge():
        tz = Ta[np.isin(Ka, selK)]; out = 0.0; where = None
        for e in range(3):
            i, j = tz[:, e], tz[:, (e + 1) % 3]; ok = near[i] & near[j]; d = (P[i] - P[j])[None] + np.einsum('fk,kij->fij', W, S[:, i, :] - S[:, j, :]); L = np.linalg.norm(d, axis=2).max(0) * ok
            if len(L) and L.max() > out: out = float(L.max()); where = [int(i[np.argmax(L)]), int(j[np.argmax(L)])]
        return round(out, 2), where
    rep = dict(tool='lip_split.py', file=os.path.basename(a.out), sha256Before=sha0, marksBefore=a.marks, zone=dict(wholeWithinMm=r0, noneBeyondMm=r1, touchMm=a.touch, pointsWhereTheLipsTouch=int(touch.sum()), pointsInTheZoneBefore=int((np.array(wt[:n0]) > 0).sum()), edgesAreCutWithinMm=cutR),
               facesRead=fnames, longestAskedMm=a.longest, cuts=len(cuts), pointsMade=n1 - n0, trianglesMade=len(T) - nT0, longestCutMm=cuts[0]['mm'] if cuts else None, shortestCutMm=cuts[-1]['mm'] if cuts else None,
               longestEdgeLeftInTheZoneMm=most_edge()[0], points=dict(before=n0, after=n1), triangles=dict(before=nT0, after=len(T)))
    # 2. the film head's moves
    if a.field:
        F = Film(a.film); fi = [F.names.index(nm) if nm in F.names else -1 for nm in names]; S0 = S.copy()
        Wf = np.zeros((len(W), len(F.names)))
        for k, nm in enumerate(names):
            if fi[k] >= 0: Wf[:, fi[k]] = W[:, k]
        groups = {}
        for i in np.nonzero(wt > 0)[0]: groups.setdefault(int(weld[i]), []).append(int(i))
        nohit = 0; away = []; movedBy = np.zeros(n1)
        for g, mem in groups.items():
            w = float(max(wt[i] for i in mem)); Dr = np.einsum('fk,kj->fj', W, S0[:, mem[0]])
            hit = F.at(P[mem[0]], a.film_near, a.film_far, Wf, Dr, a.film_agree)
            if hit is None: nohit += len(mem); continue
            fm = F.moves(hit); away.append(hit[2])
            for i in mem:
                for k in range(len(names)):
                    if fi[k] >= 0: S[k, i] = (1 - w) * S0[k, i] + w * fm[fi[k]]
                movedBy[i] = np.linalg.norm(np.einsum('fk,kj->fj', W, S[:, i] - S0[:, i]), axis=1).max()
        rep['field'] = dict(film=os.path.basename(a.film), filmSha256=F.sha, filmDarkTrianglesLeftOut=F.dark, places=len(groups), pointsOfTheZone=int((wt > 0).sum()), pointsWithNoFilmPlace=nohit,
                            filmPlaceAwayMm=dict(middle=round(float(np.median(away)), 3), most=round(float(np.max(away)), 3)) if away else None,
                            aPointsPlaceInAFaceChangesByMm=dict(middle=round(float(np.median(movedBy[wt > 0])), 2), most=round(float(movedBy.max()), 2), point=int(np.argmax(movedBy))),
                            longestEdgeLeftInTheZoneMm=most_edge()[0])
    # write
    newMarks = []; 
    for k, _ in marks: newMarks.append((k, int(np.nonzero(Ka == k)[0].min())))
    for (k, v), nxt in zip(newMarks, newMarks[1:] + [('', len(Ka))]):
        if not (Ka[v:nxt[1]] == k).all(): raise SystemExit('the kinds\' rows are no longer whole: ' + k)
    rep['marks'] = ','.join('%s:%d' % kv for kv in newMarks); rep['trianglesByKind'] = {k: int((Ka == k).sum()) for k, _ in marks}
    m['P'] = P / 1000; m['N'] = N; m['S'] = S / 1000; m['T'] = Ta.astype(np.int64)
    for k in per: m[k] = np.array(per[k])
    if SNl is not None: m['SN'] = np.array(SNl).transpose(1, 0, 2)
    J2, B2 = glbedit.replace(J, B, 'head', m); glbedit.save(a.out, J2, B2); b = open(a.out, 'rb').read(); rep.update(bytes=len(b), sha256=hashlib.sha256(b).hexdigest())
    # the rest surface: every new point on its edge
    rep['restPointsMoved'] = int((np.abs(P[:n0] - glbedit.read(J, B, 'head')['P'] * 1000) > 0).any(1).sum())
    if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
    print(json.dumps(rep))

if __name__ == '__main__':
    main()
