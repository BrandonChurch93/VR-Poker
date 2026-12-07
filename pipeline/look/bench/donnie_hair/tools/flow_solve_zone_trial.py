#!/usr/bin/env python3
"""Row BL (Donnie, the lines at the back of the head): a TRIAL copy of a head whose strand count AND slope are SOLVED ANEW TOGETHER in a zone. Bound nowhere.

  python3 -B flow_solve_zone_trial.py --head in.glb --out trial.glb --zone x0,x1,y0,y1,z0,z1 --json out.json [--keep 0.001] [--freeFrom N] [--mesh head] [--hair 6]

--freeFrom N (added for bl4bn): only the points numbered N and over are free, so on a split kind the OLD points keep their count and slope and only the new ones are solved.
--hold list.json (added for bl5f, B2585 (3)): the points of the list `points` in that json, and every point at their places, are NOT free whatever the zone says
(the rows drawn under a box that is to keep its px, from rows_under_box_points.py).
--wayBar list.json [--wayBarWeight 10] (added for bl5h, B2588 (3)): the points of the list stay FREE, but every row whose three points all lie at the list's
places wants the way it has NOW (the flat slope of its present count), and the part of its equation ALONG the strands weighs --wayBarWeight times. So under
the list the lines keep their way and may move across it (their place); `turnOfTheBarredRowsWayDeg` tells how far the bar held.
--keepRate (added for bl4d): the file's slope `_FLOWG` in this zone has a smaller rate than the counts themselves rise by (the solve of bl4bs and bl4bn came out
at 1.43 times the rate), so a fit to the slope's way AND rate fights the held counts at the zone's border. With --keepRate each row wants the WAY of the file's
slope at the rate the row's own present counts rise by.
--acrossWeight w (added for bl4i, j): each row's equation is parted into the part ALONG the strands (the count is to stay level along the file's way: weight 1)
and the part ACROSS them (the rate: weight w). At w = 1 it is the fit as before; at a small w the WAY is asked for and the rate is left nearly free, so a field of
ways that no single count can follow at fixed rates is followed by letting the rate give.
--slope fit|turn|keep (added for bl4d, e, f): fit = step 2 as written below; turn = a free point's slope takes the fitted way in its own normal's plane and keeps
its own rate and its own part along the normal; keep = step 2 is left out, only the count moves.

WHY: flow_forecast_refit.py holds each point's slope (but for its part along the normal) and moves the count; on the corner's rows that leaves the break of the
drawn way as large as it was, also on smaller rows (bl1, bl2). Here the slope is not held.
WHAT, for the hair points inside --zone (mm, the file's frame; points at one place are one unknown), every other point held as it is:
 1. THE COUNT: least squares over every all-hair row holding a free point: the slope of the count laid FLAT over the row's three points (the plane through its
    three counts) is to equal the file's slope at the row's middle (the mean of its three points' `_FLOWG`, the part lying in the row's plane), each row weighed
    by its area; against --keep x (the count's change), to hold the fit where a point has no row to say.
 2. THE SLOPE: each free point's `_FLOWG` is then the vector whose part in each of its all-hair rows' planes stands nearest that row's flat slope of the NEW
    count (rows weighed by area; a 3 by 3 fit a point). So each point's straight forecast agrees with the counts around it as far as flat rows can.
No point, row, normal, texel or picture changes; only `_FLOW` and `_FLOWG` of the free points.
TOLD: the free points and places, the rows in the fit, the count's change (mm), the turn of each free point's way (N x G) from the file's and the change of its
rate, and over the rows of the fit the angle between the file's slope at the middle and the flat slope of the new count (what is left of the fit).
"""
import sys, os, json, argparse, hashlib
import numpy as np
import scipy.sparse as sp
from scipy.sparse.linalg import lsqr
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo'))
import ear_glbio as g

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--out', required=True); ap.add_argument('--zone', required=True); ap.add_argument('--json', required=True)
    ap.add_argument('--keep', type=float, default=0.001); ap.add_argument('--wayBar', default=None, help='a json with `points`: the rows wholly on that list want their PRESENT way; their points stay free'); ap.add_argument('--wayBarWeight', type=float, default=10.0); ap.add_argument('--freeFrom', type=int, default=0, help='only points numbered this or over are free (the new points of a split kind; the old points keep count and slope)'); ap.add_argument('--keepRate', action='store_true', help='each row wants the way of the file but its own present rate'); ap.add_argument('--acrossWeight', type=float, default=1.0, help='the weight of the part of each row\'s equation ACROSS the strands (the rate); the part ALONG them (the way) weighs 1'); ap.add_argument('--slope', default='fit', choices=['fit', 'turn', 'keep']); ap.add_argument('--mesh', default='head'); ap.add_argument('--hair', type=int, default=6); ap.add_argument('--hold', help='a json whose list `points` names points that stay as they are (and every point at their places): a proof of rows_under_box_points.py'); a = ap.parse_args()
    J, B = g.load(a.head); mi, pr = g.mesh(J, B, a.mesh); at = pr['attributes']; z = [float(v) / 1000 for v in a.zone.split(',')]
    P = g.acc(J, B, at['POSITION']).astype(np.float64); N = g.acc(J, B, at['NORMAL']).astype(np.float64); part = np.round(g.acc(J, B, at['_PART']).ravel()); T = g.acc(J, B, pr['indices']).reshape(-1, 3).astype(np.int64)
    c = g.acc(J, B, at['_FLOW']).astype(np.float64).ravel(); G = g.acc(J, B, at['_FLOWG']).astype(np.float64); Th = T[(part[T] == a.hair).all(1)]
    place = {}; pid = np.array([place.setdefault(tuple(np.round(p, 6)), len(place)) for p in P])
    inz = (P[:, 0] >= z[0]) & (P[:, 0] <= z[1]) & (P[:, 1] >= z[2]) & (P[:, 1] <= z[3]) & (P[:, 2] >= z[4]) & (P[:, 2] <= z[5]); hp = np.zeros(len(P), bool); hp[np.unique(Th)] = True; free = inz & hp & (np.arange(len(P)) >= a.freeFrom)
    heldp = np.array(json.load(open(a.hold))['points'], int) if a.hold else np.zeros(0, int); heldplaces = np.unique(pid[heldp]); wouldBeFree = int(len(np.unique(pid[free]))); free &= ~np.isin(pid, heldplaces)
    fp = np.unique(pid[free]); col = {int(p): i for i, p in enumerate(fp)}; freeplace = np.isin(pid, fp) & hp; rows = Th[freeplace[Th].any(1)]
    e1 = P[rows[:, 1]] - P[rows[:, 0]]; e2 = P[rows[:, 2]] - P[rows[:, 0]]; fn = np.cross(e1, e2); A2 = np.linalg.norm(fn, axis=1); fn = fn / A2[:, None]; area = A2 / 2
    gw = np.stack([np.cross(fn, P[rows[:, (k + 2) % 3]] - P[rows[:, (k + 1) % 3]]) / A2[:, None] for k in range(3)], 1)          # the slope of each point's weight over the row, [rows, 3 points, xyz]
    Gm = G[rows].mean(1); want = Gm - (Gm * fn).sum(1)[:, None] * fn; w = np.sqrt(area / area.mean())
    if a.keepRate: now = (c[rows][:, :, None] * gw).sum(1); want = want / np.maximum(np.linalg.norm(want, axis=1, keepdims=True), 1e-20) * np.linalg.norm(now, axis=1, keepdims=True)
    barrow = np.zeros(len(rows), bool)
    if a.wayBar:                                                                                                                # the rows wholly on the list want the way they have NOW, the along part weighed --wayBarWeight times; their points stay free
        barplaces = np.unique(pid[np.array(json.load(open(a.wayBar))['points'], int)]); now = (c[rows][:, :, None] * gw).sum(1)
        barrow = np.isin(pid[rows], barplaces).all(1) & (np.linalg.norm(now, axis=1) > 1e-9); want[barrow] = now[barrow]
    if a.acrossWeight != 1.0 or a.wayBar:                                                                                       # each row's three equations turned to: along the strands, across them (weighed), along the row's normal (nothing)
        u = want / np.maximum(np.linalg.norm(want, axis=1, keepdims=True), 1e-20); t = np.cross(fn, u); Q = np.stack([t * np.where(barrow, a.wayBarWeight, 1.0)[:, None], a.acrossWeight * u, fn], 1)
        gw = np.einsum('rxy,rky->rkx', Q, gw); wantq = np.einsum('rxy,ry->rx', Q, want)
    else: wantq = want
    gwq = gw
    ri, ci, vv = [], [], []; rhs = np.zeros(len(rows) * 3 + len(fp))
    for r in range(len(rows)):
        for k in range(3):
            v = int(rows[r, k]); p = int(pid[v])
            for x in range(3):
                if p in col and freeplace[v]: ri.append(r * 3 + x); ci.append(col[p]); vv.append(w[r] * gw[r, k, x])
                else: rhs[r * 3 + x] -= w[r] * gw[r, k, x] * c[v]
        rhs[r * 3:r * 3 + 3] += w[r] * wantq[r]
    scale = float(np.abs(gw).mean()); c0 = np.array([c[np.nonzero((pid == p) & hp)[0][0]] for p in fp])
    for i in range(len(fp)): ri.append(len(rows) * 3 + i); ci.append(i); vv.append(a.keep * scale); rhs[len(rows) * 3 + i] = a.keep * scale * c0[i]
    M = sp.csr_matrix((vv, (ri, ci)), shape=(len(rhs), len(fp))); sol = lsqr(M, rhs, atol=1e-12, btol=1e-12, iter_lim=20000)[0]
    c2 = c.copy(); gw = np.stack([np.cross(fn, P[rows[:, (k + 2) % 3]] - P[rows[:, (k + 1) % 3]]) / A2[:, None] for k in range(3)], 1)
    for v in np.nonzero(freeplace)[0]: c2[v] = sol[col[int(pid[v])]]
    flat = (c2[rows][:, :, None] * gw).sum(1); G2 = G.copy()                                                                    # each row's flat slope of the new count
    byplace = {}
    for r in range(len(rows)):
        for k in range(3):
            v = int(rows[r, k])
            if freeplace[v]: byplace.setdefault(int(pid[v]), []).append(r)
    for p, rs in byplace.items():
        rs = sorted(set(rs)); L = np.zeros((3, 3)); b = np.zeros(3)
        for r in rs: Pr = np.eye(3) - np.outer(fn[r], fn[r]); L += area[r] * Pr; b += area[r] * flat[r]
        L += 1e-6 * np.trace(L) / 3 * np.eye(3); Gp = np.linalg.solve(L, b)
        for v in np.nonzero((pid == p) & freeplace)[0]:
            if a.slope == 'fit': G2[v] = Gp
            elif a.slope == 'turn':
                n = N[v]; old = G[v]; ot = old - (old @ n) * n; nt = Gp - (Gp @ n) * n
                G2[v] = (old @ n) * n + nt / max(np.linalg.norm(nt), 1e-20) * np.linalg.norm(ot)
    ang = lambda u, v: np.degrees(np.arccos(np.clip(np.abs((u * v).sum(1)) / np.maximum(np.linalg.norm(u, axis=1) * np.linalg.norm(v, axis=1), 1e-12), 0, 1)))
    fv = np.nonzero(freeplace)[0]; w0 = np.cross(N[fv], G[fv]); w1 = np.cross(N[fv], G2[fv]); tn = lambda X, n: X - (X * n).sum(1)[:, None] * n; r0 = np.linalg.norm(tn(G[fv], N[fv]), axis=1); r1 = np.linalg.norm(tn(G2[fv], N[fv]), axis=1)
    left = ang(want, flat); turn = ang(w0, w1); dc = np.abs(c2[fv] - c[fv]) * 1000
    barturn = ang(want[barrow], flat[barrow]) if barrow.any() else np.zeros(0)
    g.put(J, B, at['_FLOW'], c2.astype(np.float32).reshape(-1, 1)); g.put(J, B, at['_FLOWG'], G2.astype(np.float32)); g.save(a.out, J, B)
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/flow_solve_zone_trial.py', 'head': a.head, 'headSha256': hashlib.sha256(open(a.head, 'rb').read()).hexdigest(), 'zoneMm': a.zone, 'keep': a.keep, 'freeFrom': a.freeFrom, 'keepRate': bool(a.keepRate), 'acrossWeight': a.acrossWeight, 'slope': a.slope,
           'trial': a.out, 'trialSha256': hashlib.sha256(open(a.out, 'rb').read()).hexdigest(), 'hold': a.hold, 'wayBar': a.wayBar, 'wayBarWeight': a.wayBarWeight if a.wayBar else None, 'rowsWithTheWayBarred': int(barrow.sum()), 'turnOfTheBarredRowsWayDeg': ({'mean': round(float(barturn.mean()), 2), 'most': round(float(barturn.max()), 2), 'over3': int((barturn > 3).sum())} if barrow.any() else None), 'heldPointsOnTheList': int(len(heldp)), 'placesTheZoneWouldFreeWithoutTheList': wouldBeFree, 'freePoints': int(freeplace.sum()), 'freePlaces': int(len(fp)), 'rowsInTheFit': int(len(rows)),
           'changeOfCount_mm': {'mean': round(float(dc.mean()), 3), 'most': round(float(dc.max()), 3), 'pointsOver1mm': int((dc > 1).sum())}, 'leastCountAfter': round(float(c2[hp].min()), 5),
           'turnOfTheFreePointsWayDeg': {'mean': round(float(turn.mean()), 2), 'most': round(float(turn.max()), 2), 'over10': int((turn > 10).sum())},
           'rateAfterOverBefore': {'mean': round(float((r1 / np.maximum(r0, 1e-12)).mean()), 3), 'least': round(float((r1 / np.maximum(r0, 1e-12)).min()), 3), 'most': round(float((r1 / np.maximum(r0, 1e-12)).max()), 3)},
           'leftOfTheFit_fileSlopeAgainstFlatSlopeOfTheNewCountDeg': {'meanByArea': round(float((left * area).sum() / area.sum()), 2), 'most': round(float(left.max()), 2)}, 'aTrialCopy_boundNowhere': True}
    json.dump(out, open(a.json, 'w'), indent=1); print(out)

if __name__ == '__main__': main()
