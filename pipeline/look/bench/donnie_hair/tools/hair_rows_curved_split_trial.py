#!/usr/bin/env python3
"""bl4 (Donnie, B2501 (3)): a TRIAL copy of a head whose large all-hair rows in a zone are SPLIT into smaller rows that FOLLOW A CURVE. Bound nowhere.

  python3 -B hair_rows_curved_split_trial.py --head in.glb --his his.inframe.glb --out trial.glb --zone x0,x1,y0,y1,z0,z1 --minLen 8 --json out.json
          [--passes 4] [--maxMoveMm 1.5] [--hisSmoothMm 0] [--barPoints 8000] [--keepTexels] [--ownSide] [--mesh head] [--hair 6]

WHY (edge_break_parts.py): the corners of the strands' lines at the zone are chiefly FOLDS of the hair's shape (two flat rows standing 24 to 72 degrees to each
other, seen from the side), not breaks of the count; rows split FLAT (hair_rows_split_trial.py) do not change a fold.
WHAT, by the lead's terms:
 - in each pass every edge whose two ends lie in --zone (mm, the file's frame), whose length is over --minLen mm and ALL of whose rows (also those of its twin at a
   seam of the unwrapping) are all-hair rows is given a NEW POINT; the rows are cut as hair_rows_split_trial.py cuts them. No old point is moved.
 - the new point's PLACE: the nearest place of Brandon's file's own surface (--his: his file in the head's frame; only his rows that face as the edge's two ends'
   normals do, within 60 degrees) to the edge's middle, where that is within --maxMoveMm of the middle; ELSE the middle of the curve between the two ends by their
   normals (the cubic whose ends leave square to the ends' normals). With --hisSmoothMm R his surface is read SMOOTHED: the middle moved along the ends' mean
   normal by the mean height of his points within R mm of that line (said in the json; 0 = his surface as it is).
 - NO NEW POINT LIES OVER --maxMoveMm OFF THE HEAD'S SHAPE AS IT WAS (the all-hair rows of --head): a point that would is drawn back toward its nearest place there.
 - a new point takes from its two ends: the texel place (the middle), the colour and part (the mean), each shape's move (the mean), the strand count c = the mean
   of the two ends' forecasts AT ITS OWN PLACE, the slope G = the mean.
 - THE STORED NORMALS of every point of the zone that only all-hair rows meet (old and new; points at one place as one) are RECKONED ANEW from the rows round it
   (each row's face normal weighted by its angle at the point).
 - THE NORMAL PICTURE under every row with such a point is RE-EXPRESSED, unless --keepTexels: the page reads a texel in a frame made of the px's own stored normal
   and the row's sides (hairline_island.py row_frame, three.js's rule for a draw with no TANGENT), so a changed normal would turn every texel's light with it. Each
   texel whose middle lies under such a row is decoded in the OLD frame at its place (the old row, the old normals) and written again in the NEW frame, so that
   the direction the page lights it by stays what it was (a direction lower than 0.1 over the new frame is lifted to 0.1 and counted). Texels under no row within
   1.5 texels of those take the nearest of them. No relief is baked anew and no other picture is touched.
--ownSide (for a zone that holds the hair sheet's HEM: the wall rows at its rim, whose stored normals are the sheet's and stand some 90 degrees off their own
faces, and the UNDER copy of the rim, whose points lie at the places of the upper ones with the normals turned over): (a) an edge any of whose rows is a HEM row
(its face over 60 degrees off each of its three points' stored normals) is NOT split, so the hem and the sheet's border stay as they are; (b) a point's normal
is reckoned from the rows of ITS OWN SIDE only (those whose face stands within 60 degrees of the normal the point had), points at one place counted as one only
where their normals agree; a point with no row of its own side keeps its normal. Without it (as first written) the upper and the under points of one place were
reckoned as one and hem rows were counted: SEEN on bl4s, 6 old points turned over 90 degrees.
The tool STOPS without writing if the points would pass --barPoints. The old points keep their numbers and every value but the normal; the old bytes stay unread.
TOLD: points and rows before and after; per pass the edges split; the new points by road (his surface, the curve), how far each stands off its edge's middle and
off the old shape (least, median, most, how many drawn back); how far the zone's OLD points stand off his surface; how far the old points' normals turned; the
texels re-expressed, lifted, and how far a re-expressed texel's lit direction stands off what it was (the rounding); the longest edge left.
"""
import sys, os, io, json, argparse, hashlib
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree
import scipy.ndimage as nd
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo')); sys.path.insert(0, HERE)
import ear_glbio as g
from hairline_island import row_frame, encode, decode

unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-20)

def closest_on_tris(q, A, B, C):
    """the nearest place to q on each of the triangles A, B, C [m, 3]"""
    ab = B - A; ac = C - A; n = np.cross(ab, ac); nn = (n * n).sum(1); d = ((q - A) * n).sum(1) / np.maximum(nn, 1e-30); proj = q - d[:, None] * n; v2 = proj - A
    d00 = (ab * ab).sum(1); d01 = (ab * ac).sum(1); d11 = (ac * ac).sum(1); d20 = (v2 * ab).sum(1); d21 = (v2 * ac).sum(1); den = np.maximum(d00 * d11 - d01 * d01, 1e-30)
    v = (d11 * d20 - d01 * d21) / den; w = (d00 * d21 - d01 * d20) / den; inside = (v >= 0) & (w >= 0) & (v + w <= 1) & (nn > 1e-30)
    def seg(P0, P1):
        e = P1 - P0; t = np.clip(((q - P0) * e).sum(1) / np.maximum((e * e).sum(1), 1e-30), 0, 1); return P0 + t[:, None] * e
    c = np.stack([seg(A, B), seg(B, C), seg(C, A)], 0); best = c[((c - q) ** 2).sum(2).argmin(0), np.arange(len(A))]
    return np.where(inside[:, None], proj, best)

def nearest_on(q, A, B, C):
    c = closest_on_tris(q, A, B, C); d = np.linalg.norm(c - q, axis=1); i = int(d.argmin()); return c[i], float(d[i])

def add_view(J, B, raw, target=None):
    B.extend(b'\x00' * ((-len(B)) % 4)); v = {'buffer': 0, 'byteOffset': len(B), 'byteLength': len(raw)}
    if target: v['target'] = target
    B.extend(raw); J['bufferViews'].append(v); return len(J['bufferViews']) - 1

def sides(P, N):
    """a number per point: points at one place whose normals agree (within 90 degrees of the first of them) share it"""
    place = {}; gid = np.zeros(len(P), np.int64); reps = []
    for i in range(len(P)):
        lst = place.setdefault(tuple(np.round(P[i], 6)), [])
        for k in lst:
            if reps[k] @ N[i] > 0: gid[i] = k; break
        else: reps.append(N[i]); lst.append(len(reps) - 1); gid[i] = len(reps) - 1
    return gid

def reckon_normals(P, T, pid, which, ref=None):
    """for the places named by which (a bool per point): the unit sum of the face normals of every row at the place, each weighted by its angle there"""
    acc = {}; fn = unit(np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]))
    for r in np.nonzero(which[T].any(1))[0]:
        t = T[r]
        for q in range(3):
            i = t[q]
            if not which[i] or (ref is not None and fn[r] @ ref[i] <= 0.5): continue
            e1 = unit(P[t[(q + 1) % 3]] - P[i]); e2 = unit(P[t[(q + 2) % 3]] - P[i]); ang = float(np.arccos(np.clip(e1 @ e2, -1, 1))); acc[pid[i]] = acc.get(pid[i], 0) + fn[r] * ang
    return acc

def places(P):
    place = {}; pid = np.zeros(len(P), np.int64)
    for i in range(len(P)): pid[i] = place.setdefault(tuple(np.round(P[i], 6)), len(place))
    return pid

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--his', required=True); ap.add_argument('--out', required=True); ap.add_argument('--zone', required=True); ap.add_argument('--minLen', type=float, required=True)
    ap.add_argument('--json', required=True); ap.add_argument('--passes', type=int, default=4); ap.add_argument('--maxMoveMm', type=float, default=1.5); ap.add_argument('--hisSmoothMm', type=float, default=0.0); ap.add_argument('--barPoints', type=int, default=8000)
    ap.add_argument('--keepTexels', action='store_true'); ap.add_argument('--ownSide', action='store_true'); ap.add_argument('--mesh', default='head'); ap.add_argument('--hair', type=int, default=6); a = ap.parse_args()
    sha = lambda f: hashlib.sha256(open(f, 'rb').read()).hexdigest(); J, B = g.load(a.head); mi, pr = g.mesh(J, B, a.mesh); at = pr['attributes']; z = [float(v) / 1000 for v in a.zone.split(',')]; cap = a.maxMoveMm / 1000
    A = {k: g.acc(J, B, i) for k, i in at.items()}; T = g.acc(J, B, pr['indices']).reshape(-1, 3).astype(np.int64); n0, r0 = len(A['POSITION']), len(T); T0 = T.copy()
    S = [g.acc(J, B, t['POSITION']).astype(np.float64) for t in pr.get('targets', [])]; V = {k: v.astype(np.float64) for k, v in A.items()}; P0 = V['POSITION'].copy(); N0 = V['NORMAL'].copy(); UV0 = V['TEXCOORD_0'].copy()
    inzone = lambda P: (P[:, 0] >= z[0]) & (P[:, 0] <= z[1]) & (P[:, 1] >= z[2]) & (P[:, 1] <= z[3]) & (P[:, 2] >= z[4]) & (P[:, 2] <= z[5])
    part0 = V['_PART'].ravel(); hair0 = (np.round(part0[T0]) == a.hair).all(1); grow = 0.012; zc = np.array([z[0], z[2], z[4]]) - grow; zC = np.array([z[1], z[3], z[5]]) + grow
    near0 = hair0 & ((P0[T0] >= zc) & (P0[T0] <= zC)).all(2).any(1); OA, OB, OC = P0[T0[near0, 0]], P0[T0[near0, 1]], P0[T0[near0, 2]]            # the head's shape as it was, round the zone
    # his surface round the zone
    Jh, Bh = g.load(a.his); ph = Jh['meshes'][0]['primitives'][0]; Ph = g.acc(Jh, Bh, ph['attributes']['POSITION']).astype(np.float64); Ih = g.acc(Jh, Bh, ph['indices']).reshape(-1, 3).astype(np.int64)
    keep = ((Ph >= zc) & (Ph <= zC)).all(1); Ih = Ih[keep[Ih].all(1)]; idx = -np.ones(len(Ph), np.int64); idx[keep] = np.arange(int(keep.sum())); Hp = Ph[keep]; Ht = idx[Ih]; del Ph
    Hn = unit(np.cross(Hp[Ht[:, 1]] - Hp[Ht[:, 0]], Hp[Ht[:, 2]] - Hp[Ht[:, 0]])); tree = cKDTree(Hp); order = np.argsort(Ht.reshape(-1), kind='stable'); owner = order // 3; start = np.searchsorted(Ht.reshape(-1)[order], np.arange(len(Hp) + 1))
    Hvn = np.zeros_like(Hp); np.add.at(Hvn, Ht.reshape(-1), np.repeat(Hn, 3, axis=0)); Hvn = unit(Hvn)
    def his_place(M, n):
        """Brandon's surface at M (None if none faces as n does): the nearest place, or with --hisSmoothMm the middle moved along n by his points' mean height"""
        if a.hisSmoothMm > 0:
            ii = np.array(tree.query_ball_point(M, 0.006 + a.hisSmoothMm / 1000), np.int64)
            if not len(ii): return None
            q = Hp[ii] - M; h = q @ n; lat = np.linalg.norm(q - h[:, None] * n, axis=1); ok = (lat <= a.hisSmoothMm / 1000) & (np.abs(h) <= 0.006) & (Hvn[ii] @ n > 0.5)
            return (M + n * float(h[ok].mean())) if ok.sum() >= 3 else None
        _, ii = tree.query(M, k=min(24, len(Hp))); tt = np.unique(np.concatenate([owner[start[i]:start[i + 1]] for i in ii])); tt = tt[Hn[tt] @ n > 0.5]
        if not len(tt): return None
        return nearest_on(M, Hp[Ht[tt, 0]], Hp[Ht[tt, 1]], Hp[Ht[tt, 2]])[0]
    oldOff = []
    for i in np.nonzero(inzone(P0) & (np.round(part0) == a.hair))[0]:
        _, ii = tree.query(P0[i], k=min(24, len(Hp))); tt = np.unique(np.concatenate([owner[start[k]:start[k + 1]] for k in ii])); oldOff.append(nearest_on(P0[i], Hp[Ht[tt, 0]], Hp[Ht[tt, 1]], Hp[Ht[tt, 2]])[1] * 1000)
    par = np.arange(r0); passes = []; roads = []; offMid = []; offOld = []; drawnBack = 0; Ncur = unit(N0)
    for ps in range(a.passes):
        P = V['POSITION']; part = V['_PART'].ravel(); pid = places(P); inz = inzone(P); allhair = (np.round(part[T]) == a.hair).all(1)
        ok = {}; ve = {}; fnow = unit(np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]])); hem = (np.einsum('ij,ikj->ik', fnow, Ncur[T]) <= 0.5).all(1) if a.ownSide else np.zeros(len(T), bool)
        for r, t in enumerate(T):
            for u, v in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])):
                k = (min(pid[u], pid[v]), max(pid[u], pid[v])); ok[k] = ok.get(k, True) and bool(allhair[r]) and not hem[r]; ve.setdefault(k, set()).add((min(u, v), max(u, v)))
        mid = {}; new = {k: [] for k in V}; newS = [[] for _ in S]; newN = []; nn = len(P)
        for k in sorted(ve):
            if not ok[k]: continue
            placeQ = None
            for u, v in sorted(ve[k]):
                if not (inz[u] and inz[v]) or np.linalg.norm(P[u] - P[v]) * 1000 <= a.minLen: continue
                if placeQ is None:                                    # the twins of one place-edge share one new place
                    M = (P[u] + P[v]) / 2; n = unit(Ncur[u] + Ncur[v]); Q = his_place(M, n); road = 'his'
                    if Q is None or np.linalg.norm(Q - M) > cap:
                        b1 = (2 * P[u] + P[v] - ((P[v] - P[u]) @ Ncur[u]) * Ncur[u]) / 3; b2 = (2 * P[v] + P[u] - ((P[u] - P[v]) @ Ncur[v]) * Ncur[v]) / 3; Q = (P[u] + 3 * b1 + 3 * b2 + P[v]) / 8; road = 'curve'
                        if np.linalg.norm(Q - M) > cap: Q = M + (Q - M) * cap / np.linalg.norm(Q - M)
                    c, d = nearest_on(Q, OA, OB, OC)
                    if d > cap: Q = c + (Q - c) * cap / d; drawnBack += 1; d = cap
                    placeQ = Q; roads.append(road); offMid.append(float(np.linalg.norm(Q - M)) * 1000); offOld.append(d * 1000)
                Q = placeQ
                for q in V:
                    if q == 'POSITION': new[q].append(Q)
                    elif q == 'NORMAL': new[q].append(unit(Ncur[u] + Ncur[v]))
                    elif q == '_FLOW': new[q].append(np.atleast_1d((V['_FLOW'][u] + V['_FLOWG'][u] @ (Q - P[u]) + V['_FLOW'][v] + V['_FLOWG'][v] @ (Q - P[v])) / 2).ravel())
                    else: new[q].append((V[q][u] + V[q][v]) / 2)
                for i, s in enumerate(S): newS[i].append((s[u] + s[v]) / 2)
                mid[(u, v)] = nn; nn += 1
        if not mid: break
        if nn > a.barPoints: print('STOP: pass %d would bring the points to %d, over the bar of %d; nothing is written' % (ps + 1, nn, a.barPoints)); sys.exit(2)
        m = lambda u, v: mid.get((min(u, v), max(u, v))); T2 = []; par2 = []; Pn = np.vstack([P, np.array(new['POSITION'])])
        for r, t in enumerate(T):
            x, y, w = (int(q) for q in t); e = [m(x, y), m(y, w), m(w, x)]; k = sum(q is not None for q in e); before = len(T2)
            if k == 0: T2.append((x, y, w))
            elif k == 3: T2 += [(x, e[0], e[2]), (y, e[1], e[0]), (w, e[2], e[1]), (e[0], e[1], e[2])]
            else:
                while not ((k == 1 and e[0] is not None) or (k == 2 and e[2] is None)): x, y, w = y, w, x; e = [e[1], e[2], e[0]]
                if k == 1: T2 += [(x, e[0], w), (e[0], y, w)]
                else:
                    T2.append((e[0], y, e[1]))
                    if np.linalg.norm(Pn[x] - Pn[e[1]]) <= np.linalg.norm(Pn[e[0]] - Pn[w]): T2 += [(x, e[0], e[1]), (x, e[1], w)]
                    else: T2 += [(x, e[0], w), (e[0], e[1], w)]
            par2 += [par[r]] * (len(T2) - before)
        for q in V: V[q] = np.vstack([V[q], np.array(new[q]).reshape(len(new[q]), -1)])
        S = [np.vstack([s, np.array(ns)]) for s, ns in zip(S, newS)]; T = np.array(T2, np.int64); par = np.array(par2, np.int64); passes.append({'pass': ps + 1, 'edgesSplit_pointsAdded': len(mid), 'rowsAfter': int(len(T))})
        # the normals the next pass's curves leave by: the new points' reckoned from the rows as they now stand; the old points keep the file's until the end
        P = V['POSITION']; isnew = np.arange(len(P)) >= n0
        if a.ownSide:
            Ncur = np.vstack([Ncur, unit(V['NORMAL'][len(Ncur):])]); gid = sides(P, Ncur); accn = reckon_normals(P, T, gid, isnew, Ncur)
            for i in np.nonzero(isnew)[0]:
                if gid[i] in accn and np.linalg.norm(accn[gid[i]]) > 1e-9: Ncur[i] = unit(accn[gid[i]])
        else:
            pid = places(P); accn = reckon_normals(P, T, pid, isnew); Ncur = np.vstack([Ncur, np.zeros((len(P) - len(Ncur), 3))])
            for i in np.nonzero(isnew)[0]: Ncur[i] = unit(accn[pid[i]])
    P = V['POSITION']; n1 = len(P); assert n1 < 65536; part = V['_PART'].ravel(); pid = places(P); allhair = (np.round(part[T]) == a.hair).all(1)
    # the zone's normals anew: every place in the zone that only all-hair rows meet
    onlyHair = np.ones(pid.max() + 1, bool); np.logical_and.at(onlyHair, pid[T].reshape(-1), np.repeat(allhair, 3)); used = np.zeros(pid.max() + 1, bool); used[pid[T].reshape(-1)] = True
    which = inzone(P) & onlyHair[pid] & used[pid]; N1 = V['NORMAL'].copy(); keptOwn = 0
    if a.ownSide:
        Nref = np.vstack([unit(N0), Ncur[n0:]]) if n1 > n0 else unit(N0); gid = sides(P, Nref); accn = reckon_normals(P, T, gid, which, Nref)
        for i in np.nonzero(which)[0]:
            if gid[i] in accn and np.linalg.norm(accn[gid[i]]) > 1e-9: N1[i] = unit(accn[gid[i]])
            else: keptOwn += 1
    else:
        accn = reckon_normals(P, T, pid, which)
        for i in np.nonzero(which)[0]: N1[i] = unit(accn[pid[i]])
    V['NORMAL'] = N1; oldTurn = np.degrees(np.arccos(np.clip((unit(N0[which[:n0]]) * N1[:n0][which[:n0]]).sum(1), -1, 1)))
    # the normal picture re-expressed under every row with a point whose normal changed
    mat = J['materials'][pr['material']]; Vw = J['bufferViews']; tx = mat['normalTexture']; ni = J['images'][J['textures'][tx['index']]['source']]; tex = {'done': False}
    if not a.keepTexels:
        assert tx.get('texCoord', 0) == 0, 'the picture is not on coordinate set 0'
        nb = Vw[ni['bufferView']]; Nn = np.asarray(Image.open(io.BytesIO(bytes(B[nb.get('byteOffset', 0):nb.get('byteOffset', 0) + nb['byteLength']]))).convert('RGB')); h, w = Nn.shape[:2]; N2 = Nn.copy(); UV1 = V['TEXCOORD_0']
        def texels_of(uv3):
            p = uv3 * [w, h]; d = (p[1, 0] - p[0, 0]) * (p[2, 1] - p[0, 1]) - (p[2, 0] - p[0, 0]) * (p[1, 1] - p[0, 1])
            if abs(d) < 1e-12: return None
            mn = np.floor(p.min(0) - 0.5).astype(int); mx = np.ceil(p.max(0) + 0.5).astype(int); xs = np.arange(max(mn[0], 0), min(mx[0] + 1, w)); ys = np.arange(max(mn[1], 0), min(mx[1] + 1, h))
            if not len(xs) or not len(ys): return None
            X, Y = np.meshgrid(xs + 0.5, ys + 0.5); w1 = ((X - p[0, 0]) * (p[2, 1] - p[0, 1]) - (p[2, 0] - p[0, 0]) * (Y - p[0, 1])) / d; w2 = ((p[1, 0] - p[0, 0]) * (Y - p[0, 1]) - (X - p[0, 0]) * (p[1, 1] - p[0, 1])) / d; w0 = 1 - w1 - w2
            ins = (w0 >= -1e-9) & (w1 >= -1e-9) & (w2 >= -1e-9); yy = (ys[:, None] + 0 * xs[None, :])[ins]; xx = (xs[None, :] + 0 * ys[:, None])[ins]; return yy, xx, np.stack([w0[ins], w1[ins], w2[ins]], 1)
        cover = np.zeros((h, w), bool)
        for t in T0:
            q = texels_of(UV0[t])
            if q is not None: cover[q[0], q[1]] = True
        done = np.zeros((h, w), bool); lifted = 0; errs = []; rowsRe = 0
        for r in np.nonzero(which[T].any(1))[0]:
            t = T[r]; q = texels_of(UV1[t])
            if q is None or not len(q[0]): continue
            yy, xx, wn = q; fresh = ~done[yy, xx]; yy, xx, wn = yy[fresh], xx[fresh], wn[fresh]
            if not len(yy): continue
            t0 = T0[par[r]]; p = UV0[t0] * [w, h]; d = (p[1, 0] - p[0, 0]) * (p[2, 1] - p[0, 1]) - (p[2, 0] - p[0, 0]) * (p[1, 1] - p[0, 1])
            if abs(d) < 1e-12: continue
            X = xx + 0.5; Y = yy + 0.5; o1 = ((X - p[0, 0]) * (p[2, 1] - p[0, 1]) - (p[2, 0] - p[0, 0]) * (Y - p[0, 1])) / d; o2 = ((p[1, 0] - p[0, 0]) * (Y - p[0, 1]) - (X - p[0, 0]) * (p[1, 1] - p[0, 1])) / d; wo = np.stack([1 - o1 - o2, o1, o2], 1)
            Wd = decode(Nn[yy, xx], *row_frame(wo, P0[t0], unit(N0[t0]), UV0[t0], None)); fr = row_frame(wn, P[t], N1[t], UV1[t], None); px, low = encode(Wd, *fr)
            N2[yy, xx] = px; done[yy, xx] = True; lifted += int(low.sum()); rowsRe += 1; errs += list(np.degrees(np.arccos(np.clip((decode(px, *fr) * Wd).sum(1), -1, 1)))[~low])
        rim = ~cover & ~done & (nd.distance_transform_edt(~done) <= 1.5) if done.any() else np.zeros((h, w), bool)
        if rim.any():
            _, (iy, ix) = nd.distance_transform_edt(~done, return_indices=True); N2[rim] = N2[iy[rim], ix[rim]]
        tex = {'done': True, 'picture': ni.get('name'), 'size': [w, h], 'rowsReExpressed': rowsRe, 'texelsReExpressed': int(done.sum()), 'ofThemLiftedTo0.1OverTheNewFrame': lifted, 'rimTexelsUnderNoRowSetFromTheNearest': int(rim.sum()),
               'texelsWhoseValueChanged': int((N2 != Nn).any(2).sum()), 'litDirectionOffWhatItWasDeg_notLifted_medianAndMost': [round(float(np.median(errs)), 2), round(float(np.max(errs)), 2)] if errs else None}
    for q, i in at.items():
        ac = dict(J['accessors'][i]); dt = np.dtype(g.CT[ac['componentType']]); arr = V[q]
        if dt.kind in 'ui': arr = np.clip(np.round(arr), 0, np.iinfo(dt).max)
        arr = np.ascontiguousarray(arr.astype(dt))
        if q != 'NORMAL': arr[:n0] = A[q]                             # the old points keep every value to the bit, but the zone's normals
        else: keepN = ~which[:n0]; arr[:n0][keepN] = A[q][keepN]
        ac.pop('byteOffset', None); ac.pop('sparse', None); ac['bufferView'] = add_view(J, B, arr.tobytes(), 34962); ac['count'] = n1
        if 'min' in ac: ac['min'] = arr.reshape(n1, -1).min(0).tolist(); ac['max'] = arr.reshape(n1, -1).max(0).tolist()
        J['accessors'].append(ac); at[q] = len(J['accessors']) - 1
    ic = dict(J['accessors'][pr['indices']]); dt = np.dtype(g.CT[ic['componentType']]); assert n1 <= np.iinfo(dt).max + 1; ic.pop('byteOffset', None)
    ic['bufferView'] = add_view(J, B, np.ascontiguousarray(T.reshape(-1).astype(dt)).tobytes(), 34963); ic['count'] = int(T.size); J['accessors'].append(ic); pr['indices'] = len(J['accessors']) - 1
    moved = 0
    for t, s in zip(pr.get('targets', []), S):
        d = s.astype(np.float32); idx2 = np.nonzero(np.abs(d).max(1) > 0)[0]; moved += int((idx2 >= n0).sum()); ac = dict(componentType=5126, count=n1, type='VEC3', min=d.min(0).tolist(), max=d.max(0).tolist())
        if len(idx2) == 0: idx2 = np.zeros(1, np.int64)
        ac['sparse'] = dict(count=int(len(idx2)), indices=dict(bufferView=add_view(J, B, idx2.astype('<u2').tobytes()), componentType=5123), values=dict(bufferView=add_view(J, B, d[idx2].astype('<f4').tobytes())))
        J['accessors'].append(ac); t['POSITION'] = len(J['accessors']) - 1
    if tex['done']:
        raws = [bytes(B[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]) for v in Vw]; bio = io.BytesIO(); Image.fromarray(N2).save(bio, 'PNG'); raws[ni['bufferView']] = bio.getvalue(); ni['mimeType'] = 'image/png'; B = bytearray()
        for v, raw in zip(Vw, raws): B.extend(b'\x00' * ((-len(B)) % 4)); v['byteOffset'] = len(B); v['byteLength'] = len(raw); B.extend(raw)
    g.save(a.out, J, B)
    inz = inzone(P); Th = T[allhair]; E = np.vstack([Th[:, [0, 1]], Th[:, [1, 2]], Th[:, [2, 0]]]); E = E[inz[E].all(1)]; zr = Th[inz[Th].all(1)]
    area = lambda TT: np.linalg.norm(np.cross(P[TT[:, 1]] - P[TT[:, 0]], P[TT[:, 2]] - P[TT[:, 0]]), axis=1) / 2 * 1e6; three = lambda v: [round(float(x), 2) for x in (np.min(v), np.median(v), np.max(v))] if len(v) else None
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/hair_rows_curved_split_trial.py', 'head': a.head, 'headSha256': sha(a.head), 'headBytes': os.path.getsize(a.head), 'his': a.his, 'hisSha256': sha(a.his), 'hisPointsRoundTheZone': int(len(Hp)), 'hisRowsRoundTheZone': int(len(Ht)),
           'zoneMm': a.zone, 'minLenMm': a.minLen, 'maxMoveMm': a.maxMoveMm, 'hisSmoothMm': a.hisSmoothMm, 'trial': a.out, 'trialSha256': sha(a.out), 'trialBytes': os.path.getsize(a.out), 'passes': passes,
           'pointsBefore': n0, 'pointsAfter': n1, 'pointsAdded': n1 - n0, 'barPoints': a.barPoints, 'roomUnderTheBarOfPoints': a.barPoints - n1, 'rowsBefore': r0, 'rowsAfter': int(len(T)), 'rowsAdded': int(len(T)) - r0,
           'newPlaces': len(roads), 'newPlacesOnHisSurface': roads.count('his'), 'newPlacesOnTheCurveBetweenTheEndsNormals': roads.count('curve'), 'newPlacesDrawnBackToTheCap': drawnBack,
           'newPlacesOffTheirEdgesMiddleMm_leastMedianMost': three(offMid), 'newPlacesOffTheOldShapeMm_leastMedianMost': three(offOld), 'noOldPointMoved': bool(np.array_equal(V['POSITION'][:n0].astype(np.float32), A['POSITION'])),
           'theZonesOldHairPoints': int(len(oldOff)), 'theirDistanceFromHisSurfaceMm_leastMedianMost': three(oldOff), 'placesWhoseNormalIsReckonedAnew_points': int(which.sum()), 'ofThemOldPoints': int(which[:n0].sum()),
           'oldPointsNormalsTurnedDeg_leastMedianMost': three(oldTurn), 'ownSide': bool(a.ownSide), 'pointsWithNoRowOfTheirOwnSide_normalKept': keptOwn, 'theNormalPicture': tex, 'newPointsMovedByAShape_summedOverShapes': moved, 'allHairRowsWhollyInTheZone': int(len(zr)),
           'theirAreaMm2_leastMeanMost': [round(float(v), 1) for v in (area(zr).min(), area(zr).mean(), area(zr).max())] if len(zr) else None,
           'longestAllHairEdgeLeftInTheZoneMm': round(float(np.linalg.norm(P[E[:, 0]] - P[E[:, 1]], axis=1).max() * 1000), 2) if len(E) else None, 'aTrialCopy_boundNowhere': True}
    json.dump(out, open(a.json, 'w'), indent=1); print(json.dumps({k: v for k, v in out.items() if k not in ('head', 'his', 'trial')}, indent=0))

if __name__ == '__main__': main()
